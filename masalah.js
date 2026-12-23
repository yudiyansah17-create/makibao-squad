// Masalah sesekali: motor balik lagi, Yoga ditawari kerja, banting harga, bentrok dengan Laras, dan dendam setelah kalah balapan.
// Bikin repot 1-3 hari, tidak pernah sampai bangkrut. S.mas = catatan masalah. A = alat dari main.js (omong, tanya, kabar, ...).
(function (akar) {
  const L = akar.L || require('./logika.js'), BL = akar.BALAP || require('./lawan.js');
  const baru = S => ({ jeda: S.hari + (S.hari > 4 ? 1 : 4 - S.hari), lalu: {}, kasus: 0 });
  const mas = S => S.mas ||= baru(S), punya = (S, id) => !!S.tim?.[id];
  // Biaya mengikuti besar bengkel. n = harga di level 1.
  const uang = (S, n) => Math.max(5, Math.round(n * L.tumbuh(S.level) * (1 + .35 * (S.level - 1)) / 10) * 10), nama = (S, n) => S.nama = L.jepit(S.nama + n, 0, 100);
  const akur = (S, n) => S.kel.akur = L.jepit(S.kel.akur + n, 0, 100);
  // Yoga sedang bekerja di tempat lain?
  const yogaPergi = S => S.hari < (S.mas?.yogaKembali || 0) || !!S.mas?.yogaCerita;

  // ---------- akibat yang berjalan selama bengkel buka ----------
  const CARA = { ikut: 1.05, cepat: 1.3, promo: 1.1 }, TARGET = .7;
  const jeda = S => { const m = S.mas; return !m ? 1 : (m.harga ? CARA[m.harga.cara] : 1) * (m.sepi ? 1.25 : 1) * (m.ramai ? .85 : 1); };
  const ongkos = S => S.mas?.harga?.cara === 'ikut' ? .75 : 1; // hanya ongkos jasa, bukan harga barang
  const kerja = S => (S.mas?.yogaBelajar ? 1.18 : 1) * (S.mas?.yogaMahir && !yogaPergi(S) ? .93 : 1);
  const gaji = S => (S.mas?.yogaNaik ? uang(S, 12) : 0);
  // Bintang satu pelanggan (0 = pergi tanpa dilayani).
  function catat(S, bintang) { const h = S.mas?.harga; if (h?.cara === 'cepat') { h.total++; if (bintang > 3) h.puas++; } }
  const persen = h => Math.round(h.puas / Math.max(1, h.total) * 100);
  // Satu baris untuk pojok kiri atas.
  function ringkas(S) {
    const m = S.mas; if (!m) return ''; if (m.harga) return `${m.harga.siapa} banting harga, ${m.harga.sisa} hari lagi` + (m.harga.cara === 'cepat' && m.harga.total ? ` · puas ${persen(m.harga)}%` : '');
    if (m.dendam) return S.hari >= m.dendam.hari ? 'Malam ini balas kekalahan' : 'Besok malam balas kekalahan'; if (yogaPergi(S)) return 'Yoga kerja di tempat lain'; if (m.yogaBelajar) return `Yoga belajar, ${m.yogaBelajar} hari lagi`; if (m.sepi) return 'Pelanggan masih ragu'; if (m.ramai) return 'Bengkel lagi dipercaya'; return '';
  }
  // Dipanggil sekali tiap bengkel tutup, setelah laporan.
  async function tutup(S, A) {
    const m = S.mas; if (!m) return; for (const k of ['sepi', 'ramai']) if (m[k] && --m[k] < 1) delete m[k];
    if (m.yogaBelajar && !yogaPergi(S) && --m.yogaBelajar < 1) { delete m.yogaBelajar; m.yogaMahir = 1; A.simpan(); await A.omong([['p4', 'Bang, turun mesinnya nyala! Saya sendiri yang pasang pistonnya.'], ['kamu', 'Bautnya ada yang sisa nggak?'], ['p4', 'Ada satu. Tapi itu baut kursi, Bang.']], 'bengkel'); A.rayakan(); await A.kabar('Yoga makin mahir!', 'Motor lebih cepat beres, seterusnya', 2.2); }
    const h = m.harga; if (h && --h.sisa < 1) {
      delete m.harga; const p = persen(h), w = h.orang;
      if (h.cara === 'cepat' && p >= TARGET * 100) { nama(S, 5); m.ramai = 3; A.simpan(); await A.omong([[w, 'Diskon saya habis, pelangganmu malah nggak pindah. Resepnya apa?'], ['kamu', 'Motornya beres, orangnya nggak nunggu lama. Itu saja.'], [w, 'Mahal juga ya, resep yang gratis begitu.']], 'bengkel'); A.rayakan(); await A.kabar('Pelanggan kembali!', `${p}% puas. Tiga hari ke depan lebih ramai`, 2.4); }
      else if (h.cara === 'cepat') { nama(S, -3); A.simpan(); await A.omong([[w, 'Katanya mau menang lewat layanan. Kok banyak yang manyun?'], ['kamu', 'Lagi pemanasan.'], [w, 'Tiga hari pemanasan. Kompornya masih hidup?']], 'bengkel'); await A.kabar('Belum cukup cepat', `Baru ${p}% puas, butuh ${TARGET * 100}%`, 2.2); }
      else if (h.cara === 'promo') { nama(S, 2); A.simpan(); await A.omong([[w, 'Spandukmu kebesaran. Bengkel saya ketutupan.'], ['kamu', 'Itu fungsi keduanya.']], 'bengkel'); await A.kabar('Perang harga selesai', 'Spanduknya masih laku difoto', 2); }
      else { A.simpan(); await A.omong([[w, 'Capek ya, kerja banyak tapi dompetnya segitu-segitu saja.'], ['kamu', 'Kamu juga?'], [w, 'Saya duluan. Besok normal lagi, setuju?'], ['kamu', 'Setuju.']], 'bengkel'); await A.kabar('Harga normal lagi', 'Ongkos servis kembali penuh', 2); }
    } A.simpan();
  }

  // ---------- 1. motor balik lagi: tebak penyebabnya dari petunjuk ----------
  const KASUS = [
    { keluhan: 'Baru dua hari lalu servis di sini, sekarang mogok lagi!', periksa: ['Businya masih bagus, olinya bersih.', 'Tapi begitu tangkinya dibuka, baunya aneh. Ada gelembung bening di dasar tangki.'], benar: 'Bensinnya campur air', salah: ['Busi salah pasang', 'Oli kurang'], pulang: 'Pantas. Kemarin saya beli bensin eceran yang botolnya bekas air mineral.' },
    { keluhan: 'Habis dari sini tarikannya berat. Diapain motor saya?', periksa: ['Mesinnya halus waktu diam.', 'Motornya didorong malah lebih berat. Piringan belakangnya panas, padahal baru jalan sebentar.'], benar: 'Rem belakang seret', salah: ['Karburator kotor', 'Aki lemah'], pulang: 'Oh... itu saya setel sendiri tadi malam. Lihat video tutorial.' },
    { keluhan: 'Katanya sudah beres, kok lampunya kedip-kedip kayak dangdutan?', periksa: ['Akinya penuh, lampunya baru.', 'Kabelnya terkelupas di dekat jok, dan ada bekas gigitan kecil-kecil.'], benar: 'Kabel digigit tikus', salah: ['Lampunya palsu', 'Aki soak'], pulang: 'Tikus rumah saya memang suka yang berkelas.' },
    { keluhan: 'Bunyi krek-krek lagi! Katanya sudah diservis!', periksa: ['Rantai kencang, bautnya lengkap.', 'Bunyinya hilang kalau bagasinya dikosongkan.'], benar: 'Ada barang di bagasi', salah: ['Rantai kendor', 'Mesin aus'], pulang: '...Itu kunci inggris bapak saya. Seminggu dicari satu rumah.' },
  ];
  const balik = {
    saat: 'pagi', bobot: 3, syarat: S => S.level >= 2, async jalan(S, A) {
      const m = mas(S), k = KASUS[m.kasus++ % KASUS.length], w = A.pilih(['p1', 'p2', 'p3', 'p5', 'p6', 'p7', 'p8'].filter(A.ada)), motor = A.motor(), ganti = Math.min(uang(S, 70), Math.max(0, S.uang)), upah = uang(S, 45); await A.omong([[w, k.keluhan], ['kamu', 'Sabar, coba saya lihat dulu.']], 'bengkel', motor);
      const a = await A.tanya('Motor balik lagi', 'Antrean sudah mulai menengok. Mau bagaimana?', [['Cari penyebabnya', 'cari', 'utama'], [`Ganti gratis ${A.rp(ganti)}`, 'ganti'], ['Bilang bukan salah kita', 'bantah']]);
      if (a === 'ganti') { S.uang -= ganti; nama(S, 3); A.simpan(); await A.omong([['kamu', 'Saya ganti semua yang kemarin. Nggak usah bayar.'], [w, 'Nah, begini baru bengkel. Nanti saya bilang ke tetangga.']], 'bengkel', motor); return A.kabar('Diganti gratis', `-${A.rp(ganti)}, rating naik`, 1.8); }
      if (a === 'bantah') { nama(S, -6); m.sepi = 1; A.simpan(); await A.omong([['kamu', 'Waktu keluar dari sini motornya sehat, kok.'], [w, 'Ya sudah. Saya ceritakan ke grup RT saja, biar mereka yang menilai.']], 'bengkel', motor); return A.kabar('Ceritanya menyebar', 'Rating turun, hari ini lebih sepi', 2); }
      await A.omong(k.periksa.map(t => ['kamu', t]), 'bengkel', motor); const b = await A.tanya('Penyebabnya apa?', k.periksa[1], A.acak([k.benar, ...k.salah]).map(x => [x, x, 'utama']));
      if (b === k.benar) { S.uang += upah; nama(S, 5); A.simpan(); await A.omong([['kamu', `Ketemu. ${k.benar}.`], [w, k.pulang], [w, 'Maaf ya sudah teriak-teriak. Ini ongkosnya, saya bayar.']], 'bengkel', motor); A.rayakan(); return A.kabar('Tebakan jitu!', `+${A.rp(upah)}, rating naik`, 1.8); }
      S.uang -= ganti; nama(S, -3); A.simpan(); await A.omong([['kamu', `Ini pasti... ${b.toLowerCase()}.`], [w, 'Sudah diganti, masih sama. Nebak ya?'], ['kamu', `Oh. ${k.benar}. Yang ini saya tanggung.`]], 'bengkel', motor); return A.kabar('Salah tebak', `-${A.rp(ganti)}, rating turun`, 1.8);
    },
  };
  // ---------- 2. Yoga ditawari kerja ----------
  const yoga = {
    saat: 'malam', bobot: 3, syarat: S => punya(S, 'yoga') && !S.mas.yogaNaik && !S.mas.yogaMahir && !yogaPergi(S) && !S.mas.yogaBelajar, async jalan(S, A) {
      const m = mas(S), g = uang(S, 12), pergi = async baris => { m.yogaKembali = S.hari + 4; m.yogaCerita = 1; A.simpan(); await A.omong(baris, 'garasi'); await A.kabar('Yoga pergi dulu', 'Tiga hari ke depan motor lebih lama beres', 2.2); };
      await A.omong([['p4', 'Bang... saya mau ngomong. Tapi Abang jangan pegang palu dulu.'], ['kamu', 'Ini kunci pas.'], ['p4', 'Bengkel di depan terminal nawarin saya kerja. Gajinya lebih besar, ada seragamnya.']], 'garasi');
      const a = await A.tanya('Yoga ditawari kerja', 'Dia belum menjawab tawaran itu. Kelihatannya masih berat meninggalkan bengkel ini.', [['Tanya apa yang dia mau', 'bicara', 'utama'], [`Naikkan gaji ${A.rp(g)} per hari`, 'naik'], ['Persilakan pergi', 'pergi']]);
      if (a === 'naik') { m.yogaNaik = 1; A.simpan(); await A.omong([['kamu', 'Gajimu naik mulai besok. Seragamnya nyusul.'], ['p4', 'Serius, Bang? Seragamnya boleh ada nama sayanya?'], ['kamu', 'Boleh. Bordirnya potong gaji.']], 'garasi'); return A.kabar('Yoga tetap di sini', `Gaji naik ${A.rp(g)} per hari`, 2); }
      if (a === 'pergi') return pergi([['kamu', 'Coba saja dulu. Pintunya nggak saya kunci.'], ['p4', 'Pintunya memang rusak, Bang.'], ['kamu', 'Nah, makanya.']]);
      await A.omong([['p4', 'Sebenarnya bukan soal uang, Bang.'], ['p4', 'Selama di sini saya masih disuruh ambil kunci. Teman saya sudah bongkar mesin sendiri.']], 'garasi');
      const b = await A.tanya('Kamu jawab apa?', '"Saya pengin jadi mekanik beneran, Bang."', A.acak([['Besok kamu bongkar mesin, saya dampingi', 'ajar'], ['Di sana juga bakal disuruh-suruh', 'sama'], ['Ingat siapa yang ngajarin kamu', 'jasa']]).map(x => [...x, 'utama']));
      if (b === 'ajar') { m.yogaBelajar = 2; A.simpan(); await A.omong([['p4', 'Bongkar mesin? Beneran? Yang ada isinya?'], ['kamu', 'Yang ada isinya. Pelan-pelan, bautnya dihitung.'], ['p4', 'Saya telepon bengkel terminal dulu. Mau bilang nggak jadi.']], 'garasi'); return A.kabar('Yoga tetap di sini', 'Dua hari belajar, kerja agak lambat', 2.2); }
      return pergi(b === 'sama' ? [['p4', 'Mungkin. Tapi di sana disuruh-suruhnya pakai seragam.'], ['p4', 'Saya coba beberapa hari ya, Bang.']] : [['p4', 'Ingat, Bang. Tiap hari diingatkan soalnya.'], ['p4', 'Saya coba di sana beberapa hari ya.']]);
    },
  };
  // ---------- 3. banting harga ----------
  const harga = {
    saat: 'pagi', bobot: 3, syarat: S => S.level >= 3 && !S.mas.harga && !S.mas.sepi, async jalan(S, A) {
      const m = mas(S), reno = !punya(S, 'reno') || !A.ada('acung'), w = reno ? 'rival' : 'acung', siapa = reno ? 'Reno' : 'Koh Acung', b = uang(S, 90);
      await A.omong(reno ? [['rival', 'Pagi, tukang oli. Sudah lihat spanduk saya?'], ['kamu', '"Servis setengah harga, tiga hari saja." Kamu rugi dong.'], ['rival', 'Saya kuat rugi tiga hari. Kamu kuat sepi berapa hari?']] : [['acung', 'Saya baru buka bengkel di ujung jalan. Iseng saja, tokonya kosong.'], ['kamu', 'Ongkosnya setengah harga, Koh?'], ['acung', 'Tiga hari pertama. Namanya juga iseng.']], 'bengkel');
      const a = await A.tanya(siapa + ' banting harga', `Selama tiga hari kerja, sebagian pelanggan pindah ke sana. Kalau bertahan, buat minimal ${TARGET * 100}% pelanggan pulang puas (4 bintang ke atas).`, [['Menang lewat layanan', 'cepat', 'utama'], ['Ikut turunkan ongkos 25%', 'ikut'], [`Pasang spanduk ${A.rp(b)}`, 'promo', '', S.uang < b]]);
      if (a === 'promo') S.uang -= b; m.harga = { sisa: 3, cara: a, puas: 0, total: 0, orang: w, siapa }; A.simpan(); return A.kabar({ cepat: 'Harga tetap!', ikut: 'Ongkos turun 25%', promo: 'Spanduk terpasang' }[a], { cepat: 'Tiga hari, jangan ada yang manyun', ikut: 'Pelanggan bertahan, untungnya menipis', promo: 'Pelanggan hanya berkurang sedikit' }[a], 2);
    },
  };
  // ---------- 4. bentrok dengan Laras, Sabtu malam ----------
  const laras = {
    saat: 'sabtu', bobot: 1, syarat: S => S.kel.bab >= 4 && !S.mas.laras, async jalan(S, A) {
      const m = mas(S), penuh = uang(S, 170), separuh = uang(S, 110);
      await A.omong([['laras', 'Mas, aku sudah siap. Malam ini jadi keluar, kan?'], ['p1', 'Bang! Rombongan touring di depan! Enam motor, minta beres malam ini, bayarnya dobel!'], ['laras', '...Aku tunggu di dalam ya, Mas.']], 'garasi');
      const a = await A.tanya('Malam Minggu atau pesanan?', `Rombongan touring membayar ${A.rp(penuh)}. Laras sudah memakai jaket.`, [['Tolak, pergi sama Laras', 'tolak', 'utama'], ['Bersihkan 3 motor dulu, cepat', 'cepat'], [`Ambil semua ${A.rp(penuh)}`, 'ambil']]);
      if (a === 'tolak') { akur(S, 5); nama(S, -2); A.simpan(); await A.omong([['kamu', 'Maaf, malam ini bengkelnya tutup.'], ['p1', 'Bayarnya dobel lho, Bang!'], ['kamu', 'Janjinya juga dobel.'], ['laras', 'Aku dengar itu, Mas.']], 'garasi'); await A.kabar('Laras senang', 'Rombongannya sedikit kecewa', 1.8); return true; }
      if (a === 'ambil') { S.uang += penuh; akur(S, -12); m.laras = 1; A.majuJam(3); A.simpan(); await A.omong([['kamu', 'Laras, enam motor. Sebentar saja.'], ['laras', 'Enam motor itu bukan sebentar, Mas.'], ['laras', 'Aku pulang dulu. Jaketnya aku lepas.']], 'garasi'); await A.kabar(`+${A.rp(penuh)}`, 'Malam Minggunya lewat', 2); return false; }
      const j = await A.cuci(); A.majuJam(.75); if (j.beres >= 3) { S.uang += separuh; akur(S, 2); A.simpan(); await A.omong([['p1', 'Tiga motor sekilat itu? Sisanya saya yang urus, Bang.'], ['laras', 'Tanganmu masih bau sabun, Mas.'], ['kamu', 'Wangi, kan?'], ['laras', 'Wangi motor. Ayo berangkat.']], 'garasi'); A.rayakan(); await A.kabar('Dapat dua-duanya!', `+${A.rp(separuh)}`, 1.8); return true; }
      const u = uang(S, 35) * j.beres; S.uang += u; akur(S, -6); m.laras = 1; A.simpan(); await A.omong([['p1', (j.beres ? `Baru ${j.beres} yang bersih, Bang.` : "Belum ada yang bersih, Bang.") + " Mereka pindah ke bengkel lain."], ['laras', 'Pasar malamnya sudah mau tutup. Minggu depan saja ya, Mas.']], 'garasi'); await A.kabar('Kelamaan...', u ? `Cuma dapat ${A.rp(u)}` : 'Tidak dapat apa-apa', 2); return false;
    },
  };
  // ---------- 5. dendam setelah kalah balapan ----------
  const EJEK = { reno: 'Fotomu saya pajang di bengkel saya. Tepat di atas toilet.', mira: 'Fotomu saya bordir. Judulnya "Hampir".', ujang: 'Fotomu saya tempel di galon. Sekarang sudah keliling kampung.', jampang: 'Fotomu saya pajang di pos ronda. Biar ada yang jaga.', lilis: 'Fotomu sudah masuk grup arisan, Nak. Banyak yang mendoakan.', acung: 'Fotomu saya cetak besar. Di toko emas, sebelah timbangan.', bayu: '... Fotomu. Buram. Seperti balapanmu.' };
  const AKUI = { reno: 'Oke, oke. Fotonya saya turunkan. Toiletnya jadi sepi.', mira: 'Bordirannya saya bongkar. Benangnya buat kamu.', ujang: 'Galonnya saya cuci. Fotomu ikut hilang.', jampang: 'Pos ronda butuh hiasan baru. Kamu lolos.', lilis: 'Tante kirim ralat ke grup. Pakai stiker bunga.', acung: 'Bingkainya bagus. Isinya saya ganti kalender.', bayu: '... Dihapus.' };
  const bolehDendam = S => { const m = mas(S); return !m.dendam && !S.tahan && S.hari >= (m.lalu.dendam ?? -9) + 8; };
  async function kalah(S, A, id) {
    if (!bolehDendam(S)) return; const m = mas(S), q = BL.LAWAN[id], w = A.ada(q.gambar) ? q.gambar : 'rival'; m.lalu.dendam = S.hari; m.jeda = Math.max(m.jeda, S.hari + 3); nama(S, -2); A.simpan();
    await A.omong([[w, EJEK[id]], ['kamu', 'Kapan kamu sempat motret?'], [w, id === 'bayu' ? '... Lampu merah.' : 'Waktu kamu masih jauh di belakang. Waktunya banyak.']], 'kota');
    const a = await A.hp({ w, nama: 'Motor Kampung', sub: '48 anggota', baru: [[q.nama, { gambar: A.fotoKalah }], [q.nama, id === 'bayu' ? '...' : 'Ada yang kenal?'], ['Kevin', 'Itu abang bengkel! Kok jauh banget?'], ['Dimas', 'Bang, kalau mau tanding ulang, izin lapangan besok malam saya yang urus. Tanpa polisi.']], info: 'Fotonya bikin rating bengkel turun sedikit', balas: [['Tantang balik besok malam', 1, null, false, `${q.nama}, besok malam. Bawa kameramu.`], ['Biarkan saja', 0, null, false, 'Sudutnya bagus.']] });
    if (a) { m.dendam = { id, hari: S.hari + 1 }; A.simpan(); return A.kabar('Besok malam!', 'Siapkan motormu', 1.8); } nama(S, -2); A.simpan(); return A.kabar('Biar lewat saja', 'Fotonya masih di sana seminggu', 1.8);
  }
  async function dendam(S, A) {
    const m = S.mas, d = m?.dendam; if (!d || S.hari < d.hari || S.tahan || S.hari % L.ATUR.kontesTiap === 0) return false; const q = BL.LAWAN[d.id], w = A.ada(q.gambar) ? q.gambar : 'rival', t = Math.min(uang(S, 100), Math.max(0, S.uang)), b = uang(S, 60);
    await A.omong([[w, id0(d.id)], ['kamu', 'Saya mau ambil foto saya.'], ['p1', 'Izin lapangan sudah beres, Bang. Pak RT ikut nonton, bawa kursi sendiri.']], 'kota');
    const a = await A.tanya('Balas kekalahan', `Balapan lurus lawan ${q.nama}, hadiahnya ${A.rp(t)}. Kalau kalah, taruhan dengan jumlah yang sama hilang.`, [['Langsung balapan', 1, 'utama'], [`Setel mesin dulu ${A.rp(b)}`, 2, '', S.uang < b + t], ['Mundur', 0]]); delete m.dendam; m.jeda = Math.max(m.jeda, S.hari + 3);
    if (!a) { nama(S, -4); A.simpan(); await A.kabar('Kamu mundur', 'Rating turun', 1.8); return true; } if (a === 2) S.uang -= b;
    const h = await A.balap(d.id, a === 2 ? .05 : 0); if (h.menang) { S.uang += t; nama(S, 8); A.simpan(); await A.omong([[w, AKUI[d.id]], ['p1', 'Gantinya saya foto yang ini ya, Bang. Yang menang.']], 'kota'); A.rayakan(); await A.kabar('Terbalas!', `+${A.rp(t)}, rating naik`, 2); }
    else { S.uang -= t; nama(S, -2); A.simpan(); await A.omong([[w, id0(d.id, 1)], ['p1', 'Besok bengkel tetap buka, kan, Bang?'], ['kamu', 'Buka. Motor orang nggak peduli saya kalah.']], 'kota'); await A.kabar('Kalah lagi', `-${A.rp(t)}. Masih ada lain waktu`, 2); } return true;
  }
  const id0 = (id, lagi) => id === 'bayu' ? '...' : lagi ? 'Dua kali. Fotonya sekarang sepasang.' : 'Datang juga. Saya sudah siapkan bingkai kedua.';

  // ---------- lanjutan masalah lama, lalu masalah baru ----------
  async function susulan(S, A) {
    const m = S.mas; if (!m) return false;
    if (m.yogaCerita && S.hari >= m.yogaKembali) { delete m.yogaCerita; delete m.yogaKembali; A.simpan(); await A.omong([['p4', 'Bang, masih butuh orang?'], ['kamu', 'Katanya di sana ada seragamnya.'], ['p4', 'Ada. Saya pakai buat bikin kopi. Tiga hari, nggak pegang motor sama sekali.'], ['kamu', 'Kunci pasmu masih di tempatnya.']], 'bengkel'); A.rayakan(); await A.kabar('Yoga kembali!', '', 1.6); return true; }
    if (m.laras) { const b = uang(S, 40); delete m.laras; const a = await A.hp({ w: 'laras', nama: 'Laras', sub: 'terakhir dilihat 05.12', lama: [['saya', 'Laras, maaf ya. Tadi ramai banget.'], ['saya', 'Kamu marah?']], baru: [['', 'iya']], info: 'Cuma "iya". Tanpa titik, tanpa apa-apa.', balas: [[`Bawakan sarapan ${A.rp(b)}`, 1, null, S.uang < b, 'Saya ke situ ya. Bawa bubur.'], ['Nanti juga baik sendiri', 0, null, false, 'Oke.']] }); if (a) { S.uang -= b; akur(S, 9); A.simpan(); await A.omong([['kamu', 'Bubur ayam. Kerupuknya dipisah.'], ['laras', 'Mas ingat.'], ['kamu', 'Maaf ya, semalam.'], ['laras', 'Dimaafkan. Minggu depan jaketnya kamu yang pegang.']], 'bengkel'); await A.kabar('Laras tersenyum lagi', '', 1.6); } else { akur(S, -5); A.simpan(); await A.kabar('Laras tambah diam', 'Hubungan kalian merenggang', 1.8); } return true; }
    return false;
  }
  const DAFTAR = { balik, yoga, harga, laras };
  function calon(S, saat, rnd = Math.random) {
    const m = mas(S); if (S.hari < m.jeda - (saat === 'sabtu' ? 4 : 0) || m.dendam || (m.harga && saat !== 'sabtu')) return null; const a = Object.keys(DAFTAR).filter(id => DAFTAR[id].saat === saat && S.hari >= (m.lalu[id] ?? -99) + 9 && DAFTAR[id].syarat(S)); if (!a.length) return null;
    const lama = Math.min(...a.map(id => m.lalu[id] ?? -99)), b = a.filter(id => (m.lalu[id] ?? -99) === lama); return b[rnd() * b.length | 0]; // yang paling lama tidak muncul didahulukan
  }
  // Kembali: hasil jalan() (Sabtu: true = malam Minggu tetap jadi), atau undefined kalau tidak ada masalah.
  async function main(S, A, saat, rnd = Math.random) {
    const id = calon(S, saat, rnd); if (!id) return undefined; const h = await DAFTAR[id].jalan(S, A), m = mas(S); m.lalu[id] = S.hari; m.jeda = S.hari + 4 + (rnd() * 3 | 0); A.simpan(); return h ?? true;
  }
  if (akar.CERITA) Object.assign(akar.CERITA.TOKOH, { p2: 'Pak Haji Somad', p5: 'Bu Tini', p6: 'Kevin', p7: 'Mbak Sari', p8: 'Pak Made' }, Object.fromEntries(Object.values(BL.LAWAN).filter(q => q.gambar !== 'rival').map(q => [q.gambar, q.nama])));
  akar.MASALAH = { DAFTAR, KASUS, EJEK, mas, uang, yogaPergi, jeda, ongkos, kerja, gaji, catat, ringkas, tutup, susulan, calon, main, kalah, dendam };
  if (typeof module !== 'undefined') module.exports = akar.MASALAH;
})(typeof window !== 'undefined' ? window : globalThis);
