# Auto Assign Barber

Dokumen ini menjelaskan cara kerja pilihan **Siapa Saja** pada flow booking KINGSMAN Barbershop.

## Relasi

- Bagian dari [[booking-flow|Booking Flow]].
- Dipakai oleh [[slot-system|Slot System]].
- Membaca data dari [[data-storage|Data Storage]].
- Hasil akhirnya tersimpan mengikuti [[localstorage-schema|LocalStorage Schema]].

## Tujuan

Pilihan **Siapa Saja** digunakan saat pelanggan tidak memilih barber tertentu. Sistem akan memilih barber otomatis dari barber yang tersedia pada tanggal dan jam yang dipilih.

## Alur Singkat

1. Pelanggan memilih layanan.
2. Pelanggan memilih **Siapa Saja** di step barber.
3. Sistem menyimpan mode pilihan sebagai `draft.barberId = 'any'`.
4. Saat masuk step jadwal, sistem mencari slot dari semua barber.
5. Untuk setiap jam, sistem memilih satu barber terbaik berdasarkan prioritas auto assign.
6. Saat pelanggan memilih jam, barber hasil auto assign disimpan ke `draft.assignBarber`.
7. Saat booking dikonfirmasi, data booking menyimpan barber asli, bukan nilai `any`.

## Prioritas Pemilihan

Untuk setiap slot jam, sistem membuat daftar kandidat barber yang:

- Bekerja pada tanggal tersebut.
- Memiliki jam kerja yang mencakup slot tersebut.
- Tidak sedang punya booking aktif pada tanggal dan jam yang sama.

Setelah kandidat terkumpul, sistem memilih barber dengan urutan prioritas:

1. **Beban booking harian paling sedikit**
   Barber dengan jumlah booking aktif paling sedikit pada tanggal itu akan diprioritaskan.

2. **Rating tertinggi**
   Jika jumlah booking harian sama, barber dengan rating lebih tinggi akan dipilih.

3. **Nama secara alfabetis**
   Jika beban dan rating sama, nama barber dipakai sebagai penentu akhir agar hasil tetap stabil.

## Contoh

Misalnya pada Jumat, 24 Juli 2026 pukul 12:00 tersedia:

| Barber | Booking Hari Itu | Rating |
| --- | ---: | ---: |
| Andre Pratama | 2 | 4.9 |
| Rizky Maulana | 1 | 4.8 |
| Dimas Wahyu | 1 | 4.8 |

Sistem akan memilih **Dimas Wahyu** atau **Rizky Maulana** berdasarkan urutan nama alfabetis, karena keduanya punya beban dan rating yang sama.

Jika Andre punya rating lebih tinggi tetapi booking hariannya lebih banyak, Andre tetap tidak dipilih karena prioritas utama adalah pemerataan beban kerja.

## Lokasi Kode

Logika utama ada di:

- `js/helpers.js`
  - `barberDailyLoad(barberId, date)`
  - `pickAutoAssignBarber(candidates, date)`
  - `availableSlots(date, barberId)`

- `js/booking.js`
  - `pickBarber('any')`
  - `pickSlot(time, barberId)`
  - `confirmBooking()`

## Catatan

Status booking `batal` tidak dihitung sebagai beban kerja dan tidak memblokir slot. Status lain seperti `menunggu`, `dikonfirmasi`, dan `selesai` tetap dihitung sebagai booking aktif untuk tanggal tersebut.

Kembali ke [[index|KINGSMAN Project Map]].
