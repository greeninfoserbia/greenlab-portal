// Greenlab MOST – mali program na laserskom računaru (22.12.2026, Vladimir).
// Aplikacija Markice (u pregledaču) preko njega:
//   1) upisuje tabele za štampu u C:\GREENLAB MARKICE\TABELE ZA STAMPU (staru tabelu prvo kopira u REZERVA\TABELE),
//   2) čita brojač „Total num“ iz EzCAD-a (posle svakog Mark-a), da se „+1 kalup“ upisuje sam.
// Radi samo na ovom računaru (localhost:17017). Ništa ne briše. Bez parametra radi sa pravim EzCAD-om, sa /sim glumi laser (za probu).
// Prevođenje (bilo koji Windows 10/11): alati\most\napravi.bat
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Runtime.InteropServices;

class GreenlabMost {
  const string VERZIJA = "1.3 (23.12.2026 excel+slika)";
  static int PORT = 17017;
  static string KOREN = @"C:\GREENLAB MARKICE";
  static readonly string[] PODFOLDERI = { "EZCAD KALUPI", "TABELE ZA STAMPU", @"REZERVA\KALUPI", @"REZERVA\TABELE", "PRIPREMLJENI", "ODSTAMPANO", "MATRICE", "RADNI LIST", "BAZA BROJEVA", "LOG" };
  static readonly string[] DOZVOLJENI = { "https://greeninfoserbia.github.io", "http://gl.test", "http://localhost:8080" };
  static bool SIM = false;
  static string TABELE = null; // tabele=C:\Markice – folder iz koga EzCAD već čita (dok se kalupi ne prevežu na C:\GREENLAB MARKICE\TABELE ZA STAMPU)
  static string FolderTabela() { return string.IsNullOrEmpty(TABELE) ? Path.Combine(KOREN, "TABELE ZA STAMPU") : TABELE; }
  static long simTotal = 0;
  static readonly object zak = new object();

  // ================= DA SE NIKAD NE UGASI (23.12.2026 LASER2, naredba Vladimir) =================
  // Bez prozora (ranije je zatvaranje crnog prozora gasilo MOST bez traga). Isti exe radi dvostruko:
  //   ČUVAR (bez parametra -radnik) pokreće RADNIKA i podiže ga posle 3 s ako stane; drugi čuvar odmah izlazi (jedan MOST po portu).
  //   Gašenje kad treba (zamena programa): GreenlabMost.exe -ugasi
  static string Signal(string s) { return @"Local\GreenlabMost_" + s + "_" + PORT; }
  static int Main(string[] args) {
    bool radnik = false, ugasi = false;
    foreach (var a0 in args) {
      string a = a0.TrimStart('/', '-');
      if (a.Equals("sim", StringComparison.OrdinalIgnoreCase)) SIM = true;
      else if (a.StartsWith("koren=", StringComparison.OrdinalIgnoreCase)) KOREN = a.Substring(6).Trim('"');
      else if (a.StartsWith("tabele=", StringComparison.OrdinalIgnoreCase)) TABELE = a.Substring(7).Trim('"');
      else if (a.StartsWith("kalupi=", StringComparison.OrdinalIgnoreCase)) KALUPI = a.Substring(7).Trim('"');
      else if (a.StartsWith("izvestaj=", StringComparison.OrdinalIgnoreCase)) IZVESTAJ = a.Substring(9).Trim('"');
      else if (a.StartsWith("port=", StringComparison.OrdinalIgnoreCase)) int.TryParse(a.Substring(5), out PORT);
      else if (a.Equals("radnik", StringComparison.OrdinalIgnoreCase)) radnik = true;
      else if (a.Equals("ugasi", StringComparison.OrdinalIgnoreCase)) ugasi = true;
    }
    AppDomain.CurrentDomain.UnhandledException += (o, e) => Log("GREŠKA (neuhvaćena): " + e.ExceptionObject);
    TaskScheduler.UnobservedTaskException += (o, e) => { Log("GREŠKA (zadatak): " + e.Exception); e.SetObserved(); };
    if (ugasi) { EventWaitHandle k; if (EventWaitHandle.TryOpenExisting(Signal("KRAJ"), out k)) { k.Set(); k.Dispose(); } return 0; }
    bool nov; var kraj = new EventWaitHandle(false, EventResetMode.ManualReset, Signal("KRAJ"), out nov);
    if (!radnik) return Cuvar(args, kraj);
    ThreadPool.RegisterWaitForSingleObject(kraj, (o, t) => { Log("UGAŠEN na zahtev (-ugasi)"); Environment.Exit(0); }, null, -1, true);
    return Radnik();
  }
  static int Cuvar(string[] args, EventWaitHandle kraj) {
    bool moj; using (var m = new Mutex(true, Signal("CUVAR"), out moj)) {
      if (!moj) { Log("već radi – drugo pokretanje izlazi"); return 0; }
      string par = "-radnik " + string.Join(" ", args.Select(x => "\"" + x.TrimEnd('\\') + "\""));
      int zauzet = 0;
      while (!kraj.WaitOne(0)) {
        int kod = -1; var od = DateTime.Now;
        try {
          using (var p = Process.Start(new ProcessStartInfo(System.Reflection.Assembly.GetExecutingAssembly().Location, par) { UseShellExecute = false, CreateNoWindow = true })) { p.WaitForExit(); kod = p.ExitCode; }
        } catch (Exception e) { Log("ČUVAR: ne mogu da pokrenem MOST: " + e.Message); }
        if (kraj.WaitOne(0)) break;
        if (kod == 7) { if (zauzet++ == 0) Log("ČUVAR: port " + PORT + " je zauzet (radi stari MOST?) – čekam da se oslobodi"); }
        else { zauzet = 0; Log("ČUVAR: MOST je stao (kod 0x" + kod.ToString("X8") + ", radio " + (DateTime.Now - od).ToString(@"d\.hh\:mm\:ss") + ") – pokrećem ponovo za 3 s"); }
        kraj.WaitOne(3000);
      }
      GC.KeepAlive(m); return 0;
    }
  }
  static HttpListener Slusaj() {
    var l = new HttpListener();
    l.Prefixes.Add("http://localhost:" + PORT + "/");
    l.Prefixes.Add("http://127.0.0.1:" + PORT + "/");
    try { l.Start(); return l; } catch { try { l.Close(); } catch { } throw; }
  }
  static int Radnik() {
    try { foreach (var p in PODFOLDERI) Directory.CreateDirectory(Path.Combine(KOREN, p)); }
    catch (Exception e) { Log("Ne mogu da napravim folder " + KOREN + ": " + e.Message); }
    HttpListener l;
    try { l = Slusaj(); } catch { return 7; } // port zauzet – čuvar čeka i pokušava ponovo
    Log("pokrenut " + VERZIJA + (SIM ? " SIMULATOR" : "") + ", folder " + KOREN);
    if (!SIM) PokreniCitanje();
    // odgovori kreću odmah; dijagnostika ide sa strane
    ThreadPool.QueueUserWorkItem(_ => { try { Thread.Sleep(1500); var d = Dijagnostika(); int g = d.Split(new[] { "\"stanje\":\"greska\"" }, StringSplitOptions.None).Length - 1; Log("DIJAGNOSTIKA pri pokretanju: " + (g == 0 ? "sve u redu" : g + " grešaka – otvorite 🩺 u aplikaciji")); } catch (Exception e) { Log("dijagnostika: " + e.Message); } });
    while (true) {
      HttpListenerContext c;
      try { c = l.GetContext(); }
      catch (Exception e) {
        Thread.Sleep(200);
        if (!l.IsListening) { Log("VEZA prekinuta (" + e.Message + ") – otvaram ponovo"); try { l.Close(); } catch { } try { l = Slusaj(); } catch (Exception e2) { Log("VEZA: " + e2.Message); return 8; } }
        continue;
      }
      ThreadPool.QueueUserWorkItem(_ => Obradi(c));
    }
  }

