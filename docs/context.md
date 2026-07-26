# Context Project

File ini adalah memory kerja untuk project **KINGSMAN Barbershop**. Update file ini setelah sesi kerja, setelah ada keputusan arsitektur baru, atau setelah perilaku UI/logic penting berubah.

## Progress Terbaru

- Frontend sudah dipisah dari satu file menjadi struktur modular:
  - `index.html`
  - `styles.css`
  - `script.js`
  - `css/`
  - `js/`
- Dokumentasi teknis ada di `docs/`.
- Output Graphify ada di `graphify-out/`.
- Asset visual utama sudah dipasang:
  - `assets/images/hero-barbershop.png`
  - `assets/images/interior.jpg`
  - hasil potongan rambut di landing page
- Booking flow, admin panel, slot system, auto assign, dan localStorage sudah didokumentasikan.

## Keputusan Arsitektur

- Project saat ini tetap static SPA berbasis HTML/CSS/JavaScript tanpa framework.
- Data MVP tersimpan di `localStorage` dengan key `kingsman_mvp_v1`.
- `helpers.js` sengaja belum dipecah lebih jauh karena project masih kecil dan memakai script global.
- Urutan script global penting dan jangan diubah sembarangan:
  1. `js/data.js`
  2. `js/helpers.js`
  3. `js/router.js`
  4. `js/landing.js`
  5. `js/booking.js`
  6. `js/admin.js`
  7. `script.js`

## Keputusan Booking

- Pilihan **Siapa Saja** memakai auto assign.
- Auto assign memilih barber berdasarkan:
  1. jumlah booking aktif pada tanggal yang dipilih paling sedikit
  2. rating tertinggi
  3. nama alfabetis
- Slot yang sudah terisi tetap ditampilkan sebagai disabled/taken dan tidak bisa dipilih.
- Slot dihitung berdasarkan tanggal, jam kerja barber, hari libur barber, booking aktif, dan layanan yang dipilih.
- Jika user kembali ke step sebelumnya, pilihan di step setelahnya dibersihkan supaya draft lama tidak ikut terbawa.
- Booking dapat menyimpan rating pelanggan (`rating`, `review`, `ratedAt`) hanya setelah status booking `selesai`.
- Halaman sukses booking tidak menampilkan form rating. Review masuk lewat route `#/review?code=KODE_BOOKING` dan ditolak jika booking belum `selesai`.
- Hero `Rating pelanggan`, rating barber, laporan ulasan, dan tie-breaker auto assign hanya menghitung booking `selesai` yang punya rating.

## Keputusan UI

