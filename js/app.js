// Kerangka Code Finding (repo YMD-RTS): satu halaman pembaca RTS, bahasa Indonesia/Inggris, tema terang/gelap/otomatis, gaya tampilan (Stone & Ink / Raven & Poppy / Koral & Grafit / Onyx & Perak),
// pemasangan offline (service worker). Isi halaman dari js/rts_ui.js; tab aktif ada di hash (#/cari, #/param, #/simpan, #/pustaka).
import { mountRts } from "./rts_ui.js"
import { mountPalette, paletteTrigger } from "./cmdk.js"
import { ico } from "./icons.js"
import { listDocs, fileIds, getFile } from "./rts_store.js"
import { openPdf } from "./rts_viewer.js"
import { toast as stackToast, soundOn, setSound } from "./bencho.js"
import { mountBrand, BRAND } from "./brand.js"
const $ = (s) => document.querySelector(s)
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d } catch (e) { return d } },
  set(k, v) { try { localStorage.setItem(k, v) } catch (e) { /* tanpa penyimpanan */ } },
}

// ---------------------------------------------------------------- bahasa
let lang = store.get("ymdrts.lang", (navigator.language || "id").startsWith("en") ? "en" : "id")
const SHELL = {
  sub: { id: "Pembaca Rokan Technical Standard, offline", en: "Rokan Technical Standard reader, offline" },
  title: { id: "Pembaca RTS", en: "RTS reader" },
  offlineOk: { id: "Siap offline", en: "Offline ready" }, newVer: { id: "Versi baru siap.", en: "A new version is ready." }, reload: { id: "Muat ulang", en: "Reload" },
  themeTip: { id: "Tema: otomatis / terang / gelap", en: "Theme: auto / light / dark" },
  skinTip: { id: "Gaya tampilan: Stone & Ink / Raven & Poppy / Koral & Grafit / Onyx & Perak", en: "Style: Stone & Ink / Raven & Poppy / Coral & Graphite / Onyx & Silver" }, skinNow: { id: "Gaya tampilan: ", en: "Style: " },
  fail: { id: "Gagal memuat", en: "Could not load" },
  cmd: { id: "Cari…", en: "Search…" }, cmdAria: { id: "Palet perintah: lompat ke tab, dokumen & aksi", en: "Command palette: jump to tabs, documents & actions" },
  cmdPh: { id: "Cari tab, dokumen RTS, aksi…", en: "Search tabs, RTS documents, actions…" }, cmdEmpty: { id: "Tidak ada yang cocok", en: "No matches" },
  gTabs: { id: "Tab", en: "Tabs" }, gDocs: { id: "Dokumen RTS", en: "RTS documents" }, gAct: { id: "Aksi", en: "Actions" }, gRecent: { id: "Terakhir dipakai", en: "Recently used" }, gAsk: { id: "Cari", en: "Search" },
  kNav: { id: "pilih", en: "move" }, kOpen: { id: "buka", en: "open" }, kClose: { id: "tutup", en: "close" }, now: { id: "aktif", en: "current" },
  aTheme: { id: "Tema", en: "Theme" }, aSkin: { id: "Gaya tampilan", en: "Style" }, aLang: { id: "Bahasa", en: "Language" }, aPrint: { id: "Cetak halaman ini", en: "Print this page" },
  aSound: { id: "Suara antarmuka", en: "Interface sounds" }, on: { id: "hidup", en: "on" }, off: { id: "mati", en: "off" },
  tAuto: { id: "otomatis", en: "auto" }, tLight: { id: "terang", en: "light" }, tDark: { id: "gelap", en: "dark" }, rtsAsk: { id: "Cari di RTS", en: "Search RTS" },
}
const S = (k) => SHELL[k][lang]

