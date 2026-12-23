# Code Finding: Pembaca Rokan Technical Standard

**Code Finding** (repo `YMD-RTS`) adalah app web offline untuk iPad (PWA) untuk membaca, mencari, dan merangkum dokumen **Rokan Technical Standard (RTS)**. Semua dokumen dibaca dan diindeks di perangkat. Tidak ada server dan tidak ada data yang dikirim ke mana pun.

App ini berdiri sendiri, terpisah dari kalkulator **YMD-CAL**. Mesin pencarinya sama dengan tab RTS di YMD-CAL, jadi hasil pencarian dan parameternya juga sama.

> Repositori ini tidak berisi dokumen RTS apa pun. Dokumen RTS hanya disimpan di perangkat masing-masing pengguna.

## Fitur

| Tab | Isi |
|---|---|
| **Cari** | Kotak cari ada tepat di bawah tab; begitu diketik, hasil tampil langsung di bawahnya dan ringkasan mundur. Tanya bebas dalam bahasa Indonesia atau Inggris (sinonim ID ↔ EN). Hasil menunjuk ke dokumen, pasal, dan halaman. Jawaban singkat di atas, saringan disiplin dan jenis dokumen, kelompok per dokumen. Ketuk nilai bergaris bawah (mis. 28 MPa) untuk menetapkannya sebagai nilai RTS sebuah parameter. |
| **Parameter** | 31 parameter kunci (mutu beton, selimut, tanah, baja, angin, gempa, dan lain-lain) dengan usulan nilai otomatis dari dokumen. Nilai yang ditetapkan disematkan beserta sumbernya. |
| **Tersimpan** | Pasal penting yang disimpan dari panel pasal ("Simpan pasal"). Tiap pasal bisa diberi catatan, diurutkan, disalin dengan referensi, dan dibuka kembali. Data proyek (nama, klien, nomor dokumen, revisi, disiapkan, diperiksa) dipakai di kepala laporan. |
| **Pustaka** | Impor dokumen RTS sekaligus banyak: **PDF, DOCX, XLSX, TXT**, folder yang di-zip, atau paket **.zip/.json** dari perangkat lain. Tiap dokumen bersampul **halaman pertama PDF-nya** (atau ikon jenis berkas). Tampilan **Daftar** atau **Kisi**; **saring** nomor/judul dan **urutkan** (nomor, judul, terbaru diimpor, ukuran). Kelompok disiplin → jenis dan panel pelengkap **bisa diciutkan** (diingat di perangkat), dengan tombol *Ciutkan semua / Buka semua*. **Perlu perhatian** di paling atas: PDF hasil pindai tanpa teks, nomor dokumen dengan beberapa revisi, dokumen tanpa berkas asli, dan yang belum berdisiplin; *Tampilkan* menyaring daftar ke dokumen itu. **Favorit** (bintang, ikut paket sinkron) dan **Terakhir dibuka**. Tiap disiplin punya **ikon sendiri** yang dipilih otomatis dari nama atau kodenya, dalam bahasa Indonesia maupun Inggris: Civil (pondasi), Structural (rangka), Mechanical (roda gigi), Process (kolom proses), Piping (siku pipa), Pipeline (pipa dengan katup), Electrical (petir), Instrumentation (pengukur), HSE (perisai), Fire Protection, Telecom, Architecture, Geotechnical, Coating, Environment, Survey, Tankage, QA/QC, Drainage. Ikon yang sama tampil di saringan Disiplin, kelompok Pustaka, dan pengelola Disiplin (dengan pratinjau saat menambah disiplin baru). Atur disiplin, jenis, dan revisi; sinkron manual ke perangkat lain lewat paket .zip. |

**Ekspor ringkasan** (tab Parameter dan Tersimpan): **Excel (.xlsx)**, **PDF**, dan **Cetak**. Isinya register pasal tersimpan, parameter yang disematkan, daftar dokumen di perangkat, dan catatan. Nama berkas: `Code-Finding_Ringkasan_<proyek>_<tanggal>`.

