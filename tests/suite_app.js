// Kelompok uji aplikasi Code Finding (YMD-RTS): bahasa & format, kunci pasal tersimpan, ekspor Excel (.xlsx = ZIP) dan PDF ringkasan.
import { L, lang, nf, stamp } from "../js/core.js"
import { reportOf, xlsxOf, fileStamp } from "../js/ui.js"
import { reportPdf } from "../js/pdf.js"
import { clauseKey } from "../js/rts_ui.js"
import { unzip } from "../js/rts_store.js"
import { APP } from "../js/core.js"
import { setLabel } from "../js/icons.js"
import { emblem, mountBrand, BRAND, BY, LINES, HIT } from "../js/brand.js"

export async function run({ check }) {
  const truthy = (name, cond, msg) => check(name, cond ? [] : [msg || "gagal"])
  lang.cur = "id"
  truthy("L(): bahasa Indonesia bawaan, Inggris bila dipilih", L("Cari", "Search") === "Cari" && ((lang.cur = "en"), L("Cari", "Search") === "Search"))
  lang.cur = "id"
  truthy("nf(): pembulatan, tanpa −0, tak hingga & kosong", nf(2.345, 2) === "2.35" && nf(-0.0001, 2) === "0.00" && nf(Infinity) === "∞" && nf(null) === "–")
  const d = new Date(2026, 0, 5, 7, 9)
  truthy("cap waktu DD/MM/YYYY - HH:MM dan nama berkas YYYYMMDD-HHMM", stamp(d) === "05/01/2026 - 07:09" && fileStamp(d) === "20260105-0709")
  const doc = { id: "d1", docNo: "PHR-CIV-SP-0001" }, sec = { no: "4.2", title: "Concrete", page: 7 }
  truthy("kunci pasal tersimpan stabil (dokumen | nomor | judul | halaman)", clauseKey(doc, sec) === "d1|4.2|Concrete|7" && clauseKey(doc, { title: "" }) === "d1|||0")

  const o = { file: "Uji", title: "Ringkasan uji", sub: "2 pasal", refs: "RTS", contents: "uji", metrics: [{ lab: "Pasal", val: 2 }, { lab: "Dok", val: "1" }],
    tables: [{ title: "Pasal tersimpan", cols: ["#", "Dokumen", "Kutipan"], rows: [[1, "PHR-CIV-SP-0001", "Beton fc' 28 MPa ≥ syarat"], [2, "PHR-CIV-SP-0001", "Selimut 75 mm"]] }], notes: ["catatan"] }
  const P = { name: "Proyek Uji", doc: "DOC-1" }
  const rep = reportOf(o, P, d)
  truthy("laporan: tabel jadi bagian bernomor + catatan, metrik teks", rep.sections.length === 2 && rep.sections[0].h === "1. Pasal tersimpan" && rep.sections[0].table.rows[0][0] === "1" && rep.metrics[0][1] === "2" && rep.sections[1].text[0] === "catatan")
  const x = xlsxOf(o, P, d)
  const z = await unzip(x)
  truthy("Excel: berkas ZIP (PK) berisi workbook + 2 lembar", x[0] === 0x50 && x[1] === 0x4b && !!z["xl/workbook.xml"] && !!z["xl/worksheets/sheet2.xml"] && !z["xl/worksheets/sheet3.xml"])
  const pdf = reportPdf(rep, { app: "Code Finding", suite: "PEMBACA RTS", project: "Proyek", client: "Klien", doc: "No.", rev: "Rev.", eng: "Disusun", chk: "Diperiksa", date: "Tanggal", units: "Isi", codes: "Sumber", foot: "Code Finding", page: "Hal.", param: "P", value: "N" })
  const head = new TextDecoder().decode(pdf.slice(0, 8)), all = new TextDecoder("latin1").decode(pdf)
  truthy("PDF: %PDF, kepala halaman Code Finding, pembuat Code Finding", head.startsWith("%PDF") && all.includes("Code Finding") && all.includes("/Creator (Code Finding)") && !all.includes("YMD-CAL") && !all.includes("YMD-RTS"))

  // merek Code Finding: lambang (baris kode + lensa yang bisa digerakkan) dan tulisan interaktif
  truthy("nama app: Code Finding di laporan & merek", APP === "Code Finding" && BRAND === "Code Finding")
  const E = emblem()
  const hits = E.svg.querySelectorAll(".cf-lines .cf-lhit"), zl = E.svg.querySelector(".cf-zl")
  truthy("lambang: baris kode, satu baris temuan, salinan diperbesar di dalam lensa", E.svg.querySelectorAll(".cf-lines rect").length === LINES.length && hits.length === 1 && !!zl && zl.querySelectorAll("rect").length === LINES.length && HIT < LINES.length)
  E.place(20, 25)
  truthy("lambang: lensa & potongan lensa pindah bersama, isi lensa diskalakan di titik lensa", E.svg.querySelector(".cf-lens").getAttribute("transform") === "translate(20.00 25.00)" && E.svg.querySelector("clipPath circle").getAttribute("cx") === "20.00" && /translate\(20\.00 25\.00\) scale\(1\.5\)/.test(zl.getAttribute("transform")))
  E.hit(true)
  truthy("lambang: hit(true) menandai baris ditemukan", E.svg.classList.contains("cf-found"))
  const a = document.createElement("a"); a.className = "brand"; a.innerHTML = '<span class="logo"><img alt=""></span><span class="bt"><b>x</b><small id="subUji">sub</small></span>'
  mountBrand(a)
  const wm = a.querySelector(".cf-wm")
  truthy("merek: lambang SVG menggantikan gambar, tulisan Code + Finding per huruf, keterangan tetap, label aksesibel", !a.querySelector("img") && !!a.querySelector(".logo svg.cf-mark") && wm.querySelector(".cf-code").textContent + wm.querySelector(".cf-find").textContent === "CodeFinding" && a.querySelectorAll(".cf-ch").length === 11 && !!a.querySelector("#subUji") && a.getAttribute("aria-label") === "Code Finding by YMD" && wm.getAttribute("aria-hidden") === "true")
  truthy("merek: tanda tangan \"by YMD\" di belakang Finding (YMD ditebalkan)", BY === "by YMD" && wm.lastElementChild.classList.contains("cf-by") && wm.querySelector(".cf-by").textContent === "by YMD" && wm.querySelector(".cf-by-n").textContent === "YMD")
  // label tombol: simbol di depan teks menjadi ikon garis, teksnya tetap
  const lb = setLabel(document.createElement("button"), "📋 Tempel dari Excel")
  truthy("label tombol: simbol di depan → ikon, teks tetap", !!lb.querySelector("svg.ico") && lb.textContent === "Tempel dari Excel" && setLabel(document.createElement("i"), "Biasa").innerHTML === "Biasa")
}
