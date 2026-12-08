const FAV = "★ Favoris", INFO = "📊 Infos";
const TOTAL_SOURCES = Object.values(FEEDS).reduce((n, a) => n + a.length, 0);

/* ============ CONFIG ============ */
const RSS2JSON = "https://api.rss2json.com/v1/api.json?rss_url=";
const PROXIES = [u => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u), u => "https://corsproxy.io/?url=" + encodeURIComponent(u)];
const TTL = 8 * 60 * 1000, MAX_PER_FEED = 40, PAGE = 48, CONC = 6;
const CITIES = [
  { n: "Paris", la: 48.85, lo: 2.35, tz: "Europe/Paris" }, { n: "Londres", la: 51.51, lo: -0.13, tz: "Europe/London" },
  { n: "New York", la: 40.71, lo: -74.0, tz: "America/New_York" }, { n: "Los Angeles", la: 34.05, lo: -118.24, tz: "America/Los_Angeles" },
  { n: "São Paulo", la: -23.55, lo: -46.63, tz: "America/Sao_Paulo" }, { n: "Dakar", la: 14.69, lo: -17.45, tz: "Africa/Dakar" },
  { n: "Moscou", la: 55.75, lo: 37.62, tz: "Europe/Moscow" }, { n: "Dubaï", la: 25.2, lo: 55.27, tz: "Asia/Dubai" },
  { n: "Pékin", la: 39.9, lo: 116.4, tz: "Asia/Shanghai" }, { n: "Tokyo", la: 35.68, lo: 139.69, tz: "Asia/Tokyo" },
  { n: "Sydney", la: -33.87, lo: 151.21, tz: "Australia/Sydney" }, { n: "Johannesburg", la: -26.2, lo: 28.05, tz: "Africa/Johannesburg" }
];
const ACCENTS = [["#e8590c", "#d6285a"], ["#3b82f6", "#8b5cf6"], ["#10b981", "#06b6d4"], ["#ef4444", "#f59e0b"], ["#ec4899", "#8b5cf6"], ["#94a3b8", "#e2e8f0"]];

/* ============ HELPERS ============ */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const strip = h => { try { return (new DOMParser().parseFromString(h || "", "text/html").body.textContent || "").replace(/\s+/g, " ").trim(); } catch (e) { return ""; } };
const safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "#";
const https = u => (u || "").replace(/^http:\/\//i, "https://");
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const ssGet = k => { try { const v = JSON.parse(sessionStorage.getItem(k)); if (v && Date.now() - v.t < TTL) return v.d; } catch (e) {} return null; };
const ssSet = (k, d) => { try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch (e) {} };
const parseDate = s => {
  if (!s) return 0;
  if (/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(s)) return Date.parse(s.replace(" ", "T") + "Z") || 0;
  const t = Date.parse(s); return t > Date.now() + 36e5 ? 0 : (t || 0);
};
const firstImg = h => { const m = /<img[^>]+src=["']([^"']+)["']/i.exec(h || ""); return m ? m[1] : ""; };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
const fav16 = h => h && h !== "news.google.com" ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&sz=32` : "";
const withTO = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("timeout")), ms))]);
function ago(t) {
  if (!t) return "";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "à l'instant";
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${h} h`;
  return `il y a ${Math.round(h / 24)} j`;
}
const normT = t => t.toLowerCase().replace(/[^a-z0-9\u00c0-\uffff]+/g, "").slice(0, 46);
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200); }

/* ============ STATE ============ */
let current = lsGet("tn:tab", "À la une");
if (current !== FAV && current !== INFO && !FEEDS[current]) current = "À la une";
if (current === INFO && matchMedia("(min-width:1100px)").matches) current = "À la une";