Lain-lain: bahasa ID/EN, tema terang/gelap, empat gaya tampilan (Stone & Ink, Raven & Poppy, **Koral & Grafit**, **Onyx & Perak**), dan tautan per tab (`#/cari`, `#/param`, `#/simpan`, `#/pustaka`).

**Palet perintah ⌘K**: tombol "Cari…" di header, atau ⌘K / Ctrl+K pada keyboard iPad, membuka satu kotak untuk berpindah tab, membuka dokumen RTS langsung ke PDF-nya, dan menjalankan aksi (tema, gaya, bahasa, cetak). Ketik pertanyaan lalu pilih "Cari di RTS" untuk mencari di tab Cari. Panah atas/bawah, Enter, Esc. Lima pilihan terakhir diingat di perangkat (`ymdrts.cmd.recent`). Tombol "/" tetap memfokuskan kotak cari RTS.

**Interaksi dari bencho.dev** (blok gratis berlisensi MIT, ditulis ulang ke vanilla JS di `js/bencho.js` + `css/bencho.css`, warnanya ikut tema):
- **Geser untuk konfirmasi**: Hapus dokumen, Hapus semua dokumen (Pustaka), dan Hapus semua pasal tersimpan tidak lagi memakai "ketuk lagi". Tombolnya berubah menjadi jalur geser; dorong pegangan sampai ujung untuk menghapus, atau ketuk **Batal** / Esc. Dengan papan ketik: → maju, End = hapus. Tetap ada tombol **Urungkan** sesudahnya.
- **Meter penyimpanan** (tab Pustaka): satu bilah bertumpuk berisi berkas asli (PDF/DOCX/XLSX), teks & pasal, serta app offline & lainnya, dibandingkan dengan kuota peramban: bagian yang belum terpakai digambar kosong sesuai porsinya, dan tiap chip menuliskan ukurannya. Tunjuk atau ketuk chip untuk melihat ukuran tiap bagian. Tombol **Jaga data** meminta peramban agar tidak membersihkan pustaka saat ruang menipis.
- **Grafik komposisi pustaka** (tab Pustaka): kolom per disiplin, ditumpuk per jenis dokumen (Specification / Procedure / Lainnya), dengan sakelar **Dokumen / Pasal**. Tunjuk kolom untuk rinciannya; ketuk kolom untuk menyaring disiplin itu (ketuk lagi untuk kembali ke semua).
- **Tumpukan pemberitahuan**: sampai tiga pemberitahuan bertumpuk di bawah layar. Tunjuk atau ketuk tumpukan untuk membukanya menjadi daftar; selama terbuka, pemberitahuan tidak hilang sendiri.
- **Suara antarmuka** (Web Audio, tanpa berkas audio): **mati secara bawaan**. Nyalakan lewat ⌘K → "Suara antarmuka: hidup". Bunyi pendek saat menyimpan/menetapkan, menghapus, selesai impor, dan saat geser terkonfirmasi.

**Figur garis Hairline** (`js/figure.js` + `css/figure.css`, pustaka `@lucasmarkes/hairline` 0.5.1 berlisensi MIT di `js/vendor/hairline.mjs`, hanya tiga figur yang dipakai): gambar garis isometrik yang menjawab jari atau pointer. Di kanan kotak cari (iPad dan komputer) ada **kaca pembesar di atas lembar bergaris**: geser jari di atasnya dan baris di bawah kaca ikut terbaca. Saat pustaka masih kosong, ikon buku diganti **baki berkas dokumen**: berkas di bawah jari berdiri, dan tombol panah berpindah berkas. Warnanya diambil dari token tema, jadi ikut keempat gaya serta terang/gelap. Gerak berhenti saat figur tidak terlihat dan mati bila perangkat meminta *kurangi gerak*.

**Merek Code Finding** (`js/brand.js` + `css/brand.css`): lambang berupa baris kode dan kaca pembesar. Di dalam lensa, baris kode tampak diperbesar. Lensa mengikuti penunjuk (mouse/pena), dan saat app dibuka atau merek diketuk, lensa memindai baris lalu berhenti di satu baris yang menyala, sementara kata "Finding" mendapat sorotan yang sama dengan kata kueri di hasil pencarian. Huruf "Code Finding" terangkat sedikit di dekat penunjuk. Warna lambang ikut keempat gaya tampilan; ikon Layar Utama memakai versi tembaga. Nama app di judul tab, ikon Layar Utama, catatan kaki, serta kop dan nama berkas laporan juga "Code Finding". Alamat situs, repo, data di perangkat, dan format paket sinkron tidak berubah.

