# CLAUDE.md

Project ini adalah website statis **KINGSMAN Barbershop**.

Sebelum mengerjakan task, baca file berikut:

1. `docs/index.md`
2. `docs/context.md`
3. `docs/graphify-findings.md`
4. `graphify-out/GRAPH_REPORT.md`
5. `graphify-out/graph.json`

Setelah sesi kerja atau ada keputusan penting, update `docs/context.md` dengan progress terbaru atau keputusan arsitektur baru.

## Ringkasan Project

- Frontend statis berbasis HTML, CSS, dan JavaScript modular.
- Customer booking flow ada di `js/booking.js`.
- Admin panel ada di `js/admin.js`.
- Data MVP tersimpan di `localStorage` dengan key `kingsman_mvp_v1`.
- Dokumentasi Obsidian ada di folder `docs/`.
- Graphify output ada di folder `graphify-out/`.

## Aturan Penting

- Jangan refactor besar tanpa alasan kuat.
- Ikuti struktur file yang sudah ada.
- Gunakan `apply_patch` untuk edit manual.
- Jangan menghapus perubahan user yang tidak terkait task.
- Setelah mengubah JavaScript, jalankan `node --check` pada file terkait.
- Untuk memahami relasi fitur, baca dokumentasi di `docs/`.
- Untuk memahami relasi kode, baca `graphify-out/GRAPH_REPORT.md` dan `graphify-out/graph.json`.

## Memory Project

Catatan teknis, progress terbaru, dan keputusan arsitektur yang berubah-ubah ada di `docs/context.md`. Jangan menduplikasi memory panjang di file ini; cukup update `docs/context.md`.

## File Penting

- `index.html`
- `styles.css`
- `script.js`
- `js/data.js`
- `js/helpers.js`
- `js/router.js`
- `js/landing.js`
- `js/booking.js`
- `js/admin.js`
- `css/base.css`
- `css/navigation.css`
- `css/landing.css`
- `css/booking.css`
- `css/admin.css`
- `css/utilities.css`
- `css/responsive.css`
