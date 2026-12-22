// Komponen antarmuka bersama YMD-RTS: pembuat elemen, munculan kartu, ekspor laporan (Excel .xlsx, PDF, cetak).
import { L, nf, stamp, AUTHOR, APP, copyright } from "./core.js"
import { buildXlsx, ST } from "./xlsx.js"
import { reportPdf } from "./pdf.js"
import { icoHTML } from "./icons.js"

export const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
const svgNS = "http://www.w3.org/2000/svg"
export const sv = (tag, attrs, txt) => { const e = document.createElementNS(svgNS, tag); for (const k in attrs || {}) e.setAttribute(k, attrs[k]); if (txt != null) e.textContent = txt; return e }

// ---------------------------------------------------------------- gerak: kartu muncul saat terlihat
let io = null
export function reveal(root) {
  if (!("IntersectionObserver" in self)) { root.querySelectorAll(".dz-in").forEach((n) => n.classList.add("on")); return }
  io = io || new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target) } }), { rootMargin: "0px 0px -6% 0px" })
  root.querySelectorAll(".dz-in:not(.on)").forEach((n) => io.observe(n))
}

// ---------------------------------------------------------------- ekspor
function dl(name, bytes, mime) {
  const a = el("a"); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500)
}
export const fileStamp = (d) => { const p = (x) => String(x).padStart(2, "0"); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}` }
const LBL = () => ({ app: APP, suite: L("PEMBACA RTS", "RTS READER"), project: L("Proyek", "Project"), client: L("Klien", "Client"), doc: L("No. dokumen", "Document no."), rev: "Rev.", eng: L("Disusun", "Prepared"),
  chk: L("Diperiksa", "Checked"), date: L("Tanggal", "Date"), units: L("Isi", "Contents"), codes: L("Sumber", "Source"), allOk: "", notOk: "",
  param: L("Parameter", "Parameter"), value: L("Nilai", "Value"), check: L("Pemeriksaan", "Check"), ref: L("Acuan", "Reference"), dem: "Demand", cap: L("Kapasitas", "Capacity"), unit: L("Satuan", "Unit"), status: "Status",
  combo: "", foot: L(`${APP} · pembaca RTS offline`, `${APP} · offline RTS reader`), page: L("Hal.", "Page") })

// o: { file, title, sub, refs, contents, metrics: [{lab, val}], tables: [{ title, note, cols, rows, align, w }], notes: [] }; P: { name, client, doc, rev, eng, chk }
export function reportOf(o, P, now) {
  return { title: o.title, sub: o.sub, refs: o.refs, project: P, stamp: stamp(now), copy: copyright(now), author: AUTHOR, units: o.contents || "", ok: true,
    banner: L("RINGKASAN RTS", "RTS SUMMARY"), gov: "", govLines: [], metrics: o.metrics.map((m) => [m.lab, typeof m.val === "number" ? nf(m.val, 0) : String(m.val)]),
    sections: [...o.tables.map((t, i) => ({ h: `${i + 1}. ${t.title}`, note: t.note, table: { cols: t.cols, rows: t.rows.map((r) => r.map((c) => String(c ?? ""))), align: t.align, w: t.w } })),
      ...(o.notes && o.notes.length ? [{ h: `${o.tables.length + 1}. ${L("Catatan", "Notes")}`, text: o.notes }] : [])] }
}
export function xlsxOf(o, P, now) {
  const head = `&L&"Calibri,Bold"${APP} · ${o.title}&R${P.doc || ""}`, foot = `&L${copyright(now)}&C${L("Hal.", "Page")} &P / &N&R${AUTHOR}`
  const cp = [{ v: copyright(now), s: ST.copy }]
  const sum = [[{ v: o.title, s: ST.title }], [{ v: o.sub, s: ST.sub }], [{ v: `${L("Sumber", "Source")}: ${o.refs}`, s: ST.sub }], []]
  ;[[L("Proyek", "Project"), P.name], [L("Klien", "Client"), P.client], [L("No. dokumen", "Document no."), P.doc], ["Rev.", P.rev], [L("Disusun", "Prepared"), P.eng], [L("Diperiksa", "Checked"), P.chk], [L("Tanggal", "Date"), stamp(now)]]
    .forEach(([a, b]) => sum.push([{ v: a, s: ST.lab }, { v: b || "–", s: ST.text }]))
  sum.push([], [{ v: L("Ringkasan", "Summary"), s: ST.head }, { v: L("Nilai", "Value"), s: ST.head }])
  o.metrics.forEach((m) => sum.push([{ v: m.lab, s: ST.text }, typeof m.val === "number" ? { v: m.val, s: ST.n0 } : { v: String(m.val), s: ST.text }]))
  if (o.notes && o.notes.length) { sum.push([], [{ v: L("Catatan", "Notes"), s: ST.sec }]); o.notes.forEach((t) => sum.push([{ v: "• " + t, s: ST.sub }])) }
  sum.push([], cp)
  const sheets = [{ name: L("Ringkasan", "Summary"), rows: sum, widths: [34, 60], merges: ["A1:B1", "A2:B2", "A3:B3"], head, foot }]
  for (const t of o.tables) {
    const rows = [[{ v: t.title, s: ST.title }], ...(t.note ? [[{ v: t.note, s: ST.sub }]] : []), [], t.cols.map((c) => ({ v: c, s: ST.head }))]
    t.rows.forEach((r) => rows.push(r.map((c) => (typeof c === "number" ? { v: c, s: ST.n0 } : { v: c ?? "", s: ST.text }))))
    rows.push([], cp)
    sheets.push({ name: t.sheet || t.title.slice(0, 31), rows, widths: t.xw || t.cols.map((_, i) => (i === 0 ? 18 : 30)), head, foot })
  }
  return buildXlsx(sheets, { title: o.title, author: AUTHOR, rights: copyright(now) })
}
// bilah ekspor: Excel, PDF, cetak; getOut() → o, getProj() → data proyek untuk kepala laporan
export function exportBar(box, getOut, getProj) {
  box.textContent = ""
  const h = el("div", "dz-exp-h"); h.append(el("b", null, L("Ekspor ringkasan RTS", "Export RTS summary")), el("span", "hint", L("Excel (.xlsx) dan PDF dengan hak cipta & cap waktu.", "Excel (.xlsx) and PDF with copyright & timestamp.")))
  const g = el("div", "dz-exp")
  const bx = el("button", "dz-btn xl"), bp = el("button", "dz-btn pdf"), bpr = el("button", "dz-btn ghost")
  bx.innerHTML = `<span class="ic">${icoHTML("sheet")}</span><span><b>Excel</b><small>.xlsx</small></span>`; bp.innerHTML = `<span class="ic">${icoHTML("filepdf")}</span><span><b>PDF</b><small>${L("ringkasan", "summary")}</small></span>`
  bpr.innerHTML = `<span class="ic">${icoHTML("print")}</span><span><b>${L("Cetak", "Print")}</b><small>${L("dari peramban", "from browser")}</small></span>`
  ;[bx, bp, bpr].forEach((b) => { b.type = "button" })
  const busy = (b, on) => { b.disabled = on; b.classList.toggle("busy", on) }
  const name = (o, P, now, ext) => `${APP.replace(/\s+/g, "-")}_${o.file}_${(P.doc || P.name || "RTS").replace(/[^\w-]+/g, "_")}_${fileStamp(now)}.${ext}`
  bx.onclick = () => { busy(bx, true); try { const o = getOut(), P = getProj(), now = new Date(); dl(name(o, P, now, "xlsx"), xlsxOf(o, P, now), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") } finally { busy(bx, false) } }
  bp.onclick = () => { busy(bp, true); try { const o = getOut(), P = getProj(), now = new Date(); dl(name(o, P, now, "pdf"), reportPdf(reportOf(o, P, now), LBL()), "application/pdf") } finally { busy(bp, false) } }
  bpr.onclick = () => window.print()
  g.append(bx, bp, bpr)
  box.append(h, g, el("p", "dz-copy", `© ${AUTHOR} · ${L("cap waktu ditambahkan saat ekspor", "timestamp added on export")} (DD/MM/YYYY - HH:MM)`))
}
