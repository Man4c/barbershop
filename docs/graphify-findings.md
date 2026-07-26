# Graphify Findings

Catatan ini merangkum hasil awal dari Graphify untuk project KINGSMAN Barbershop.

## Hasil Build

Graphify dijalankan dalam mode code-only karena ekstraksi dokumen dan gambar membutuhkan backend LLM.

Output utama:

- `graphify-out/graph.json`
- `graphify-out/graph.html`
- `graphify-out/GRAPH_REPORT.md`

Ringkasan graph:

- 106 nodes
- 182 edges
- 8 communities

## God Nodes

Node paling terhubung menurut Graphify:

1. `renderBooking()`
2. `renderAdmin()`
3. `barberDaySlots()`
4. `render()`
5. `adminBooking()`

Node tersebut menandakan area yang paling penting untuk hati-hati saat diubah.

## Tentang helpers.js

Graphify menyarankan pertanyaan:

> Should `helpers.js` be split into smaller, more focused modules?

Keputusan saat ini: **belum perlu dipecah**.

Alasannya:

- Ukuran `helpers.js` masih kecil.
- Fungsi-fungsinya masih mudah discan.
- Project masih memakai script global tanpa module bundler.
- Memecah file sekarang bisa menambah risiko urutan load script di `index.html`.

Namun, `helpers.js` memang memuat beberapa kategori helper:

- DOM helper: `$`, `app`
- Format helper: tanggal dan harga
- Data lookup: `getService`, `getBarber`
- UI helper: `toast`, `stars`, `avatarToneClass`
- Shop status: `witaNow`, `shopOpenStatus`
- Slot system: `barberDaySlots`, `availableSlots`, `bookingSlots`
- Auto assign: `barberDailyLoad`, `pickAutoAssignBarber`

Jika nanti file ini membesar, pecahan yang disarankan:

- `js/dom.js`
- `js/formatters.js`
- `js/ui-helpers.js`
- `js/shop-status.js`
- `js/slot-system.js`

Untuk saat ini, perubahan terbaik adalah menjaga dokumentasi dan tidak refactor tanpa kebutuhan nyata.

## Relasi

- [[frontend-structure|Frontend Structure]]
- [[slot-system|Slot System]]
- [[auto-assign|Auto Assign]]
- [[booking-flow|Booking Flow]]
- [[admin-panel|Admin Panel]]
