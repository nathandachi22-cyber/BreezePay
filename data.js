/*
 * BreezePay — data simulasi frontend.
 * Seluruh data di file ini adalah data dummy untuk kebutuhan pembelajaran.
 */
const BILL_DATA = {
  pln: {
    "123456789012": { name: "Budi Santoso", address: "Jl. Melati No. 12, Tangerang", period: "November 2026", amount: 245000, penalty: 0, due: "25 Desember 2026", customerType: "R1 / 1.300 VA" },
    "123456789013": { name: "Siti Rahmawati", address: "Jl. Mawar No. 8, Jakarta Selatan", period: "November 2026", amount: 318500, penalty: 5000, due: "22 Desember 2026", customerType: "R2 / 2.200 VA" },
    "123456789014": { name: "Andi Pratama", address: "Perumahan Griya Asri Blok C2, Depok", period: "November 2026", amount: 176000, penalty: 0, due: "28 Desember 2026", customerType: "R1 / 900 VA" },
    "123456789015": { name: "Dewi Lestari", address: "Jl. Kenanga No. 21, Bogor", period: "November 2026", amount: 425750, penalty: 12500, due: "20 Desember 2026", customerType: "R2 / 3.500 VA" },
    "123456789016": { name: "Rizky Maulana", address: "Jl. Pahlawan No. 4, Bekasi", period: "November 2026", amount: 98000, penalty: 0, due: "30 Desember 2026", customerType: "R1 / 900 VA" }
  },
  pdam: {
    "8001234567": { name: "Maya Anggraini", address: "Jl. Anggrek No. 5, Tangerang", period: "November 2026", amount: 86500, penalty: 0, due: "27 Desember 2026", customerType: "Reguler" },
    "8001234568": { name: "Fajar Nugroho", address: "Komplek Taman Sari Blok A1, Jakarta", period: "November 2026", amount: 112000, penalty: 3000, due: "23 Desember 2026", customerType: "Rumah Tangga" },
    "8001234569": { name: "Lina Kartika", address: "Jl. Raya Serpong No. 18, Tangerang Selatan", period: "November 2026", amount: 74500, penalty: 0, due: "29 Desember 2026", customerType: "Reguler" }
  },
  internet: {
    "880012345678": { name: "Arif Setiawan", address: "Jl. Cendana No. 10, Jakarta", period: "Desember 2026", amount: 325000, penalty: 0, due: "24 Desember 2026", customerType: "Fiber Home 30 Mbps" },
    "880012345679": { name: "Nadia Putri", address: "Jl. Pinang Raya No. 7, Bogor", period: "Desember 2026", amount: 425000, penalty: 10000, due: "21 Desember 2026", customerType: "Fiber Home 50 Mbps" },
    "880012345680": { name: "Hendra Wijaya", address: "Perumahan Bumi Indah, Depok", period: "Desember 2026", amount: 275000, penalty: 0, due: "26 Desember 2026", customerType: "Fiber Home 20 Mbps" }
  },
  seminar: {
    "SEMINAR2026A": { name: "Nadia Permata", address: "Seminar Nasional Teknologi Informasi", period: "Peserta Reguler", amount: 150000, penalty: 0, due: "31 Desember 2026", customerType: "Tiket Seminar" },
    "SEMINAR2026B": { name: "Rafi Akbar", address: "Workshop UI/UX Design 2026", period: "Peserta Mahasiswa", amount: 100000, penalty: 0, due: "31 Desember 2026", customerType: "Tiket Workshop" },
    "EVENTTI2026": { name: "Dina Amelia", address: "Seminar Digital Transformation", period: "Peserta VIP", amount: 250000, penalty: 0, due: "30 Desember 2026", customerType: "Tiket VIP" },
    "SEMINAR2026C": { name: "Bagus Saputra", address: "Seminar Cyber Security 2026", period: "Peserta Umum", amount: 175000, penalty: 5000, due: "29 Desember 2026", customerType: "Tiket Seminar" },
    "EVENTWEB2026": { name: "Citra Lestari", address: "Web Development Conference 2026", period: "Peserta Early Bird", amount: 225000, penalty: 0, due: "30 Desember 2026", customerType: "Tiket Konferensi" }
  }
};

