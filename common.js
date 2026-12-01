// Shared helpers for index.html and admin.html
const CFG = window.MV_CONFIG || {};
const HAS_DB = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const no = d => "#" + String(d).padStart(4, "0");
// Pixel sprite by National Dex number (PokeAPI's sprite mirror on GitHub, covers #1–#1025)
const SPRITE = d => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${d}.png`;
const spriteImg = (d, cls = "spr") => d ? `<img class="${cls}" src="${SPRITE(d)}" alt="" loading="lazy" decoding="async" width="96" height="96" onerror="this.style.visibility='hidden'">` : "";
const GEN = ["", "第 1 代・關都", "第 2 代・城都", "第 3 代・豐緣", "第 4 代・神奧", "第 5 代・合眾", "第 6 代・卡洛斯", "第 7 代・阿羅拉", "第 8 代・伽勒爾", "第 9 代・帕底亞"];

function rest(path, opts = {}) {
  return fetch(CFG.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + path, {
    ...opts,
    headers: {
      apikey: CFG.SUPABASE_ANON_KEY,
      Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
      ...(opts.headers || {})
    }
  });
}

// Scenes come from Supabase when configured (so approved suggestions show up at once), else from data.json.
async function loadScenes() {
  if (HAS_DB) {
    try {
      const r = await rest("scenes?select=data&order=sec");
      if (r.ok) {
        const rows = await r.json();
        if (rows.length) return rows.map(x => x.data);
      }
    } catch (e) { /* fall back */ }
  }
  return fetch("data.json").then(r => r.json());
}

let NAMES = [], BY_NAME = new Map(), BY_DEX = new Map();
async function loadNames() {
  NAMES = await fetch("names.json").then(r => r.json());
  NAMES.forEach(([dex, name, gen, en]) => {
    const o = { dex, name, gen, en };
    BY_NAME.set(name, o); BY_DEX.set(dex, o); BY_NAME.set(en, o);
  });
}
// "皮卡丘" / "25" / "#0025" / "pikachu" -> species, or null
function lookup(s) {
  s = String(s).trim().replace(/^#/, "");
  if (/^\d+$/.test(s)) return BY_DEX.get(Number(s)) || null;
  return BY_NAME.get(s) || BY_NAME.get(s.toLowerCase()) || null;
}
// split "皮卡丘、伊布, 小火龍 傑尼龜" into names
const splitNames = s => String(s).split(/[、,，\s\/]+/).map(x => x.trim()).filter(Boolean);
// Like splitNames, but keeps a location in brackets with its name: "皮卡丘（右下 海報）、伊布" -> ["皮卡丘（右下 海報）", "伊布"]
function splitEntries(str) {
  const out = []; let cur = "", depth = 0;
  for (const ch of String(str)) {
    if ("（(".includes(ch)) depth++;
    if ("）)".includes(ch)) depth = Math.max(0, depth - 1);
    if (depth === 0 && /[、,，\s\/]/.test(ch)) { if (cur.trim()) out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
// "皮卡丘（海報）" -> { name: "皮卡丘", where: "海報" }
function parseEntry(t) {
  const m = String(t).trim().match(/^(.+?)\s*[（(]\s*(.*?)\s*[）)]$/);
  return m ? { name: m[1].trim(), where: m[2] } : { name: String(t).trim(), where: "" };
}
