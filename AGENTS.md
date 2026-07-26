# AGENTS.md

Project ini adalah website statis **KINGSMAN Barbershop**.

Sebelum mengerjakan task, baca:

1. `docs/index.md`
2. `docs/context.md`
3. `docs/graphify-findings.md`
4. `graphify-out/GRAPH_REPORT.md`
5. `graphify-out/graph.json`

Setelah sesi kerja atau ada keputusan penting, update `docs/context.md` dengan progress terbaru atau keputusan arsitektur baru.

## Project Context

- Frontend HTML/CSS/JavaScript modular.
- Customer booking flow: `js/booking.js`.
- Admin panel: `js/admin.js`.
- Data layer dan dummy seed: `js/data.js`.
- Shared helpers dan slot logic: `js/helpers.js`.
- SPA router dan nav state: `js/router.js`.
- Styling dibagi dalam folder `css/`.
- Dokumentasi Obsidian ada di `docs/`.
- Graphify output ada di `graphify-out/`.

## Working Rules

- Jangan refactor besar kecuali memang dibutuhkan oleh task.
- Ikuti pola file dan style yang sudah ada.
- Jangan revert atau hapus perubahan user yang tidak terkait.
- Pakai `apply_patch` untuk edit manual.
- Setelah mengubah JS, jalankan `node --check` pada file terkait.
- Untuk perubahan UI mobile, cek `css/responsive.css`.
- Untuk booking/slot/auto assign, cek `docs/booking-flow.md`, `docs/slot-system.md`, dan `docs/auto-assign.md`.

## Project Memory

- Progress terbaru dan keputusan arsitektur hidup di `docs/context.md`.
- Jangan menduplikasi memory panjang di file ini.
- Jika ada perubahan penting pada UI, booking logic, admin logic, storage, atau struktur file, update `docs/context.md`.

## Verification

Gunakan:

```powershell
node --check js\file-terkait.js
```

Untuk cek gabungan script, ikuti urutan:

1. `js/data.js`
2. `js/helpers.js`
3. `js/router.js`
4. `js/landing.js`
5. `js/booking.js`
6. `js/admin.js`
7. `script.js`
