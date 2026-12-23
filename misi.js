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
    { nama: 'Sponsori kontes kampung', kata: 'Nama Makibao Squad terpampang di panggung.', rating: 12 },
    { nama: 'Seragam baru', kata: 'Yang lama sudah lebih banyak olinya daripada kainnya.', rating: 7 },
    { nama: 'Servis gratis untuk warga', kata: 'Modal barangnya dari kamu, doanya dari warga.', rating: 12 },
  ];
  // n(level) = target. jenis 'maks' menyimpan nilai tertinggi, 'nilai' dibaca langsung dari motor pemain.
  const batas = (a, b, c) => Math.max(a, Math.min(b, Math.round(c)));
  const TUGAS = {
    sore: { teks: n => `Selesaikan ${n} kerja sore`, n: l => batas(1, 6, 1 + l * .25) },
    bintang: { teks: n => `Dapat ${n} ulasan bintang 4 atau 5`, n: l => batas(3, 16, 3 + l * .8) },
    kombo: { teks: n => `Capai kombo ${n}`, n: l => batas(3, 7, 3 + l * .22), jenis: 'maks' },
    sehari: { teks: n => `Bereskan ${n} motor dalam sehari`, n: l => batas(6, 16, 7 + l * .5), jenis: 'maks' },
    rapi: { teks: n => `${n} hari kerja dengan paling banyak 3 pelanggan pergi`, n: l => batas(1, 2, l / 9) },
    turun: { teks: n => `Bereskan ${n} turun mesin`, n: l => batas(1, 6, l * .35) },
    balap: { teks: n => `Menangkan ${n} balapan`, n: l => batas(1, 4, l / 5) },
    nilai: { teks: n => `Naikkan total nilai motormu jadi ${n}`, n: l => batas(90, 290, 60 + l * 25), jenis: 'nilai' },
  };
  const PASANGAN = [['sore', 'bintang'], ['nilai', 'sehari'], ['kombo', 'turun'], ['nilai', 'rapi'], ['bintang', 'sore'], ['nilai', 'kombo'], ['sehari', 'turun'], ['rapi', 'sore'], ['balap', 'bintang']];
  // Perkiraan untung satu level (servis + kerja sore), lalu berapa bagiannya yang masuk ke misi.
  const untung = l => L.targetLevel(l) * 93 * (1 + (l - 1) * .06), bagian = l => Math.min(.9, .2 + l * .075);
  const bulat = x => Math.max(50, Math.round(x / 50) * 50), biaya = l => bulat(untung(l) * bagian(l));
  const belum = S => Object.keys(FASILITAS).filter(f => !S.fasil?.[f]);
  function buat(S) {
    const l = S.level, sisa = belum(S), lama = !S.misi && l > 2, m = { l, maju: {}, bayar: false };
    m.tugas = PASANGAN[(l - 1) % PASANGAN.length].map(t => [t, TUGAS[t].n(l)]);
    if (lama) { // simpanan dari sebelum ada misi: renovasi level-level lalu dibangun sekaligus, biayanya mengikuti uang yang menumpuk
      m.bangun = sisa.slice(0, l - 1); let j = 0; for (let i = 1; i <= Math.min(l - 1, 7); i++) j += biaya(i); m.biaya = bulat(Math.min(Math.max(j, S.uang * .6), Math.max(biaya(l), S.uang * .6)));
    } else { m.biaya = biaya(l); if (sisa.length) m.bangun = [sisa[0]]; else m.acara = (l - 1) % ACARA.length; }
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
  // Kelebihan pelanggan dibawa ke level berikutnya, paling banyak setengah targetnya.
  function naik(S) {
    if (!S.misi || S.hitung < L.targetLevel(S.level) || !beres(S).every(Boolean)) return false;
    const lebih = S.hitung - L.targetLevel(S.level); S.level++; S.hitung = Math.min(lebih, L.targetLevel(S.level) >> 1); buat(S); return true;
  }
  const ada = (S, f) => !!S.fasil?.[f], sabar = S => (ada(S, 'kursi') ? 1.1 : 1) * (ada(S, 'wifi') ? 1.1 : 1), kerja = S => (ada(S, 'kompresor') ? .92 : 1) * (ada(S, 'lift') ? .85 : 1), jeda = S => ada(S, 'neon') ? .93 : 1, grosir = S => ada(S, 'gudang') ? .9 : 1;
  akar.MISI = { FASILITAS, ACARA, TUGAS, PASANGAN, biaya, buat, maju, beres, catat, bayar, naik, ada, sabar, kerja, jeda, grosir };
  if (typeof module !== 'undefined') module.exports = akar.MISI;
})(typeof window !== 'undefined' ? window : globalThis);
