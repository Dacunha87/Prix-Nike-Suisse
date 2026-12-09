// Fonction Vercel : cherche une paire sur Nike Suisse et renvoie les prix en CHF.
// Usage : /api/nike?q=IQ5492-001   (ou un nom : /api/nike?q=air%20jordan%201%20mid)
// Source : le flux produit utilisé par le site nike.com/ch (non officiel, peut changer ou bloquer).

const CHANNEL = "d9a5bc42-4b9c-4976-858a-f159cf99c647";

function feedUrl(q) {
  const inner = "/product_feed/rollup_threads/v2?filter=marketplace(CH)&filter=language(fr)&filter=employeePrice(true)&searchTerms=" + encodeURIComponent(q) +
    "&anchor=0&consumerChannelId=" + CHANNEL + "&count=12";
  const anon = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
  return "https://api.nike.com/cic/browse/v2?queryid=products&anonymousId=" + anon + "&country=ch&endpoint=" + encodeURIComponent(inner);
}

function collect(node, out, depth = 0) {
  if (!node || typeof node !== "object" || depth > 12) return;
  if (Array.isArray(node)) { node.forEach((n) => collect(n, out, depth + 1)); return; }
  const p = node.price;
  if (node.title && p && typeof p === "object" && (p.currentPrice != null || p.fullPrice != null)) {
    out.push({
      title: String(node.title).slice(0, 120),
      subtitle: node.subtitle ? String(node.subtitle).slice(0, 120) : "",
      color: node.colorDescription ? String(node.colorDescription).slice(0, 120) : "",
      currency: p.currency || "CHF",
      fullPrice: p.fullPrice != null ? Number(p.fullPrice) : null,
      currentPrice: p.currentPrice != null ? Number(p.currentPrice) : null,
      url: node.pdpUrl && node.pdpUrl.url ? String(node.pdpUrl.url) : null,
    });
  }
  Object.values(node).forEach((n) => collect(n, out, depth + 1));
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  const q = String((req.query && req.query.q) || "").trim().slice(0, 80);
  if (q.length < 3) { res.status(400).json({ error: "Paramètre q manquant (nom ou code produit)." }); return; }
  const url = feedUrl(q);
  try {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; JordanVault/1.0)", accept: "application/json", "accept-language": "fr-CH" } });
    if (!r.ok) { res.status(502).json({ error: "Nike a répondu " + r.status + ". Le flux a peut-être changé ou bloqué la requête." }); return; }
    const json = await r.json();
    const items = [];
    collect(json, items);
    const seen = new Set();
    const results = items.filter((i) => { const k = i.title + i.color + i.fullPrice; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 12)
      .map((i) => Object.assign({}, i, { url: i.url ? i.url.replace("{countryLang}", "https://www.nike.com/ch/fr") : null }));
    res.status(200).json({ query: q, source: "nike.com/ch", count: results.length, results });
  } catch (e) {
    res.status(500).json({ error: "Lecture impossible : " + (e && e.message ? e.message : "erreur") });
  }
};