const SPP_DATA = {
  "202310000001": { name: "Natalius Dachi", program: "Teknik Informatika", semester: "7 (Ganjil 2026/2027)", installments: [
    { id: 1, code: "261012431502201", desc: "REGISTRASI", amount: 500000, status: "unpaid" },
    { id: 2, code: "261012431502301", desc: "ANGSURAN KE-2", amount: 300000, status: "unpaid" },
    { id: 3, code: "261012431502401", desc: "ANGSURAN KE-3", amount: 300000, status: "unpaid" },
    { id: 4, code: "261012431500501", desc: "UTS", amount: 350000, status: "unpaid" },
    { id: 5, code: "261012431502501", desc: "ANGSURAN KE-4", amount: 300000, status: "unpaid" },
    { id: 6, code: "261012431502601", desc: "ANGSURAN KE-5", amount: 300000, status: "unpaid" },
    { id: 7, code: "261012431502701", desc: "ANGSURAN KE-6", amount: 300000, status: "unpaid" },
    { id: 8, code: "261012431500401", desc: "PRAKTEK", amount: 150000, status: "unpaid" },
    { id: 9, code: "261012431500601", desc: "UAS", amount: 350000, status: "unpaid" }
  ]},
  "202310000002": { name: "Putri Amelia", program: "Sistem Informasi", semester: "5 (Ganjil 2026/2027)", installments: [
    { id: 1, code: "886248962486431", desc: "SPP Semester 5 — Cicilan ke-1", amount: 1100000, status: "unpaid" },
    { id: 2, code: "886248962486432", desc: "SPP Semester 5 — Cicilan ke-2", amount: 1100000, status: "paid" },
    { id: 3, code: "886248962486433", desc: "SPP Semester 5 — Cicilan ke-3", amount: 1100000, status: "unpaid" },
    { id: 4, code: "886248962486434", desc: "UTS Semester 5", amount: 300000, status: "unpaid" },
    { id: 5, code: "886248962486435", desc: "UAS Semester 5", amount: 300000, status: "unpaid" },
    { id: 6, code: "886248962486436", desc: "Praktikum", amount: 250000, status: "paid" },
    { id: 7, code: "886248962486437", desc: "Registrasi Semester", amount: 150000, status: "unpaid" }
  ]},
  "202310000003": { name: "Kevin Saputra", program: "Teknik Informatika", semester: "3 (Ganjil 2026/2027)", installments: [
    { id: 1, code: "786248962486431", desc: "SPP Semester 3 — Cicilan ke-1", amount: 1000000, status: "paid" },
    { id: 2, code: "786248962486432", desc: "SPP Semester 3 — Cicilan ke-2", amount: 1000000, status: "unpaid" },
    { id: 3, code: "786248962486433", desc: "SPP Semester 3 — Cicilan ke-3", amount: 1000000, status: "unpaid" },
    { id: 4, code: "786248962486434", desc: "UTS Semester 3", amount: 275000, status: "unpaid" },
    { id: 5, code: "786248962486435", desc: "UAS Semester 3", amount: 275000, status: "unpaid" },
    { id: 6, code: "786248962486436", desc: "Praktikum", amount: 225000, status: "unpaid" }
  ]}
};

const PROVIDERS = [
  { id: "telkomsel", name: "Telkomsel", short: "TSEL", color: "#e84b4b", prefixes: ["0811","0812","0813","0821","0822","0852","0853","0823","0851"] },
  { id: "xl", name: "XL Axiata", short: "XL", color: "#3478db", prefixes: ["0817","0818","0819","0859","0877","0878"] },
  { id: "indosat", name: "Indosat", short: "IM3", color: "#f1a52a", prefixes: ["0814","0815","0816","0855","0856","0857","0858"] },
  { id: "tri", name: "Tri (3)", short: "3", color: "#7148b8", prefixes: ["0895","0896","0897","0898","0899"] },
  { id: "smartfren", name: "Smartfren", short: "SF", color: "#dc4b88", prefixes: ["0881","0882","0883","0884","0885","0886","0887","0888","0889"] },
  { id: "axis", name: "AXIS", short: "AXIS", color: "#8052c8", prefixes: ["0831","0832","0833","0838"] }
];

const TOPUP_PRODUCTS = {
  pulsa: [10000, 25000, 50000, 100000, 200000],
  data: [
    { id: "data-5", name: "Paket Hemat 5 GB", detail: "Masa aktif 7 hari", price: 18000 },
    { id: "data-12", name: "Paket Combo 12 GB", detail: "Masa aktif 30 hari", price: 45000 },
    { id: "data-25", name: "Paket Internet 25 GB", detail: "Masa aktif 30 hari", price: 75000 },
    { id: "data-50", name: "Paket Jumbo 50 GB", detail: "Masa aktif 30 hari", price: 110000 }
  ]
};
