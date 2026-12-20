# BreezePay — Payments, made lighter

BreezePay adalah aplikasi frontend simulasi pembayaran tagihan multi-layanan, biaya kuliah, pulsa, dan paket data. Project ini dibuat dengan HTML, CSS, dan Vanilla JavaScript tanpa backend.

## Cara menjalankan
1. Ekstrak folder `BreezePay`.
2. Buka `index.html` menggunakan browser modern.
3. Pastikan koneksi internet tersedia untuk memuat Google Fonts, Font Awesome, dan QRCode.js dari CDN.

## Fitur
- Dashboard dan saldo simulasi.
- Pembayaran PLN, PDAM, internet, serta seminar/event.
- Pembayaran beberapa cicilan kuliah sekaligus.
- Pembelian pulsa dan paket data.
- Metode simulasi saldo BreezePay, Virtual Account, QRIS, dan teller/kasir.
- Bukti pembayaran yang dapat dicetak.
- Riwayat transaksi, pencarian, dan filter.
- LocalStorage, dark mode, toast notification, dan layout mobile-first.

## Data demo

### Tagihan
| Layanan | Nomor demo |
|---|---|
| PLN | 123456789012 |
| PLN | 123456789013 |
| PDAM | 32145678901 |
| Internet | 880012345678 |
| Seminar | BREEZE26A |

Data lainnya tersedia pada `js/data.js`.

### NIM mahasiswa
- `202310001` — Alya Rahma Putri
- `202310002` — Dimas Arya Pratama
- `202310003` — Nabila Zahra

## Catatan
Semua transaksi, QRIS, Virtual Account, dan kode kasir hanya simulasi frontend. Tidak ada uang sungguhan yang diproses. Data disimpan secara lokal pada browser melalui LocalStorage.

## Struktur
- `index.html` — struktur halaman dan navigasi.
- `css/` — styling utama, responsive, dan print.
- `js/data.js` — data dummy.
- `js/storage.js` — LocalStorage.
- `js/` lainnya — modul fitur aplikasi.
