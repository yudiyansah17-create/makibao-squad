// Garasi: tiap model yang sudah dibeli menyimpan modifikasinya sendiri. S.motor = motor yang sedang dipakai.
// S.garasi = { model: motor }, S.sita = { model: sisa hari di kantor polisi }. Part yang sudah dibeli bisa dipasang di motor mana saja.
(function (akar) {
  const L = akar.L || require('./logika.js'), MODEL = L.PART.model;
  // Permainan lama: motor lain yang sudah dibeli memakai part yang sedang terpasang, seperti sebelum ada garasi.
  const ambil = (S, id) => id === S.motor.model ? S.motor : S.garasi?.[id] ? { ...L.bawaan(), ...S.garasi[id], model: id } : { ...S.motor, model: id };
  const daftar = S => MODEL.filter(p => !p.harga || S.punya['model' + p.id] || p.id === S.motor.model).map(p => ({ id: p.id, nama: p.nama, m: ambil(S, p.id), sita: S.sita?.[p.id] || 0 }));
  function pakai(S, id) { if (id === S.motor.model) return; const m = { ...ambil(S, id) }; (S.garasi ||= {})[S.motor.model] = { ...S.motor }; S.motor = m; }
  const berikut = S => MODEL.find(p => p.harga && !S.punya['model' + p.id] && p.id !== S.motor.model);
  // Ditahan polisi: kalau masih ada motor lain, hanya motor itu yang hilang sementara. Kalau tidak, tidak bisa keluar malam (S.tahan).
  function tahan(S, hari) { const lain = daftar(S).filter(q => q.id !== S.motor.model && !q.sita); if (!lain.length) { S.tahan = hari; return ''; } const id = S.motor.model; (S.sita ||= {})[id] = hari; pakai(S, lain[0].id); return lain[0].nama; }
  // Tiap pagi. Kembali: nama motor yang baru bebas.
  function pagi(S) { const bebas = []; for (const id in S.sita || {}) if (--S.sita[id] <= 0) { delete S.sita[id]; bebas.push(L.ambil('model', id).nama); } return bebas; }
  // Enak tidaknya dibonceng: dipakai malam mingguan.
  const EMPUK = { maxi: 3, touring: 3, retro: 2, matic: 2, mungil: 1, klasik: 1, bebek: 1, super: 0, sport: -1 }, KATA = {
    laras: { 3: 'Joknya lebar, Mas. Aku bisa sambil makan.', 2: 'Nah, ini enak. Kakiku ada tempatnya.', 1: 'Yang penting berdua. Tapi pegangannya mana?', 0: 'Joknya tipis ya, Mas. Setipis janjimu kemarin.', '-1': 'Ini naiknya gimana? Harus pemanasan dulu?' }, lain: { 3: 'Wah, ini motor apa sofa?', 2: 'Enak, Bang. Bisa selonjoran.', 1: 'Lumayan. Asal jangan lewat polisi tidur.', 0: 'Joknya keras, Bang. Kayak bangku sekolah.', '-1': 'Saya duduk di mana, Bang? Di harapan?' },
  };
  const ACARA = {
    balap: { judul: 'Balapan pakai motor apa?', cari: 'Yang dipakai: tenaga mesin', nilai: m => Math.round(L.tenaga(m) * 100), tulis: n => `Tenaga ${n}` },
    kontes: { judul: 'Motor mana yang naik panggung?', cari: 'Yang dinilai: cat, kaki-kaki, detail, keserasian', nilai: (m, S) => L.total(L.nilai(m), S.tahu ? S.kontes.selera : undefined), tulis: n => `Nilai ${n}` },
    sunmori: { judul: 'Sunmori pakai motor apa?', cari: 'Makin keren motornya, makin mahal fotonya', nilai: m => L.total(L.nilai(m)), tulis: n => `Gaya ${n}` },
    malming: { judul: 'Jalan-jalan pakai motor apa?', cari: 'Yang dibonceng suka jok yang empuk', nilai: m => EMPUK[m.model] ?? 1, tulis: n => 'Jok ' + { 3: 'empuk sekali', 2: 'empuk', 1: 'lumayan', 0: 'agak keras', '-1': 'keras' }[n] },
    garasi: { judul: 'Garasi', cari: '', nilai: () => 0, tulis: () => '' },
  };
  akar.GARASI = { ambil, daftar, pakai, berikut, tahan, pagi, EMPUK, KATA, ACARA }; if (typeof module !== 'undefined') module.exports = akar.GARASI;
})(typeof window !== 'undefined' ? window : globalThis);
