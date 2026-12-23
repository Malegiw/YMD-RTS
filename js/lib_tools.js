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