  static void Obradi(HttpListenerContext c) {
    var q = c.Request; var r = c.Response;
    try {
      string org = q.Headers["Origin"] ?? "";
      if (org != "" && !DOZVOLJENI.Contains(org)) { Posalji(r, 403, "{\"ok\":false,\"greska\":\"nedozvoljen izvor\"}"); return; }
      if (org != "") { r.AddHeader("Access-Control-Allow-Origin", org); r.AddHeader("Vary", "Origin"); }
      r.AddHeader("Access-Control-Allow-Private-Network", "true");
      r.AddHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      r.AddHeader("Access-Control-Allow-Headers", "Content-Type");
      r.AddHeader("Cache-Control", "no-store");
      if (q.HttpMethod == "OPTIONS") { Posalji(r, 204, ""); return; }
      string put = q.Url.AbsolutePath.TrimEnd('/').ToLowerInvariant();
      if (put == "" || put == "/stanje") { var b = Brojac(); Posalji(r, 200, "{\"ok\":true,\"most\":\"" + VERZIJA + "\",\"sim\":" + (SIM ? "true" : "false") + ",\"koren\":" + J(KOREN) + ",\"tabele\":" + J(FolderTabela()) + ",\"ezcad\":" + b + "}"); return; }
      if (put == "/brojac") { Posalji(r, 200, Brojac()); return; }
      if (put == "/upisi" && q.HttpMethod == "POST") { Upisi(q, r); return; }
      if (put == "/sim/mark" && q.HttpMethod == "POST") {
        if (!SIM) { Posalji(r, 400, "{\"ok\":false,\"greska\":\"nije simulator\"}"); return; }
        lock (zak) simTotal++; Log("SIM mark -> " + simTotal); Posalji(r, 200, Brojac()); return;
      }
      if (put == "/slika") { Slika(r); return; }
      if (put == "/dijagnostika") { Posalji(r, 200, Dijagnostika()); return; }
      if (put == "/popravi" && q.HttpMethod == "POST") { var o = Popravi(q.QueryString["sta"] ?? "", q.QueryString["ime"] ?? ""); Posalji(r, 200, o); return; }
      if (put == "/izvestaj" && q.HttpMethod == "POST") {
        string t; using (var s = new StreamReader(q.InputStream, Encoding.UTF8)) t = s.ReadToEnd();
        Posalji(r, 200, Izvestaj(t)); return;
      }
      if (put == "/sacuvaj" && q.HttpMethod == "POST") {
        string fo = q.QueryString["folder"] ?? "", im = q.QueryString["ime"] ?? "";
        if (!new[] { "RADNI LIST", "ODSTAMPANO", "PRIPREMLJENI", "BAZA BROJEVA" }.Contains(fo) || im == "" || im.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0 || im.Contains("..") || !(im.EndsWith(".csv") || im.EndsWith(".txt"))) { Posalji(r, 400, "{\"ok\":false,\"greska\":\"nedozvoljeno\"}"); return; }
        string t; using (var s = new StreamReader(q.InputStream, Encoding.UTF8)) t = s.ReadToEnd();
        string cf = Path.Combine(KOREN, fo, im); lock (zak) File.WriteAllText(cf, t, new UTF8Encoding(true));
        Posalji(r, 200, "{\"ok\":true,\"putanja\":" + J(cf) + "}"); return;
      }
      if (put == "/ogledalo" && q.HttpMethod == "POST") { Posalji(r, 200, Ogledalo(q)); return; }
      if (put == "/log" && q.HttpMethod == "POST") {
        string t; using (var s = new StreamReader(q.InputStream, Encoding.UTF8)) t = s.ReadToEnd();
        Log("APP " + (t.Length > 500 ? t.Substring(0, 500) : t)); Posalji(r, 200, "{\"ok\":true}"); return;
      }
      Posalji(r, 404, "{\"ok\":false,\"greska\":\"nepoznato\"}");
    } catch (Exception e) {
      try { Posalji(r, 500, "{\"ok\":false,\"greska\":" + J(e.Message) + "}"); } catch { }
    }
  }