**Tampilan**: huruf sistem perangkat (SF Pro di iPad) dan kontrol bergaya GitHub Primer: tombol 36 px bersudut 6 px dengan garis 1 px, segmen pilihan dengan "kenop" terang, tab bergaris bawah dengan penghitung pil, kotak centang yang tergambar saat dicentang, dan kerangka memuat. Warna tema tetap sama. Semua gaya ini ada di `css/primer.css`, berkas yang sama persis dengan YMD-CAL.

**Gaya Koral & Grafit** (tombol gaya di header, atau ⌘K → Gaya tampilan): aksen koral, tinta grafit di atas putih, judul huruf sempit besar (Barlow Condensed), tombol berbentuk pil, dan kartu koral muda bersudut besar. Gayanya diadaptasi dari salesmore.pl, tetapi logo, gambar, dan huruf situs itu tidak dipakai. Semua aturannya ada di `css/coral.css`, khusus YMD-RTS, dimuat setelah `primer.css` dan hanya berlaku saat `data-scheme="coral"`. Jadi YMD-CAL tidak terpengaruh.

**Gaya Onyx & Perak**: latar hitam pekat dengan tinta hampir putih, judul besar berhuruf serif (Instrument Serif), judul bagian sans tipis dengan gradasi perak (Inter), kartu gelap bersudut 24 px dengan garis rambut dan kilau di tepi atas, tombol bersudut 16 px, kepala yang mengabur, serta aksen biru/ungu/hijau pada meter dan grafik. Gayanya diadaptasi dari resend.com, tetapi logo, gambar, dan huruf situs itu tidak dipakai; kedua huruf penggantinya (OFL) sudah ada di app. Gaya ini berwatak gelap: tema *otomatis* selalu gelap, sedangkan tema *terang* memberi versi kertas putih. Aturannya ada di `css/onyx.css` (khusus YMD-RTS, `data-scheme="onyx"`).

**Susunan layar** (Desember 2026): tab di paling atas dan tidak bergeser saat pindah tab; judul + kotak cari + ringkasan empat sel dalam satu blok, hanya di tab Cari; saringan Disiplin dan Jenis sebaris; sumber hasil ditulis sebagai teks (nomor, disiplin, jenis, judul, revisi), bukan tumpukan pil. Simbol huruf dan ikon kilau diganti ikon garis dari `js/icons.js` (`setLabel` menggambar simbol di depan label tombol sebagai ikon).

## Pakai di iPad

1. Buka `https://malegiw.github.io/YMD-RTS/` di Safari.
2. Ketuk **Bagikan** → **Tambahkan ke Layar Utama**.
3. Buka dari ikon di layar utama, lalu impor dokumen RTS di tab **Pustaka** (dari app Files atau iCloud Drive).

Setelah dibuka sekali, app bisa dipakai sepenuhnya offline. Saat ada versi baru, muncul pemberitahuan untuk memuat ulang.

## Data di perangkat

| Data | Tempat |
|---|---|
| Dokumen RTS dan indeksnya | IndexedDB `ymd-rts-app` (favorit = tanda `fav` di bidang `tags` dokumen, jadi ikut paket sinkron) |
| Sampul halaman pertama PDF | IndexedDB `ymd-rts-thumbs` (turunan, dibuat ulang bila hilang; sampul dokumen yang dihapus ikut dibuang) |
| Parameter, pasal tersimpan, catatan, data proyek, waktu sinkron, tampilan Pustaka (daftar/kisi, urutan, kelompok yang diciutkan), dokumen terakhir dibuka | localStorage `ymdrts.state.v1` (tampilan Pustaka & terakhir dibuka tidak ikut paket sinkron) |
| Daftar disiplin | localStorage `ymdrts.discs.v1` |
| Jejak dokumen yang dihapus (untuk sinkron) | localStorage `ymdrts.deleted.v1` |
| Bahasa dan tema | localStorage `ymdrts.lang`, `ymdrts.theme`, `ymdrts.skin` |
| Suara antarmuka hidup/mati | localStorage `ymdrts.sound` |
| Berkas app untuk offline | Cache Storage `ymd-rts-<versi>` |