// ---------------------------------------------------------------- tema (ikon garis: otomatis = lingkaran setengah, terang = matahari, gelap = bulan)
const THEME_ICO = {
  auto: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16z" fill="currentColor" stroke="none"/></svg>',
  light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
  dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>',
}
let theme = store.get("ymdrts.theme", "auto")                 // auto | light | dark
const SKIN_NAME = { stone: "Stone & Ink", poppy: "Raven & Poppy", coral: "Koral & Grafit", onyx: "Onyx & Perak" }
let skin = store.get("ymdrts.skin", "stone"); if (!SKIN_NAME[skin]) skin = "stone"
const SKIN_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5" fill="currentColor"/></svg>'
const PAPER = { stone: ["#FAF9F6", "#161311"], poppy: ["#E4F0F9", "#0B0707"], coral: ["#FFFFFF", "#141317"], onyx: ["#FFFFFF", "#000000"] }      // warna bilah status = kertas tiap tema (terang, gelap)
// Onyx & Perak berwatak gelap: "otomatis" selalu gelap; "terang" tetap bisa dipilih
const dark = () => theme === "dark" || (theme === "auto" && (skin === "onyx" || matchMedia("(prefers-color-scheme: dark)").matches))
function applyTheme() {
  const de = document.documentElement
  de.dataset.theme = dark() ? "dark" : "light"
  if (skin === "stone") delete de.dataset.scheme; else de.dataset.scheme = skin
  const tb = $("#btnTheme"); tb.innerHTML = THEME_ICO[theme] || THEME_ICO.auto
  tb.title = S("themeTip"); tb.setAttribute("aria-label", S("themeTip") + " (" + theme + ")")
  const sb = $("#btnSkin"); sb.innerHTML = SKIN_ICO
  sb.title = S("skinTip"); sb.setAttribute("aria-label", S("skinTip") + " (" + SKIN_NAME[skin] + ")")
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.content = PAPER[skin][dark() ? 1 : 0] })
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (theme === "auto") applyTheme() })

// ---------------------------------------------------------------- merek (lambang & tulisan Code Finding yang interaktif, js/brand.js)
mountBrand($(".brand"))

// ---------------------------------------------------------------- halaman
function draw() {
  applyTheme()
  $("#btnLang").textContent = lang === "id" ? "ID" : "EN"
  $("#sub").textContent = S("sub")
  const ct = $(".cmd-trig"); if (ct) { ct.querySelector("span").textContent = S("cmd"); ct.setAttribute("aria-label", S("cmdAria")) }
  document.documentElement.lang = lang
  document.title = `${S("title")} · ${BRAND}`
  const app = $("#app"); app.textContent = ""
  const box = el("div"); app.append(box)
  try { mountRts(box, { lang }) } catch (e) { app.textContent = ""; app.append(el("div", "err", `${S("fail")} (${e.message})`)) }
}

// ---------------------------------------------------------------- tombol
$("#btnLang").onclick = () => { lang = lang === "id" ? "en" : "id"; store.set("ymdrts.lang", lang); draw() }
$("#btnTheme").onclick = () => { theme = { auto: "light", light: "dark", dark: "auto" }[theme]; store.set("ymdrts.theme", theme); applyTheme() }
$("#btnSkin").onclick = () => { const ks = Object.keys(SKIN_NAME); skin = ks[(ks.indexOf(skin) + 1) % ks.length]; store.set("ymdrts.skin", skin); applyTheme(); toast(S("skinNow") + SKIN_NAME[skin]) }
// tab diganti lewat history.replaceState (tanpa hashchange); hashchange = tautan / tombol kembali → gambar ulang pada tab itu
addEventListener("hashchange", draw)

