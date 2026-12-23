// Logika Pustaka yang murni (tanpa DOM, tanpa penyimpanan): masalah yang perlu perhatian, saring, urutkan, favorit, terakhir dibuka.
// Dipakai js/rts_ui.js dan diuji di tests/suite_pustaka.js. Tidak mengubah bentuk dokumen: favorit memakai bidang `tags` yang sudah ada
// di format dokumen & paket sinkron (jadi ikut pindah ke perangkat lain), "terakhir dibuka" hanya di keadaan app perangkat ini.
import { fold, DISC_OTHER } from "./rts.js"

export const FAV = "fav"
export const isFav = (d) => Array.isArray(d && d.tags) && d.tags.includes(FAV)
// salinan tags dengan/tanpa penanda favorit (tag lain dipertahankan)
export const withFav = (tags, on) => { const t = (Array.isArray(tags) ? tags : []).filter((x) => x !== FAV); if (on) t.push(FAV); return t }

const HAS_ORIG = new Set(["pdf", "docx", "xlsx"])
// nomor dokumen tanpa revisi/spasi/tanda baca, untuk mengenali nomor yang sama dengan beberapa revisi
export const docKey = (no) => fold(no).replace(/[\s._-]+rev[\s._-]*\w*$/i, "").replace(/[^a-z0-9]+/g, "")

/**
 * Masalah di pustaka, urut dari yang paling mengganggu pencarian:
 *  scan   PDF hasil pindai tanpa teks: tidak bisa dicari
 *  dup    nomor dokumen sama dengan beberapa revisi: pastikan yang berlaku
 *  orig   dokumen PDF/DOCX/XLSX tanpa berkas asli (mis. dari paket .json): tidak bisa dibuka halamannya
 *  disc   belum masuk disiplin mana pun
 * Kembalian: [{ id, ids: Set<docId>, n }] hanya untuk masalah yang ada.
 */
export function libIssues(docs, hasFile = () => true) {
  const all = docs || [], out = []
  const add = (id, list) => { if (list.length) out.push({ id, ids: new Set(list.map((d) => d.id)), n: list.length }) }
  add("scan", all.filter((d) => d.warn === "scan"))
  const byNo = new Map()
  for (const d of all) { const k = docKey(d.docNo); if (!k) continue; if (!byNo.has(k)) byNo.set(k, []); byNo.get(k).push(d) }
  const dups = [...byNo.values()].filter((g) => g.length > 1)
  if (dups.length) out.push({ id: "dup", ids: new Set(dups.flat().map((d) => d.id)), n: dups.length, groups: dups.map((g) => g.map((d) => d.id)) })
  add("orig", all.filter((d) => HAS_ORIG.has(d.type) && !hasFile(d.id)))
  add("disc", all.filter((d) => (d.disc || DISC_OTHER) === DISC_OTHER))
  return out
}

// saring bebas: semua kata harus ada di nomor, judul, nama berkas, atau revisi
export function libMatch(d, q) {
  const words = fold(q).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const hay = fold(`${d.docNo} ${d.title || ""} ${d.fileName || ""} rev${d.rev || ""} rev.${d.rev || ""}`)
  return words.every((w) => hay.includes(w))
}

export const SORTS = ["no", "title", "new", "size"]
// pembanding untuk urutan di dalam kelompok; title = judul tampilan (fungsi), seri → nomor dokumen
export function libCmp(mode, title = (d) => d.title || "") {
  const byNo = (a, b) => fold(a.docNo).localeCompare(fold(b.docNo)) || String(a.rev || "").localeCompare(String(b.rev || ""), undefined, { numeric: true })
  if (mode === "title") return (a, b) => fold(title(a) || a.docNo).localeCompare(fold(title(b) || b.docNo)) || byNo(a, b)
  if (mode === "new") return (a, b) => (b.addedAt || 0) - (a.addedAt || 0) || byNo(a, b)
  if (mode === "size") return (a, b) => (b.size || 0) - (a.size || 0) || byNo(a, b)
  return byNo
}

// dokumen terakhir dibuka (seen: { id: waktu }), terbaru dulu, hanya yang masih ada
export function recentDocs(docs, seen, n = 6) {
  const s = seen || {}
  return (docs || []).filter((d) => s[d.id] > 0).sort((a, b) => s[b.id] - s[a.id]).slice(0, n)
}
// buang catatan "terakhir dibuka" untuk dokumen yang sudah tidak ada dan batasi jumlahnya
export function pruneSeen(seen, docs, max = 40) {
  const ids = new Set((docs || []).map((d) => d.id))
  return Object.fromEntries(Object.entries(seen || {}).filter(([id, t]) => ids.has(id) && t > 0).sort((a, b) => b[1] - a[1]).slice(0, max))
}

