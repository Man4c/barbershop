# LocalStorage Schema

Dokumen ini menjelaskan bentuk data yang disimpan di `localStorage`.

## Key

```js
kingsman_mvp_v1
```

## Root Object

```js
{
  services: [],
  barbers: [],
  bookings: []
}
```

## Service

```js
{
  id: 's1',
  name: 'Haircut Classic',
  duration: 45,
  price: 50000,
  icon: 'cut',
  desc: 'Potongan klasik presisi + cuci & styling.'
}
```

## Barber

```js
{
  id: 'b1',
  name: 'Andre Pratama',
  nickname: 'The Blade',
  specialty: 'Fade & Classic Cut',
  rating: 4.9,
  open: '10:00',
  close: '21:00',
  daysOff: [0],
  initials: 'AP'
}
```

## Booking

```js
{
  id: 'bk_xxxxxxx',
  code: 'KM-ABCDE',
  serviceIds: ['s1'],
  barberId: 'b1',
  date: '2026-07-24',
  time: '12:00',
  name: 'Nama Customer',
  phone: '081234567890',
  email: '',
  note: '',
  status: 'dikonfirmasi',
  createdAt: 1780000000000,
  rating: null,
  review: '',
  ratedAt: null
}
```

`rating`, `review`, dan `ratedAt` diisi ketika pelanggan memberi rating melalui halaman review setelah booking berstatus `selesai`. Data lama yang belum punya field ini dinormalisasi oleh `normalizeStore()`.

## Relasi

- `booking.serviceIds` mengarah ke `services`.
- `booking.barberId` mengarah ke `barbers`.
- Rating pelanggan dan rating barber dihitung dari `bookings` berstatus `selesai` yang punya `rating`.
- Schema ini dipakai oleh [[data-storage|Data Storage]], [[booking-flow|Booking Flow]], dan [[admin-panel|Admin Panel]].