Nama-nama ini sengaja berbeda dari YMD-CAL (`ymd-rts`, `ymd.rts.v1`, `ymd-ipad-…`). Kedua app berada di alamat `malegiw.github.io` yang sama, jadi datanya tidak saling menimpa.

Menghapus data situs di Safari (Pengaturan → Safari → Lanjutan → Data Situs Web) juga menghapus pustaka. Simpan paket sinkron .zip (semua PDF) sebagai cadangan (mis. di iCloud Drive).

## Sinkron antar perangkat (manual)

Tanpa server dan tanpa akun cloud: paket sinkron dikirim sendiri lewat AirDrop atau app Files.

1. Di perangkat asal: tab **Pustaka** → bagian **Sinkron ke perangkat lain** → **Ekspor paket sinkron (.zip)**. Tunggu sampai tombolnya berubah menjadi **Simpan / AirDrop paket**.
2. Ketuk **Simpan / AirDrop paket**: kirim lewat **AirDrop** ke iPad lain, atau **Simpan ke File** (iCloud Drive).
3. Di perangkat tujuan: tab **Pustaka** → pilih berkas `.zip` tersebut.
4. Supaya kedua perangkat sama persis, lakukan juga ke arah sebaliknya (B → A).

Isi paket: semua dokumen (teks & pasal), **PDF/DOCX/XLSX asli**, disiplin tambahan, **parameter yang ditetapkan**, **pasal tersimpan beserta catatan & urutannya**, **data proyek**, dan daftar dokumen/parameter/pasal yang dihapus.

Saat diimpor, isi paket **digabung**, tidak menimpa semuanya:

| Data | Aturan |
|---|---|
| Dokumen | Dokumen baru ditambah. Bila dokumen yang sama diubah (judul, disiplin, jenis), versi yang lebih baru menang. |
| Dokumen yang dihapus | Ikut terhapus bila dihapus setelah versi di perangkat ini. Muncul tombol **Urungkan**. Dokumen yang dihapus di perangkat ini tidak hidup lagi dari paket lama. |
| Parameter, pasal tersimpan, catatan, data proyek | Per butir, yang terakhir diubah menang. Hapusan atau pelepasan ikut. |
| PDF asli | Ditambahkan ke dokumen yang belum punya PDF. |

Mengimpor paket yang sama dua kali tidak mengubah apa-apa. Ringkasan hasilnya tampil di kotak impor, misalnya *Sinkron: 2 dokumen baru · 1 diperbarui · 3 PDF · 1 parameter diperbarui · 1 catatan diperbarui*.

**PDF yang ikut.** Setelah ekspor pertama, ada pilihan:
- **Semua PDF**: untuk perangkat yang baru atau belum pernah menerima paket.
- **PDF baru sejak ekspor terakhir**: paket kecil. Hanya PDF yang masuk ke perangkat ini setelah ekspor terakhir. Teks, parameter, dan pasal tetap lengkap.

**Paket teks saja (.json)** berisi hal yang sama tanpa PDF. PDF-nya bisa menyusul: impor PDF yang sama (nama & ukuran berkas sama) di Pustaka, dan berkas itu dilampirkan ke dokumen yang sudah ada, tanpa membuat dokumen ganda.

Folder RTS dari komputer juga bisa di-zip lalu diimpor sekaligus; isi `.zip` biasa (PDF, DOCX, XLSX, TXT) dibaca satu per satu.

### Dengan YMD-CAL

YMD-CAL memakai format paket yang sama (tab **Code Finding** → **Pustaka**), jadi pustaka dan parameter bisa disinkronkan antara kedua app. Parameter yang ditetapkan di Code Finding langsung dipakai pemeriksaan "Persyaratan RTS" di modul Desain YMD-CAL. Pasal tersimpan dan data proyek ikut tersimpan di YMD-CAL, walau tidak ditampilkan di sana, agar tidak hilang saat disinkronkan kembali.

