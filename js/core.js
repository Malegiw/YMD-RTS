// Inti kecil YMD-RTS: bahasa L(id, en), format angka, cap waktu & hak cipta laporan. Fungsi murni tanpa DOM.
export const lang = { cur: "id" }
export const L = (id, en) => (lang.cur === "en" ? (en ?? id) : id)

export function nf(x, d = 2) {
  if (x === Infinity) return "∞"
  if (x === -Infinity) return "−∞"
  if (x == null || Number.isNaN(x)) return "–"
  const s = (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d)
  return s === "-0" || /^-0\.0*$/.test(s) ? s.slice(1) : s
}

// Tanggal dan jam untuk hak cipta laporan: DD/MM/YYYY - HH:MM
export function stamp(d = new Date()) {
  const p = (x) => String(x).padStart(2, "0")
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} - ${p(d.getHours())}:${p(d.getMinutes())}`
}
export const AUTHOR = "Yan Malegi Diardi"
export const APP = "Code Finding"                                // nama app di laporan & berkas ekspor (repo: YMD-RTS)
export const copyright = (d) => `© ${AUTHOR} (${stamp(d)})`
