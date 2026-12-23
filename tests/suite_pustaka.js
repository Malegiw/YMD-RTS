// Kelompok uji Pustaka (dokumen fiktif): masalah yang perlu perhatian, saring, urutkan, favorit (bidang tags), terakhir dibuka,
// dan sampul halaman pertama PDF (js/rts_thumbs.js, IndexedDB "ymd-rts-thumbs"). Catatan sampul uji dihapus lagi di akhir; localStorage tidak disentuh.
import { libIssues, libMatch, libCmp, recentDocs, pruneSeen, isFav, withFav, docKey, ago, FAV, discIcon } from "../js/lib_tools.js"
import { DISCS, makeDisc } from "../js/rts.js"
import { icoName } from "../js/icons.js"
import { getThumb, putThumb, delThumb, pruneThumbs, renderThumb, thumbUrl } from "../js/rts_thumbs.js"
import { reportPdf } from "../js/pdf.js"
import { reportOf } from "../js/ui.js"

export async function run({ check }) {
  const truthy = (name, cond, msg) => check(name, cond ? [] : [msg || "gagal"])
  const D = (id, docNo, o = {}) => ({ id, docNo, title: "", rev: "", type: "pdf", disc: "civil", cat: "spec", size: 1000, addedAt: 0, tags: [], ...o })
  const docs = [
    D("a", "PHR-CIV-SP-900101", { rev: "0", title: "Spesifikasi Beton Struktur", addedAt: 10, size: 5000 }),
    D("b", "PHR-CIV-SP-900101", { rev: "1", type: "txt", title: "Spesifikasi Beton Struktur", addedAt: 30, size: 100 }),
    D("c", "PHR-CIV-PRC-900202", { rev: "1", title: "Prosedur Pemadatan Timbunan", addedAt: 20, cat: "proc", size: 9000 }),
    D("d", "PHR-CIV-SP-900505", { warn: "scan", title: "Pindaian" }),
    D("e", "PHR-MEC-SP-900404", { disc: "other", title: "Mechanical Piping" }),
    D("f", "Catatan-lapangan", { type: "txt", disc: "other", cat: "other", title: "Catatan lapangan" }),
  ]
  const hasFile = (id) => id !== "e"                                  // dokumen e: PDF dari paket .json, tanpa berkas asli
  const iss = libIssues(docs, hasFile), by = Object.fromEntries(iss.map((x) => [x.id, x]))
  truthy("perlu perhatian: urutan scan → revisi ganda → tanpa berkas asli → belum berdisiplin", iss.map((x) => x.id).join() === "scan,dup,orig,disc", iss.map((x) => x.id).join())
  truthy("perlu perhatian: scan 1 (d), revisi ganda 1 nomor (a+b)", by.scan.n === 1 && by.scan.ids.has("d") && by.dup.n === 1 && by.dup.ids.has("a") && by.dup.ids.has("b") && by.dup.ids.size === 2)
  truthy("perlu perhatian: tanpa berkas asli hanya PDF/DOCX/XLSX (e), bukan TXT", by.orig.n === 1 && by.orig.ids.has("e") && !by.orig.ids.has("b") && !by.orig.ids.has("f"))
  truthy("perlu perhatian: belum berdisiplin = disiplin Lainnya (e, f)", by.disc.n === 2 && by.disc.ids.has("e") && by.disc.ids.has("f"))
  truthy("perlu perhatian: pustaka bersih → tidak ada kotak", libIssues([docs[2]], () => true).length === 0 && libIssues([], () => true).length === 0)
  truthy("nomor dokumen dikenali sama walau beda tanda baca / akhiran revisi", docKey("PHR-CIV-SP-900101") === docKey("phr civ sp 900101") && docKey("PHR-CIV-SP-900101 Rev.2") === docKey("PHR-CIV-SP-900101") && docKey("PHR-CIV-SP-900102") !== docKey("PHR-CIV-SP-900101"))

  truthy("saring: semua kata harus cocok (nomor, judul, revisi), tanpa peka huruf/aksen", libMatch(docs[2], "pemadatan 900202") && libMatch(docs[0], "beton rev0") && !libMatch(docs[0], "beton 900202") && libMatch(docs[0], "  ") && libMatch(docs[4], "MÉCHANICAL"))
  const order = (m) => docs.slice().sort(libCmp(m, (d) => d.title)).map((d) => d.id).join("")
  truthy("urut nomor: nomor lalu revisi (Rev.0 sebelum Rev.1)", order("no") === "fcabde", order("no"))
  truthy("urut judul, terbaru diimpor, ukuran terbesar", order("title") === "fedcab" && order("new").startsWith("bca") && order("size").startsWith("ca"), `${order("title")} ${order("new")} ${order("size")}`)

  truthy("favorit: tags lain dipertahankan, tidak ganda", isFav({ tags: [FAV] }) && !isFav({}) && withFav(["x"], true).join() === "x,fav" && withFav(["x", "fav"], true).join() === "x,fav" && withFav(["fav", "x"], false).join() === "x" && withFav(undefined, true).join() === "fav")
  const seen = { c: 300, a: 100, gone: 999, b: 0 }
  truthy("terakhir dibuka: terbaru dulu, hanya dokumen yang masih ada", recentDocs(docs, seen).map((d) => d.id).join() === "c,a" && recentDocs(docs, {}).length === 0)
  const ps = pruneSeen(seen, docs, 1)
  truthy("terakhir dibuka: catatan dokumen terhapus dibuang dan dibatasi", Object.keys(ps).join() === "c")
  const now = Date.UTC(2026, 11, 23, 12), Lid = (id) => id, Len = (id, en) => en
  truthy("waktu relatif dua bahasa", ago(now - 20000, now, Lid) === "baru saja" && ago(now - 5 * 60000, now, Lid) === "5 menit lalu" && ago(now - 3 * 3600000, now, Len) === "3 h ago" && ago(now - 26 * 3600000, now, Lid) === "kemarin")

  // ikon disiplin: dari nama (ID/EN) lalu kode; semua nama ikon ada di set ikon
  const di = (name, codes = []) => discIcon(makeDisc({ name, codes }))
  const pairs = [["Mechanical", "cog"], ["Mekanikal", "cog"], ["Process", "process"], ["Proses", "process"], ["Piping", "piping"], ["Perpipaan", "piping"], ["Pipeline", "pipeline"], ["Pipa salur", "pipeline"],
    ["Electrical", "elec"], ["Listrik", "elec"], ["Instrumentation", "gauge"], ["Instrument & Control", "gauge"], ["Structural", "frame"], ["Struktur baja", "frame"], ["HSE", "shield"], ["Fire Protection", "flame"],
    ["Telecommunication", "signal"], ["Architecture", "building"], ["Geotechnical", "soil"], ["Coating", "brush"], ["Corrosion", "brush"], ["Environment", "leaf"], ["Survey", "compass"], ["Tankage", "tank"], ["QA/QC", "check"], ["Drainage", "drain"]]
  const bad = pairs.filter(([n, ic]) => di(n) !== ic).map(([n, ic]) => `${n}: ${di(n)} ≠ ${ic}`)
  truthy("ikon disiplin dari nama (Indonesia & Inggris)", !bad.length, bad.join("; "))
  truthy("ikon disiplin: Civil bawaan, Lainnya = map, tak dikenal = kisi, dari kode bila nama tidak dikenali", discIcon(DISCS[0]) === "found" && discIcon({ id: "other" }) === "project" && di("Disiplin X") === "group" && di("Disiplin X", ["ele"]) === "elec" && di("Disiplin Y", ["MEC"]) === "cog" && di("Pipeline Mechanical") === "pipeline" && discIcon(null) === "group")
  truthy("ikon disiplin: semua hasil ada di set ikon", [...pairs.map(([n]) => di(n)), "found", "project", "group"].every((n) => icoName(n) === n))

  // ---------------------------------------------------------------- sampul halaman pertama (IndexedDB terpisah; catatan uji dibuang lagi)
  const ID1 = "__uji_sampul_1", ID2 = "__uji_sampul_2"
  try {
    const blob = new Blob(["jpeg uji"], { type: "image/jpeg" })
    await putThumb(ID1, "10:1", blob); await putThumb(ID2, "20:2", blob)
    truthy("sampul: tersimpan & terbaca dengan tanda yang sama, basi bila berkas asli berubah", (await getThumb(ID1, "10:1"))?.size === blob.size && (await getThumb(ID1, "11:1")) === null && (await getThumb("__tidak_ada", "x")) === null)
    const keep = new Set([ID1])
    const n = await pruneThumbs(new Set([...keep, ...(await allIds())]))
    truthy("sampul: pruneThumbs membuang sampul dokumen yang sudah tidak ada", n === 1 && (await getThumb(ID2, "20:2")) === null && (await getThumb(ID1, "10:1")) !== null)
    // PDF fiktif dari penulis PDF app → sampul JPEG
    const rep = reportOf({ file: "Uji", title: "Sampul uji", sub: "fiktif", refs: "Uji", contents: "uji", metrics: [{ lab: "Dok", val: "1" }], tables: [{ title: "Isi", cols: ["#", "Teks"], rows: [[1, "Dokumen uji fiktif untuk sampul"]] }], notes: [] }, { name: "Proyek Uji" }, new Date(2026, 0, 5))
    const pdf = reportPdf(rep, { app: "Uji", suite: "UJI", project: "P", client: "K", doc: "D", rev: "R", eng: "E", chk: "C", date: "T", units: "U", codes: "S", foot: "Uji", page: "Hal.", param: "P", value: "N" })
    const img = await renderThumb(new Blob([pdf], { type: "application/pdf" }), 120)
    const bmp = await createImageBitmap(img)
    truthy("sampul: halaman pertama PDF digambar jadi JPEG selebar yang diminta, rasio halaman A4", img.type === "image/jpeg" && img.size > 500 && bmp.width === 120 && Math.abs(bmp.height / bmp.width - 1.414) < 0.05, `${img.type} ${img.size} ${bmp.width}×${bmp.height}`)
    let calls = 0
    const u1 = await thumbUrl(ID1, "s9", async () => { calls++; return new Blob([pdf], { type: "application/pdf" }) })
    const u2 = await thumbUrl(ID1, "s9", async () => { calls++; return null })
    truthy("sampul: dibuat sekali lalu dipakai ulang dari memori (url objek)", typeof u1 === "string" && u1.startsWith("blob:") && u1 === u2 && calls === 1 && (await getThumb(ID1, "s9")) !== null)
    truthy("sampul: tanpa berkas asli → null, tidak menggambar", (await thumbUrl(ID2, "x", async () => null)) === null)
  } finally { await delThumb(ID1).catch(() => null); await delThumb(ID2).catch(() => null) }
}

// id sampul milik pustaka sungguhan (jangan dibuang oleh uji)
async function allIds() {
  return new Promise((res) => {
    const r = indexedDB.open("ymd-rts-thumbs", 1)
    r.onsuccess = () => { const q = r.result.transaction("t").objectStore("t").getAllKeys(); q.onsuccess = () => res((q.result || []).filter((id) => !String(id).startsWith("__uji_sampul"))); q.onerror = () => res([]) }
    r.onerror = () => res([])
  })
}
