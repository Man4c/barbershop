# Frontend Structure

Project ini adalah SPA statis berbasis HTML, CSS, dan JavaScript modular.

## Entry Point

- `index.html`
- `styles.css`
- `script.js`

## CSS

`styles.css` mengimpor:

- `css/base.css`
- `css/navigation.css`
- `css/landing.css`
- `css/booking.css`
- `css/admin.css`
- `css/utilities.css`
- `css/responsive.css`

## JavaScript

File JS utama:

- `js/data.js`
- `js/helpers.js`
- `js/router.js`
- `js/landing.js`
- `js/booking.js`
- `js/admin.js`
- `script.js`

## Relasi

- `js/router.js` mengatur halaman aktif.
- `js/booking.js` mengatur [[booking-flow|Booking Flow]].
- `js/admin.js` mengatur [[admin-panel|Admin Panel]].
- `js/helpers.js` berisi helper untuk [[slot-system|Slot System]], rating, toast, format tanggal, dan format harga.
- Tampilan mobile dijelaskan di [[responsive-ui|Responsive UI]].
- Temuan struktur codebase dari Graphify dicatat di [[graphify-findings|Graphify Findings]].
