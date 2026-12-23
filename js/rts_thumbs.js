// Sampul dokumen: halaman pertama PDF asli digambar kecil (pdf.js, js/vendor) menjadi JPEG dan disimpan di IndexedDB tersendiri "ymd-rts-thumbs".
// Database dokumen ("ymd-rts-app") tidak disentuh dan formatnya tidak berubah; sampul hanya turunan yang bisa dibuat ulang kapan saja.
// Satu sampul dibuat dalam satu waktu (antrean), hanya untuk dokumen yang sedang terlihat di layar.
import { loadPdfjs } from "./rts_store.js"

const DB = "ymd-rts-thumbs", VER = 1, ST = "t"
export const THUMB_W = 240                       // lebar sampul (px gambar); tampil ≤ 120 px CSS → tajam di layar Retina
let dbp = null
function db() {
  if (dbp) return dbp
  dbp = new Promise((res, rej) => {
    if (!self.indexedDB) return rej(new Error("IndexedDB tidak tersedia"))
    const r = indexedDB.open(DB, VER)
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(ST)) r.result.createObjectStore(ST, { keyPath: "id" }) }
    r.onsuccess = () => res(r.result)
    r.onerror = () => rej(r.error || new Error("IndexedDB gagal dibuka"))
  })
  dbp.catch(() => { dbp = null })
  return dbp
}
const run = async (mode, fn) => {
  const d = await db()
  return new Promise((res, rej) => {
    const t = d.transaction(ST, mode), r = fn(t.objectStore(ST))
    t.oncomplete = () => res(r ? r.result : undefined)
    t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error("transaksi dibatalkan"))
  })
}

/** Sampul tersimpan untuk dokumen `id` dengan tanda `sig` (ukuran + waktu berkas asli); tanda lain = basi → null. */
export async function getThumb(id, sig) {
  try { const r = await run("readonly", (s) => s.get(id)); return r && r.sig === sig && r.blob ? r.blob : null } catch (e) { return null }
}
export const putThumb = (id, sig, blob) => run("readwrite", (s) => s.put({ id, sig, blob, at: Date.now() }))
export const delThumb = (id) => run("readwrite", (s) => s.delete(id))
/** Buang sampul dokumen yang sudah tidak ada. */
export async function pruneThumbs(keep) {
  try {
    const ids = await run("readonly", (s) => s.getAllKeys())
    const gone = (ids || []).filter((id) => !keep.has(id))
    if (gone.length) await run("readwrite", (s) => { gone.forEach((id) => s.delete(id)) })
    return gone.length
  } catch (e) { return 0 }
}

/** Gambar halaman pertama PDF (Blob) menjadi JPEG selebar THUMB_W. */
export async function renderThumb(pdfBlob, w = THUMB_W) {
  const lib = await loadPdfjs()
  const doc = await lib.getDocument({ data: new Uint8Array(await pdfBlob.arrayBuffer()), isEvalSupported: false, useSystemFonts: true }).promise
  try {
    const pg = await doc.getPage(1)
    const v0 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: w / v0.width })
    const cv = document.createElement("canvas"); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height)
    const cx = cv.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height)
    await pg.render({ canvasContext: cx, viewport: vp }).promise
    pg.cleanup()
    return await new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("sampul gagal dibuat"))), "image/jpeg", 0.82))
  } finally { await doc.destroy() }
}

// antrean: satu sampul dibuat dalam satu waktu; url objek disimpan selama app terbuka
const urls = new Map()                           // id → { sig, url }
let chain = Promise.resolve()
/**
 * URL sampul untuk dokumen: dari memori, dari IndexedDB, atau dibuat dari berkas asli (getBlob() → Blob PDF).
 * null bila tidak ada berkas asli atau gagal (mis. PDF rusak). alive() = false → lewati (elemen sudah lepas dari halaman).
 */
export function thumbUrl(id, sig, getBlob, alive = () => true) {
  const m = urls.get(id)
  if (m && m.sig === sig) return Promise.resolve(m.url)
  const job = chain.then(async () => {
    const m2 = urls.get(id); if (m2 && m2.sig === sig) return m2.url
    if (!alive()) return null
    let b = await getThumb(id, sig)
    if (!b) {
      const src = await getBlob(); if (!src) return null
      b = await renderThumb(src)
      await putThumb(id, sig, b).catch(() => null)
    }
    if (m2) URL.revokeObjectURL(m2.url)
    const url = URL.createObjectURL(b); urls.set(id, { sig, url })
    return url
  }).catch(() => null)
  chain = job.then(() => null, () => null)
  return job
}
export const thumbCached = (id, sig) => { const m = urls.get(id); return m && m.sig === sig ? m.url : null }
