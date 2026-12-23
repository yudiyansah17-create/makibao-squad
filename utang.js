// Pelanggan yang ngutang. Watak tiap orang tetap sepanjang permainan, jadi lama-lama ketahuan siapa yang bisa dipercaya.
// S.utang = { jeda, watak: {orang}, catatan: {orang: {lunas, macet}}, daftar: [{ o, jml, sejak, janji }], kabar: [{ o, jml, hari }] }.
(function (akar) {
  const L = akar.L || require('./logika.js'), ORANG = [2, 5, 6, 7, 8], NAMA = { 2: 'Pak Haji Somad', 5: 'Bu Tini', 6: 'Kevin', 7: 'Mbak Sari', 8: 'Pak Made' }, SAPA = { 2: 'Pak Haji', 5: 'Bu', 6: 'Vin', 7: 'Mbak', 8: 'Pak' };
  const baru = S => ({ jeda: S.hari + 1, watak: {}, catatan: {}, daftar: [], kabar: [] }), buku = S => S.utang ||= baru(S), nama = (S, n) => { S.nama = L.jepit(S.nama + n, 0, 100); };
  const watak = (S, o, rnd = Math.random) => buku(S).watak[o] ||= rnd() < .45 ? 'jujur' : rnd() < .6 ? 'tunda' : 'lupa', cat = (S, o) => buku(S).catatan[o] ||= { lunas: 0, macet: 0 };
  // Paling banyak dua utang berjalan, sekitar satu permintaan tiap tiga hari.
  const boleh = (S, p, rnd = Math.random) => { const b = buku(S); return S.hari >= Math.max(3, b.jeda) && !p.tipe && !p.rombong && ORANG.includes(p.orang) && b.daftar.length < 2 && !b.daftar.some(e => e.o === p.orang) && rnd() < .3; };
  const MINTA = {
    2: ['Dompet saya ketinggalan di sajadah.', 'Utang dulu boleh? Saya ini tetangga, rumahnya nggak bisa lari.'], 5: ['Uangnya ada, tapi masih bentuk arisan.', 'Saya bayar pas dapat, ya?'], 6: ['Bang... saldoku tinggal buat parkir.', 'Utang dulu ya? Nanti aku sebut Abang di video.'],
    7: ['Gajian saya masih di jalan. Macet kayaknya.', 'Boleh bayar belakangan?'], 8: ['Saya bawa uang, tapi buat beli gas. Istri saya hafal nomor serinya.', 'Utang dulu, ya?'],
  };
  const ALASAN = {
    2: ['Maaf, hari ini belum bisa.', 'Uangnya sudah di tangan, terus ada tukang sate lewat.'], 5: ['Arisannya diundur.', 'Yang megang uang lagi liburan. Kita semua sedang belajar ikhlas.'], 6: ['Bang, uangku nyangkut di celengan.', 'Celengannya ayam, aku nggak tega mecahin.'], 7: ['Gajiannya sampai, terus pergi lagi.', 'Cuma mampir, Bang. Kayak tamu.'], 8: ['Istri saya menemukan uangnya duluan.', 'Sekarang jadi kompor.'],
  };
  const LUPA = {
    2: 'Utang? Utang yang mana ya? Saya ini sudah tua, yang saya ingat cuma jadwal salat.', 5: 'Lho, itu bukannya saya? Eh, maksud saya, bukan saya.', 6: 'Bang, suaranya putus-putus.', 7: 'Oh, itu kembaran saya, Bang.', 8: 'Itu nomor saya yang lama. Saya yang ini nggak punya utang.',
  };
  const BAYAR = { 2: 'Ini. Sudah saya pisahkan di amplop, tulisannya "bukan uang sate".', 5: 'Nah, lunas. Jangan bilang yang lain kalau saya punya uang.', 6: 'Lunas ya, Bang! Aku kaget sendiri.', 7: 'Ini, Bang. Cepat ambil sebelum saya berubah pikiran.', 8: 'Lunas. Kalau istri saya tanya, ini uang parkir.' };
  const cari = (S, o) => buku(S).daftar.find(e => e.o === o), telat = (S, e) => S.hari - e.janji, tempo = S => (S.utang?.daftar || []).filter(e => S.hari >= e.janji);
  function beri(S, o, jml, rnd) { buku(S).daftar.push({ o, jml, sejak: S.hari, janji: S.hari + 2 }); watak(S, o, rnd); }
  const riwayat = (S, o) => { const c = S.utang?.catatan[o]; return !c || !(c.lunas + c.macet) ? 'Belum pernah ngutang di sini.' : (c.lunas ? `Pernah lunas ${c.lunas} kali. ` : '') + (c.macet ? `Pernah susah ditagih ${c.macet} kali.` : ''); };
  function lunas(S, e, jml = e.jml) { S.uang += jml; e.jml -= jml; if (e.jml < 1) { buku(S).daftar = buku(S).daftar.filter(x => x !== e); cat(S, e.o)[e.susah ? 'macet' : 'lunas']++; } }
  // Sekali tiap malam: yang jujur membayar sendiri lewat HP.
  function malam(S) { const b = S.utang; if (!b) return; b.kabar = b.kabar.filter(k => k.hari === S.hari); for (const e of [...b.daftar]) if (S.hari >= e.janji && (watak(S, e.o) === 'jujur' || e.pasti)) { b.kabar.push({ o: e.o, jml: e.jml, hari: S.hari }); lunas(S, e); } }
  // Menagih: langsung = bertemu orangnya (lebih mempan). Satu orang sekali sehari lewat HP.
  function tagih(S, e, langsung, tegas, rnd = Math.random) {
    const w = watak(S, e.o), peluang = { jujur: 1, tunda: .7, lupa: .4 }[w] + (langsung ? .3 : 0) + (tegas ? .2 : 0) + .1 * (e.kali || 0); e.kali = (e.kali || 0) + 1; e.susah = 1; if (!langsung) e.tagih = S.hari; if (tegas) nama(S, -1);
    if (rnd() < peluang) { const n = e.jml; lunas(S, e); return { n, kata: BAYAR[e.o] }; } return { n: 0, kata: LUPA[e.o] };
  }
  function ikhlas(S, e) { buku(S).daftar = buku(S).daftar.filter(x => x !== e); cat(S, e.o).macet++; nama(S, 4); return { 2: 'Masya Allah. Saya doakan bengkelmu ramai. Yang ini saya nggak lupa.', 5: 'Beneran? Saya ceritakan ke arisan. Yang baiknya saja.', 6: 'ABANG... aku sematkan di hatiku.', 7: 'Aduh, saya jadi pengin bayar. Tapi nggak jadi.', 8: 'Orang baik kamu. Istri saya harus kenalan sama kamu.' }[e.o]; }
  // Isi HP. rp = penulis uang dari main.js.
  function pesan(S, rp) {
    const b = S.utang; if (!b) return []; return [
      ...b.kabar.filter(k => k.hari === S.hari).map(k => ({ id: 'bayar' + k.o, w: 'p' + k.o, nama: NAMA[k.o], baru: [['', 'Yang kemarin sudah saya transfer, ya.'], ['', `✅ Transfer berhasil: ${rp(k.jml)}`]], dibaca: !!k.baca, tandai: k, balas: k.baca ? null : [[`Makasih, ${SAPA[k.o]}`, 1, 'Sama-sama. Besok-besok boleh lagi, kan?'], ['Tumben cepat', 1, 'Saya juga kaget.']] })),
      ...tempo(S).map(e => { const n = telat(S, e), sudah = e.tagih === S.hari, baru = !e.alasan && watak(S, e.o) === 'tunda'; return { id: 'utang' + e.o, w: 'p' + e.o, nama: NAMA[e.o], info: `Utang servis ${rp(e.jml)}, ` + (n ? `lewat ${n} hari` : 'jatuh tempo hari ini'), baru: baru ? ALASAN[e.o].map(t => ['', t]) : [['', sudah ? LUPA[e.o] : ['🙂', 'Halo?', 'Siapa ini?'][n % 3]]], dibaca: sudah || e.baca === S.hari, tandai: e, balas: sudah ? null : [
        ...(baru ? [['Ya sudah, besok ya', 1, () => { e.alasan = 1; e.janji = S.hari + 1; e.pasti = 1; e.tagih = S.hari; nama(S, 1); return 'Besok. Janji. Kalau lupa, ingatkan saya kalau saya janji.'; }], ['Separuh dulu bisa?', 1, () => { const s = Math.ceil(e.jml / 20) * 10; e.alasan = 1; e.janji = S.hari + 2; e.tagih = S.hari; lunas(S, e, Math.min(s, e.jml)); return ['Bisa. Yang separuh lagi masih saya cari.', `✅ Transfer berhasil: ${rp(s)}`]; }]]
          : [['Mau ngingetin yang kemarin 🙏', 1, () => { const h = tagih(S, e); return h.n ? [h.kata, `✅ Transfer berhasil: ${rp(h.n)}`] : h.kata; }], ['Struknya masih saya simpan, lho', 1, () => { const h = tagih(S, e, false, true); return h.n ? [h.kata, `✅ Transfer berhasil: ${rp(h.n)}`] : h.kata; }], ['Sudah, saya ikhlaskan', 1, () => ikhlas(S, e)]]),
      ] }; }),
    ];
  }
  // Bertemu saat sore: topik khusus untuk ngobrol.js. id = 'p2' dst.
  function temu(S, id) {
    const e = tempo(S).find(e => 'p' + e.o === id); if (!e) return null; const buka = { 2: 'Eh, kamu. Saya baru mau pulang lewat jalan lain.', 5: 'Aduh, ketemu di sini. Saya kira kamu tutup.', 6: 'Bang! Aku... nggak lihat Abang kok.', 7: 'Halo, Bang. Saya buru-buru. Ke mana aja, yang penting buru-buru.', 8: 'Sore. Cuaca bagus ya buat nggak ngomongin uang.' }[e.o];
    const jawab = tegas => () => { const h = tagih(S, e, true, tegas); return h.n ? [['@', h.kata]] : [['@', LUPA[e.o]], ['kamu', 'Besok saya ingatkan lagi.']]; }; return ['utang', [id], null, () => [['@', buka]], [['Yang kemarin gimana?', jawab(false)], ['Saya bawa struknya', jawab(true)], ['Sudah, saya ikhlaskan', () => [['@', ikhlas(S, e)]]]]];
  }
  akar.UTANG = { ORANG, MINTA, SAPA, buku, boleh, beri, riwayat, tempo, malam, tagih, ikhlas, pesan, temu, watak }; if (typeof module !== 'undefined') module.exports = akar.UTANG;
})(typeof window !== 'undefined' ? window : globalThis);