  // tabela za štampu: samo ime fajla (bez putanje), samo .xls/.xlsx; stara se prvo kopira u REZERVA\TABELE
  // 23.12.2026: presnimi tabelu kroz Excel (97-2003, format 56) – tek tada EzCAD vidi kolone
  static string KrozExcel(string put) {
    object xl = null; string tmp = put + ".excel.xls";
    try {
      var t = Type.GetTypeFromProgID("Excel.Application"); if (t == null) return "nema Excel-a";
      xl = Activator.CreateInstance(t);
      t.InvokeMember("DisplayAlerts", System.Reflection.BindingFlags.SetProperty, null, xl, new object[] { false });
      object wbs = t.InvokeMember("Workbooks", System.Reflection.BindingFlags.GetProperty, null, xl, null);
      object wb = wbs.GetType().InvokeMember("Open", System.Reflection.BindingFlags.InvokeMethod, null, wbs, new object[] { put });
      if (File.Exists(tmp)) File.Delete(tmp);
      wb.GetType().InvokeMember("SaveAs", System.Reflection.BindingFlags.InvokeMethod, null, wb, new object[] { tmp, 56 });
      wb.GetType().InvokeMember("Close", System.Reflection.BindingFlags.InvokeMethod, null, wb, new object[] { false });
      File.Copy(tmp, put, true); File.Delete(tmp); return "ok";
    } catch (Exception e) { try { if (File.Exists(tmp)) File.Delete(tmp); } catch { } return "GRESKA " + e.Message; }
    finally { if (xl != null) { try { xl.GetType().InvokeMember("Quit", System.Reflection.BindingFlags.InvokeMethod, null, xl, null); } catch { } try { System.Runtime.InteropServices.Marshal.ReleaseComObject(xl); } catch { } } }
  }
  // 23.12.2026 (Vladimir): slika prozora EzCAD-a za aplikaciju (ispod crteža kalupa). Samo čita sliku prozora, ništa ne menja.
  [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr hdc, uint f);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  struct RECT { public int L, T, R, B; }
  static readonly object zakSl = new object(); static byte[] slPosl = null; static DateTime slVreme = DateTime.MinValue;
  static void Slika(HttpListenerResponse r) {
    IntPtr h = ezProzor;
    if (h == IntPtr.Zero || !IsWindow(h)) { Posalji(r, 404, NEMA_EZCAD); return; }
    if (IsIconic(h)) { Posalji(r, 409, "{\"ok\":false,\"greska\":\"EzCAD je spušten na traku\"}"); return; }
    byte[] png = null;
    lock (zakSl) {
      if (slPosl != null && (DateTime.Now - slVreme).TotalMilliseconds < 800) png = slPosl;
      else {
        var t = Task.Run(() => {
          RECT w; if (!GetWindowRect(h, out w)) return (byte[])null;
          int sw = w.R - w.L, sh = w.B - w.T; if (sw < 50 || sh < 50 || sw > 8000 || sh > 8000) return null;
          using (var bmp = new System.Drawing.Bitmap(sw, sh)) {
            using (var g = System.Drawing.Graphics.FromImage(bmp)) { IntPtr dc = g.GetHdc(); try { PrintWindow(h, dc, 2); } finally { g.ReleaseHdc(dc); } }
            int nw = Math.Min(1200, sw), nh = (int)((long)sh * nw / sw);
            using (var m = new System.Drawing.Bitmap(nw, nh)) {
              using (var g2 = System.Drawing.Graphics.FromImage(m)) { g2.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic; g2.DrawImage(bmp, 0, 0, nw, nh); }
              using (var ms = new MemoryStream()) { m.Save(ms, System.Drawing.Imaging.ImageFormat.Png); return ms.ToArray(); }
            }
          }
        });
        if (t.Wait(2000)) { png = t.Result; if (png != null) { slPosl = png; slVreme = DateTime.Now; } }
      }
    }
    if (png == null) { Posalji(r, 503, "{\"ok\":false,\"greska\":\"EzCAD trenutno ne daje sliku\"}"); return; }
    r.ContentType = "image/png"; r.AddHeader("Cache-Control", "no-store"); r.ContentLength64 = png.Length; r.OutputStream.Write(png, 0, png.Length); r.OutputStream.Close();
  }
  static void Upisi(HttpListenerRequest q, HttpListenerResponse r) {
    string ime = q.QueryString["ime"] ?? "";
    if (ime == "" || ime.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0 || ime.Contains("..") ||
        !(ime.EndsWith(".xls", StringComparison.OrdinalIgnoreCase) || ime.EndsWith(".xlsx", StringComparison.OrdinalIgnoreCase))) {
      Posalji(r, 400, "{\"ok\":false,\"greska\":\"neispravno ime fajla\"}"); return;
    }
    byte[] pod; using (var ms = new MemoryStream()) { q.InputStream.CopyTo(ms); pod = ms.ToArray(); }
    if (pod.Length < 100 || pod.Length > 50 * 1024 * 1024) { Posalji(r, 400, "{\"ok\":false,\"greska\":\"prazan ili prevelik fajl\"}"); return; }
    string cilj = Path.Combine(FolderTabela(), ime);
    string rez = null, excel = "";
    lock (zak) {
      if (File.Exists(cilj)) {
        var at = File.GetAttributes(cilj);
        if ((at & FileAttributes.ReadOnly) != 0) File.SetAttributes(cilj, at & ~FileAttributes.ReadOnly);
        rez = Path.Combine(KOREN, @"REZERVA\TABELE", Path.GetFileNameWithoutExtension(ime) + "_" + DateTime.Now.ToString("yyyyMMdd_HHmmss") + Path.GetExtension(ime));
        File.Copy(cilj, rez, true);
      }
      string tmp = cilj + ".novo";
      File.WriteAllBytes(tmp, pod);
      if (File.Exists(cilj)) File.Replace(tmp, cilj, null); else File.Move(tmp, cilj);
      excel = KrozExcel(cilj); // 23.12.2026: EzCAD ne cita .xls iz aplikacije dok se ne presnimi kroz Excel (LASER2)
    }
    PamtiUpis(ime, Sha(File.ReadAllBytes(cilj)));
    string opis = q.QueryString["opis"] ?? "";
    Log("UPISANO " + ime + " (" + pod.Length + " B) excel:" + excel + (opis != "" ? " · " + opis : "") + (rez != null ? " · rezerva " + Path.GetFileName(rez) : ""));
    Posalji(r, 200, "{\"ok\":true,\"putanja\":" + J(cilj) + ",\"rezerva\":" + J(rez ?? "") + ",\"bajtova\":" + pod.Length + ",\"excel\":" + J(excel) + "}");
  }

