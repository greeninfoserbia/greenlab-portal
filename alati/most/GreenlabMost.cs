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
using System.Windows.Automation;

class GreenlabMost {
  const string VERZIJA = "1.0 (22.12.2026)";
  const int PORT = 17017;
  static string KOREN = @"C:\GREENLAB MARKICE";
  static readonly string[] PODFOLDERI = { "EZCAD KALUPI", "TABELE ZA STAMPU", @"REZERVA\KALUPI", @"REZERVA\TABELE", "PRIPREMLJENI", "ODSTAMPANO", "MATRICE", "RADNI LIST", "BAZA BROJEVA", "LOG" };
  static readonly string[] DOZVOLJENI = { "https://greeninfoserbia.github.io", "http://gl.test", "http://localhost:8080" };
  static bool SIM = false;
  static string TABELE = null; // tabele=C:\Markice – folder iz koga EzCAD već čita (dok se kalupi ne prevežu na C:\GREENLAB MARKICE\TABELE ZA STAMPU)
  static string FolderTabela() { return string.IsNullOrEmpty(TABELE) ? Path.Combine(KOREN, "TABELE ZA STAMPU") : TABELE; }
  static long simTotal = 0;
  static readonly object zak = new object();

  static void Main(string[] args) {
    foreach (var a0 in args) {
      string a = a0.TrimStart('/', '-');
      if (a.Equals("sim", StringComparison.OrdinalIgnoreCase)) SIM = true;
      else if (a.StartsWith("koren=", StringComparison.OrdinalIgnoreCase)) KOREN = a.Substring(6).Trim('"');
      else if (a.StartsWith("tabele=", StringComparison.OrdinalIgnoreCase)) TABELE = a.Substring(7).Trim('"');
      else if (a.StartsWith("kalupi=", StringComparison.OrdinalIgnoreCase)) KALUPI = a.Substring(7).Trim('"');
      else if (a.StartsWith("izvestaj=", StringComparison.OrdinalIgnoreCase)) IZVESTAJ = a.Substring(9).Trim('"');
    }
    Console.OutputEncoding = Encoding.UTF8;
    Console.Title = "Greenlab MOST" + (SIM ? " – PROBA (simulator)" : "");
    try { foreach (var p in PODFOLDERI) Directory.CreateDirectory(Path.Combine(KOREN, p)); }
    catch (Exception e) { Console.WriteLine("Ne mogu da napravim folder " + KOREN + ": " + e.Message); }
    var l = new HttpListener();
    l.Prefixes.Add("http://localhost:" + PORT + "/");
    l.Prefixes.Add("http://127.0.0.1:" + PORT + "/");
    try { l.Start(); }
    catch (Exception e) { Console.WriteLine("MOST se ne pokreće (port " + PORT + " zauzet? da li je već pokrenut?): " + e.Message); Thread.Sleep(8000); return; }
    Log("pokrenut " + VERZIJA + (SIM ? " SIMULATOR" : "") + ", folder " + KOREN);
    Console.WriteLine("Greenlab MOST " + VERZIJA + (SIM ? "  *** PROBA – simulator lasera ***" : ""));
    Console.WriteLine("Folder: " + KOREN);
    Console.WriteLine("Tabele za laser idu u: " + FolderTabela());
    Console.WriteLine("Kalupi: " + FolderKalupa());
    try { var d = Dijagnostika(); int g = d.Split(new[] { "\"stanje\":\"greska\"" }, StringSplitOptions.None).Length - 1; Log("DIJAGNOSTIKA pri pokretanju: " + (g == 0 ? "sve u redu" : g + " grešaka – otvorite 🩺 u aplikaciji")); } catch (Exception e) { Log("dijagnostika: " + e.Message); }
    Console.WriteLine("Radi. Ovaj prozor može da bude umanjen – NE zatvarajte ga dok se štampa.");
    while (true) {
      HttpListenerContext c;
      try { c = l.GetContext(); } catch { continue; }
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
  static void Upisi(HttpListenerRequest q, HttpListenerResponse r) {
    string ime = q.QueryString["ime"] ?? "";
    if (ime == "" || ime.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0 || ime.Contains("..") ||
        !(ime.EndsWith(".xls", StringComparison.OrdinalIgnoreCase) || ime.EndsWith(".xlsx", StringComparison.OrdinalIgnoreCase))) {
      Posalji(r, 400, "{\"ok\":false,\"greska\":\"neispravno ime fajla\"}"); return;
    }
    byte[] pod; using (var ms = new MemoryStream()) { q.InputStream.CopyTo(ms); pod = ms.ToArray(); }
    if (pod.Length < 100 || pod.Length > 50 * 1024 * 1024) { Posalji(r, 400, "{\"ok\":false,\"greska\":\"prazan ili prevelik fajl\"}"); return; }
    string cilj = Path.Combine(FolderTabela(), ime);
    string rez = null;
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
    }
    PamtiUpis(ime, Sha(pod));
    string opis = q.QueryString["opis"] ?? "";
    Log("UPISANO " + ime + " (" + pod.Length + " B)" + (opis != "" ? " · " + opis : "") + (rez != null ? " · rezerva " + Path.GetFileName(rez) : ""));
    Posalji(r, 200, "{\"ok\":true,\"putanja\":" + J(cilj) + ",\"rezerva\":" + J(rez ?? "") + ",\"bajtova\":" + pod.Length + "}");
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

  // brojač iz EzCAD-a: polje „Total num“ (AutomationId 17005) u glavnom prozoru; čita se, ništa se ne menja
  static string Brojac() {
    if (SIM) { long t; lock (zak) t = simTotal; return "{\"ok\":true,\"total\":" + t + ",\"fajl\":\"SIMULATOR.ezd\",\"vreme\":" + J(DateTime.Now.ToString("s")) + "}"; }
    try {
      var pr = Process.GetProcesses().Where(p => p.ProcessName.IndexOf("ezcad", StringComparison.OrdinalIgnoreCase) >= 0 && p.MainWindowHandle != IntPtr.Zero).FirstOrDefault();
      if (pr == null) return "{\"ok\":false,\"greska\":\"EzCAD nije pokrenut\"}";
      var w = AutomationElement.FromHandle(pr.MainWindowHandle);
      var el = w.FindFirst(TreeScope.Descendants, new PropertyCondition(AutomationElement.AutomationIdProperty, "17005"));
      if (el == null) return "{\"ok\":false,\"greska\":\"u EzCAD-u nema polja Total num\"}";
      string v = "";
      object vp; if (el.TryGetCurrentPattern(ValuePattern.Pattern, out vp)) v = ((ValuePattern)vp).Current.Value;
      if (string.IsNullOrWhiteSpace(v)) v = el.Current.Name;
      long n; if (!long.TryParse(new string((v ?? "").Where(char.IsDigit).ToArray()), out n)) return "{\"ok\":false,\"greska\":" + J("ne mogu da pročitam broj: " + v) + "}";
      string nas = pr.MainWindowTitle ?? "", fajl = "";
      int i = nas.LastIndexOf('\\'); fajl = i >= 0 ? nas.Substring(i + 1) : nas;
      int z = fajl.IndexOf(']'); if (z >= 0) fajl = fajl.Substring(0, z);
      return "{\"ok\":true,\"total\":" + n + ",\"fajl\":" + J(fajl.Trim()) + ",\"vreme\":" + J(DateTime.Now.ToString("s")) + "}";
    } catch (Exception e) { return "{\"ok\":false,\"greska\":" + J(e.Message) + "}"; }
  }

  static void Log(string t) {
    string red = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + "  " + t;
    try { lock (zak) File.AppendAllText(Path.Combine(KOREN, "LOG", "most_" + DateTime.Now.ToString("yyyy-MM") + ".txt"), red + Environment.NewLine, Encoding.UTF8); } catch { }
    Console.WriteLine(red);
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
