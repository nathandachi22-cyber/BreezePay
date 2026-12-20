# BreezePay — Bill Payment & Top-Up Application

Aplikasi web frontend untuk simulasi pembayaran tagihan rutin, cicilan biaya kuliah, dan pengisian pulsa/paket data. Dibuat menggunakan **HTML5, CSS3, dan Vanilla JavaScript (ES6+)** tanpa backend atau database.

> **Penting:** Semua pelanggan, NIM, nomor VA, QRIS, kode kasir, saldo, dan transaksi adalah data simulasi. Aplikasi ini tidak memproses uang sungguhan dan tidak terhubung ke bank, operator, kampus, PLN, PDAM, atau penyedia internet.

## Menjalankan aplikasi

1. Ekstrak folder `breezepay`.
2. Buka folder tersebut di Visual Studio Code.
3. Buka `index.html` di browser. Direkomendasikan memakai ekstensi **Live Server** pada VS Code, lalu klik kanan `index.html` → **Open with Live Server**.
4. Pastikan koneksi internet tersedia untuk memuat Google Fonts, Font Awesome, dan QRCode.js dari CDN. Sebagian besar fitur tetap dapat dicoba tanpa QRCode.js karena tersedia fallback QR demo.

Tidak perlu `npm install`, server backend, atau database.

## Fitur yang tersedia

- Dashboard dengan ringkasan jumlah transaksi, total pembayaran, layanan cepat, transaksi terbaru, dan banner informasi.
- Pembayaran tagihan PLN, PDAM, internet, serta seminar/event.
- Validasi nomor pelanggan dan pencarian dari data simulasi.
- Rincian tagihan: pelanggan, alamat, periode, tagihan pokok, denda, total, dan jatuh tempo.
- Tiga metode pembayaran simulasi: Virtual Account, QRIS dengan QR code dan countdown, serta Teller/Kasir.
- Cicilan biaya kuliah: pencarian NIM 12 digit, daftar tagihan semester, nomor tagihan, status lunas/belum lunas, pemilihan beberapa cicilan, dan perhitungan total otomatis.
- Isi pulsa dan paket data untuk Telkomsel, XL, Indosat, Tri, Smartfren, dan AXIS.
- Deteksi provider otomatis berdasarkan prefix nomor HP dan validasi nomor 10–13 digit yang diawali `08`.
- Preview produk sebelum pembayaran dan pilihan tiga metode pembayaran.
- Loading state, validasi form, notifikasi toast, dialog konfirmasi, dan struk transaksi.
- Penyimpanan riwayat transaksi dan status cicilan di LocalStorage.
- Filter riwayat transaksi, hapus riwayat dengan konfirmasi, lihat ulang struk, dan cetak struk.
- Layout responsif dengan navigasi bawah khusus tampilan mobile.

## Struktur folder

```text
breezepay/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── data.js
    └── app.js
```

## Data demo untuk pengujian

### Tagihan PLN

| Nomor pelanggan | Nama |
|---|---|
| `123456789012` | Budi Santoso |
| `123456789013` | Siti Rahmawati |
| `123456789014` | Andi Pratama |
| `123456789015` | Dewi Lestari |
| `123456789016` | Rizky Maulana |

### Tagihan PDAM

- `8001234567`
- `8001234568`
- `8001234569`

### Tagihan Internet

- `880012345678`
- `880012345679`
- `880012345680`

### Seminar / Event

- `SEMINAR2026A`
- `SEMINAR2026B`
- `EVENTTI2026`
- `SEMINAR2026C`
- `EVENTWEB2026`

### NIM demo

- `202310000001` — Natalius Dachi, Teknik Informatika, 9 item tagihan.
- `202310000002` — Putri Amelia, Sistem Informasi, 7 item tagihan.
- `202310000003` — Kevin Saputra, Teknik Informatika, 6 item tagihan.

NIM yang tidak terdaftar akan menampilkan pesan validasi.

### Contoh prefix provider

- Telkomsel: `0811`, `0812`, `0813`, `0821`, `0822`, `0852`, `0853`
- XL: `0817`, `0818`, `0819`, `0859`, `0877`, `0878`
- Indosat: `0814`, `0815`, `0816`, `0855`, `0856`, `0857`, `0858`
- Tri: `0895`–`0899`
- Smartfren: `0881`–`0889`
- AXIS: `0831`, `0832`, `0833`, `0838`

## Screenshot aplikasi

Screenshot desktop dan mobile belum disertakan karena tampilan perlu diambil dari browser saat aplikasi dijalankan di perangkat penguji. Untuk melengkapinya:

1. Jalankan aplikasi melalui Live Server.
2. Ambil screenshot dashboard pada ukuran desktop.
3. Buka Chrome DevTools → Toggle Device Toolbar, pilih ukuran ponsel, lalu ambil screenshot dashboard dan halaman transaksi.
4. Simpan gambar ke folder `screenshots/` dengan nama `desktop.png` dan `mobile.png`, lalu tambahkan gambar tersebut ke README sebelum pengumpulan.

## Penyimpanan lokal

Aplikasi menggunakan dua key LocalStorage:

- `breezepay_transactions_v1` — menyimpan transaksi yang berhasil disimulasikan.
- `breezepay_paid_spp_v1` — menyimpan status cicilan SPP yang sudah dibayar pada simulasi.

Untuk mengulang pengujian dari awal, buka DevTools browser → Application → Local Storage → hapus kedua key tersebut.

## Skenario pengujian yang disarankan

1. Buka Dashboard dan pastikan navigasi desktop/mobile dapat digunakan.
2. Buka Bayar Tagihan → PLN → isi `123456789012` → Cek Tagihan.
3. Coba ketiga metode pembayaran dan konfirmasi transaksi. Pastikan struk muncul.
4. Ulangi untuk PDAM, Internet, dan Seminar dengan data demo di atas.
5. Buka Biaya Kuliah → isi NIM `202310000001` → pilih beberapa cicilan belum lunas → pastikan total berubah otomatis → bayar.
6. Coba NIM tidak terdaftar, misalnya `999999999999`.
7. Buka Isi Pulsa & Data → masukkan nomor `081234567890` → pilih nominal → lanjutkan pembayaran.
8. Coba nomor HP tidak valid, misalnya `12345`.
9. Buka Riwayat Transaksi → coba filter, lihat struk, cetak struk, dan hapus riwayat.
10. Uji tampilan mobile melalui Chrome DevTools → Toggle Device Toolbar.

## Teknologi dan catatan implementasi

- HTML5 semantic structure dan atribut aksesibilitas dasar (`aria-label`, `aria-live`, dialog semantics).
- CSS Grid, Flexbox, CSS custom properties, media queries, serta print stylesheet.
- Vanilla JavaScript: event delegation, DOM rendering, regex validation, async simulation dengan `setTimeout`, dan LocalStorage.
- QRCode.js dan Font Awesome dimuat melalui CDN.

## Video demo (maksimal 5 menit)

Video dapat direkam dengan urutan: pengenalan dashboard (30 detik), pembayaran PLN dan pilihan metode (1 menit), pembayaran cicilan kuliah (1 menit), isi pulsa/paket data (1 menit), riwayat dan cetak struk (45 detik), lalu penutup (15 detik). Unggah video ke YouTube dan cantumkan tautannya pada laporan pengumpulan.