  // ================= DIJAGNOSTIKA (22.12.2026 Vladimir: svako jutro pre početka štampe) =================
  // Kalupi: jednom, kad je sve ispravno, trenutni kalupi se zapamte kao ISPRAVNI (REZERVA\KALUPI\ISPRAVNI + spisak.txt sa otiskom SHA-256).
  // Posle toga svaka razlika = kalup izmenjen (sačuvan brojač, pomeranje, kvar) -> popravka vraća ispravan, a izmenjeni čuva u REZERVA\KALUPI\IZMENJENI.
  static string KALUPI = null; // kalupi=C:\Markice\EZ_CAD FAJLOVI
  static string IZVESTAJ = null; // izvestaj=G:\...\GREENLAB CLAUDE\sa-lasera2 – kopija izveštaja za Claude-a
  static string FolderKalupa() { return string.IsNullOrEmpty(KALUPI) ? Path.Combine(KOREN, "EZCAD KALUPI") : KALUPI; }
  static string FolderIspravnih() { return Path.Combine(KOREN, @"REZERVA\KALUPI\ISPRAVNI"); }
  static string Sha(byte[] b) { using (var h = System.Security.Cryptography.SHA256.Create()) return BitConverter.ToString(h.ComputeHash(b)).Replace("-", "").Substring(0, 16); }
  static string ShaF(string f) { return Sha(File.ReadAllBytes(f)); }
  static string FajlUpisa() { return Path.Combine(KOREN, @"LOG\poslednji_upisi.txt"); }
  static void PamtiUpis(string ime, string sha) {
    try { lock (zak) { var d = CitajParove(FajlUpisa()); d[ime.ToLowerInvariant()] = sha; File.WriteAllLines(FajlUpisa(), d.Select(x => x.Key + "|" + x.Value)); } } catch { }
  }
  static Dictionary<string, string> CitajParove(string f) {
    var d = new Dictionary<string, string>();
    if (File.Exists(f)) foreach (var l in File.ReadAllLines(f)) { int i = l.IndexOf('|'); if (i > 0) d[l.Substring(0, i)] = l.Substring(i + 1); }
    return d;
  }
  static string Pr(string grupa, string naziv, string stanje, string opis, string popravka, string ime) {
    return "{\"grupa\":" + J(grupa) + ",\"naziv\":" + J(naziv) + ",\"stanje\":" + J(stanje) + ",\"opis\":" + J(opis) + (popravka != null ? ",\"popravka\":" + J(popravka) + ",\"ime\":" + J(ime) : "") + "}";
  }
  static string Dijagnostika() {
    var P = new List<string>();
    // folderi i disk
    try { string t = Path.Combine(KOREN, @"LOG\_proba.tmp"); File.WriteAllText(t, "x"); File.Delete(t); P.Add(Pr("Računar", "Folder " + KOREN, "ok", "postoji, može da se piše", null, null)); }
    catch (Exception e) { P.Add(Pr("Računar", "Folder " + KOREN, "greska", "ne može da se piše: " + e.Message, null, null)); }
    try { var dr = new DriveInfo(Path.GetPathRoot(KOREN)); long gb = dr.AvailableFreeSpace / (1024L * 1024 * 1024); P.Add(Pr("Računar", "Slobodno na disku " + dr.Name, gb >= 2 ? "ok" : "greska", gb + " GB", null, null)); } catch { }
    // EzCAD
    string b = Brojac();
    P.Add(Pr("EzCAD", "EzCAD i brojač Total num", b.Contains("\"ok\":true") ? "ok" : "greska", b.Contains("\"ok\":true") ? "pokrenut, brojač se čita" : "EzCAD nije pokrenut ili se brojač ne čita – pokrenite EzCAD i otvorite kalup", null, null));
    // kalupi
    string fk = FolderKalupa(), fi = FolderIspravnih();
    if (!Directory.Exists(fk)) P.Add(Pr("Kalupi", "Folder kalupa", "greska", "nema foldera " + fk + " (podesite kalupi= u POKRENI MOST.bat)", null, null));
    else {
      var isp = CitajParove(Path.Combine(fi, "spisak.txt"));
      var sad = Directory.GetFiles(fk, "*.ezd");
      if (isp.Count == 0) P.Add(Pr("Kalupi", "Zapamćeni ispravni kalupi", "upoz", "još nisu zapamćeni – kad su kalupi provereni, kliknite „Zapamti kalupe kao ispravne“ (" + sad.Length + " kalupa u " + fk + ")", "zapamti", ""));
      foreach (var f in sad.OrderBy(x => x)) {
        string ime = Path.GetFileName(f), k = ime.ToLowerInvariant(), sh; bool ro = (File.GetAttributes(f) & FileAttributes.ReadOnly) != 0;
        try { sh = ShaF(f); } catch (Exception e) { P.Add(Pr("Kalupi", ime, "greska", "ne može da se pročita: " + e.Message, null, null)); continue; }
        if (isp.Count == 0) continue;
        if (!isp.ContainsKey(k)) P.Add(Pr("Kalupi", ime, "upoz", "nov kalup – nije među zapamćenim ispravnim", null, null));
        else if (isp[k] != sh) P.Add(Pr("Kalupi", ime, "greska", "IZMENJEN posle zapamćivanja (" + File.GetLastWriteTime(f).ToString("dd.MM. HH:mm") + ") – verovatno sačuvan brojač ili pomeranje", "kalup", ime));
        else P.Add(Pr("Kalupi", ime, ro ? "ok" : "upoz", ro ? "isti kao ispravan, zaštićen (samo za čitanje)" : "isti kao ispravan, ali NIJE zaštićen – EzCAD može da ga prepiše", ro ? null : "zakljucaj", ime));
      }
      foreach (var k in isp.Keys) if (!File.Exists(Path.Combine(fk, k))) P.Add(Pr("Kalupi", k, "greska", "NEDOSTAJE – obrisan ili premešten", "kalup", k));
    }
    // tabele za laser
    string ft = FolderTabela(); var up = CitajParove(FajlUpisa());
    if (!Directory.Exists(ft)) P.Add(Pr("Tabele", "Folder tabela", "greska", "nema foldera " + ft, null, null));
    else foreach (var f in Directory.GetFiles(ft).Where(x => x.EndsWith(".xls", StringComparison.OrdinalIgnoreCase) || x.EndsWith(".xlsx", StringComparison.OrdinalIgnoreCase)).OrderBy(x => x)) {
      string ime = Path.GetFileName(f); byte[] z;
      try { z = File.ReadAllBytes(f); } catch (Exception e) { P.Add(Pr("Tabele", ime, "greska", "zaključana ili nečitljiva (otvorena u Excelu?): " + e.Message, null, null)); continue; }
      bool xls97 = z.Length > 8 && z[0] == 0xD0 && z[1] == 0xCF && z[2] == 0x11 && z[3] == 0xE0;
      string k = ime.ToLowerInvariant();
      if (ime.EndsWith(".xls", StringComparison.OrdinalIgnoreCase) && !xls97) P.Add(Pr("Tabele", ime, "greska", "nije Excel 97-2003 – EzCAD je ne čita; pošaljite fajl ponovo iz aplikacije", null, null));
      else if (up.ContainsKey(k) && up[k] != Sha(z)) P.Add(Pr("Tabele", ime, "greska", "menjana POSLE upisa iz aplikacije (" + File.GetLastWriteTime(f).ToString("dd.MM. HH:mm") + ") – pošaljite ponovo iz aplikacije", null, null));
      else P.Add(Pr("Tabele", ime, "ok", (up.ContainsKey(k) ? "ista kao što je aplikacija upisala" : "nije upisana preko MOSTA") + " · " + File.GetLastWriteTime(f).ToString("dd.MM. HH:mm"), null, null));
    }
    string sve = string.Join(",", P);
    int gr = P.Count(x => x.Contains("\"stanje\":\"greska\"")), uz = P.Count(x => x.Contains("\"stanje\":\"upoz\""));
    return "{\"ok\":true,\"vreme\":" + J(DateTime.Now.ToString("s")) + ",\"gresaka\":" + gr + ",\"upozorenja\":" + uz + ",\"kalupi\":" + J(fk) + ",\"tabele\":" + J(ft) + ",\"provere\":[" + sve + "]}";
  }
  static string Popravi(string sta, string ime) {
    string fk = FolderKalupa(), fi = FolderIspravnih();
    lock (zak) {
      if (sta == "zapamti") {
        if (!Directory.Exists(fk)) return "{\"ok\":false,\"greska\":\"nema foldera kalupa\"}";
        if (Directory.GetFiles(fk, "*.ezd").Length == 0) return "{\"ok\":false,\"greska\":" + J("u folderu " + fk + " nema kalupa (.ezd) – proverite kalupi= u POKRENI MOST.bat") + "}";
        if (Directory.Exists(fi) && Directory.GetFiles(fi).Length > 0) { string st = fi + "_do_" + DateTime.Now.ToString("yyyyMMdd_HHmmss"); Directory.Move(fi, st); }
        Directory.CreateDirectory(fi); var red = new List<string>();
        foreach (var f in Directory.GetFiles(fk, "*.ezd")) { string i = Path.GetFileName(f); File.Copy(f, Path.Combine(fi, i), true); red.Add(i.ToLowerInvariant() + "|" + ShaF(f)); }
        File.WriteAllLines(Path.Combine(fi, "spisak.txt"), red);
        Log("ZAPAMĆENI ispravni kalupi: " + red.Count); return "{\"ok\":true,\"poruka\":" + J("Zapamćeno " + red.Count + " kalupa kao ispravni") + "}";
      }
      if (string.IsNullOrEmpty(ime) || ime.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0 || ime.Contains("..")) return "{\"ok\":false,\"greska\":\"neispravno ime\"}";
      string cilj = Path.Combine(fk, ime);
      if (sta == "zakljucaj") { File.SetAttributes(cilj, File.GetAttributes(cilj) | FileAttributes.ReadOnly); Log("ZAKLJUČAN kalup " + ime); return "{\"ok\":true,\"poruka\":" + J(ime + " je zaštićen (samo za čitanje)") + "}"; }
      if (sta == "kalup") {
        string isp = Path.Combine(fi, ime);
        if (!File.Exists(isp)) return "{\"ok\":false,\"greska\":\"nema zapamćenog ispravnog kalupa " + ime + "\"}";
        if (Process.GetProcesses().Any(p => p.ProcessName.IndexOf("ezcad", StringComparison.OrdinalIgnoreCase) >= 0 && (p.MainWindowTitle ?? "").IndexOf(ime, StringComparison.OrdinalIgnoreCase) >= 0))
          return "{\"ok\":false,\"greska\":" + J("Kalup " + ime + " je otvoren u EzCAD-u – zatvorite ga (bez čuvanja), pa kliknite Popravi ponovo") + "}";
        if (File.Exists(cilj)) {
          string izm = Path.Combine(KOREN, @"REZERVA\KALUPI\IZMENJENI"); Directory.CreateDirectory(izm);
          File.Copy(cilj, Path.Combine(izm, Path.GetFileNameWithoutExtension(ime) + "_" + DateTime.Now.ToString("yyyyMMdd_HHmmss") + ".ezd"), true);
          File.SetAttributes(cilj, FileAttributes.Normal);
        }
        File.Copy(isp, cilj, true); File.SetAttributes(cilj, FileAttributes.ReadOnly);
        Log("POPRAVLJEN kalup " + ime + " (vraćen ispravan, izmenjeni sačuvan u REZERVA\\KALUPI\\IZMENJENI)");
        return "{\"ok\":true,\"poruka\":" + J(ime + " vraćen na ispravan i zaštićen. Izmenjeni je sačuvan u rezervi.") + "}";
      }
    }
    return "{\"ok\":false,\"greska\":\"nepoznata popravka\"}";
  }
  static string Izvestaj(string tekst) {
    string ime = "DIJAGNOSTIKA_" + Environment.MachineName + "_" + DateTime.Now.ToString("yyyyMMdd_HHmmss") + ".txt";
    string f = Path.Combine(KOREN, "LOG", ime);
    File.WriteAllText(f, tekst + Environment.NewLine + Environment.NewLine + "--- MOST ---" + Environment.NewLine + Dijagnostika(), Encoding.UTF8);
    string kop = "";
    if (!string.IsNullOrEmpty(IZVESTAJ)) try { Directory.CreateDirectory(IZVESTAJ); File.Copy(f, Path.Combine(IZVESTAJ, ime), true); kop = Path.Combine(IZVESTAJ, ime); } catch { }
    Log("IZVEŠTAJ " + ime + (kop != "" ? " · kopija " + kop : ""));
    return "{\"ok\":true,\"fajl\":" + J(f) + ",\"kopija\":" + J(kop) + "}";
  }

