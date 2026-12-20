/* BreezePay — seluruh interaksi berjalan di browser (tanpa backend). */
(() => {
  'use strict';
  const STORAGE = { transactions: 'breezepay_transactions_v1', paidSPP: 'breezepay_paid_spp_v1' };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const app = $('#app-content');
  const modalRoot = $('#modal-root');
  const state = {
    view: 'dashboard', billCategory: 'pln', billResult: null, billError: '', nimError: '', paymentMethod: '',
    nim: '', student: null, selectedSPP: [], topupType: 'pulsa', provider: null,
    phone: '', topupProduct: null, topupPreview: null, historyFilter: 'all', pending: null,
    qrisInterval: null
  };

  const rupiah = value => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0);
  const today = () => new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date());
  const dateTime = () => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date());
  const escapeHTML = value => String(value ?? '').replace(/[&<>'"]/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[char]));
  const getTransactions = () => { try { return JSON.parse(localStorage.getItem(STORAGE.transactions) || '[]'); } catch { return []; } };
  const saveTransactions = items => localStorage.setItem(STORAGE.transactions, JSON.stringify(items));
  const getPaidSPP = () => { try { return JSON.parse(localStorage.getItem(STORAGE.paidSPP) || '[]'); } catch { return []; } };
  const savePaidSPP = items => localStorage.setItem(STORAGE.paidSPP, JSON.stringify(items));
  const transactionId = () => `BK${Date.now().toString().slice(-8)}${Math.floor(Math.random()*90+10)}`;
  const iconForType = type => ({ pln:'fa-bolt', pdam:'fa-droplet', internet:'fa-wifi', seminar:'fa-ticket', spp:'fa-graduation-cap', pulsa:'fa-mobile-screen-button', data:'fa-signal' }[type] || 'fa-receipt');
  const labelForType = type => ({ pln:'Listrik PLN', pdam:'Air PDAM', internet:'Internet', seminar:'Seminar / Event', spp:'Biaya Kuliah', pulsa:'Pulsa', data:'Paket Data' }[type] || 'Pembayaran');

  function toast(message, type = 'success') {
    const icon = type === 'error' ? 'fa-circle-exclamation' : type === 'info' ? 'fa-circle-info' : 'fa-circle-check';
    const el = document.createElement('div'); el.className = `toast ${type}`;
    el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHTML(message)}</span>`;
    $('#toast-root').append(el); setTimeout(() => el.remove(), 3600);
  }
  function setView(view) {
    state.view = view; state.paymentMethod = '';
    if (view !== 'bills' && view !== 'bill-result') state.billResult = null;
    render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function updateNav() {
    $$('[data-view]').forEach(btn => btn.classList.toggle('active', btn.dataset.view === state.view || (state.view === 'bill-result' && btn.dataset.view === 'bills')));
    const labels = { dashboard:'Beranda', bills:'Bayar Tagihan', 'bill-result':'Detail Tagihan', tuition:'Biaya Kuliah', topup:'Isi Pulsa & Data', history:'Riwayat Transaksi' };
    $('#page-label').textContent = labels[state.view] || 'Beranda';
  }
  function heading(eyebrow, title, desc, extra = '') {
    return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1><p>${desc}</p></div>${extra}</div>`;
  }
  function render() {
    updateNav();
    const views = { dashboard: renderDashboard, bills: renderBills, 'bill-result': renderBillResultPage, tuition: renderTuition, topup: renderTopup, history: renderHistory };
    app.innerHTML = (views[state.view] || renderDashboard)();
  }
  function renderDashboard() {
    const tx = getTransactions(); const total = tx.reduce((sum, item) => sum + item.amount, 0);
    const latest = tx.slice(0, 3);
    return `${heading('RINGKASAN AKTIVITAS','Selamat datang di BreezePay 👋','Satu tempat untuk mengelola pembayaran rutin dan kebutuhan digitalmu.',`<div class="date-label"><i class="fa-regular fa-calendar"></i>${today()}</div>`)}
      <section class="hero"><div class="hero-copy"><span class="hero-tag"><i class="fa-solid fa-sparkles"></i> PRAKTIS · AMAN · CEPAT</span><h2>Semua pembayaran,<br>jadi lebih sederhana.</h2><p>Bayar tagihan bulanan, lunasi biaya kuliah, dan isi pulsa dalam satu aplikasi.</p><button data-view="bills">Mulai pembayaran <i class="fa-solid fa-arrow-right"></i></button></div><div class="hero-art"><div class="hero-card"><div class="chip"></div><strong>BreezePay</strong><small>ONE APP. ALL PAYMENTS.</small><div class="hero-coins"><i class="fa-solid fa-bolt"></i></div></div></div></section>
      <section class="stats-grid"><div class="stat-card"><div><small>Total transaksi</small><strong>${tx.length}</strong></div><div class="stat-icon green"><i class="fa-solid fa-receipt"></i></div></div><div class="stat-card"><div><small>Total pembayaran</small><strong>${rupiah(total)}</strong></div><div class="stat-icon orange"><i class="fa-solid fa-wallet"></i></div></div><div class="stat-card"><div><small>Status akun</small><strong style="font-size:14px;color:var(--green)">Aktif</strong></div><div class="stat-icon blue"><i class="fa-solid fa-shield-halved"></i></div></div></section>
      <section><div class="section-head"><div><h2>Layanan untukmu</h2><p>Pilih layanan yang ingin kamu selesaikan hari ini.</p></div><button class="text-link" data-view="bills">Lihat semua <i class="fa-solid fa-arrow-right"></i></button></div>
      <div class="service-grid">
        <button class="service-card" data-view="bills" data-category="pln"><span class="service-icon electric"><i class="fa-solid fa-bolt"></i></span><span><strong>Listrik PLN</strong><small>Cek dan bayar tagihan listrik</small></span></button>
        <button class="service-card" data-view="bills" data-category="pdam"><span class="service-icon water"><i class="fa-solid fa-droplet"></i></span><span><strong>Air PDAM</strong><small>Bayar pemakaian air bulanan</small></span></button>
        <button class="service-card" data-view="bills" data-category="internet"><span class="service-icon internet"><i class="fa-solid fa-wifi"></i></span><span><strong>Internet</strong><small>Bayar Wi-Fi rumahmu</small></span></button>
        <button class="service-card" data-view="bills" data-category="seminar"><span class="service-icon event"><i class="fa-solid fa-ticket"></i></span><span><strong>Seminar / Event</strong><small>Bayar tiket dan registrasi</small></span></button>
        <button class="service-card" data-view="tuition"><span class="service-icon education"><i class="fa-solid fa-graduation-cap"></i></span><span><strong>Biaya Kuliah</strong><small>Cek cicilan semester</small></span></button>
        <button class="service-card" data-view="topup"><span class="service-icon phone"><i class="fa-solid fa-mobile-screen-button"></i></span><span><strong>Pulsa & Paket Data</strong><small>Top-up semua provider</small></span></button>
      </div></section>
      <section class="dashboard-bottom"><div class="panel"><div class="panel-title"><h3>Transaksi terbaru</h3><button data-view="history">Lihat riwayat <i class="fa-solid fa-arrow-right"></i></button></div>${latest.length ? latest.map(tx => `<div class="transaction-mini"><div class="mini-service-icon"><i class="fa-solid ${iconForType(tx.type)}"></i></div><div class="transaction-info"><strong>${escapeHTML(tx.title)}</strong><small>${escapeHTML(tx.date)} · ${escapeHTML(tx.id)}</small></div><div class="amount">${rupiah(tx.amount)}<span class="status-text">Berhasil</span></div></div>`).join('') : `<div class="empty-state" style="padding:25px 10px"><i class="fa-regular fa-folder-open"></i><strong>Belum ada transaksi</strong><p>Transaksimu akan muncul di sini.</p></div>`}</div>
      <div class="promo-card"><span class="promo-label">#BAYARJADIMUDAH</span><h3>Waktunya rapikan semua tagihanmu.</h3><p>Pantau pembayaran dan simpan bukti transaksi di satu tempat.</p><button data-view="history">Cek aktivitas</button><i class="fa-solid fa-wand-magic-sparkles promo-spark"></i></div></section>
      <div class="security-note"><i class="fa-solid fa-circle-info"></i><span><strong>Perhatian:</strong> BreezePay adalah aplikasi simulasi frontend. Saldo, pembayaran, nomor VA, dan QRIS hanya contoh untuk keperluan pembelajaran; tidak ada uang sungguhan yang diproses.</span></div>`;
  }
  function renderBills() {
    const categories = [ ['pln','fa-bolt','Listrik'], ['pdam','fa-droplet','PDAM'], ['internet','fa-wifi','Internet'], ['seminar','fa-ticket','Seminar'] ];
    const isSeminar = state.billCategory === 'seminar';
    const demoIds = Object.keys(BILL_DATA[state.billCategory] || {});
    return `${heading('PEMBAYARAN RUTIN','Bayar Tagihan','Pilih kategori layanan, masukkan nomor pelanggan, lalu cek detail tagihan.', '<div class="page-visual"><img src="assets/bills.svg" alt="Ilustrasi tagihan"></div>')}
      <div class="content-grid"><div><section class="form-card"><h2>Tagihan apa yang ingin dibayar?</h2><p>Pilih jenis layanan dan masukkan nomor pelanggan yang terdaftar di data simulasi.</p>
        <div class="category-tabs">${categories.map(([id,icon,label])=>`<button class="category-tab ${state.billCategory===id?'active':''}" data-action="bill-category" data-category="${id}"><i class="fa-solid ${icon}"></i>${label}</button>`).join('')}</div>
        <form id="bill-form" novalidate><div class="field"><label for="customer-number">${isSeminar?'Kode Registrasi':'Nomor ID Pelanggan'} <span class="optional">${isSeminar?'Alfanumerik':'Angka saja'}</span></label><div class="input-wrap"><i class="fa-solid ${isSeminar?'fa-ticket':'fa-hashtag'}"></i><input id="customer-number" name="customerNumber" autocomplete="off" placeholder="${isSeminar?'Contoh: SEMINAR2026A':'Masukkan nomor pelanggan'}" value="${escapeHTML($('#customer-number')?.value || '')}" maxlength="${isSeminar?24:16}" /></div><div class="field-error" id="bill-error">${escapeHTML(state.billError)}</div><div class="hint">${isSeminar?'Kode dapat berisi huruf dan angka.':'Nomor pelanggan 8–12 digit sesuai kategori layanan.'}</div><div class="demo-ids"><span>${isSeminar?'Kode simulasi':'Nomor simulasi'}:</span>${demoIds.map(id=>`<button type="button" data-action="use-demo-id" data-id="${escapeHTML(id)}">${escapeHTML(id)}</button>`).join('')}</div></div>
        <button class="primary-btn full-btn" type="submit" id="check-bill"><i class="fa-solid fa-magnifying-glass"></i> Cek Tagihan</button></form>
        </section></div>
        <aside class="side-info"><h3><i class="fa-regular fa-lightbulb"></i> Informasi layanan</h3>
          <div class="info-row"><i class="fa-solid fa-bolt"></i><div><strong>Listrik PLN</strong><small>Masukkan ID pelanggan 12 digit untuk melihat tagihan listrik bulanan.</small></div></div>
          <div class="info-row"><i class="fa-solid fa-droplet"></i><div><strong>Air PDAM</strong><small>Gunakan nomor pelanggan PDAM 10 digit.</small></div></div>
          <div class="info-row"><i class="fa-solid fa-wifi"></i><div><strong>Internet</strong><small>Masukkan ID pelanggan internet 12 digit.</small></div></div>
          <div class="info-row"><i class="fa-solid fa-ticket"></i><div><strong>Seminar / Event</strong><small>Gunakan kode registrasi alfanumerik dari panitia.</small></div></div>
          <div class="security-note"><i class="fa-solid fa-lock"></i><span>Data pelanggan pada aplikasi ini sepenuhnya data dummy.</span></div>
        </aside></div>`;
  }
  function renderBillResultPage() {
    const bill = state.billResult;
    if (!bill) {
      state.view = 'bills';
      return renderBills();
    }
    return `${heading('HASIL PEMERIKSAAN','Detail Tagihan','Periksa detail tagihan dan pilih metode pembayaran yang tersedia.', `<div class="heading-actions"><div class="page-visual compact"><img src="assets/bills.svg" alt="Ilustrasi detail tagihan"></div><button class="secondary-btn" data-action="back-to-bills"><i class="fa-solid fa-arrow-left"></i> Kembali</button></div>`)}
      <div class="bill-result-page"><div class="form-card">${renderBillResult(bill)}</div></div>`;
  }
  function renderBillResult(bill) {
    const total = bill.amount + bill.penalty;
    return `<section class="result-card"><div class="result-top"><div><h3>Detail tagihan ditemukan</h3><p>${escapeHTML(labelForType(state.billCategory))} · ID ${escapeHTML(bill.customerId)}</p></div><span class="bill-badge">BELUM LUNAS</span></div>
      <div class="detail-list"><div class="detail-item"><small>Nama pelanggan</small><strong>${escapeHTML(bill.name)}</strong></div><div class="detail-item"><small>Jenis layanan</small><strong>${escapeHTML(bill.customerType)}</strong></div><div class="detail-item"><small>Alamat / layanan</small><strong>${escapeHTML(bill.address)}</strong></div><div class="detail-item"><small>Periode</small><strong>${escapeHTML(bill.period)}</strong></div><div class="detail-item"><small>Tagihan pokok</small><strong>${rupiah(bill.amount)}</strong></div><div class="detail-item"><small>Denda</small><strong>${rupiah(bill.penalty)}</strong></div><div class="detail-item"><small>Jatuh tempo</small><strong>${escapeHTML(bill.due)}</strong></div></div>
      <div class="total-line"><span>Total pembayaran</span><strong>${rupiah(total)}</strong></div>
      ${renderPaymentMethods('bill', total)}
    </section>`;
  }
  function renderPaymentMethods(context, total) {
    return `<div class="method-wrap"><h3>Metode pembayaran</h3><p>Pilih salah satu metode untuk melihat instruksi pembayaran simulasi.</p><div class="method-options">
      <button class="method-option ${state.paymentMethod==='va'?'active':''}" data-action="select-method" data-method="va"><i class="fa-solid fa-building-columns"></i><strong>Virtual Account</strong><small>Transfer bank</small></button>
      <button class="method-option ${state.paymentMethod==='qris'?'active':''}" data-action="select-method" data-method="qris"><i class="fa-solid fa-qrcode"></i><strong>QRIS</strong><small>Pindai kode QR</small></button>
      <button class="method-option ${state.paymentMethod==='teller'?'active':''}" data-action="select-method" data-method="teller"><i class="fa-solid fa-store"></i><strong>Teller / Kasir</strong><small>Bayar langsung</small></button></div>
      ${state.paymentMethod ? renderPaymentInstruction(context, total) : ''}</div>`;
  }
  function renderPaymentInstruction(context, total) {
    const code = state.pending?.paymentCode || `880${Math.floor(100000000000 + Math.random()*899999999999)}`;
    state.pending = state.pending || {}; state.pending.paymentCode = code;
    if (state.paymentMethod === 'va') return `<div class="payment-instructions"><strong><i class="fa-solid fa-building-columns"></i> Instruksi Virtual Account</strong><p>Transfer melalui ATM, mobile banking, atau internet banking ke salah satu rekening virtual di bawah ini.</p><div class="copy-row">BCA · ${code}<button data-action="copy-code" data-code="${code}"><i class="fa-regular fa-copy"></i> Salin</button></div><div class="copy-row">Mandiri · ${code.slice(0,12)}${(Number(code.slice(-1))+1)%10}<button data-action="copy-code" data-code="${code.slice(0,12)}${(Number(code.slice(-1))+1)%10}"><i class="fa-regular fa-copy"></i> Salin</button></div><p>Nominal transfer: <strong>${rupiah(total)}</strong>. Nomor VA hanya berlaku pada simulasi ini.</p><button class="primary-btn full-btn" data-action="pay-now" data-context="${context}" style="margin-top:9px"><i class="fa-solid fa-check"></i> Bayar Sekarang</button></div>`;
    if (state.paymentMethod === 'qris') return `<div class="payment-instructions"><strong><i class="fa-solid fa-qrcode"></i> Scan QRIS Simulasi</strong><div class="qr-holder"><div id="qrcode" aria-label="QR code pembayaran"></div><div><strong>${rupiah(total)}</strong><p>Pindai kode QR menggunakan aplikasi pembayaran yang mendukung QRIS. <span class="timer" id="qr-timer">05:00</span></p><small>Kode QR ini hanya untuk demonstrasi, bukan pembayaran sungguhan.</small></div></div><button class="primary-btn full-btn" data-action="pay-now" data-context="${context}" style="margin-top:12px"><i class="fa-solid fa-check"></i> Simulasikan Pembayaran</button></div>`;
    return `<div class="payment-instructions"><strong><i class="fa-solid fa-store"></i> Pembayaran di Teller / Kasir</strong><p>Tunjukkan kode berikut kepada petugas loket (lokasi simulasi):</p><div class="copy-row">${code.slice(0,4)}-${code.slice(4,8)}-${code.slice(8,12)}<button data-action="copy-code" data-code="${code}"><i class="fa-regular fa-copy"></i> Salin</button></div><p><strong>Lokasi simulasi:</strong><br>• BreezePay Point — Jl. Sudirman No. 10, Tangerang<br>• Mitra Kasir — Jl. Raya Serpong No. 25, Tangerang Selatan</p><p>Total pembayaran: <strong>${rupiah(total)}</strong></p><button class="primary-btn full-btn" data-action="pay-now" data-context="${context}" style="margin-top:9px"><i class="fa-solid fa-check"></i> Konfirmasi di Kasir</button></div>`;
  }
  function renderTuition() {
    const student = state.student;
    const paid = getPaidSPP();
    let rows = '';
    if (student) {
      rows = student.installments.map(item => {
        const isPaid = item.status === 'paid' || paid.includes(`${state.nim}:${item.id}`);
        const checked = state.selectedSPP.includes(item.id);
        return `<tr><td>${escapeHTML(item.code)}</td><td>${item.id}</td><td><strong>${escapeHTML(item.desc)}</strong><small>${isPaid?'Lunas':'Belum Lunas'}</small></td><td>${rupiah(item.amount)}</td><td class="check-cell"><input type="checkbox" aria-label="Pilih ${escapeHTML(item.desc)}" data-action="toggle-spp" data-id="${item.id}" ${checked?'checked':''} ${isPaid?'disabled':''}></td></tr>`;
      }).join('');
    }
    const sum = student ? student.installments.filter(x=>state.selectedSPP.includes(x.id) && x.status !== 'paid' && !paid.includes(`${state.nim}:${x.id}`)).reduce((s,x)=>s+x.amount,0) : 0;
    return `${heading('LAYANAN AKADEMIK','Biaya Kuliah / SPP','Cek tagihan semester dan pilih beberapa cicilan untuk dibayar sekaligus.', '<div class="page-visual"><img src="assets/tuition.svg" alt="Ilustrasi biaya kuliah"></div>')}
      <div class="student-banner"><div><h3>Urusan kuliah, lebih mudah.</h3><p>Kelola pembayaran SPP, UTS, UAS, dan biaya akademik lainnya.</p></div><i class="fa-solid fa-graduation-cap"></i></div>
      <section class="form-card"><h2>Temukan tagihan mahasiswa</h2><p>Masukkan NIM 12 digit untuk melihat daftar tagihan semester.</p><form id="nim-form" novalidate><div class="field"><label for="nim-input">Nomor Induk Mahasiswa (NIM)</label><div class="input-wrap"><i class="fa-solid fa-id-card"></i><input id="nim-input" inputmode="numeric" maxlength="12" placeholder="Contoh: 202310000001" value="${escapeHTML(state.nim)}" /></div><div class="field-error" id="nim-error">${escapeHTML(state.nimError)}</div><div class="hint">Data demo: 202310000001, 202310000002, atau 202310000003.</div></div><button class="primary-btn" type="submit" id="find-nim"><i class="fa-solid fa-magnifying-glass"></i> Lihat Tagihan Semester</button></form></section>
      ${student ? `<section class="form-card" style="margin-top:17px"><div class="section-head"><div><h2>Daftar tagihan semester</h2><p>${escapeHTML(student.name)} · ${escapeHTML(student.program)} · Semester ${escapeHTML(student.semester)}</p></div><span class="bill-badge">NIM ${escapeHTML(state.nim)}</span></div><div class="tuition-table-wrap"><table class="tuition-table"><thead><tr><th>No. Tagihan</th><th>No. Urut</th><th>Pembayaran</th><th>Jumlah Bayar</th><th>Pilih</th></tr></thead><tbody>${rows}</tbody></table></div><div class="tuition-summary"><div><small>Total tagihan dipilih</small><strong>${rupiah(sum)}</strong><small>${state.selectedSPP.length} item dipilih</small></div><button class="primary-btn" data-action="pay-spp" ${sum<=0?'disabled':''}><i class="fa-solid fa-wallet"></i> Lanjutkan Pembayaran</button></div>${state.selectedSPP.length ? `<div class="security-note"><i class="fa-solid fa-circle-info"></i><span>Pastikan cicilan yang dipilih sudah benar. Item berstatus lunas tidak dapat dipilih kembali.</span></div>`:''}</section>` : ''}`;
  }
  function renderTopup() {
    const provider = state.provider;
    const products = state.topupType === 'pulsa' ? TOPUP_PRODUCTS.pulsa.map(n=>({id:`pulsa-${n}`,name:`Pulsa ${rupiah(n)}`,detail:'Isi ulang saldo pulsa',price:n})) : TOPUP_PRODUCTS.data;
    return `${heading('PRODUK DIGITAL','Isi Pulsa & Paket Data','Pilih provider, masukkan nomor HP, lalu tentukan produk yang kamu butuhkan.', '<div class="page-visual"><img src="assets/topup.svg" alt="Ilustrasi isi pulsa"></div>')}
      <div class="content-grid"><div class="form-card"><h2>1. Pilih provider</h2><p>Provider dapat terdeteksi otomatis dari awalan nomor HP.</p><div class="provider-grid">${PROVIDERS.map(p=>`<button class="provider-option ${provider?.id===p.id?'active':''}" data-action="choose-provider" data-provider="${p.id}"><span class="provider-logo" style="background:${p.color}">${p.short}</span><strong>${p.name}</strong></button>`).join('')}</div>
        <div class="field"><label for="phone-input">Nomor HP tujuan</label><div class="input-wrap"><i class="fa-solid fa-phone"></i><input id="phone-input" inputmode="numeric" maxlength="13" placeholder="08xxxxxxxxxx" value="${escapeHTML(state.phone)}" /></div><div class="field-error" id="phone-error"></div><div class="hint" id="provider-hint">Nomor harus diawali 08 dan terdiri dari 10–13 digit.</div></div>
        <div class="product-toggle"><button class="${state.topupType==='pulsa'?'active':''}" data-action="topup-type" data-type="pulsa">Pulsa</button><button class="${state.topupType==='data'?'active':''}" data-action="topup-type" data-type="data">Paket Data</button></div>
        <div class="field"><label>Pilih nominal / paket</label><div class="nominal-grid">${products.map(p=>`<button class="nominal-option ${state.topupProduct?.id===p.id?'active':''}" data-action="choose-product" data-id="${p.id}" data-price="${p.price}" data-name="${escapeHTML(p.name)}">${state.topupType==='pulsa'?rupiah(p.price):escapeHTML(p.name)}<small>${state.topupType==='pulsa'?'Harga sesuai nominal':rupiah(p.price)}</small></button>`).join('')}</div></div>
        <div id="topup-preview">${state.topupPreview ? renderTopupPreview() : ''}</div></div>
        <aside class="side-info"><h3><i class="fa-solid fa-circle-info"></i> Informasi top-up</h3><div class="info-row"><i class="fa-solid fa-mobile-screen-button"></i><div><strong>Nomor aktif</strong><small>Pastikan nomor tujuan sudah benar sebelum melanjutkan transaksi.</small></div></div><div class="info-row"><i class="fa-solid fa-bolt"></i><div><strong>Proses instan (simulasi)</strong><small>Produk akan ditampilkan sebagai berhasil setelah proses pembayaran demo.</small></div></div><div class="info-row"><i class="fa-solid fa-shield-halved"></i><div><strong>Tanpa transaksi sungguhan</strong><small>Tidak ada pulsa atau kuota nyata yang dikirim ke nomor tujuan.</small></div></div></aside></div>`;
  }
  function renderTopupPreview() {
    if (!state.topupPreview) return '';
    const p = state.topupPreview;
    return `<div class="preview-strip"><div><small>Preview pembelian</small><strong>${escapeHTML(p.productName)} · ${escapeHTML(p.providerName)}</strong><small>${escapeHTML(p.phone)}</small></div><div class="preview-price">${rupiah(p.price)}</div></div><button class="primary-btn full-btn" data-action="continue-topup"><i class="fa-solid fa-arrow-right"></i> Lanjut ke Pembayaran</button>`;
  }
  function renderHistory() {
    const all = getTransactions();
    const filtered = all.filter(tx => { if (state.historyFilter === 'all') return true; if (state.historyFilter === 'bill') return ['pln','pdam','internet','seminar'].includes(tx.type); if (state.historyFilter === 'pulsa') return ['pulsa','data'].includes(tx.type); return tx.type === state.historyFilter; });
    const filters = [['all','Semua'],['bill','Tagihan'],['spp','Kuliah'],['pulsa','Pulsa & Data']];
    const normalized = filtered.map(tx => ({...tx, category: tx.type === 'spp' ? 'spp' : ['pulsa','data'].includes(tx.type) ? 'pulsa' : 'bill'}));
    return `${heading('AKTIVITAS AKUN','Riwayat Transaksi','Pantau semua transaksi simulasi yang tersimpan di perangkat ini.', '<div class="page-visual"><img src="assets/history.svg" alt="Ilustrasi riwayat transaksi"></div>')}
      <div class="history-toolbar"><div class="filter-group">${filters.map(([id,label])=>`<button class="filter-btn ${state.historyFilter===id?'active':''}" data-action="history-filter" data-filter="${id}">${label}</button>`).join('')}</div><button class="danger-btn" data-action="clear-history" ${all.length?'':'disabled'}><i class="fa-regular fa-trash-can"></i> Hapus riwayat</button></div>
      <div class="history-card">${normalized.length ? `<table class="history-table"><thead><tr><th>DETAIL TRANSAKSI</th><th>TANGGAL</th><th>METODE</th><th>JUMLAH</th><th>STATUS</th><th></th></tr></thead><tbody>${normalized.map(tx=>`<tr><td><strong>${escapeHTML(tx.title)}</strong><small>${escapeHTML(tx.id)}</small></td><td>${escapeHTML(tx.date)}</td><td>${escapeHTML(tx.methodLabel)}</td><td><strong>${rupiah(tx.amount)}</strong></td><td><span class="paid-pill">Berhasil</span></td><td><button class="text-link" data-action="show-receipt" data-id="${escapeHTML(tx.id)}">Struk</button></td></tr>`).join('')}</tbody></table>` : `<div class="empty-state"><i class="fa-solid fa-receipt"></i><strong>Belum ada transaksi</strong><p>Transaksi yang berhasil akan tersimpan dan tampil di halaman ini.</p><button class="primary-btn" data-view="bills">Mulai bayar tagihan</button></div>`}</div>
      <div class="security-note"><i class="fa-solid fa-database"></i><span>Riwayat disimpan menggunakan LocalStorage browser ini. Menghapus data browser dapat menghilangkan riwayat simulasi.</span></div>`;
  }

  function autoDetectProvider(phone) {
    if (!phone || phone.length < 4) return null;
    return PROVIDERS.find(p => p.prefixes.some(prefix => phone.startsWith(prefix))) || null;
  }
  function findBill(category, customerId) {
    const raw = BILL_DATA[category]?.[customerId];
    if (!raw) return null;
    return { ...raw, customerId, category };
  }
  function showLoading(button, text) {
    if (!button) return () => {};
    const original = button.innerHTML; button.disabled = true; button.innerHTML = `<span class="spinner"></span> ${text}`;
    return () => { button.disabled = false; button.innerHTML = original; };
  }
  async function checkBill(form) {
    const input = $('#customer-number'); const error = $('#bill-error'); const value = input.value.trim().toUpperCase();
    const valid = state.billCategory === 'seminar' ? /^[A-Z0-9]{8,24}$/.test(value) : /^\d{8,12}$/.test(value);
    if (!valid) { state.billError = state.billCategory === 'seminar' ? 'Kode registrasi harus 8–24 karakter alfanumerik.' : 'Nomor pelanggan harus terdiri dari 8–12 digit angka.'; error.textContent = state.billError; input.focus(); return; }
    const button = $('#check-bill'); const reset = showLoading(button, 'Memeriksa tagihan...'); state.billError = ''; error.textContent = '';
    await new Promise(resolve => setTimeout(resolve, 1000));
    const bill = findBill(state.billCategory, value); reset();
    if (!bill) { state.billError = 'Data tidak ditemukan. Periksa kembali nomor atau gunakan salah satu data demo.'; toast('Tagihan tidak ditemukan.', 'error'); state.billResult = null; }
    else { state.billError = ''; state.billResult = bill; state.paymentMethod = ''; state.pending = { context:'bill', title:`${labelForType(state.billCategory)} - ${bill.name}`, type:state.billCategory === 'seminar' ? 'seminar' : state.billCategory, amount:bill.amount+bill.penalty, customer:bill.customerId, details:bill }; toast('Tagihan berhasil ditemukan.'); state.view = 'bill-result'; }
    render(); window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  async function findStudent() {
    const input = $('#nim-input'); const error = $('#nim-error'); const nim = input.value.trim();
    if (!/^\d{12}$/.test(nim)) { state.nimError = 'NIM harus terdiri dari 12 digit angka.'; error.textContent = state.nimError; input.focus(); return; }
    state.nimError = ''; const button = $('#find-nim'); const reset = showLoading(button, 'Memuat tagihan...');
    await new Promise(resolve => setTimeout(resolve, 850)); reset();
    const student = SPP_DATA[nim];
    if (!student) { state.nimError = 'NIM tidak terdaftar pada data simulasi.'; state.student = null; state.nim = nim; state.selectedSPP = []; toast('Data mahasiswa tidak ditemukan.', 'error'); }
    else { state.nimError = ''; state.nim = nim; state.student = student; state.selectedSPP = []; toast(`Tagihan ${student.name} berhasil dimuat.`); }
    render();
  }
  function chooseTopupProduct(button) {
    const phone = $('#phone-input')?.value.trim() || state.phone;
    const phoneError = $('#phone-error');
    if (!/^08\d{8,11}$/.test(phone)) { if (phoneError) phoneError.textContent = 'Nomor HP harus diawali 08 dan terdiri dari 10–13 digit.'; $('#phone-input')?.focus(); toast('Periksa nomor HP tujuan.', 'error'); return; }
    const detected = autoDetectProvider(phone); const selected = state.provider || detected;
    if (!selected) { toast('Provider belum dapat dikenali. Pilih provider secara manual.', 'error'); return; }
    if (detected && selected.id !== detected.id) { toast(`Awalan nomor terdeteksi sebagai ${detected.name}. Periksa pilihan provider.`, 'error'); return; }
    state.phone = phone;
    state.topupPreview = { phone, providerName:selected.name, productName:button.dataset.name, price:Number(button.dataset.price), productId:button.dataset.id, type:state.topupType };
    render();
  }
  function openPaymentModal(pending) {
    state.pending = pending;
    const methodLabels = { va:'Virtual Account', qris:'QRIS', teller:'Teller / Kasir' };
    const ref = pending.paymentCode || `880${Math.floor(100000000000 + Math.random()*899999999999)}`;
    pending.paymentCode = ref;
    modalRoot.innerHTML = `<div class="modal-backdrop" role="presentation"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="payment-modal-title"><div class="modal-head"><h2 id="payment-modal-title">Konfirmasi pembayaran</h2><button class="modal-close" data-action="close-modal" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div><div class="result-top"><div><h3>${escapeHTML(pending.title)}</h3><p>Periksa kembali detail sebelum konfirmasi.</p></div><span class="bill-badge">SIMULASI</span></div><div class="detail-list"><div class="detail-item"><small>Nomor referensi</small><strong>${escapeHTML(pending.customer || pending.phone || pending.nim || '-')}</strong></div><div class="detail-item"><small>Metode pembayaran</small><strong>${methodLabels[state.paymentMethod]}</strong></div><div class="detail-item"><small>Waktu</small><strong>${dateTime()}</strong></div><div class="detail-item"><small>Status</small><strong>Menunggu konfirmasi</strong></div></div><div class="total-line"><span>Total pembayaran</span><strong>${rupiah(pending.amount)}</strong></div><div class="security-note"><i class="fa-solid fa-circle-info"></i><span>Dengan menekan tombol konfirmasi, aplikasi hanya akan membuat catatan transaksi demo di LocalStorage. Tidak ada uang yang ditarik.</span></div><div class="modal-actions"><button class="secondary-btn" data-action="close-modal">Batal</button><button class="primary-btn" data-action="confirm-payment"><i class="fa-solid fa-lock"></i> Konfirmasi & Bayar</button></div></section></div>`;
  }
  async function processPayment() {
    const btn = $('[data-action="confirm-payment"]'); const reset = showLoading(btn, 'Memproses pembayaran...');
    await new Promise(resolve => setTimeout(resolve, 1300)); reset();
    const p = state.pending; if (!p) return;
    const tx = {
      id: transactionId(), type:p.type, title:p.title, amount:p.amount,
      method:state.paymentMethod, methodLabel:({va:'Virtual Account',qris:'QRIS',teller:'Teller / Kasir'})[state.paymentMethod],
      customer:p.customer || p.phone || p.nim || '', date:dateTime(), timestamp:Date.now(), status:'success', details:p.details || null,
      provider:p.provider || null, productName:p.productName || null
    };
    const txs = getTransactions(); txs.unshift(tx); saveTransactions(txs);
    if (p.type === 'spp' && p.sppItems) {
      const paid = getPaidSPP(); p.sppItems.forEach(id => { const key = `${p.nim}:${id}`; if (!paid.includes(key)) paid.push(key); }); savePaidSPP(paid);
      state.selectedSPP = []; state.student = SPP_DATA[p.nim];
    }
    modalRoot.innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="receipt-title"><div class="modal-head"><h2 id="receipt-title">Pembayaran berhasil</h2><button class="modal-close" data-action="close-modal" aria-label="Tutup"><i class="fa-solid fa-xmark"></i></button></div>${receiptHTML(tx)}<div class="modal-actions"><button class="secondary-btn" data-action="close-modal">Tutup</button><button class="primary-btn" data-action="print-receipt"><i class="fa-solid fa-print"></i> Cetak Struk</button></div></section></div>`;
    state.pending = null; toast('Pembayaran simulasi berhasil disimpan.'); render();
  }
  function receiptHTML(tx) {
    return `<div class="receipt" id="receipt-content"><div class="receipt-brand"><span class="brand-mark"><i class="fa-solid fa-wallet"></i></span> BreezePay</div><div class="receipt-success"><div class="success-check"><i class="fa-solid fa-check"></i></div><h2>Pembayaran Berhasil</h2><p>Transaksi simulasi telah tercatat.</p></div><div class="receipt-amount"><small>Total pembayaran</small><strong>${rupiah(tx.amount)}</strong></div><div class="receipt-row"><span>ID Transaksi</span><strong>${escapeHTML(tx.id)}</strong></div><div class="receipt-row"><span>Layanan</span><strong>${escapeHTML(tx.title)}</strong></div><div class="receipt-row"><span>Nomor tujuan / ID</span><strong>${escapeHTML(tx.customer || '-')}</strong></div><div class="receipt-row"><span>Metode</span><strong>${escapeHTML(tx.methodLabel)}</strong></div><div class="receipt-row"><span>Tanggal</span><strong>${escapeHTML(tx.date)}</strong></div><div class="receipt-row"><span>Status</span><strong style="color:#16866f">BERHASIL</strong></div><div class="receipt-note">Terima kasih telah menggunakan BreezePay.<br>Ini adalah bukti pembayaran simulasi, bukan bukti transaksi keuangan nyata.</div></div>`;
  }
  function printReceipt() {
    document.body.classList.add('printing-receipt');
    window.print();
  }
  function closeModal() { modalRoot.innerHTML = ''; }
  function renderQR() {
    if (state.paymentMethod !== 'qris' || !$('#qrcode')) return;
    const text = `BREEZEPAY|${state.pending?.paymentCode || 'DEMO'}|${state.pending?.amount || 0}`;
    if (window.QRCode) new QRCode($('#qrcode'), { text, width:100, height:100, colorDark:'#163c38', colorLight:'#ffffff', correctLevel:QRCode.CorrectLevel.M });
    else $('#qrcode').innerHTML = '<div style="width:100px;height:100px;display:grid;place-items:center;background:repeating-linear-gradient(45deg,#183b36 0 5px,#fff 5px 10px);color:#fff;font-size:8px;text-align:center">QR DEMO</div>';
    let remain = 300; clearInterval(state.qrisInterval);
    state.qrisInterval = setInterval(() => { remain--; const node = $('#qr-timer'); if (!node || remain <= 0) { clearInterval(state.qrisInterval); if(node) node.textContent='Kedaluwarsa'; return; } node.textContent = `${String(Math.floor(remain/60)).padStart(2,'0')}:${String(remain%60).padStart(2,'0')}`; }, 1000);
  }

  document.addEventListener('click', event => {
    const viewBtn = event.target.closest('[data-view]');
    if (viewBtn) {
      const view = viewBtn.dataset.view;
      if (view === 'bills' && viewBtn.dataset.category) state.billCategory = viewBtn.dataset.category;
      setView(view); return;
    }
    const btn = event.target.closest('[data-action]'); if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'back-to-bills') { setView('bills'); return; }
    if (action === 'bill-category') { state.billCategory = btn.dataset.category; state.billResult = null; state.billError = ''; state.paymentMethod = ''; render(); }
    if (action === 'select-method') { state.paymentMethod = btn.dataset.method; render(); renderQR(); }
    if (action === 'copy-code') { navigator.clipboard?.writeText(btn.dataset.code).then(()=>toast('Kode pembayaran disalin.')).catch(()=>toast('Tidak dapat menyalin otomatis.', 'error')); }
    if (action === 'pay-now') {
      if (!state.paymentMethod) { toast('Pilih metode pembayaran terlebih dahulu.', 'error'); return; }
      if (btn.dataset.context === 'bill' && state.billResult) openPaymentModal(state.pending || { type:state.billCategory, title:`${labelForType(state.billCategory)} - ${state.billResult.name}`, amount:state.billResult.amount+state.billResult.penalty, customer:state.billResult.customerId, details:state.billResult });
    }
    if (action === 'use-demo-id') {
      const input = $('#customer-number');
      if (input) {
        input.value = btn.dataset.id;
        state.billError = '';
        input.focus();
      }
    }
    if (action === 'choose-provider') { state.provider = PROVIDERS.find(p=>p.id===btn.dataset.provider); state.topupPreview = null; render(); }
    if (action === 'topup-type') { state.topupType = btn.dataset.type; state.topupProduct = null; state.topupPreview = null; render(); }
    if (action === 'choose-product') { state.topupProduct = { id:btn.dataset.id, name:btn.dataset.name, price:Number(btn.dataset.price) }; chooseTopupProduct(btn); }
    if (action === 'continue-topup') {
      if (!state.topupPreview) return;
      state.pending = { type:state.topupPreview.type, title:`${state.topupPreview.productName} - ${state.topupPreview.phone}`, amount:state.topupPreview.price, phone:state.topupPreview.phone, provider:state.topupPreview.providerName, productName:state.topupPreview.productName };
      state.paymentMethod = ''; openTopupMethodModal();
    }
    if (action === 'toggle-spp') {
      const id = Number(btn.dataset.id); state.selectedSPP = btn.checked ? [...state.selectedSPP,id] : state.selectedSPP.filter(x=>x!==id); render();
    }
    if (action === 'pay-spp') {
      const paid = getPaidSPP(); const items = state.student?.installments.filter(x=>state.selectedSPP.includes(x.id) && x.status!=='paid' && !paid.includes(`${state.nim}:${x.id}`)) || [];
      if (!items.length) { toast('Pilih minimal satu cicilan yang belum lunas.', 'error'); return; }
      state.pending = { type:'spp', title:`Biaya Kuliah - ${state.student.name}`, amount:items.reduce((s,x)=>s+x.amount,0), nim:state.nim, customer:state.nim, sppItems:items.map(x=>x.id), details:items };
      openTopupMethodModal();
    }
    if (action === 'history-filter') { state.historyFilter = btn.dataset.filter; render(); }
    if (action === 'clear-history') {
      if (confirm('Hapus seluruh riwayat transaksi di perangkat ini? Data yang dihapus tidak dapat dikembalikan.')) { saveTransactions([]); toast('Riwayat transaksi berhasil dihapus.'); render(); }
    }
    if (action === 'show-receipt') { const tx = getTransactions().find(x=>x.id===btn.dataset.id); if(tx) { modalRoot.innerHTML=`<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>Bukti transaksi</h2><button class="modal-close" data-action="close-modal"><i class="fa-solid fa-xmark"></i></button></div>${receiptHTML(tx)}<div class="modal-actions"><button class="primary-btn" data-action="print-receipt"><i class="fa-solid fa-print"></i> Cetak Struk</button></div></section></div>`; } }
    if (action === 'close-modal') closeModal();
    if (action === 'confirm-payment') processPayment();
    if (action === 'print-receipt') printReceipt();
    if (action === 'show-help') { modalRoot.innerHTML=`<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h2>Pusat Bantuan BreezePay</h2><button class="modal-close" data-action="close-modal"><i class="fa-solid fa-xmark"></i></button></div><div class="info-row"><i class="fa-solid fa-circle-info"></i><div><strong>Aplikasi ini hanya simulasi</strong><small>Tidak ada koneksi ke bank, operator seluler, kampus, atau penyedia layanan nyata.</small></div></div><div class="info-row"><i class="fa-solid fa-database"></i><div><strong>Di mana data disimpan?</strong><small>Riwayat transaksi dan status cicilan disimpan secara lokal di browser menggunakan LocalStorage.</small></div></div><div class="info-row"><i class="fa-solid fa-receipt"></i><div><strong>Bagaimana mencetak struk?</strong><small>Buka Riwayat Transaksi, tekan tombol Struk, lalu pilih Cetak Struk.</small></div></div></section></div>`; }
  });
  window.addEventListener('afterprint', () => document.body.classList.remove('printing-receipt'));

  function openTopupMethodModal() {
    const methodLabels = { va:'Virtual Account', qris:'QRIS', teller:'Teller / Kasir' };
    modalRoot.innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="method-modal-title"><div class="modal-head"><h2 id="method-modal-title">Pilih metode pembayaran</h2><button class="modal-close" data-action="close-modal"><i class="fa-solid fa-xmark"></i></button></div><p style="color:#89989c;font-size:10px;margin-top:-7px">${escapeHTML(state.pending?.title || '')}</p><div class="total-line"><span>Total pembayaran</span><strong>${rupiah(state.pending?.amount || 0)}</strong></div><div class="method-options" style="margin-top:16px"><button class="method-option" data-action="modal-method" data-method="va"><i class="fa-solid fa-building-columns"></i><strong>Virtual Account</strong><small>Transfer bank</small></button><button class="method-option" data-action="modal-method" data-method="qris"><i class="fa-solid fa-qrcode"></i><strong>QRIS</strong><small>Pindai kode QR</small></button><button class="method-option" data-action="modal-method" data-method="teller"><i class="fa-solid fa-store"></i><strong>Teller / Kasir</strong><small>Bayar langsung</small></button></div><div id="modal-method-info"></div></section></div>`;
  }
  document.addEventListener('click', event => {
    const btn = event.target.closest('[data-action="modal-method"]'); if (!btn) return;
    state.paymentMethod = btn.dataset.method;
    $$('[data-action="modal-method"]').forEach(node=>node.classList.toggle('active',node===btn));
    const p = state.pending; const code = p.paymentCode || `880${Math.floor(100000000000 + Math.random()*899999999999)}`; p.paymentCode=code;
    const target = $('#modal-method-info');
    let instruction = '';
    if(state.paymentMethod==='va') instruction = `<div class="payment-instructions"><strong>Virtual Account BCA / Mandiri</strong><div class="copy-row">${code}<button data-action="copy-code" data-code="${code}">Salin</button></div><p>Transfer sebesar <strong>${rupiah(p.amount)}</strong> ke nomor VA di atas.</p></div>`;
    if(state.paymentMethod==='qris') instruction = `<div class="payment-instructions"><strong>QRIS Demo</strong><div class="qr-holder"><div id="modal-qrcode"></div><div><strong>${rupiah(p.amount)}</strong><p>Kode hanya untuk demonstrasi.</p><p class="timer" id="modal-qr-timer">05:00</p></div></div></div>`;
    if(state.paymentMethod==='teller') instruction = `<div class="payment-instructions"><strong>Kode bayar teller</strong><div class="copy-row">${code.slice(0,4)}-${code.slice(4,8)}-${code.slice(8,12)}<button data-action="copy-code" data-code="${code}">Salin</button></div><p>Lokasi simulasi: BreezePay Point, Jl. Sudirman No. 10, Tangerang.</p></div>`;
    target.innerHTML = `${instruction}<div class="modal-actions"><button class="primary-btn" data-action="confirm-payment"><i class="fa-solid fa-check"></i> Bayar Sekarang</button></div>`;
    if(state.paymentMethod==='qris') { const qr=$('#modal-qrcode'); if(window.QRCode) new QRCode(qr,{text:`BREEZEPAY|${code}|${p.amount}`,width:92,height:92}); else qr.textContent='QR DEMO'; let remain=300; clearInterval(state.qrisInterval); state.qrisInterval=setInterval(()=>{ remain--; const timer=$('#modal-qr-timer'); if(!timer || remain<=0){ clearInterval(state.qrisInterval); if(timer) timer.textContent='Kedaluwarsa'; return; } timer.textContent=`${String(Math.floor(remain/60)).padStart(2,'0')}:${String(remain%60).padStart(2,'0')}`; },1000); }
  });

  document.addEventListener('submit', event => {
    if (event.target.id === 'bill-form') { event.preventDefault(); checkBill(event.target); }
    if (event.target.id === 'nim-form') { event.preventDefault(); findStudent(); }
  });
  document.addEventListener('input', event => {
    if (event.target.id === 'phone-input') {
      const phone = event.target.value.replace(/\D/g,'').slice(0,13); event.target.value = phone; state.phone = phone;
      const detected = autoDetectProvider(phone); const hint = $('#provider-hint');
      if (detected) { state.provider = detected; hint.textContent = `Provider terdeteksi: ${detected.name}.`; hint.style.color='var(--primary)'; }
      else if (phone.length >= 4) { hint.textContent = 'Provider belum dikenali dari prefix nomor. Pilih secara manual.'; hint.style.color='#c58a34'; }
      else { hint.textContent = 'Nomor harus diawali 08 dan terdiri dari 10–13 digit.'; hint.style.color=''; }
    }
    if (event.target.id === 'nim-input') { event.target.value = event.target.value.replace(/\D/g,'').slice(0,12); state.nimError = ''; const err = $('#nim-error'); if (err) err.textContent = ''; }
    if (event.target.id === 'customer-number') { state.billError = ''; const err = $('#bill-error'); if (err) err.textContent = ''; }
    if (event.target.id === 'customer-number' && state.billCategory !== 'seminar') event.target.value = event.target.value.replace(/\D/g,'').slice(0,12);
  });

  // Initial render. All balances and payment outcomes are demonstrative only.
  render();
})();