- Header dibuat fixed agar tetap muncul saat scroll.
- Hamburger mobile mendorong halaman turun saat dibuka.
- Hamburger mobile otomatis tertutup saat user scroll atau klik area luar menu.
- Link menu section (`Layanan`, `Barber`, `Lokasi`) memakai `goSection()` di `js/router.js` dengan offset header fixed.
- Jangan pakai anchor scroll bawaan untuk menu section karena posisi mobile bisa meleset saat menu sedang transisi.
- Service card dan barber card mobile sedang dicoba 2 kolom sebagai eksperimen UI.
- Tablet punya breakpoint khusus `641px-880px`: service 2 kolom, barber 2 kolom, result gallery 2 kolom, dan spacing hero/section disesuaikan agar tidak terasa seperti mobile yang diperbesar.
- Tablet portrait `641px-880px` memakai hero stack-center. Tablet/laptop kecil `881px-1024px` memakai hero 2 kolom agar hero card `KINGSMAN Barbershop` bersampingan dengan headline, dengan ukuran teks/card yang diperkecil agar muat.
- Admin tab mobile harus auto-scroll agar tab aktif terlihat di layar.
- Toast mobile harus berada di tengah bawah.
- Rating barber memakai visual star per rating, bukan sekadar 5 bintang penuh.
- Rating barber di landing/admin memakai rata-rata rating pelanggan per barber jika tersedia, fallback ke rating awal barber jika belum ada ulasan.
- Rating input di halaman review memakai SVG `ICONS.star`, bukan glyph `★`, agar posisi bintang presisi di tengah tombol.
- Admin report Mobile S memakai tab lebih compact dan stat card lebih pendek; selector review dibuat lebih spesifik agar rating star tetap horizontal.
- Tombol `Kembali` pada booking flow memakai SVG `ICONS.arrowLeft`, bukan karakter panah teks.
- Responsive polish 2026-07-25: hero tablet/mobile dibuat lebih pendek supaya value proposition muncul lebih cepat; booking stepper mobile memakai 5 kolom ringkas agar semua tahap terlihat tanpa horizontal page overflow; layar sangat kecil (`<=340px`) memakai service picker booking 1 kolom demi keterbacaan nama layanan.
- Responsive adapt 2026-07-25: `PRODUCT.md` ditambahkan sebagai konteks strategis desain; `.impeccable/live/config.json` disiapkan untuk static SPA `index.html`; viewport memakai `viewport-fit=cover`; CSS menambahkan safe-area handling, reduced-motion guard, hover fallback untuk touch device, table scroll admin, dan penguatan heading/action mobile agar lebih tahan layar sempit.
- Playwright responsive audit 2026-07-25: `scripts/responsive-audit.cjs` ditambahkan untuk mengecek landing, booking step, admin login/tab, dan review pada viewport 320, 360, 390, mobile landscape, 768, 1024, dan 1366. Hasil final: 70 skenario, 0 failure, 0 warning. Touch target mobile/tablet dinaikkan ke minimal 44px untuk brand, burger, tombol kecil, admin tab, segmented control, modal actions, dan action booking.
- Avatar profile fix 2026-07-25: `.avatar` dikunci dengan `aspect-ratio:1` dan `flex:0 0 auto` supaya circle inisial barber (AP/RM/BS/DW) tidak gepeng saat berada di flex layout admin mobile. Responsive audit sekarang juga mengecek `.avatar` tetap 1:1.
- Review mobile polish 2026-07-25: halaman review valid dibuat lebih compact pada mobile dengan `review-title` lebih kecil, padding `success-panel`/summary dipadatkan, rating box dirapikan, tombol rating dikunci 44px dan boleh wrap di 320px. Responsive audit menambah skenario `review-found` untuk kode `KM-UYJD3`; hasil final 77 skenario, 0 failure, 0 warning.
- Review rating 320px fix 2026-07-25: berdasarkan screenshot Chrome user, rating picker pada review valid dibuat tetap 5 bintang satu baris di 320px dengan gap 4px dan padding rating box lebih kecil pada `<=340px`, sambil mempertahankan tombol 44x44. Chrome tool tidak bisa inspect tab `file://` langsung karena browser-use policy, jadi verifikasi dilakukan via local Playwright viewport 320px dan audit penuh.
- Live server audit 2026-07-25: user menjalankan project di `http://127.0.0.1:8080/`; Playwright interactive dipakai untuk audit langsung ke server tersebut pada viewport 320, 360, 390, mobile landscape, dan tablet 768 untuk landing, booking, admin, dan review. Hasil: 50 skenario, 0 warning layout; satu console 404 transient di landing 320 tidak terulang saat dicek ulang dan tidak terdeteksi sebagai asset UI hilang.
- Chrome user-tab audit 2026-07-25: tab Chrome user `http://localhost:8080/#/admin` berhasil diklaim dan diukur langsung pada viewport 320px. Hasil metrics: `scrollWidth=320`, `canScrollX=false`, tidak ada touch target <44px, dan tidak ada `.avatar` gepeng; screenshot viewport Chrome tersimpan di folder visualizations live-8080-audit.
- Mobile ergonomics polish 2026-07-25: `css/responsive.css` dipoles agar landing mobile lebih action-first (CTA hero 320px turun dari sekitar 818px menjadi 402px dari top viewport), hero image tetap tampil setelah CTA, input/form mobile minimal 48px dengan font 16px, flow action booking minimal 48px, dan admin tab mobile dibuat sticky di bawah fixed header. Audit ulang live `8080` pada 50 skenario menghasilkan 0 failure dan 0 warning; tab Chrome user admin 320px setelah reload tetap `scrollWidth=320`, `canScrollX=false`, tanpa touch target kecil dan tanpa avatar gepeng.
- Short-height mobile audit 2026-07-25: audit live `8080` khusus viewport `320x642`, `375x642`, dan `425x642` untuk landing, booking, admin, dan review menghasilkan 30 skenario, 0 failure, 0 warning. CTA hero tetap muncul above-the-fold (`firstCtaBottom`: 402/378/364px), review rating tetap 5 tombol satu baris 44x44 di 320px, dan tidak ada horizontal overflow.
- Favicon 2026-07-26: brand favicon ditambahkan dengan desain gold rounded square dan ikon gunting gelap. File root `favicon.ico` dibuat agar request otomatis browser `/favicon.ico` tidak 404; source SVG ada di `assets/favicon.svg`, apple touch icon di `assets/apple-touch-icon.png`, dan `index.html` sekarang memuat link favicon eksplisit. Request Chrome DevTools `/.well-known/appspecific/com.chrome.devtools.json` tetap normal bila 404 pada static server dan bukan asset aplikasi.
- Deploy demo 2026-07-26: project dinilai siap untuk demo landing + simulasi booking sebagai static SPA. Target deploy awal adalah GitHub repo `Man4c/barbershop.git` dan Cloudflare Pages dengan build command `exit 0` serta output directory root `/`. Batasan tetap: data booking/admin masih `localStorage`, sehingga belum untuk operasional nyata lintas perangkat.

## Catatan Admin

- Admin panel membaca data dari `store` dan menyimpan perubahan ke `localStorage`.
- Revenue/laporan tidak menghitung booking batal atau no-show.
- Service yang masih dipakai booking tidak boleh dihapus.
- Admin panel mobile sedang dirapikan agar card, tab, dan laporan tidak overflow.

## Verifikasi

Setelah mengubah JavaScript, jalankan:

```powershell
node --check js\file-terkait.js
```

Untuk validasi gabungan script global, cek dengan urutan script seperti di bagian "Keputusan Arsitektur".
