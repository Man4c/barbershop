# Slot System

Slot System menentukan tanggal dan jam yang bisa dipilih pelanggan saat booking.

## Sumber Data

Slot dihitung dari:

- Jam kerja barber.
- Hari libur barber.
- Booking aktif yang sudah tersimpan.
- Mode pilihan barber spesifik atau **Siapa Saja**.

## Slot Terisi

Slot yang sudah terisi tetap tampil di UI sebagai `taken`.
Slot tersebut tidak memiliki aksi klik, sehingga tidak bisa dipilih.

Status `batal` tidak memblokir slot.
Status lain seperti `menunggu`, `dikonfirmasi`, `selesai`, dan `no-show` dianggap memblokir slot.

## Siapa Saja

Jika pelanggan memilih **Siapa Saja**, sistem memakai [[auto-assign|Auto Assign]] untuk menentukan barber terbaik pada jam yang dipilih.

## Relasi

- Dipakai oleh [[booking-flow|Booking Flow]].
- Membaca data dari [[data-storage|Data Storage]].
- Menggunakan [[auto-assign|Auto Assign]] untuk mode **Siapa Saja**.
- Dipengaruhi perubahan status dari [[admin-panel|Admin Panel]].

## Lokasi Kode

- `js/helpers.js`
  - `barberDaySlots()`
  - `isBarberFree()`
  - `availableSlots()`
  - `bookingSlots()`
- `js/booking.js`