Tab RTS di YMD-CAL juga bernama **Code Finding**, dengan lambang yang sama. Berkas yang **sama persis** di kedua repo (ubah di keduanya): `js/rts.js`, `js/cmdk.js`, `css/primer.css`, `js/bencho.js`, `css/bencho.css`, `js/brand.js`, `css/brand.css`, `css/coral.css`, `css/onyx.css`, `js/figure.js`, `css/figure.css`, `js/vendor/hairline.mjs`, `tests/suite_bencho.js`, dan `tests/suite_figure.js`. Kunci suara antarmuka diatur per app (`setSoundKey`): `ymdrts.sound` di sini, `ymd.sound` di YMD-CAL.

## Struktur

```
index.html              kerangka app + CSP
manifest.webmanifest    data PWA (nama, ikon, warna)
sw.js                   service worker: cache offline (daftar berkas + VERSION)
js/app.js               shell: header, bahasa, tema, daftar SW, pemberitahuan versi baru, isi palet ⌘K
js/brand.js             merek Code Finding: lambang baris kode + kaca pembesar dan tulisan yang interaktif, bertanda tangan "by YMD"
js/bencho.js            blok bencho.dev (MIT): geser untuk konfirmasi, meter penyimpanan, grafik bertumpuk, tumpukan pemberitahuan, suara
js/figure.js            figur garis Hairline (kaca pembesar, baki berkas): label dua bahasa, pembersihan figur yang lepas dari halaman
js/cmdk.js              palet perintah ⌘K (dialog bawaan, ARIA combobox, skor pencarian, riwayat); sama dengan YMD-CAL
js/rts_ui.js            tampilan: Cari, Parameter, Tersimpan, Pustaka, ringkasan ekspor
js/rts.js               mesin RTS (fungsi murni): sinonim, nilai teknis, pemecah pasal, indeks BM25, parameter
js/rts_store.js         IndexedDB + impor PDF/DOCX/XLSX/TXT, paket JSON & paket sinkron ZIP (tulis/baca ZIP, penggabungan & jejak hapus)
js/rts_thumbs.js        sampul halaman pertama PDF (pdf.js → JPEG 240 px), IndexedDB ymd-rts-thumbs, antrean satu per satu saat terlihat
js/lib_tools.js         logika Pustaka tanpa DOM: perlu perhatian, saring, urutkan, favorit, terakhir dibuka
js/rts_viewer.js        penampil halaman PDF
js/ui.js, js/core.js    bantu tampilan, ekspor (Excel/PDF/Cetak), bahasa, format angka
js/pdf.js, js/xlsx.js   penulis PDF dan XLSX tanpa pustaka luar
js/vendor/              pdf.js 4.10.38 (legacy build); hairline.mjs (@lucasmarkes/hairline 0.5.1, MIT, tiga figur); LICENSE-bencho.txt, LICENSE-hairline.txt
css/                    token warna, dasar, komponen, tema; primer.css (bentuk kontrol & huruf sistem); bencho.css (blok bencho.dev); brand.css (merek Code Finding); figure.css (palet & tata letak figur Hairline); coral.css (gaya Koral & Grafit); onyx.css (gaya Onyx & Perak, dimuat terakhir)
assets/fonts/           Instrument Sans & Barlow Condensed (gaya Koral & Grafit), Instrument Serif & Inter (gaya Onyx & Perak), woff2
icons/                  logo.svg (lambang Code Finding) dan ikon app PNG (Layar Utama, maskable)
tests/                  uji di peramban
CLAUDE.md, .claude/     petunjuk kerja & referensi desain untuk Claude (plugin Hallmark, Unslop, Astryx, 21st.dev; skill Hairline)
tools/build_sw.py       perbarui daftar berkas & VERSION di sw.js
```

## Pengembangan

Tidak ada langkah build. Jalankan server statis di folder ini:

```bash
python3 -m http.server 8620
```

