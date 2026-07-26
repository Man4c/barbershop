# KINGSMAN Project Map

Ini adalah peta dokumentasi utama untuk project KINGSMAN Barbershop.

## Core Flow

- [[booking-flow|Booking Flow]]
- [[slot-system|Slot System]]
- [[auto-assign|Auto Assign]]
- [[data-storage|Data Storage]]

## Admin

- [[admin-panel|Admin Panel]]
- [[localstorage-schema|LocalStorage Schema]]

## Frontend

- [[frontend-structure|Frontend Structure]]
- [[responsive-ui|Responsive UI]]
- [[graphify-findings|Graphify Findings]]

## Relasi Penting

[[booking-flow|Booking Flow]] memakai [[slot-system|Slot System]] untuk memilih tanggal dan jam.
[[slot-system|Slot System]] memakai [[auto-assign|Auto Assign]] ketika pelanggan memilih **Siapa Saja**.
Semua data dari booking dan admin tersimpan melalui [[data-storage|Data Storage]].
