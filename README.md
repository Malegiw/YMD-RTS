# YMD-RTS: Pembaca Rokan Technical Standard

App web offline untuk iPad (PWA) untuk membaca, mencari, dan merangkum dokumen **Rokan Technical Standard (RTS)**. Semua dokumen dibaca dan diindeks di perangkat. Tidak ada server dan tidak ada data yang dikirim ke mana pun.

App ini berdiri sendiri, terpisah dari kalkulator **YMD-CAL**. Mesin pencarinya sama dengan tab RTS di YMD-CAL, jadi hasil pencarian dan parameternya juga sama.

> Repositori ini tidak berisi dokumen RTS apa pun. Dokumen RTS hanya disimpan di perangkat masing-masing pengguna.

## Fitur

| Tab | Isi |
|---|---|
| **Cari** | Tanya bebas dalam bahasa Indonesia atau Inggris (sinonim ID ↔ EN). Hasil menunjuk ke dokumen, pasal, dan halaman. Jawaban singkat di atas, saringan disiplin dan jenis dokumen, kelompok per dokumen. Ketuk nilai bergaris bawah (mis. 28 MPa) untuk menetapkannya sebagai nilai RTS sebuah parameter. |
| **Parameter** | 31 parameter kunci (mutu beton, selimut, tanah, baja, angin, gempa, dan lain-lain) dengan usulan nilai otomatis dari dokumen. Nilai yang ditetapkan disematkan beserta sumbernya. |
| **Tersimpan** | Pasal penting yang disimpan dari panel pasal ("Simpan pasal"). Tiap pasal bisa diberi catatan, diurutkan, disalin dengan referensi, dan dibuka kembali. Data proyek (nama, klien, nomor dokumen, revisi, disiapkan, diperiksa) dipakai di kepala laporan. |
| **Pustaka** | Impor dokumen RTS sekaligus banyak: **PDF, DOCX, XLSX, TXT**, atau paket **.json** dari perangkat lain. Atur disiplin, jenis, dan revisi; ekspor paket pustaka untuk dipindah ke perangkat lain. |

**Ekspor ringkasan** (tab Parameter dan Tersimpan): **Excel (.xlsx)**, **PDF**, dan **Cetak**. Isinya register pasal tersimpan, parameter yang disematkan, daftar dokumen di perangkat, dan catatan. Nama berkas: `YMD-RTS_Ringkasan_<proyek>_<tanggal>`.

Lain-lain: bahasa ID/EN, tema terang/gelap, tema kedua (Raven & Poppy), dan tautan per tab (`#/cari`, `#/param`, `#/simpan`, `#/pustaka`).

## Pakai di iPad

1. Buka `https://malegiw.github.io/YMD-RTS/` di Safari.
2. Ketuk **Bagikan** → **Tambahkan ke Layar Utama**.
3. Buka dari ikon di layar utama, lalu impor dokumen RTS di tab **Pustaka** (dari app Files atau iCloud Drive).

Setelah dibuka sekali, app bisa dipakai sepenuhnya offline. Saat ada versi baru, muncul pemberitahuan untuk memuat ulang.

## Data di perangkat

| Data | Tempat |
|---|---|
| Dokumen RTS dan indeksnya | IndexedDB `ymd-rts-app` |
| Parameter, pasal tersimpan, catatan, data proyek | localStorage `ymdrts.state.v1` |
| Daftar disiplin | localStorage `ymdrts.discs.v1` |
| Bahasa dan tema | localStorage `ymdrts.lang`, `ymdrts.theme`, `ymdrts.skin` |
| Berkas app untuk offline | Cache Storage `ymd-rts-<versi>` |

Nama-nama ini sengaja berbeda dari YMD-CAL (`ymd-rts`, `ymd.rts.v1`, `ymd-ipad-…`). Kedua app berada di alamat `malegiw.github.io` yang sama, jadi datanya tidak saling menimpa.

Menghapus data situs di Safari (Pengaturan → Safari → Lanjutan → Data Situs Web) juga menghapus pustaka. Simpan paket .json sebagai cadangan.

## Pindah pustaka dari YMD-CAL

1. Di YMD-CAL: tab **RTS** → **Pustaka** → **Ekspor paket** (berkas `.json`).
2. Di YMD-RTS: tab **Pustaka** → pilih berkas `.json` tersebut.

Cara yang sama dipakai untuk memindah pustaka antar-iPad.

## Struktur

```
index.html              kerangka app + CSP
manifest.webmanifest    data PWA (nama, ikon, warna)
sw.js                   service worker: cache offline (daftar berkas + VERSION)
js/app.js               shell: header, bahasa, tema, daftar SW, pemberitahuan versi baru
js/rts_ui.js            tampilan: Cari, Parameter, Tersimpan, Pustaka, ringkasan ekspor
js/rts.js               mesin RTS (fungsi murni): sinonim, nilai teknis, pemecah pasal, indeks BM25, parameter
js/rts_store.js         IndexedDB + impor PDF/DOCX/XLSX/TXT/paket JSON
js/rts_viewer.js        penampil halaman PDF
js/ui.js, js/core.js    bantu tampilan, ekspor (Excel/PDF/Cetak), bahasa, format angka
js/pdf.js, js/xlsx.js   penulis PDF dan XLSX tanpa pustaka luar
js/vendor/              pdf.js 4.10.38 (legacy build)
css/                    token warna, dasar, komponen, tema
assets/fonts/           Instrument Serif, Instrument Sans, Inter (woff2)
icons/                  logo dan ikon app
tests/                  uji di peramban
tools/build_sw.py       perbarui daftar berkas & VERSION di sw.js
```

## Pengembangan

Tidak ada langkah build. Jalankan server statis di folder ini:

```bash
python3 -m http.server 8620
```

- App: `http://127.0.0.1:8620/`
- Uji: `http://127.0.0.1:8620/tests/run.html` (mesin RTS + ekspor; harus semua lolos)
- `?nosw` di alamat mematikan service worker dan menghapus cache `ymd-rts-*` (untuk pengembangan).

Setelah mengubah berkas app, perbarui daftar cache:

```bash
python3 tools/build_sw.py
```

## Deploy (GitHub Pages)

Settings → Pages → Source: **Deploy from a branch** → Branch **main**, folder **/ (root)** → Save. Alamatnya menjadi `https://malegiw.github.io/YMD-RTS/`.

## Lisensi pihak ketiga

- **pdf.js** (Mozilla): Apache License 2.0, lihat `js/vendor/LICENSE-pdfjs.txt`.
- **Instrument Serif, Instrument Sans, Inter**: SIL Open Font License 1.1, lihat `assets/fonts/OFL.txt`.

## Catatan

YMD-RTS membantu membaca RTS. Selalu periksa kembali terhadap dokumen sumber dan revisi yang berlaku serta Design Basis proyek.

© Yan Malegi Diardi
