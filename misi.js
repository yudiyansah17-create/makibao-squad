// Misi tiap level. Naik level butuh: jumlah pelanggan DAN semua tugas misi. Uang dalam ribuan rupiah.
// Biayanya mengikuti penghasilan di level itu, jadi pengeluaran tumbuh bersama bengkelnya.
(function (akar) {
  const L = akar.L || require('./logika.js');
  // Renovasi: dibangun lewat misi, berurutan, manfaatnya tetap. Gambarnya di gambar.js (G.fasilitas).
  const FASILITAS = {
    rak: { nama: 'Rak berlabel', guna: 'Salah klik tidak lagi membuang barang' },
    kursi: { nama: 'Kursi tunggu', guna: 'Pelanggan 10% lebih sabar' },
    kompresor: { nama: 'Kompresor besar', guna: 'Motor 8% lebih cepat beres' },
    neon: { nama: 'Papan neon', guna: 'Pelanggan datang lebih sering' },
    lift: { nama: 'Lift motor', guna: 'Motor 15% lebih cepat beres' },
    gudang: { nama: 'Gudang grosir', guna: 'Belanja malam 10% lebih murah' },
    wifi: { nama: 'TV dan wifi', guna: 'Pelanggan 10% lebih sabar' },
  };
  // Setelah semua renovasi jadi, biayanya bergantian. rating: tambahan rating bengkel.
  const ACARA = [
    { nama: 'Servis semua alat', kata: 'Alat sudah tua, saatnya dirawat menyeluruh.', rating: 6 },
    { nama: 'Bonus akhir tahun squad', kata: 'Mereka sudah kerja keras. Giliran kamu yang traktir.', rating: 8 },
    { nama: 'Perpanjang sewa ruko', kata: 'Pemilik ruko sudah berdiri di depan pintu.', rating: 5 },
    { nama: 'Sponsori kontes kampung', kata: 'Nama {bengkel} terpampang di panggung.', rating: 12 },
    { nama: 'Seragam baru', kata: 'Yang lama sudah lebih banyak olinya daripada kainnya.', rating: 7 },
    { nama: 'Servis gratis untuk warga', kata: 'Modal barangnya dari kamu, doanya dari warga.', rating: 12 },
  ];
  // n(level) = target. jenis 'maks' menyimpan nilai tertinggi, 'nilai' dibaca langsung dari motor pemain.
  const TUGAS = {
    sore: { teks: n => `Selesaikan ${n} kerja sore` },
    bintang: { teks: n => `Dapat ${n} ulasan bintang 4 atau 5` },
    sehari: { teks: n => `Bereskan ${n} motor dalam sehari`, jenis: 'maks' },
    rapi: { teks: n => `${n} hari kerja dengan paling banyak 3 pelanggan pergi` },
    turun: { teks: n => `Bereskan ${n} turun mesin` },
    balap: { teks: n => `Menangkan ${n} balapan` },
    nilai: { teks: n => `Naikkan total nilai motormu jadi ${n}`, jenis: 'nilai' },
    ojol: { teks: n => `Bikin ${n} ojol puas, bintang 4 atau 5` },
    nawar: { teks: n => `Bikin ${n} penawar bayar penuh` },
    cvt: { teks: n => `Bereskan ${n} servis CVT` },
    sibuk: { teks: n => `Bereskan ${n} motor di jam sibuk` },
    susul: { teks: n => `Layani ${n} pesanan susulan` },
    rombong: { teks: n => `Bereskan ${n} rombongan utuh` },
    sultan: { teks: n => `Layani ${n} sultan tanpa salah` },
    scan: { teks: n => `Bereskan ${n} servis injeksi` },
  };
  // Tugas tiap level mengikuti tantangannya. Setelah level 10 beres, misi master bergantian.
  const PASANGAN = [[['sore', 1], ['bintang', 5]], [['bintang', 10], ['sehari', 9]], [['ojol', 8], ['sore', 3]], [['nawar', 8], ['nilai', 150]], [['sibuk', 18], ['balap', 1]], [['turun', 11], ['nilai', 210]], [['susul', 14], ['bintang', 30]], [['rombong', 4], ['rapi', 2]], [['sultan', 8], ['nilai', 270]], [['scan', 14], ['balap', 2]]];
  const MASTER = [[['sehari', 15], ['sultan', 5]], [['bintang', 40], ['rombong', 3]], [['turun', 8], ['balap', 2]], [['rapi', 2], ['susul', 12]], [['scan', 10], ['sibuk', 18]]];
  // Perkiraan untung satu level (servis + kerja sore), lalu berapa bagiannya yang masuk ke misi.
  const untung = l => L.targetLevel(l) * (62 + l * 4) * L.tumbuh(l), bagian = l => Math.min(.85, .3 + l * .06);
  const bulat = x => Math.max(50, Math.round(x / 50) * 50), biaya = l => bulat(untung(l) * bagian(l));
  const belum = S => Object.keys(FASILITAS).filter(f => !S.fasil?.[f]);
  function buat(S, pindah) {
    const l = S.level, sisa = belum(S), lama = !S.misi && l > 2 && !pindah && sisa.length > 0, tingkat = S.master || 0, m = { l, maju: {}, bayar: false };
    m.tugas = (l >= L.MAKS && tingkat ? MASTER[(tingkat - 1) % MASTER.length] : PASANGAN[l - 1]).map(t => [...t]);
    if (lama) { // simpanan dari sebelum ada misi: renovasi level-level lalu dibangun sekaligus, biayanya mengikuti uang yang menumpuk
      m.bangun = sisa.slice(0, l - 1); let j = 0; for (let i = 1; i <= Math.min(l - 1, 7); i++) j += biaya(i); m.biaya = bulat(Math.min(Math.max(j, S.uang * .6), Math.max(biaya(l), S.uang * .6)));
    } else { m.biaya = bulat(biaya(l) * (1 + Math.min(20, tingkat) * .12)); if (sisa.length) m.bangun = [sisa[0]]; else m.acara = (l - 1 + tingkat) % ACARA.length; }
    return S.misi = m;
  }
  const maju = (S, t) => TUGAS[t].jenis === 'nilai' ? L.total(L.nilai(S.motor)) : S.misi.maju[t] || 0;
  const beres = S => [S.misi.bayar, ...S.misi.tugas.map(([t, n]) => maju(S, t) >= n || S.misi.maju[t + '!'])];
  function catat(S, t, n = 1) {
    const m = S.misi; if (!m) return; const j = m.tugas.find(x => x[0] === t); if (!j) return;
    m.maju[t] = TUGAS[t].jenis === 'maks' ? Math.max(m.maju[t] || 0, n) : (m.maju[t] || 0) + n;
  }
  function bayar(S) {
    const m = S.misi; if (m.bayar || S.uang < m.biaya) return false; S.uang -= m.biaya; m.bayar = true;
    for (const f of m.bangun || []) (S.fasil ||= {})[f] = 1; if (m.acara != null) S.nama = Math.min(100, S.nama + ACARA[m.acara].rating); return true;
  }
  // Kelebihan pelanggan dibawa ke level berikutnya, paling banyak seperempat targetnya.
  function naik(S) {
    if (!S.misi || S.hitung < L.targetLevel(S.level) || !beres(S).every(Boolean)) return false;
    const lebih = S.hitung - L.targetLevel(S.level); if (S.level < L.MAKS) S.level++; else S.master = (S.master || 0) + 1; S.hitung = Math.min(lebih, L.targetLevel(S.level) >> 2); buat(S); return true;
  }
  // Simpanan dari sebelum ada batas level 10: level dan misinya disusun ulang, uang, motor, dan renovasi tidak disentuh.
  function pindah(S) {
    // tugas kombo sudah tidak ada: simpanan yang masih memegangnya dapat tugas ulasan, dan yang sudah tercapai tetap dianggap beres
    { const q = S.misi, t = q?.tugas?.find(x => x[0] === 'kombo'); if (t) { const ok = (q.maju.kombo || 0) >= t[1] || q.maju['kombo!'], n = { 5: 10, 8: 30, 10: 40 }[t[1]] || 10; t[0] = 'bintang'; t[1] = n; q.maju.bintang = ok ? n : Math.min(n, S.hitung >> 1); delete q.maju.kombo; } }
    if (S.skala) return S; S.skala = 1; const m = S.misi; if (S.level > L.MAKS) { S.levelLama = S.level; S.level = L.MAKS; } S.hitung = Math.min(S.hitung, L.targetLevel(S.level) >> 1); S.stok = { ...L.stokAwal(), ...S.stok };
    if (m) { delete S.misi; const b = buat(S, true); if (m.bayar) { b.bayar = true; b.biaya = m.biaya; delete b.bangun; delete b.acara; if (m.bangun) b.bangun = m.bangun; else b.acara = m.acara; } } return S;
  }
  // Proyek besar: tujuan jangka panjang untuk uang yang menumpuk. Dibangun berurutan, manfaatnya tetap.
  const PROYEK = [
    { id: 'ac', nama: 'Ruang tunggu ber-AC', harga: 6000, lv: 4, guna: 'Pelanggan 8% lebih sabar', kata: 'Yang servis motor lima menit, yang numpang ngadem dua jam.' },
    { id: 'gudang2', nama: 'Gudang dua lantai', harga: 14000, lv: 5, guna: 'Belanja malam 5% lebih murah lagi', kata: 'Lantai bawah untuk stok. Lantai atas untuk barang yang lupa dibeli buat apa.' },
    { id: 'derek', nama: 'Mobil derek sendiri', harga: 26000, lv: 6, guna: 'Rating naik sedikit setiap hari', kata: 'Motor mogok di mana pun, namamu yang dipanggil.' },
    { id: 'studio', nama: 'Studio cat sendiri', harga: 45000, lv: 7, guna: 'Semua part modif 15% lebih murah', kata: 'Tidak perlu lagi mengecat di sebelah jemuran tetangga.' },
    { id: 'showroom', nama: 'Showroom Thailook', harga: 80000, lv: 8, guna: 'Rating tidak pernah turun di bawah 3 bintang', kata: 'Kaca besar, lampu sorot, dan motormu di tengahnya.' },
    { id: 'sirkuit', nama: 'Sirkuit kampung', harga: 160000, lv: 10, guna: 'Waspada polisi selalu nol', kata: 'Anak-anak punya tempat balap yang aman. Pak Dirman yang potong pita.' },
  ];
  const punya = (S, id) => !!S.proyek?.[id], proyek = S => PROYEK.find(p => !punya(S, p.id)), hargaPart = (S, p) => punya(S, 'studio') ? Math.round(p.harga * .85 / 5) * 5 : p.harga;
  function bangun(S) { const p = proyek(S); if (!p || S.level < p.lv || S.uang < p.harga) return null; S.uang -= p.harga; (S.proyek ||= {})[p.id] = 1; S.nama = Math.min(100, S.nama + 5); manfaat(S); return p; }
  function manfaat(S) { if (punya(S, 'showroom')) S.nama = Math.max(60, S.nama); if (punya(S, 'sirkuit')) S.waspada = 0; return S; }
  const ada = (S, f) => !!S.fasil?.[f], sabar = S => (ada(S, 'kursi') ? 1.1 : 1) * (ada(S, 'wifi') ? 1.1 : 1) * (punya(S, 'ac') ? 1.08 : 1), kerja = S => (ada(S, 'kompresor') ? .92 : 1) * (ada(S, 'lift') ? .85 : 1), jeda = S => ada(S, 'neon') ? .93 : 1, grosir = S => (ada(S, 'gudang') ? .9 : 1) - (punya(S, 'gudang2') ? .05 : 0);
  akar.MISI = { PROYEK, punya, proyek, hargaPart, bangun, manfaat, FASILITAS, ACARA, TUGAS, PASANGAN, MASTER, biaya, buat, maju, beres, catat, pindah, bayar, naik, ada, sabar, kerja, jeda, grosir };
  if (typeof module !== 'undefined') module.exports = akar.MISI;
})(typeof window !== 'undefined' ? window : globalThis);