  // ================= OGLEDALO (22.12.2026 Vladimir: svi fajlovi lasera i na računaru) =================
  // Telo (tekst): blokovi „@@FAJL|<folder>|<ime>“ + sadržaj; na kraju „@@KRAJ|PRIPREMLJENI|ime1;ime2…“ = spisak koji je sada pripremljen/na štampi.
  // .txt u PRIPREMLJENI koji više nije na spisku prelazi u ODSTAMPANO (ako je tamo već upisan) ili u PRIPREMLJENI\VAN REDA. Ništa se ne briše.
  static string Ogledalo(HttpListenerRequest q) {
    string t; using (var s = new StreamReader(q.InputStream, Encoding.UTF8)) t = s.ReadToEnd();
    var dozv = new[] { "PRIPREMLJENI", "BAZA BROJEVA", "STANJE" };
    int n = 0, pr = 0; HashSet<string> spisak = null;
    lock (zak) {
      foreach (var blok in t.Split(new[] { "@@" }, StringSplitOptions.RemoveEmptyEntries)) {
        int nl = blok.IndexOf('\n'); string zag = (nl < 0 ? blok : blok.Substring(0, nl)).Trim('\r', ' '), sad = nl < 0 ? "" : blok.Substring(nl + 1);
        var d = zag.Split('|'); if (d.Length < 3) continue;
        if (d[0] == "KRAJ" && d[1] == "PRIPREMLJENI") { spisak = new HashSet<string>(d[2].Split(new[] { ';' }, StringSplitOptions.RemoveEmptyEntries), StringComparer.OrdinalIgnoreCase); continue; }
        if (d[0] != "FAJL" || !dozv.Contains(d[1])) continue;
        string ime = d[2]; if (ime == "" || ime.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0 || ime.Contains("..")) continue;
        string fo = Path.Combine(KOREN, d[1]); Directory.CreateDirectory(fo);
        string cf = Path.Combine(fo, ime);
        if (File.Exists(cf) && File.ReadAllText(cf, Encoding.UTF8).TrimStart('\ufeff') == sad.TrimStart('\ufeff')) continue;
        File.WriteAllText(cf, sad, new UTF8Encoding(true)); n++;
      }
      if (spisak != null) {
        string fp = Path.Combine(KOREN, "PRIPREMLJENI"), fv = Path.Combine(fp, "VAN REDA"), fo = Path.Combine(KOREN, "ODSTAMPANO");
        foreach (var f in Directory.GetFiles(fp, "*.txt")) {
          string ime = Path.GetFileName(f); if (spisak.Contains(ime)) continue;
          string cilj = File.Exists(Path.Combine(fo, ime)) ? Path.Combine(fo, Path.GetFileNameWithoutExtension(ime) + "_pripremljen.txt") : Path.Combine(fv, ime);
          if (File.Exists(cilj)) cilj = Path.Combine(Path.GetDirectoryName(cilj), Path.GetFileNameWithoutExtension(cilj) + "_" + DateTime.Now.ToString("yyyyMMdd_HHmmss") + ".txt");
          Directory.CreateDirectory(Path.GetDirectoryName(cilj)); File.Move(f, cilj); pr++;
        }
      }
    }
    if (n > 0 || pr > 0) Log("OGLEDALO: upisano " + n + ", premešteno " + pr);
    return "{\"ok\":true,\"upisano\":" + n + ",\"premesteno\":" + pr + "}";
  }

