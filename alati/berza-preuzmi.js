/* Preuzimanje cena sa Produktne berze Novi Sad (nscomex.com) – Vladimir 1.1.2027: „napraviš dugme Preuzmi nove podatke sa berze“.
   Čita poslednji nedeljni izveštaj (javna strana), iz opisa grafikona uzima prosečne cene po nedeljama i raspone ponude i tražnje.
   Pokreće ga GitHub (radnja „Cene sa berze“) svakih 6 sati; rezultat je berza.json u grani berza-podaci, a program ga učitava na dugme.
   Lokalno: node alati/berza-preuzmi.js [izlaz.json] */
const fs = require("fs");
const BAZA = "https://nscomex.com";
const UA = { "User-Agent": "Mozilla/5.0 (GreenHerd; cene sa berze)" };
const broj = s => parseFloat(String(s).replace(/\./g, "").replace(",", "."));
async function uzmi(u) { let r; try { r = await fetch(u, { headers: UA }) } catch (e) { throw new Error(u + " → " + (e.cause && e.cause.code || e.message)) } if (!r.ok) throw new Error(u + " → " + r.status); return r.text(); }
(async () => {
  const strane = await Promise.all([BAZA + "/", BAZA + "/podaci-iz-trgovanja/nedeljni-izvestaj/"].map(u => uzmi(u).catch(() => "")));
  const linkovi = [...new Map(strane.join(" ").match(/\/nedeljni-izvestaj\/\d+-[0-9-]+\/?/g)?.map(p => [+p.match(/\d+/)[0], p.replace(/\/?$/, "/")]) || []).entries()].sort((a, b) => b[0] - a[0]);
  if (!linkovi.length) throw new Error("nema linka na nedeljni izveštaj");
  let br, url, naslov, per, P = [];
  for (const [b, put] of linkovi.slice(0, 4)) {
    const h = await uzmi(BAZA + put).catch(() => ""); if (!h) continue;
    const L = [];
    for (const m of h.matchAll(/<figure>\s*<img[^>]*?alt="([^"]*)"[^>]*>\s*<figcaption>([\s\S]*?)<\/figcaption>/g)) {
      const alt = m[1], cap = m[2].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
      const mm = alt.match(/^([^.]+(?:,[^.]*)?)\.\s*Prosečne cene u din\/kg bez PDV-a\.\s*(.*)$/);
      if (!mm) continue;
      const cene = [...mm[2].matchAll(/(\d{1,2}\.\d{1,2}\.)\s*(\d+,\d+)/g)].map(x => [x[1], broj(x[2])]);
      if (!cene.length) continue;
      const pon = (cap.match(/Ponuda\s*([\d,]+\s*[–-]\s*[\d,]+)/) || [])[1] || "", tra = (cap.match(/Tražnja\s*([\d,]+\s*[–-]\s*[\d,]+)/) || [])[1] || "";
      L.push({ n: mm[1].trim(), cene, pon: pon.replace(/\s/g, ""), tra: tra.replace(/\s/g, "") });
    }
    if (L.length) { br = b; url = BAZA + put; P = L; naslov = ((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || "").replace(/<[^>]*>/g, "").trim(); per = (naslov.match(/(\d{1,2}[–-]\d{1,2}\.\s*\S+\s+\d{4})/) || [])[1] || ""; break }
  }
  if (!P.length) throw new Error("u poslednjim izveštajima nisu nađene cene");
  const out = { preuzeto: new Date().toISOString(), izvor: "Produktna berza Novi Sad – nedeljni izveštaj", izvestaj: { br, per, naslov, url }, pdv: 10, proizvodi: P };
  const f = process.argv[2] || "berza.json";
  fs.writeFileSync(f, JSON.stringify(out, null, 1));
  console.log("#" + br, per, P.map(p => p.n + " " + p.cene[p.cene.length - 1][1]).join(", "));
})().catch(e => { console.error("GREŠKA:", e.message); process.exit(1); });
