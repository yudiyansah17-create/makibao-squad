// Aturan main murni. Semua angka keseimbangan ada di sini. Uang dalam ribuan rupiah.
(function (akar) {
  const ATUR = { modal: 300, buka: 10, tutup: 15, bukaTelat: 11.5, detik: 110, kurir: 1.3, kurirDetik: 5, bobotUlasan: .06, sabarAntre: .4, salahDetik: 2, kontesTiap: 5, taruhan: 200, waspadaAwal: 15, waspadaBalap: 25, waspadaLibur: 10, dendaKabur: 200, dendaSerah: 90, tahanKabur: 3, tahanSerah: 2, tebus: 350, hadiah: 900, stokPenuh: 3 };
  // beli: harga modal. Tanpa beli = jasa, tidak pernah habis.
  const BARANG = {
    oli: { nama: 'Oli mesin', beli: 35, sisi: 'kiri' }, saringan: { nama: 'Saringan', beli: 10, sisi: 'kiri' }, gardan: { nama: 'Oli gardan', beli: 12, sisi: 'kiri' }, busi: { nama: 'Busi', beli: 12, sisi: 'kiri' },
    aki: { nama: 'Aki', beli: 150, sisi: 'kiri' }, lampu: { nama: 'Lampu', beli: 15, sisi: 'kiri' }, kampas: { nama: 'Kampas rem', beli: 25, sisi: 'kiri' }, ban: { nama: 'Ban', beli: 130, sisi: 'kiri' },
    paking: { nama: 'Paking', beli: 20, sisi: 'kanan' }, klep: { nama: 'Klep', beli: 45, sisi: 'kanan' }, piston: { nama: 'Piston', beli: 80, sisi: 'kanan' }, kruk: { nama: 'Kruk as', beli: 150, sisi: 'kanan' },
    angin: { nama: 'Isi angin', sisi: 'kanan' }, setel: { nama: 'Setel', sisi: 'kanan' }, cuci: { nama: 'Cuci', sisi: 'kanan' }, las: { nama: 'Las', sisi: 'kanan' },
  };
  // jasa: untung bersih. kerja: detik mekanik bekerja sendiri. bobot: seberapa sering muncul.
  const KERJA = [
    { nama: 'Ganti oli', butuh: ['oli', 'saringan'], jasa: 28, kerja: 2, bobot: 5, kata: ['Ganti oli, Bang. Yang lama udah kayak kopi tubruk.', 'Oli sama saringannya sekalian ya.'], keluhan: ['Udah lama lupa servis rutin, Bang. Mesinnya kasar.', 'Servis rutin ya. Terakhir kali pas Lebaran tahun lalu.'], gejala: 'Bebek minta servis rutin, mesin kasar' },
    { nama: 'Oli matic', butuh: ['oli', 'gardan'], jasa: 28, kerja: 2, bobot: 3, kata: ['Matic saya, oli mesin sama oli gardan.'], keluhan: ['Servis rutin, Bang. Belakangnya bunyi ngung.', 'Udah lama nggak servis rutin, tarikannya berat.'], gejala: 'Matic minta servis rutin, belakang bunyi ngung' },
    { nama: 'Ganti aki', butuh: ['aki'], jasa: 38, kerja: 2.2, bobot: 4, kata: ['Distarter cuma bunyi tek tek tek. Akinya nih.'], keluhan: ['Distarter cuma bunyi tek tek tek.', 'Klaksonnya kayak orang masuk angin, starter mati.'], gejala: 'Starter cuma bunyi tek, klakson lemah' },
    { nama: 'Ganti busi', butuh: ['busi', 'setel'], jasa: 20, kerja: 1.8, bobot: 3, kata: ['Brebet terus, Bang. Ganti busi, terus setel ya.'], keluhan: ['Brebet terus, Bang. Kadang mati pas lampu merah.', 'Digas malah ndut-ndutan.'], gejala: 'Brebet, digas ndut-ndutan' },
    { nama: 'Ganti lampu', butuh: ['lampu'], jasa: 14, kerja: 1.6, bobot: 2, kata: ['Lampu depan mati. Semalam nyenter pakai HP.'], keluhan: ['Semalam pulang nyenter pakai HP.', 'Kalau malam gelap gulita, sampai ditegur pak RT.'], gejala: 'Malam gelap, tidak kelihatan jalan' },
    { nama: 'Servis rem', butuh: ['kampas', 'setel'], jasa: 28, kerja: 2.2, bobot: 3, kata: ['Remnya pakem kalau lagi mood. Ganti kampas, Bang.'], keluhan: ['Tadi hampir nyium gerobak bakso, nggak mau berhenti.', 'Bunyi cit cit doang, jalannya tetap kencang.'], gejala: 'Susah berhenti, bunyi cit cit' },
    { nama: 'Ganti ban', butuh: ['ban', 'angin'], jasa: 36, kerja: 2.4, bobot: 2, kata: ['Bannya gundul kayak bapak saya. Ganti, terus isi angin.'], keluhan: ['Kemarin kepleset. Udah gundul kayak kepala bapak saya.', 'Habis lewat proyek, jalannya goyang kayak perahu.'], gejala: 'Kepleset, jalannya goyang' },
    { nama: 'Cuci motor', butuh: ['cuci', 'angin'], jasa: 16, kerja: 2, bobot: 2, kata: ['Cuci kinclong, mau ngapel. Sekalian isi angin.'], keluhan: ['Mau ngapel, malu kalau dekil. Jalannya juga agak kempes.', 'Lumpur semua habis kehujanan, sekalian yang kempes.'], gejala: 'Dekil penuh lumpur, agak kempes' },
    { nama: 'Turun mesin', butuh: ['paking', 'klep', 'piston', 'oli'], jasa: 150, kerja: 5, bobot: 1.6, kata: ['Asapnya ngalahin fogging. Turun mesin aja, Bang.'], keluhan: ['Asapnya putih, ngalahin tukang fogging.', 'Ngebul terus, tenaganya loyo.'], gejala: 'Ngebul asap putih, tenaga loyo' },
    { nama: 'Turun mesin total', butuh: ['paking', 'piston', 'kruk', 'las', 'oli'], jasa: 220, kerja: 6, bobot: .9, kata: ['Bunyinya kayak panci jatuh. Turun mesin total!'], keluhan: ['Bunyinya kayak panci jatuh, terus mati total.', 'Klotok-klotok dari dalam, bloknya retak.'], gejala: 'Bunyi klotok-klotok, blok mesin retak' },
  ];
  // kaki, detail, cat: nilai kontes. mesin: tambahan tenaga. warna: keluarga aksen untuk keserasian.
  const PART = {
    model: [{ id: 'bebek', nama: 'Bebek 125', harga: 0 }, { id: 'matic', nama: 'Matic 150', harga: 700, detail: 5, mesin: .03 }, { id: 'sport', nama: 'Sport 2-tak', harga: 1600, detail: 10, mesin: .08 }],
    cat: [{ id: 'kusam', nama: 'Merah kusam', harga: 0, cat: 20, hex: '#9b4a40' }, { id: 'merah', nama: 'Merah candy', harga: 150, cat: 72, hex: '#e01f36' }, { id: 'biru', nama: 'Biru candy', harga: 150, cat: 72, hex: '#1668e0' }, { id: 'kuning', nama: 'Kuning kunyit', harga: 150, cat: 72, hex: '#ffb800' }, { id: 'ungu', nama: 'Ungu mutiara', harga: 260, cat: 95, hex: '#7a35d6' }, { id: 'putih', nama: 'Putih mutiara', harga: 260, cat: 95, hex: '#eef0f6' }, { id: 'karbon', nama: 'Karbon sarang tawon', harga: 340, cat: 100, hex: '#3a3d47' }],
    velg: [{ id: 'std', nama: 'Velg bawaan', harga: 0 }, { id: 'palang', nama: 'Palang hitam', harga: 150, kaki: 22, warna: 'hitam' }, { id: 'krom', nama: 'Jari-jari krom', harga: 190, kaki: 30, warna: 'krom' }, { id: 'emas', nama: 'Jari-jari emas', harga: 260, kaki: 36, warna: 'emas' }, { id: 'pelangi', nama: 'Jari-jari pelangi', harga: 280, kaki: 38, warna: 'pelangi' }],
    ban: [{ id: 'std', nama: 'Ban bawaan', harga: 0 }, { id: 'tipis', nama: 'Ban cacing', harga: 90, kaki: 20 }],
    shock: [{ id: 'std', nama: 'Shock bawaan', harga: 0 }, { id: 'ceper', nama: 'Ceper', harga: 120, kaki: 18 }, { id: 'tabung', nama: 'Tabung emas', harga: 320, kaki: 30, warna: 'emas' }],
    rem: [{ id: 'std', nama: 'Rem tromol', harga: 0 }, { id: 'cakram', nama: 'Cakram lebar', harga: 160, kaki: 14, detail: 8 }],
    knalpot: [{ id: 'std', nama: 'Knalpot bawaan', harga: 0 }, { id: 'krom', nama: 'Racing krom', harga: 170, detail: 26, mesin: .02, warna: 'krom' }, { id: 'titan', nama: 'Titanium biru', harga: 300, detail: 34, mesin: .04, warna: 'biru' }],
    setang: [{ id: 'std', nama: 'Setang bawaan', harga: 0 }, { id: 'jepit', nama: 'Setang jepit', harga: 130, detail: 18 }],
    baut: [{ id: 'std', nama: 'Baut bawaan', harga: 0 }, { id: 'emas', nama: 'Baut emas', harga: 110, detail: 28, warna: 'emas' }, { id: 'pelangi', nama: 'Baut pelangi', harga: 140, detail: 32, warna: 'pelangi' }],
    mesin: [{ id: 'std', nama: 'Mesin bawaan', harga: 0 }, { id: 'bore', nama: 'Bore up', harga: 250, mesin: .09 }, { id: 'balap', nama: 'Bore up + karbu', harga: 480, mesin: .17 }],
  };
  const COCOK = { kusam: [], merah: ['emas', 'krom'], biru: ['krom', 'biru'], kuning: ['hitam', 'krom'], ungu: ['emas', 'pelangi'], putih: ['emas', 'krom', 'biru', 'pelangi', 'hitam'], karbon: ['emas', 'krom', 'biru', 'pelangi', 'hitam'] };
  const KRITERIA = { cat: 'Cat', kaki: 'Kaki-kaki', detail: 'Detail', serasi: 'Keserasian' };
  const bawaan = () => Object.fromEntries(Object.keys(PART).map(k => [k, PART[k][0].id]));
  const ambil = (k, id) => PART[k].find(p => p.id === id) || PART[k][0];
  const terpasang = m => Object.keys(PART).map(k => ambil(k, m[k]));
  const jepit = (v, a, b) => Math.max(a, Math.min(b, v));

  function nilai(m) {
    const p = terpasang(m), jml = k => p.reduce((a, x) => a + (x[k] || 0), 0);
    const warna = [...new Set(p.map(x => x.warna).filter(Boolean))];
    const tampil = Object.keys(PART).filter(k => !['mesin', 'cat', 'model'].includes(k)), ganti = tampil.filter(k => m[k] !== 'std').length / tampil.length;
    const dasar = [35, 100, 80, 52, 32][Math.min(4, warna.length)], salah = warna.filter(w => !COCOK[m.cat].includes(w)).length;
    return { cat: jml('cat'), kaki: jepit(10 + jml('kaki'), 0, 100), detail: jepit(10 + jml('detail'), 0, 100), serasi: Math.round(jepit(dasar * (.4 + .6 * ganti) - salah * 10, 5, 100)) };
  }
  // Selera juri: kriteria itu dihitung dua kali.
  const total = (n, selera) => Object.keys(KRITERIA).reduce((a, k) => a + n[k] * (k === selera ? 2 : 1), 0);
  const tenaga = m => 1 + terpasang(m).reduce((a, x) => a + (x.mesin || 0), 0);
  function kontesBaru(n, rnd) {
    const d = [66, 87, 97, 100][Math.min(3, n)], k = Object.keys(KRITERIA);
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
  akar.L = { TIPE, KOMBO, kali, kombo, bayar, ATUR, KERJA, PART, KRITERIA, ZONA, JARAK, bawaan, ambil, nilai, total, tenaga, kontesBaru, BARANG, stokAwal, modal, harga, pelanggan, jeda, targetLevel, bintang, rating, pembalap, rpm, gerak, oper, lawanBalap, jepit };
  if (typeof module !== 'undefined') module.exports = akar.L;
})(typeof window !== 'undefined' ? window : globalThis);
