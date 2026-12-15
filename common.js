/* Shared helpers and data layer for both pages. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const BLANK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 10'%3E%3Crect width='10' height='10' fill='%232a211b'/%3E%3C/svg%3E";
const img = p => (typeof p === "string" && p.startsWith("data:image/")) ? esc(p) : BLANK;
const hasLoc = p => p && p.lat != null && p.lng != null;
const MAPPED = PUBS.filter(hasLoc);
const pubById = id => PUBS.find(p => p.id === id);
const drunkAt = l => DRUNK[Math.min(DRUNK.length, Math.max(1, Math.round(l || 1))) - 1];
const totalW = SCALES.reduce((t, c) => t + (WEIGHTS[c.key] ?? 1), 0) || 1;
const overall = s => SCALES.reduce((t, c) => t + (WEIGHTS[c.key] ?? 1) * Number(s[c.key] || 0), 0) / totalW;
const walkTo = p => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=walking`;
const ago = t => { const m = Math.round((Date.now() - new Date(t)) / 60000); return m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.round(m / 60) + " h ago"; };
const dist = (a, b) => { const R = 6371e3, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r; const h = Math.sin(dLa/2)**2 + Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dLo/2)**2; return 2 * R * Math.asin(Math.sqrt(h)); };

const LIVE = !!(SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase);
const sb = LIVE ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) {} } };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "x" + Date.now().toString(36) + Math.random().toString(36).slice(2));

const store = {
  async all(table) { if (!LIVE) return ls.get("gc_" + table) || []; const { data, error } = await sb.from(table).select("*"); if (error) throw error; return data; },
  async insert(table, row) {
    if (!LIVE) { const r = { id: uid(), created_at: new Date().toISOString(), ...row }; ls.set("gc_" + table, [...(ls.get("gc_" + table) || []), r]); return r; }
    const { data, error } = await sb.from(table).insert(row).select().single(); if (error) throw error; return data;
  },
  async update(table, id, patch) {
    if (!LIVE) { ls.set("gc_" + table, (ls.get("gc_" + table) || []).map(r => r.id === id ? { ...r, ...patch } : r)); return; }
    const { error } = await sb.from(table).update(patch).eq("id", id); if (error) throw error;
  },
  async remove(table, id) {
    if (!LIVE) { ls.set("gc_" + table, (ls.get("gc_" + table) || []).filter(r => r.id !== id)); return; }
    const { error } = await sb.from(table).delete().eq("id", id); if (error) throw error;
  },
  async saveScore(s) {
    if (!LIVE) { const all = (ls.get("gc_scores") || []).filter(x => !(x.drinker_id === s.drinker_id && x.pub_id === s.pub_id)); ls.set("gc_scores", [...all, { created_at: new Date().toISOString(), ...s }]); return; }
    const { error } = await sb.from("scores").upsert(s, { onConflict: "drinker_id,pub_id" }); if (error) throw error;
  },
  async load() {
    const [drinkers, scores, checkins] = await Promise.all([store.all("drinkers"), store.all("scores"), store.all("checkins").catch(() => [])]);
    checkins.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    return { drinkers, scores, checkins };
  },
  listen(cb) {
    if (LIVE) sb.channel("crawl-" + Math.random().toString(36).slice(2)).on("postgres_changes", { event: "*", schema: "public" }, () => { clearTimeout(store._t); store._t = setTimeout(cb, 300); }).subscribe();
    else window.addEventListener("storage", cb);
  }
};

/* Per-person stats used by both pages */
function personStats(d, checkins) {
  const mine = checkins.filter(c => c.drinker_id === d.id);
  const pints = mine.filter(c => c.kind === "pint").length, babies = mine.filter(c => c.kind === "baby").length;
  const last = mine[mine.length - 1];
  return { pints, babies, drinks: pints + babies, level: last ? last.level : null, mine };
}

/* Turn a database error into something readable on the night */
function whyFailed(e) {
  const m = String((e && (e.message || e.details || e.hint)) || e || "");
  if (/checkins/.test(m) && /(does not exist|schema cache|not find)/i.test(m)) return "The drinks table isn't set up yet. Run update-2.sql in Supabase.";
  if (/column/i.test(m) && /(does not exist|schema cache|not find)/i.test(m)) return "The database needs an update: " + m;
  if (/fetch|network/i.test(m)) return "No signal. Try again in a sec.";
  return "Couldn't save: " + (m || "unknown error");
}
