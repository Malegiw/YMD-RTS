// Kerangka YMD-RTS: satu halaman pembaca RTS, bahasa Indonesia/Inggris, tema terang/gelap/otomatis, gaya tampilan (Stone & Ink / Raven & Poppy),
// pemasangan offline (service worker). Isi halaman dari js/rts_ui.js; tab aktif ada di hash (#/cari, #/param, #/simpan, #/pustaka).
import { mountRts } from "./rts_ui.js"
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
  skinTip: { id: "Gaya tampilan: Stone & Ink / Raven & Poppy", en: "Style: Stone & Ink / Raven & Poppy" }, skinNow: { id: "Gaya tampilan: ", en: "Style: " },
  fail: { id: "Gagal memuat", en: "Could not load" },
}
const S = (k) => SHELL[k][lang]

// ---------------------------------------------------------------- tema (ikon garis: otomatis = lingkaran setengah, terang = matahari, gelap = bulan)
const THEME_ICO = {
  auto: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16z" fill="currentColor" stroke="none"/></svg>',
  light: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
  dark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg>',
}
let theme = store.get("ymdrts.theme", "auto")                 // auto | light | dark
const SKIN_NAME = { stone: "Stone & Ink", poppy: "Raven & Poppy" }
let skin = store.get("ymdrts.skin", "stone"); if (!SKIN_NAME[skin]) skin = "stone"
const SKIN_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="12" r="5.5"/><circle cx="15" cy="12" r="5.5" fill="currentColor"/></svg>'
const PAPER = { stone: ["#FAF9F6", "#161311"], poppy: ["#E4F0F9", "#0B0707"] }      // warna bilah status = kertas tiap tema (terang, gelap)
const dark = () => theme === "dark" || (theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches)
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

// ---------------------------------------------------------------- halaman
function draw() {
  applyTheme()
  $("#btnLang").textContent = lang === "id" ? "ID" : "EN"
  $("#sub").textContent = S("sub")
  document.documentElement.lang = lang
  document.title = `${S("title")} · YMD-RTS`
  const app = $("#app"); app.textContent = ""
  const box = el("div"); app.append(box)
  try { mountRts(box, { lang }) } catch (e) { app.textContent = ""; app.append(el("div", "err", `${S("fail")} (${e.message})`)) }
}

// ---------------------------------------------------------------- tombol
$("#btnLang").onclick = () => { lang = lang === "id" ? "en" : "id"; store.set("ymdrts.lang", lang); draw() }
$("#btnTheme").onclick = () => { theme = { auto: "light", light: "dark", dark: "auto" }[theme]; store.set("ymdrts.theme", theme); applyTheme() }
$("#btnSkin").onclick = () => { skin = skin === "stone" ? "poppy" : "stone"; store.set("ymdrts.skin", skin); applyTheme(); toast(S("skinNow") + SKIN_NAME[skin]) }
// tab diganti lewat history.replaceState (tanpa hashchange); hashchange = tautan / tombol kembali → gambar ulang pada tab itu
addEventListener("hashchange", draw)
const setHH = () => document.documentElement.style.setProperty("--hh", ($(".top") ? $(".top").offsetHeight : 64) + "px")
if (self.ResizeObserver) new ResizeObserver(setHH).observe($(".top")); else addEventListener("resize", setHH)
setHH()

// ---------------------------------------------------------------- offline (service worker)
function toast(msg, action, fn) {
  const tt = $("#toast"); tt.textContent = msg; tt.hidden = false
  if (action) { const b = el("button", null, action); b.type = "button"; b.onclick = fn; tt.append(b) } else setTimeout(() => { tt.hidden = true }, 4000)
}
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