  // brojač iz EzCAD-a: polje sa brojem 17005 u glavnom prozoru (raste za 1 posle svakog Mark-a; u EzCAD-u 2.1 piše „Part“ – „Total num“ je 17007).
  // Čita se, ništa se ne menja. Čita ga posebna nit na 0,3 s, a /stanje i /brojac odmah vraćaju poslednje poznato.
  // Čitanje je preko običnih Windows poruka sa ograničenjem 0,4 s (bez UI Automation) – EzCAD koji se zatvara, otvara ili stoji ne može da zaustavi MOST.
  delegate bool ZaProzor(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr h, ZaProzor c, IntPtr l);
  [DllImport("user32.dll")] static extern int GetDlgCtrlID(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsWindow(IntPtr h);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern IntPtr SendMessageTimeout(IntPtr h, int m, IntPtr w, StringBuilder l, int f, int ms, out IntPtr r);
  const string NEMA_EZCAD = "{\"ok\":false,\"greska\":\"EzCAD nije otvoren\"}";
  static volatile string poslednje = "{\"ok\":false,\"greska\":\"EzCAD se traži…\"}";
  static IntPtr ezProzor = IntPtr.Zero, ezPolje = IntPtr.Zero;
  static string Brojac() {
    if (SIM) { long t; lock (zak) t = simTotal; return "{\"ok\":true,\"total\":" + t + ",\"fajl\":\"SIMULATOR.ezd\",\"vreme\":" + J(DateTime.Now.ToString("s")) + "}"; }
    return poslednje;
  }
  static void PokreniCitanje() {
    var n = new Thread(() => {
      int losih = 0; string prosliRazlog = "?";
      while (true) {
        try {
          string s = Procitaj(); bool dobar = s.StartsWith("{\"ok\":true");
          // kratko zastajanje (EzCAD zauzet) ne briše poslednje poznato; zatvoren EzCAD se javlja odmah
          if (dobar || s == NEMA_EZCAD || ++losih >= 10) { if (dobar || s == NEMA_EZCAD) losih = 0; poslednje = s; }
          string razlog = dobar ? "" : s == NEMA_EZCAD ? "EzCAD nije otvoren" : losih >= 10 ? s : prosliRazlog;
          if (razlog != prosliRazlog) { Log(razlog == "" ? "EZCAD: povezan" : "EZCAD: " + razlog); prosliRazlog = razlog; }
          Thread.Sleep(dobar ? 300 : 700);
        } catch (Exception e) { try { Log("EZCAD čitanje: " + e.Message); } catch { } ezProzor = ezPolje = IntPtr.Zero; Thread.Sleep(2000); }
      }
    });
    n.IsBackground = true; n.Name = "EzCAD"; n.Start();
  }
  static string Procitaj() {
    if (ezPolje == IntPtr.Zero || !IsWindow(ezPolje) || !IsWindow(ezProzor)) {
      ezProzor = ezPolje = IntPtr.Zero;
      foreach (var p in Process.GetProcesses()) using (p) {
        try { if (ezProzor == IntPtr.Zero && p.ProcessName.IndexOf("ezcad", StringComparison.OrdinalIgnoreCase) >= 0 && p.MainWindowHandle != IntPtr.Zero) ezProzor = p.MainWindowHandle; } catch { } // proces se baš gasi
      }
      if (ezProzor == IntPtr.Zero) return NEMA_EZCAD;
      EnumChildWindows(ezProzor, (h, x) => { if (GetDlgCtrlID(h) != 17005) return true; ezPolje = h; return false; }, IntPtr.Zero);
      if (ezPolje == IntPtr.Zero) return "{\"ok\":false,\"greska\":\"u EzCAD-u nema polja sa brojačem (još se otvara?)\"}";
    }
    var b = new StringBuilder(64); IntPtr r;
    if (SendMessageTimeout(ezPolje, 0x000D, (IntPtr)64, b, 2, 400, out r) == IntPtr.Zero) return "{\"ok\":false,\"greska\":\"EzCAD trenutno ne odgovara\"}";
    string v = b.ToString(); long n;
    if (!long.TryParse(new string(v.Where(char.IsDigit).ToArray()), out n)) return "{\"ok\":false,\"greska\":" + J("ne mogu da pročitam broj: " + v) + "}";
    var t = new StringBuilder(512); GetWindowText(ezProzor, t, 512);
    string nas = t.ToString(), fajl;
    int i = nas.LastIndexOf('\\'); fajl = i >= 0 ? nas.Substring(i + 1) : nas;
    int z = fajl.IndexOf(']'); if (z >= 0) fajl = fajl.Substring(0, z);
    return "{\"ok\":true,\"total\":" + n + ",\"fajl\":" + J(fajl.Trim()) + ",\"vreme\":" + J(DateTime.Now.ToString("s")) + "}";
  }

  static void Log(string t) {
    string red = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + "  " + t;
    try { lock (zak) File.AppendAllText(Path.Combine(KOREN, "LOG", "most_" + DateTime.Now.ToString("yyyy-MM") + ".txt"), red + Environment.NewLine, Encoding.UTF8); } catch { }
  }
  static string J(string s) {
    var b = new StringBuilder("\"");
    foreach (char ch in s ?? "") { if (ch == '"' || ch == '\\') b.Append('\\').Append(ch); else if (ch < 32) b.Append("\\u").Append(((int)ch).ToString("x4")); else b.Append(ch); }
    return b.Append('"').ToString();
  }
  static void Posalji(HttpListenerResponse r, int kod, string telo) {
    r.StatusCode = kod; var b = Encoding.UTF8.GetBytes(telo);
    if (telo != "") r.ContentType = "application/json; charset=utf-8";
    r.ContentLength64 = b.Length; r.OutputStream.Write(b, 0, b.Length); r.OutputStream.Close();
  }
}
