// Aturan main murni. Semua angka keseimbangan ada di sini. Uang dalam ribuan rupiah.
(function (akar) {
  const ATUR = { modal: 300, buka: 10, tutup: 15, bukaTelat: 11.5, detik: 110, bobotUlasan: .06, sabarAntre: .4, salahDetik: 2, kontesTiap: 5, taruhan: 200, waspadaAwal: 15, waspadaBalap: 25, waspadaLibur: 10, dendaKabur: 200, dendaSerah: 90, tahanKabur: 3, tahanSerah: 2, tebus: 350, hadiah: 900, stokPenuh: 3 };
  // beli: harga modal. Tanpa beli = jasa, tidak pernah habis.
  // Sore dan Minggu: tiap kegiatan memakai satu tenaga. upah per motor / per menu / per paket, dalam ribuan.
  const SORE = { tenaga: 2, tenagaMinggu: 3, cuci: 24, warung: 9, antar: 9, ngopi: 10, sunmori: .6, mogok: 45, dompet: 60 };
  // Kurir siang: harga barang tetap normal, yang dibayar ongkirnya. Ongkir ikut naik pelan dengan level.
  const KURIR = [{ id: 'hemat', nama: 'Hemat', ongkir: 10, detik: 20 }, { id: 'reguler', nama: 'Reguler', ongkir: 25, detik: 10 }, { id: 'instan', nama: 'Instan', ongkir: 60, detik: 4 }];
  const ongkir = (k, level, teman) => Math.max(5, Math.round(k.ongkir * (1 + (level - 1) * .08) * (teman ? .7 : 1) / 5) * 5);
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], namaHari = h => HARI[h % 7];
  const minggu = h => h % 7 === 0 && h % ATUR.kontesTiap !== 0; // kalau bentrok, kontes yang menang
  const upah = (id, level) => Math.round(SORE[id] * (1 + (level - 1) * .1));
  const BARANG = {
    oli: { nama: 'Oli mesin', beli: 35, sisi: 'kiri' }, saringan: { nama: 'Saringan', beli: 10, sisi: 'kiri' }, gardan: { nama: 'Oli gardan', beli: 12, sisi: 'kiri' }, busi: { nama: 'Busi', beli: 12, sisi: 'kiri' },
    aki: { nama: 'Aki', beli: 150, sisi: 'kiri' }, lampu: { nama: 'Lampu', beli: 15, sisi: 'kiri' }, kampas: { nama: 'Kampas rem', beli: 25, sisi: 'kiri' }, ban: { nama: 'Ban', beli: 130, sisi: 'kiri' },
    paking: { nama: 'Paking', beli: 20, sisi: 'kanan' }, klep: { nama: 'Klep', beli: 45, sisi: 'kanan' }, piston: { nama: 'Piston', beli: 80, sisi: 'kanan' }, kruk: { nama: 'Kruk as', beli: 150, sisi: 'kanan' },
    angin: { nama: 'Isi angin', sisi: 'kanan' }, setel: { nama: 'Setel', sisi: 'kanan' }, cuci: { nama: 'Cuci', sisi: 'kanan' }, las: { nama: 'Las', sisi: 'kanan' },
  };
  // jasa: untung bersih. kerja: detik mekanik bekerja sendiri. bobot: seberapa sering muncul.
  const KERJA = [
    { nama: 'Ganti oli', butuh: ['oli', 'saringan'], jasa: 28, kerja: 2, bobot: 5, kata: ['Ganti oli, Bang. Yang lama udah kayak kopi tubruk.', 'Oli sama saringannya sekalian ya.'] },
    { nama: 'Oli matic', butuh: ['oli', 'gardan'], jasa: 28, kerja: 2, bobot: 3, kata: ['Matic saya, oli mesin sama oli gardan.'] },
    { nama: 'Ganti aki', butuh: ['aki'], jasa: 38, kerja: 2.2, bobot: 4, kata: ['Distarter cuma bunyi tek tek tek. Akinya nih.'] },
    { nama: 'Ganti busi', butuh: ['busi', 'setel'], jasa: 20, kerja: 1.8, bobot: 3, kata: ['Brebet terus, Bang. Ganti busi, terus setel ya.'] },
    { nama: 'Ganti lampu', butuh: ['lampu'], jasa: 14, kerja: 1.6, bobot: 2, kata: ['Lampu depan mati. Semalam nyenter pakai HP.'] },
    { nama: 'Servis rem', butuh: ['kampas', 'setel'], jasa: 28, kerja: 2.2, bobot: 3, kata: ['Remnya pakem kalau lagi mood. Ganti kampas, Bang.'] },
    { nama: 'Ganti ban', butuh: ['ban', 'angin'], jasa: 36, kerja: 2.4, bobot: 2, kata: ['Bannya gundul kayak bapak saya. Ganti, terus isi angin.'] },
    { nama: 'Cuci motor', butuh: ['cuci', 'angin'], jasa: 16, kerja: 2, bobot: 2, kata: ['Cuci kinclong, mau ngapel. Sekalian isi angin.'] },
    { nama: 'Turun mesin', butuh: ['paking', 'klep', 'piston', 'oli'], jasa: 150, kerja: 5, bobot: 1.6, kata: ['Asapnya ngalahin fogging. Turun mesin aja, Bang.'] },
    { nama: 'Turun mesin total', butuh: ['paking', 'piston', 'kruk', 'las', 'oli'], jasa: 220, kerja: 6, bobot: .9, kata: ['Bunyinya kayak panci jatuh. Turun mesin total!'] },
  ];
  // kaki, detail, cat: nilai kontes. mesin: tambahan tenaga. warna: keluarga aksen untuk keserasian.
  const PART = {
    model: [{ id: 'bebek', nama: 'Bebek 125', harga: 0 }, { id: 'mungil', nama: 'Matic Mungil 115', harga: 2500, detail: 4, mesin: .02 }, { id: 'klasik', nama: 'Bebek Klasik 70', harga: 3500, detail: 6 }, { id: 'matic', nama: 'Matic 150', harga: 4500, detail: 5, mesin: .04 }, { id: 'retro', nama: 'Matic Retro 125', harga: 6000, detail: 7, mesin: .03 }, { id: 'super', nama: 'Bebek Super 150', harga: 7500, detail: 7, mesin: .1 }, { id: 'maxi', nama: 'Matic Bongsor 160', harga: 9500, detail: 8, mesin: .07 }, { id: 'touring', nama: 'Matic Touring 155', harga: 13000, detail: 9, mesin: .08 }, { id: 'sport', nama: 'Sport 2-tak', harga: 18000, detail: 10, mesin: .13 }],
    cat: [{ id: 'kusam', nama: 'Merah kusam', harga: 0, cat: 20, hex: '#9b4a40' }, { id: 'merah', nama: 'Merah candy', harga: 150, cat: 72, hex: '#e01f36' }, { id: 'biru', nama: 'Biru candy', harga: 150, cat: 72, hex: '#1668e0' }, { id: 'kuning', nama: 'Kuning kunyit', harga: 150, cat: 72, hex: '#ffb800' }, { id: 'ungu', nama: 'Ungu mutiara', harga: 260, cat: 95, hex: '#7a35d6' }, { id: 'putih', nama: 'Putih mutiara', harga: 260, cat: 95, hex: '#eef0f6' }, { id: 'karbon', nama: 'Karbon sarang tawon', harga: 340, cat: 100, hex: '#3a3d47' }, { id: 'oranye', nama: 'Oranye candy', harga: 150, cat: 72, hex: '#ff6a13' }, { id: 'hijau', nama: 'Hijau stabilo', harga: 170, cat: 75, hex: '#4fd02b' }, { id: 'pink', nama: 'Pink permen', harga: 170, cat: 75, hex: '#ff3d9a' }, { id: 'tosca', nama: 'Tosca pastel', harga: 190, cat: 78, hex: '#35d0c0' }, { id: 'hitam', nama: 'Hitam doff', harga: 200, cat: 80, hex: '#2a2b31' }, { id: 'silver', nama: 'Silver krom', harga: 300, cat: 96, hex: '#b9c0cc' }, { id: 'champagne', nama: 'Emas champagne', harga: 380, cat: 100, hex: '#d9b26a' }],
    velg: [{ id: 'std', nama: 'Velg bawaan', harga: 0 }, { id: 'palang', nama: 'Palang hitam', harga: 150, kaki: 22, warna: 'hitam' }, { id: 'krom', nama: 'Jari-jari krom', harga: 190, kaki: 30, warna: 'krom' }, { id: 'emas', nama: 'Jari-jari emas', harga: 260, kaki: 36, warna: 'emas' }, { id: 'pelangi', nama: 'Jari-jari pelangi', harga: 280, kaki: 38, warna: 'pelangi' }, { id: 'jhitam', nama: 'Jari-jari hitam', harga: 200, kaki: 31, warna: 'hitam' }, { id: 'jmerah', nama: 'Jari-jari merah', harga: 240, kaki: 34, warna: 'merah' }, { id: 'jbiru', nama: 'Jari-jari biru', harga: 240, kaki: 34, warna: 'biru' }, { id: 'jpink', nama: 'Jari-jari pink', harga: 240, kaki: 34, warna: 'pink' }, { id: 'jhijau', nama: 'Jari-jari hijau', harga: 240, kaki: 34, warna: 'hijau' }, { id: 'jungu', nama: 'Jari-jari ungu', harga: 250, kaki: 35, warna: 'ungu' }, { id: 'pputih', nama: 'Palang putih', harga: 180, kaki: 25, warna: 'putih' }, { id: 'pemas', nama: 'Palang emas', harga: 230, kaki: 30, warna: 'emas' }, { id: 'ptitan', nama: 'Palang titanium', harga: 620, kaki: 44, warna: 'biru' }],
    ban: [{ id: 'std', nama: 'Ban bawaan', harga: 0 }, { id: 'tipis', nama: 'Ban cacing', harga: 90, kaki: 20 }, { id: 'putih', nama: 'Lis putih', harga: 130, kaki: 22, warna: 'putih' }, { id: 'pink', nama: 'Lis pink', harga: 130, kaki: 22, warna: 'pink' }, { id: 'slick', nama: 'Slick balap', harga: 210, kaki: 26 }],
    shock: [{ id: 'std', nama: 'Shock bawaan', harga: 0 }, { id: 'ceper', nama: 'Ceper', harga: 120, kaki: 18 }, { id: 'tabung', nama: 'Tabung emas', harga: 320, kaki: 30, warna: 'emas' }, { id: 'merah', nama: 'Tabung merah', harga: 240, kaki: 25, warna: 'merah' }, { id: 'biru', nama: 'Tabung biru', harga: 240, kaki: 25, warna: 'biru' }, { id: 'hijau', nama: 'Tabung hijau', harga: 240, kaki: 25, warna: 'hijau' }, { id: 'ungu', nama: 'Tabung ungu', harga: 250, kaki: 26, warna: 'ungu' }, { id: 'sultan', nama: 'Tabung ganda krom', harga: 620, kaki: 38, warna: 'krom' }],
    rem: [{ id: 'std', nama: 'Rem tromol', harga: 0 }, { id: 'cakram', nama: 'Cakram lebar', harga: 160, kaki: 14, detail: 8 }, { id: 'emas', nama: 'Kaliper emas', harga: 240, kaki: 17, detail: 10, warna: 'emas' }, { id: 'biru', nama: 'Kaliper biru', harga: 240, kaki: 17, detail: 10, warna: 'biru' }, { id: 'ganda', nama: 'Cakram depan belakang', harga: 420, kaki: 22, detail: 14 }],
    knalpot: [{ id: 'std', nama: 'Knalpot bawaan', harga: 0 }, { id: 'krom', nama: 'Racing krom', harga: 170, detail: 26, mesin: .02, warna: 'krom' }, { id: 'titan', nama: 'Titanium biru', harga: 300, detail: 34, mesin: .04, warna: 'biru' }, { id: 'hitam', nama: 'Racing hitam', harga: 210, detail: 28, mesin: .02, warna: 'hitam' }, { id: 'emas', nama: 'Racing emas', harga: 320, detail: 34, mesin: .03, warna: 'emas' }, { id: 'merah', nama: 'Racing merah', harga: 320, detail: 34, mesin: .03, warna: 'merah' }, { id: 'ungu', nama: 'Titanium ungu', harga: 460, detail: 38, mesin: .04, warna: 'ungu' }],
    setang: [{ id: 'std', nama: 'Setang bawaan', harga: 0 }, { id: 'jepit', nama: 'Setang jepit', harga: 130, detail: 18 }],
    baut: [{ id: 'std', nama: 'Baut bawaan', harga: 0 }, { id: 'emas', nama: 'Baut emas', harga: 110, detail: 28, warna: 'emas' }, { id: 'pelangi', nama: 'Baut pelangi', harga: 140, detail: 32, warna: 'pelangi' }, { id: 'merah', nama: 'Baut merah', harga: 125, detail: 30, warna: 'merah' }, { id: 'biru', nama: 'Baut biru', harga: 125, detail: 30, warna: 'biru' }, { id: 'pink', nama: 'Baut pink', harga: 125, detail: 30, warna: 'pink' }, { id: 'hijau', nama: 'Baut hijau', harga: 125, detail: 30, warna: 'hijau' }, { id: 'ungu', nama: 'Baut ungu', harga: 125, detail: 30, warna: 'ungu' }],
    stiker: [{ id: 'std', nama: 'Tanpa stiker', harga: 0 }, { id: 'balap', nama: 'Garis balap', harga: 90, cat: 5 }, { id: 'duo', nama: 'Dua warna', harga: 120, cat: 7 }, { id: 'catur', nama: 'Papan catur', harga: 130, cat: 7 }, { id: 'kawung', nama: 'Batik kawung', harga: 200, cat: 11 }, { id: 'api', nama: 'Lidah api', harga: 180, cat: 9 }, { id: 'bunglon', nama: 'Bunglon', harga: 320, cat: 15 }],
    lampu: [{ id: 'std', nama: 'Lampu bawaan', harga: 0 }, { id: 'putih', nama: 'LED putih', harga: 70, detail: 4 }, { id: 'kuning', nama: 'LED kuning', harga: 70, detail: 4 }, { id: 'biru', nama: 'LED biru', harga: 110, detail: 6, warna: 'biru' }, { id: 'pink', nama: 'LED pink', harga: 110, detail: 6, warna: 'pink' }],
    kolong: [{ id: 'std', nama: 'Tanpa neon', harga: 0 }, { id: 'pink', nama: 'Neon pink', harga: 150, detail: 8, warna: 'pink' }, { id: 'biru', nama: 'Neon biru', harga: 150, detail: 8, warna: 'biru' }, { id: 'hijau', nama: 'Neon hijau', harga: 150, detail: 8, warna: 'hijau' }, { id: 'ungu', nama: 'Neon ungu', harga: 150, detail: 8, warna: 'ungu' }, { id: 'merah', nama: 'Neon merah', harga: 150, detail: 8, warna: 'merah' }, { id: 'pelangi', nama: 'Neon pelangi', harga: 340, detail: 12, warna: 'pelangi' }],
    spion: [{ id: 'std', nama: 'Tanpa spion', harga: 0 }, { id: 'krom', nama: 'Bulat krom', harga: 80, detail: 5, warna: 'krom' }, { id: 'emas', nama: 'Bulat emas', harga: 100, detail: 6, warna: 'emas' }, { id: 'hitam', nama: 'Bulat hitam', harga: 80, detail: 5, warna: 'hitam' }, { id: 'pink', nama: 'Bulat pink', harga: 100, detail: 6, warna: 'pink' }],
    mesin: [{ id: 'std', nama: 'Mesin bawaan', harga: 0 }, { id: 'bore', nama: 'Bore up', harga: 250, mesin: .09 }, { id: 'balap', nama: 'Bore up + karbu', harga: 480, mesin: .17 }],
  };
  const SEMUA = ['emas', 'krom', 'biru', 'pelangi', 'hitam', 'merah', 'pink', 'hijau', 'ungu', 'putih'];
  const COCOK = { kusam: [], merah: ['emas', 'krom', 'merah', 'putih', 'hitam'], biru: ['krom', 'biru', 'putih', 'hitam'], kuning: ['hitam', 'krom', 'merah'], ungu: ['emas', 'pelangi', 'ungu', 'pink'], putih: SEMUA, karbon: SEMUA, oranye: ['hitam', 'krom', 'putih'], hijau: ['hitam', 'hijau', 'krom', 'putih'], pink: ['pink', 'putih', 'krom', 'ungu', 'pelangi'], tosca: ['putih', 'pink', 'krom', 'emas'], hitam: SEMUA.filter(w => w !== 'putih'), silver: ['krom', 'biru', 'merah', 'hitam', 'ungu'], champagne: ['emas', 'krom', 'hitam'] };
  const KRITERIA = { cat: 'Cat', kaki: 'Kaki-kaki', detail: 'Detail', serasi: 'Keserasian' };
  const bawaan = () => Object.fromEntries(Object.keys(PART).map(k => [k, PART[k][0].id]));
  const ambil = (k, id) => PART[k].find(p => p.id === id) || PART[k][0];
  const terpasang = m => Object.keys(PART).map(k => ambil(k, m[k]));
  const jepit = (v, a, b) => Math.max(a, Math.min(b, v));

  const HIASAN = ['stiker', 'lampu', 'kolong', 'spion']; // boleh kosong tanpa mengurangi keserasian
  function nilai(m) {
    const p = terpasang(m), jml = k => p.reduce((a, x) => a + (x[k] || 0), 0);
    const warna = [...new Set(p.map(x => x.warna).filter(Boolean))];
    const tampil = Object.keys(PART).filter(k => !['mesin', 'cat', 'model', ...HIASAN].includes(k)), ganti = tampil.filter(k => m[k] !== 'std').length / tampil.length;
    const dasar = [35, 100, 80, 52, 32][Math.min(4, warna.length)], salah = warna.filter(w => !COCOK[m.cat].includes(w)).length;
    return { cat: jepit(jml('cat'), 0, 100), kaki: jepit(10 + jml('kaki'), 0, 100), detail: jepit(10 + jml('detail'), 0, 100), serasi: Math.round(jepit(dasar * (.4 + .6 * ganti) - salah * 10, 5, 100)) };
  }
  // Selera juri: kriteria itu dihitung dua kali.
  const total = (n, selera) => Object.keys(KRITERIA).reduce((a, k) => a + n[k] * (k === selera ? 2 : 1), 0);
  const tenaga = m => 1 + terpasang(m).reduce((a, x) => a + (x.mesin || 0), 0);
  function kontesBaru(n, rnd) {
    const d = [66, 90, 103, 107][Math.min(3, n)], k = Object.keys(KRITERIA);
    return { selera: k[rnd() * 4 | 0], rival: Object.fromEntries(k.map(x => [x, Math.round(jepit(d + (rnd() - .5) * 20, 10, 99))])) };
  }
  const stokAwal = () => Object.fromEntries(Object.keys(BARANG).filter(k => BARANG[k].beli).map(k => [k, 3]));
  const modal = k => k.butuh.reduce((a, b) => a + (BARANG[b].beli || 0), 0);
  // Bayaran = modal barang + ongkos jasa. kali: pengganda ongkos jasa dari kombo dan tipe pelanggan.
  const harga = (k, level, kali = 1) => modal(k) + Math.round(k.jasa * (1 + (level - 1) * .06) * kali);
  // Makin tinggi level bengkel, pelanggan makin tidak sabar dan makin rapat. Pakai level, bukan hari, supaya pemula tidak kewalahan.
  const faktorSabar = level => Math.max(.42, 1.28 - .09 * level), faktorJeda = level => Math.max(.42, 1.12 - .07 * level);
  const TIPE = {
    ojol: { tanda: 'Ojol: buru-buru, tip besar', peluang: .18, sabar: .65, tip: .5 },
    nawar: { tanda: 'Nawar: bayar penuh kalau cepat', peluang: .15, sabar: 1, tip: 0 },
  };
  function pelanggan(hari, rnd, level = 1) {
    const boleh = KERJA.filter(k => hari > 1 || k.nama !== 'Turun mesin total'); let r = rnd() * boleh.reduce((a, k) => a + k.bobot, 0), q = hari < 3 ? 1 : rnd();
    const k = boleh.find(x => (r -= x.bobot) <= 0) || boleh[0], tipe = Object.keys(TIPE).find(t => (q -= TIPE[t].peluang) < 0) || '';
    return { kerja: KERJA.indexOf(k), orang: 1 + (rnd() * 4 | 0), tipe, sabar: (24 + k.butuh.length * 3) * faktorSabar(level) * (tipe ? TIPE[tipe].sabar : 1) };
  }
  const jeda = (nama, rnd, level = 1) => (11 - nama * .041) * (.7 + rnd() * .6) * faktorJeda(level);
  // Kombo naik kalau beres tanpa salah dan pelanggan belum kesal.
  const KOMBO = [[12, 3], [6, 2]], kali = n => (KOMBO.find(([a]) => n >= a) || [0, 1])[1], kombo = (n, sisa, salah) => salah || sisa < .3 ? 0 : n + 1;
  function bayar(k, level, tipe, sisa, nKombo) { const f = kali(nKombo) * (tipe === 'nawar' && sisa < .5 ? .7 : 1); return { harga: harga(k, level, f), tip: tipe ? Math.round(k.jasa * TIPE[tipe].tip) : 0 }; }
  const targetLevel = l => 5 + l * 3;
  // sisa: 0..1 kesabaran yang tersisa. salah: berapa kali salah klik.
  // Bintang dari satu pelanggan. Yang pulang tanpa dilayani selalu 1.
  const bintang = (sisa, salah) => salah > 1 ? 2 : salah ? (sisa > .4 ? 3 : 2) : sisa > .5 ? 5 : sisa > .25 ? 4 : 3;
  // Rating bengkel (0..100, 20 per bintang) = rata-rata berjalan: ulasan terbaru paling berpengaruh.
  const rating = (nama, b) => jepit(nama + (b * 20 - nama) * ATUR.bobotUlasan, 0, 100);

  // Balap lurus. rpm = laju dibanding laju puncak gigi itu.
  const PUNCAK = [12, 19, 26, 33, 41], TARIK = [1, .74, .58, .46, .37], ZONA = [.84, .97], JARAK = 320;
  const pembalap = t => ({ t, v: 0, d: 0, g: 0, jeda: 0, jalan: false });
  const rpm = p => p.v / PUNCAK[p.g];
  function gerak(p, dt) {
    if (!p.jalan) return;
    if (p.jeda > 0) p.jeda -= dt;
    else { const r = rpm(p); if (r < 1) p.v += 8.4 * p.t * TARIK[p.g] * (.42 + .58 * Math.exp(-(((r - .85) / .3) ** 2))) * dt; }
    p.d += p.v * dt;
  }
  function oper(p) {
    if (p.g >= 4) return null;
    const r = rpm(p), pas = r >= ZONA[0] && r <= ZONA[1];
    p.g++; p.jeda = pas ? .05 : .22; if (pas) p.v += .7;
    return pas ? 'pas' : r < ZONA[0] ? 'cepat' : 'telat';
  }
  const lawanBalap = n => ({ tenaga: Math.min(1.2, 1.02 + n * .032), meleset: Math.max(.03, .13 - n * .02) });
  akar.L = { KURIR, ongkir, SORE, namaHari, minggu, upah, TIPE, KOMBO, kali, kombo, bayar, ATUR, KERJA, PART, KRITERIA, ZONA, JARAK, bawaan, ambil, nilai, total, tenaga, kontesBaru, BARANG, stokAwal, modal, harga, pelanggan, jeda, targetLevel, bintang, rating, pembalap, rpm, gerak, oper, lawanBalap, jepit };
  if (typeof module !== 'undefined') module.exports = akar.L;
})(typeof window !== 'undefined' ? window : globalThis);