- App: `http://127.0.0.1:8620/`
- Uji: `http://127.0.0.1:8620/tests/run.html` (mesin RTS, paket ZIP, penggabungan sinkron, ekspor, blok bencho, figur Hairline, Pustaka & sampul PDF; harus semua lolos)
- `?nosw` di alamat mematikan service worker dan menghapus cache `ymd-rts-*` (untuk pengembangan).

Setelah mengubah berkas app, perbarui daftar cache:

```bash
python3 tools/build_sw.py
```

## Deploy (GitHub Pages)

Settings → Pages → Source: **Deploy from a branch** → Branch **main**, folder **/ (root)** → Save. Alamatnya menjadi `https://malegiw.github.io/YMD-RTS/`.

## Lisensi pihak ketiga

- **pdf.js** (Mozilla): Apache License 2.0, lihat `js/vendor/LICENSE-pdfjs.txt`.
- **bencho.dev** (Lorenzo Cabra): blok gratis & suara, MIT License, lihat `js/vendor/LICENSE-bencho.txt`. Hanya blok gratis yang dipakai, ditulis ulang ke vanilla JS.
- **Hairline** (Lucas Marques): `@lucasmarkes/hairline` 0.5.1, MIT License, lihat `js/vendor/LICENSE-hairline.txt`. Skill `hairline-create` dan `hairline-adopt` di `.claude/skills/` juga MIT (`.claude/skills/LICENSE-hairline.txt`).
- **Instrument Serif, Instrument Sans, Inter, Barlow Condensed**: SIL Open Font License 1.1, lihat `assets/fonts/OFL.txt`.

## Referensi desain untuk Claude

Lima referensi dipasang untuk Claude Code di repo ini (lihat `CLAUDE.md`):

- `.claude/settings.json` mendaftarkan marketplace plugin dan menyalakan **Hallmark** (`nutlope/hallmark`), **Unslop** (`heydamir/unslop`), **Astryx** (`meta/astryx`), dan **21st.dev** (`21st-dev/magic-mcp`, termasuk server MCP `https://21st.dev/api/mcp`). Saat membuka repo ini, Claude Code menawarkan pemasangannya. MCP 21st.dev perlu masuk sekali lewat `/mcp` (OAuth); tidak ada kunci API di repo.
- `.claude/skills/hairline-create` dan `hairline-adopt` (dari `lucasmarkes/hairline`, MIT) untuk membuat figur Hairline baru.
- Astryx dan 21st.dev hanya rujukan pola: hasilnya React/Tailwind, jadi selalu diterjemahkan ke HTML/CSS/JS vanilla tanpa menambah framework.

Hasil audit dengan referensi ini (Desember 2026):

- **Hallmark** (`sloplint`, render 1280–1920 px dan 375 px): 0 FAIL. Warna literal di `css/primer.css`, `css/coral.css`, `css/onyx.css`, dan `css/brand.css` diangkat ke token tema; jarak px mentah di `css/primer.css` dan `css/bencho.css` diganti token `--space-*` (nilainya sama, tampilan tidak berubah); tombol nonaktif kini juga memakai kursor *not-allowed*; lebar palet ⌘K dan tumpukan pemberitahuan tidak lagi memakai `100vw`; centang kotak tidak lagi memantul. Sengaja dibiarkan: animasi tinggi pada batang grafik, cincin sorot, dan pemberitahuan blok bencho (mengganti dengan `transform` merusak sudut membulat batang pendek; semuanya mati saat *kurangi gerak*), ubin ringkasan setinggi 106 px (memang ubin), dan figur garis Hairline (diminta).
- **Unslop**: slop ringan, jadi mode polish. Tidak ada label kapital berjarak, tanda seru, `transition: all`, emoji sebagai ikon, atau gradasi ungu. Gradasi perak dan kilau tepi gaya Onyx dipertahankan karena bagian dari gaya yang dipilih dan tetap dalam satu warna netral.

## Catatan

Code Finding membantu membaca RTS. Selalu periksa kembali terhadap dokumen sumber dan revisi yang berlaku serta Design Basis proyek.

© Yan Malegi Diardi
