# Admin Panel

Admin Panel adalah dashboard untuk mengelola booking, layanan, barber, dan laporan.

## Fitur

- Melihat booking harian dan mingguan.
- Mengubah status booking.
- Menyalin link ulasan untuk booking yang sudah `selesai`.
- Menambah, mengedit, dan menghapus layanan.
- Menambah, mengedit, dan menghapus barber.
- Melihat laporan layanan populer, pendapatan, dan performa barber.

## Status Booking

Status yang dipakai:

- `menunggu`
- `dikonfirmasi`
- `selesai`
- `no-show`
- `batal`

Status ini memengaruhi [[slot-system|Slot System]], terutama apakah sebuah slot dianggap terisi atau tidak.

Booking yang sudah `selesai` dapat menerima ulasan pelanggan melalui route `#/review?code=KODE_BOOKING`.
Rating dari ulasan selesai dihitung untuk rating pelanggan umum, rating barber, dan laporan.

## Penyimpanan

Setiap perubahan admin mengubah `store`, lalu memanggil `saveStore()`.
Detail penyimpanan ada di [[data-storage|Data Storage]] dan [[localstorage-schema|LocalStorage Schema]].

## Relasi

- Mengelola data layanan dan barber untuk [[booking-flow|Booking Flow]].
- Mengubah booking yang dipakai oleh [[slot-system|Slot System]].
- Membaca struktur data dari [[localstorage-schema|LocalStorage Schema]].

## Lokasi Kode

- `js/admin.js`
- `css/admin.css`
- `css/responsive.css`
