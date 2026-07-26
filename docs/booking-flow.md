# Booking Flow

Booking Flow adalah alur pelanggan dari memilih layanan sampai booking terkonfirmasi.

## Step

1. Pilih layanan.
2. Pilih barber atau **Siapa Saja**.
3. Pilih tanggal dan jam.
4. Isi data pelanggan.
5. Konfirmasi booking.

## State Utama

State sementara booking disimpan di `draft` pada `js/booking.js`.

Field penting:

- `serviceIds`
- `barberId`
- `date`
- `time`
- `assignBarber`
- `name`
- `phone`
- `email`
- `note`

## Relasi

- Step barber terhubung ke [[auto-assign|Auto Assign]].
- Step jadwal memakai [[slot-system|Slot System]].
- Saat konfirmasi, data masuk ke [[data-storage|Data Storage]].
- Halaman sukses booking hanya menampilkan detail booking dan kode booking; rating tidak diminta di tahap ini.
- Rating pelanggan diberikan melalui `#/review?code=KODE_BOOKING` setelah booking berstatus `selesai`.
- Tampilan flow dipengaruhi [[responsive-ui|Responsive UI]].

## Lokasi Kode

- `js/booking.js`
- `js/helpers.js`
- `css/booking.css`
- `css/responsive.css`