// "2 jam lalu" / "kemarin" / tanggal: waktu relatif singkat dua bahasa
export function ago(t, now = Date.now(), L = (id) => id) {
  const m = Math.max(0, Math.round((now - t) / 60000))
  if (m < 1) return L("baru saja", "just now")
  if (m < 60) return L(`${m} menit lalu`, `${m} min ago`)
  const h = Math.round(m / 60)
  if (h < 24) return L(`${h} jam lalu`, `${h} h ago`)
  const d = Math.round(h / 24)
  if (d === 1) return L("kemarin", "yesterday")
  if (d < 7) return L(`${d} hari lalu`, `${d} days ago`)
  return new Date(t).toLocaleDateString(L("id-ID", "en-GB"), { day: "numeric", month: "short" })
}

// ---------------------------------------------------------------- ikon disiplin
// Ikon dipilih dari nama disiplin (Indonesia/Inggris) lalu dari kode pada nomor dokumen. Disiplin tambahan pengguna hanya menyimpan
// nama & kode, jadi ikon selalu diturunkan (tidak ada bidang baru di penyimpanan atau paket sinkron). Urutan aturan = prioritas.
const DISC_ICONS = [
  ["found", /\b(civil|sipil)/, ["civ", "ci", "cvl"]],
  ["frame", /\b(struct|struktur|steel)/, ["str", "st", "sts", "stl"]],
  ["pipeline", /\b(pipeline|pipa ?salur|flow ?line|jalur pipa)/, ["pl", "ppl", "plf", "fl"]],
  ["piping", /\b(piping|perpipaan|pipa)/, ["pip", "pp", "pi", "ppg"]],
  ["process", /\b(process|proses|chemical|kimia|facilit)/, ["prs", "pcs", "pro", "pr", "chm"]],
  ["cog", /\b(mech|mekan|static equip|rotat|equipment|peralatan)/, ["mec", "mek", "me", "mch", "mc", "rot", "eq"]],
  ["elec", /\b(elect|elekt|listrik|power)/, ["el", "ele", "elc", "elk", "ee", "pwr", "e"]],
  ["gauge", /\b(instr|control|kontrol|automat|otomasi)/, ["in", "ins", "inst", "ic", "ica", "i"]],
  ["shield", /\b(hse|k3|safety|keselamatan|security|keamanan)/, ["hse", "hs", "sf", "k3", "sec"]],
  ["flame", /\b(fire|kebakaran|pemadam)/, ["fp", "fpr", "fps"]],
  ["signal", /\b(telecom|telekom|communication|komunikasi|telco)/, ["tc", "tel", "tlc", "com"]],
  ["building", /\b(archit|arsitek|building|gedung|bangunan)/, ["ar", "arc", "ach", "bld"]],
  ["soil", /\b(geotech|geoteknik|soil|tanah)/, ["geo", "gt", "gtk"]],
  ["brush", /\b(coat\w*|paint\w*|cat|corros\w*|korosi|cathodic)\b/, ["cp", "ct", "cor", "crs"]],
  ["leaf", /\b(environ|lingkungan)/, ["env", "lh"]],
  ["compass", /\b(survey|survei|geomat|pemetaan)/, ["sv", "sur", "svy"]],
  ["tank", /\b(tank|tangki)/, ["tk", "tnk"]],
  ["check", /\b(quality|qa|qc|qaqc|inspect\w*|inspeksi)\b/, ["qa", "qc", "qaqc"]],
  ["drain", /\b(drain|hydraul|hidrolik|water|air bersih)/, ["dr", "wtr"]],
]
/** Nama ikon (js/icons.js) untuk disiplin { id, lab, sub, name, codes }: nama dulu, lalu kode; "Lainnya" = map, tak dikenal = kisi. */
export function discIcon(d) {
  if (!d) return "group"
  if (d.id === DISC_OTHER) return "project"
  const name = fold([...(Array.isArray(d.lab) ? d.lab : []), d.name || "", Array.isArray(d.sub) && !d.custom ? d.sub.join(" ") : ""].join(" "))
  for (const [ic, re] of DISC_ICONS) if (re.test(name)) return ic
  const codes = (Array.isArray(d.codes) ? d.codes : []).map((c) => fold(c))
  for (const [ic, , cs] of DISC_ICONS) if (codes.some((c) => cs.includes(c))) return ic
  return "group"
}
