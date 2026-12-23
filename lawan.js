// Lawan balapan. Tiap lawan punya tiga misi berurutan; menang ketiganya memberi part khas miliknya.
(function (akar) {
  const L = akar.L || require('./logika.js');
  const M = (model, cat, velg, warna, lain = {}) => ({ ...L.bawaan(), model, cat, velg, ban: 'tipis', shock: 'ceper', rem: 'cakram', knalpot: 'krom', setang: 'jepit', baut: 'emas', ...lain, joki: warna });
  // jenis misi. kali: pengganda taruhan.
  const JENIS = {
    biasa: { teks: 'Balapan lurus sampai jembatan', kali: 1 },
    besar: { teks: 'Taruhan tiga kali lipat', kali: 3 },
    sprint: { teks: 'Sprint pendek, start menentukan', kali: 1.2, jarak: 170 },
    jauh: { teks: 'Jarak jauh, jangan salah oper gigi', kali: 1.5, jarak: 460 },
    standar: { teks: 'Motor pinjaman, tenaganya sama persis', kali: 1.5, pinjam: true },
    telat: { teks: 'Dia start 10 meter di depan', kali: 2, depan: 10 },
    bersih: { teks: 'Menang dengan minimal 3 oper gigi PAS', kali: 1.5, pas: 3 },
  };
  // buka: jumlah misi balapan yang harus selesai dulu. t: tenaga di misi pertama, naik .05 tiap misi.
  const LAWAN = {
    reno: { nama: 'Bos Reno', gambar: 'rival', sifat: 'Bengkel seberang jalan', buka: 0, t: 1.03, meleset: .12, motor: M('sport', 'kuning', 'krom', '#e2452f'), misi: ['biasa', 'telat', 'besar'], hadiah: ['velg', 'krom'], kata: ['Bengkel seberang jalan nih. Motor modifanmu bisa lari, atau cuma bisa dipajang?', 'Saya start duluan ya. Anggap saja ongkos parkir.', 'Tiga kali lipat. Kalau takut, bilang saja lagi cuci piring.'], ulang: 'Masih berani, tukang oli?' },
    mira: { nama: 'Mira Jarum', gambar: 'mira', sifat: 'Start secepat kilat', buka: 0, t: 1.02, meleset: .1, reaksi: .1, motor: M('mungil', 'pink', 'jpink', '#f4f4fa', { kolong: 'pink' }), misi: ['sprint', 'standar', 'bersih'], hadiah: ['kolong', 'pink'], kata: ['Penjahit siang, pembalap malam. Dua-duanya butuh garis lurus.', 'Motornya sama, bensinnya sama. Tinggal orangnya.', 'Jahitan saya rapi. Oper gigimu serapi itu nggak?'], ulang: 'Sini, saya jahit lagi harga dirimu.' },
    ujang: { nama: 'Ujang Kilat', gambar: 'ujang', sifat: 'Raja sprint jarak pendek', buka: 1, t: 1.05, meleset: .11, reaksi: .16, motor: M('klasik', 'oranye', 'jhitam', '#ff8a1f', { stiker: 'api' }), misi: ['sprint', 'biasa', 'telat'], hadiah: ['stiker', 'api'], kata: ['Saya antar galon tiap hari. Ngebut itu pekerjaan.', 'Sekarang yang panjang. Galonnya sudah saya turunkan.', 'Saya duluan ya, galonnya keburu ditunggu.'], ulang: 'Galon kosong, jalan kosong. Gas!' },
    jampang: { nama: 'Bang Jampang', gambar: 'jampang', sifat: 'Tidak terkalahkan di jarak jauh', buka: 3, t: 1.09, meleset: .08, motor: M('super', 'hitam', 'emas', '#2f9e6b', { knalpot: 'emas' }), misi: ['jauh', 'besar', 'bersih'], hadiah: ['knalpot', 'emas'], kata: ['Balapan pendek itu buat orang yang buru-buru pulang.', 'Uang kecil bikin saya ngantuk. Tiga kali lipat.', 'Dengar suara gigi pindah itu? Kalau kasar, kamu kalah.'], ulang: 'Bawa bekal. Ini bakal jauh.' },
    lilis: { nama: 'Tante Lilis', gambar: 'lilis', sifat: 'Kelihatan kalem, ternyata tidak', buka: 5, t: 1.12, meleset: .07, motor: M('retro', 'tosca', 'pputih', '#35c9bd', { ban: 'putih', spion: 'krom' }), misi: ['biasa', 'standar', 'telat'], hadiah: ['ban', 'putih'], kata: ['Arisan sudah selesai, Nak. Sekarang giliran jalanan.', 'Pakai motor yang sama ya. Tante nggak suka alasan.', 'Tante berangkat duluan. Kamu kan masih muda.'], ulang: 'Kue Tante masih di oven. Cepat ya.' },
    acung: { nama: 'Koh Acung', gambar: 'acung', sifat: 'Motornya mahal, jarang salah', buka: 8, t: 1.16, meleset: .04, motor: M('touring', 'champagne', 'pemas', '#d9b26a', { rem: 'emas', shock: 'tabung', knalpot: 'emas' }), misi: ['besar', 'jauh', 'bersih'], hadiah: ['rem', 'emas'], kata: ['Saya punya tiga toko emas. Taruhan kecil bikin repot.', 'Tangki penuh, jalan panjang. Mari.', 'Emas itu dinilai dari kerapiannya. Balapan juga.'], ulang: 'Untung rugi itu biasa. Ayo.' },
    bayu: { nama: 'Bayu Malam', gambar: 'bayu', sifat: 'Tidak ada yang pernah lihat wajahnya', buka: 11, t: 1.21, meleset: .03, reaksi: .18, motor: M('sport', 'karbon', 'jungu', '#5a3fb0', { shock: 'ungu', kolong: 'ungu', knalpot: 'ungu', baut: 'ungu' }), misi: ['biasa', 'jauh', 'besar'], hadiah: ['kolong', 'pelangi'], kata: ['...', 'Lebih jauh.', 'Semuanya.'], ulang: '... Lagi.' },
  };
  const tahap = (S, id) => S.lawan?.[id] || 0, selesai = S => Object.keys(LAWAN).reduce((a, id) => a + tahap(S, id), 0), jumlah = Object.values(LAWAN).reduce((a, q) => a + q.misi.length, 0);
  const aktif = S => Object.keys(LAWAN).filter(id => LAWAN[id].buka <= selesai(S) && !(id === 'reno' && S.tim?.reno));
  const jenis = (S, id) => LAWAN[id].misi[tahap(S, id)] || 'biasa';
  // Tawaran malam ini: paling banyak tiga lawan, yang misinya belum selesai didahulukan.
  function tawaran(S, rnd) {
    const acak = a => a.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), a = aktif(S), baru = acak(a.filter(id => tahap(S, id) < 3)), lama = acak(a.filter(id => tahap(S, id) >= 3));
    return [...(!S.balap && baru.includes('reno') ? ['reno'] : []), ...baru.filter(id => S.balap || id !== 'reno'), ...lama].slice(0, 3);
  }
  const taruhan = (S, id) => Math.max(0, Math.min(S.uang, Math.round((150 + 50 * S.level) * JENIS[jenis(S, id)].kali / 10) * 10));
  function pacu(S, id) { const q = LAWAN[id], j = JENIS[jenis(S, id)]; return { ...j, tenaga: j.pinjam ? 1.06 : q.t + .05 * Math.min(2, tahap(S, id)), meleset: q.meleset, reaksi: q.reaksi, warna: q.motor.joki }; }
  // Lawan kontes: Reno membuka dan menutup ceritanya, sisanya bergantian.
  const kontes = S => { const n = Object.keys(LAWAN).filter(id => id !== 'reno'); return !S.tim?.reno && (!S.piala || S.piala >= 3) ? 'reno' : n[(S.hari / 5 | 0) % n.length]; };
  akar.BALAP = { LAWAN, JENIS, tahap, selesai, jumlah, aktif, jenis, tawaran, taruhan, pacu, kontes };
  if (typeof module !== 'undefined') module.exports = akar.BALAP;
})(typeof window !== 'undefined' ? window : globalThis);
