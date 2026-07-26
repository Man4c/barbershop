# Data Storage

Project ini masih memakai `localStorage` browser sebagai penyimpanan data MVP.

## Mekanisme

Saat website dibuka, `loadStore()` membaca data dari key:

```js
kingsman_mvp_v1
```

Jika data belum ada, sistem membuat data dummy dari `seedData()`.

Saat ada perubahan data, `saveStore()` menyimpan ulang seluruh object `store` ke `localStorage`.

## Data yang Disimpan

- `services`
- `barbers`
- `bookings`, termasuk rating/review pelanggan jika booking sudah selesai dan sudah diberi ulasan

Struktur detailnya ada di [[localstorage-schema|LocalStorage Schema]].

## Sumber Perubahan Data

- Pelanggan membuat booking melalui [[booking-flow|Booking Flow]].
- Pelanggan memberi rating melalui halaman review setelah booking berstatus `selesai`.
- Admin mengubah data melalui [[admin-panel|Admin Panel]].

## Batasan

Karena masih `localStorage`, data hanya tersimpan di browser dan perangkat yang sama.
Data tidak otomatis sinkron antar perangkat atau browser.

## Lokasi Kode

- `js/data.js`
- `js/booking.js`
- `js/admin.js`