// ---------------------------------------------------------------- palet perintah (⌘K / Ctrl+K atau tombol cari di kepala)
const SKEY = "ymdrts.state.v1"
const go = (h) => { if (location.hash === h) draw(); else location.hash = h }
const setSt = (patch) => { try { const o = JSON.parse(localStorage.getItem(SKEY) || "{}") || {}; Object.assign(o, patch); localStorage.setItem(SKEY, JSON.stringify(o)) } catch (e) { /* tanpa penyimpanan */ } }
let RDOCS = []
async function loadDocs() {
  const [docs, files] = await Promise.all([listDocs(), fileIds()])
  RDOCS = docs.map((d) => ({ id: d.id, docNo: d.docNo || d.fileName || "RTS", title: d.title || "", fileName: d.fileName || "", file: files.has(d.id) && d.type === "pdf" })).sort((a, b) => a.docNo.localeCompare(b.docNo))
}
async function openDoc(d) {
  if (d.file) { const f = await getFile(d.id).catch(() => null); if (f) return openPdf({ blob: f.blob, name: f.name || d.fileName, type: f.type || "application/pdf", title: `${d.docNo}${d.title ? " · " + d.title : ""}`, page: 1 }) }
  setSt({ doc: d.id, tab: "cari" }); go("#/cari")
}
function cmdItems(q) {
  const out = []
  ;[["cari", "search", "Cari pasal", "Search clauses"], ["param", "list", "Parameter kunci", "Key parameters"], ["simpan", "mark", "Pasal tersimpan", "Saved clauses"], ["pustaka", "book", "Pustaka dokumen", "Document library"]]
    .forEach(([id, ic, li, le]) => out.push({ id: "tab:" + id, group: S("gTabs"), label: lang === "en" ? le : li, icon: ico(ic), keys: id === "pustaka" ? "impor import sinkron sync ekspor export zip" : id, run: () => go("#/" + id) }))
  RDOCS.forEach((d) => out.push({ id: "doc:" + d.id, group: S("gDocs"), label: `${d.docNo}${d.title ? " · " + d.title : ""}`, hint: d.file ? "PDF" : "", icon: ico("book"), keys: `${d.fileName} dokumen document`, run: () => openDoc(d) }))
  ;[["auto", "tAuto"], ["light", "tLight"], ["dark", "tDark"]].forEach(([k, n]) => out.push({ id: "t:" + k, group: S("gAct"), label: `${S("aTheme")}: ${S(n)}`, hint: theme === k ? S("now") : "", icon: ico("spark"), keys: "theme tema mode", run: () => { theme = k; store.set("ymdrts.theme", theme); applyTheme() } }))
  Object.entries(SKIN_NAME).forEach(([k, n]) => out.push({ id: "s:" + k, group: S("gAct"), label: `${S("aSkin")}: ${n}`, hint: skin === k ? S("now") : "", icon: ico("edit"), keys: "skin gaya style warna color", run: () => { skin = k; store.set("ymdrts.skin", skin); applyTheme() } }))
  ;[["id", "Bahasa Indonesia"], ["en", "English"]].forEach(([k, n]) => out.push({ id: "l:" + k, group: S("gAct"), label: `${S("aLang")}: ${n}`, hint: lang === k ? S("now") : "", icon: ico("info"), keys: "language bahasa", run: () => { lang = k; store.set("ymdrts.lang", lang); draw() } }))
  ;[[true, "on"], [false, "off"]].forEach(([v, n]) => out.push({ id: "snd:" + n, group: S("gAct"), label: `${S("aSound")}: ${S(n)}`, hint: soundOn() === v ? S("now") : "", icon: ico("speaker"), keys: "sound suara bunyi audio sfx", run: () => { setSound(v); toast(`${S("aSound")}: ${S(n)}`) } }))
  out.push({ id: "a:print", group: S("gAct"), label: S("aPrint"), icon: ico("print"), keys: "print cetak pdf laporan report", run: () => setTimeout(() => print(), 60) })
  if (q) out.push({ id: "", group: S("gAsk"), label: `${S("rtsAsk")}: “${q}”`, icon: ico("search"), always: true, run: () => { setSt({ q, tab: "cari" }); go("#/cari") } })
  return out
}
const cmdBtn = paletteTrigger(S("cmd"), S("cmdAria"))
$(".tools").prepend(cmdBtn)
mountPalette({ trigger: cmdBtn, items: cmdItems, recentKey: "ymdrts.cmd.recent", onOpen: loadDocs, labels: () => ({ ph: S("cmdPh"), empty: S("cmdEmpty"), nav: S("kNav"), open: S("kOpen"), close: S("kClose"), recent: S("gRecent") }) })
const setHH = () => document.documentElement.style.setProperty("--hh", ($(".top") ? $(".top").offsetHeight : 64) + "px")
if (self.ResizeObserver) new ResizeObserver(setHH).observe($(".top")); else addEventListener("resize", setHH)
setHH()

// ---------------------------------------------------------------- offline (service worker)
// pemberitahuan bertumpuk (bencho Toast stack); dengan aksi = tetap sampai diketuk / ditutup
function toast(msg, action, fn) { stackToast(msg, action ? { action, onAction: fn, ms: 0, sound: null } : { ms: 4000 }) }
if ("serviceWorker" in navigator && location.search.includes("nosw")) {         // pengembangan: ?nosw mematikan penyimpanan offline dan menghapus yang lama
  navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()))
  if (self.caches) caches.keys().then((ks) => ks.filter((k) => k.startsWith("ymd-rts-")).forEach((k) => caches.delete(k)))
} else if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const ready = () => { const c = $("#offline"); c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'; c.append(S("offlineOk")); c.hidden = false }
    navigator.serviceWorker.ready.then(ready)
    reg.addEventListener("updatefound", () => {
      const w = reg.installing
      w && w.addEventListener("statechange", () => {
        if (w.state === "installed" && navigator.serviceWorker.controller) {
          toast(S("newVer"), S("reload"), () => { navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true }); w.postMessage({ type: "skip" }) })
        }
      })
    })
  }).catch(() => { /* tanpa service worker: app tetap jalan saat online */ })
}

draw()
