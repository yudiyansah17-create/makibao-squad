// Kontes: enam motor dari enam bengkel naik panggung, dinilai satu per satu, lalu diumumkan dari juara tiga.
// Lawan terkuat memakai nilai S.kontes.rival, peserta lain selalu di bawahnya, jadi syarat juara satu tidak berubah.
(function (akar) {
  const L = akar.L || require('./logika.js'), BL = akar.BALAP || require('./lawan.js'), K = Object.keys(L.KRITERIA);
  const BENGKEL = { reno: 'Reno Garage', mira: 'Jahit dan Gas', ujang: 'Galon Motor', jampang: 'Bengkel Pelan Pasti', lilis: 'Arisan Motor', acung: 'Emas Jaya Motor', bayu: 'Bengkel Tanpa Nama' };
  const SAPA = {
    reno: 'Motor saya nomor terakhir. Yang bagus memang disimpan di belakang, kayak rendang.', mira: 'Joknya saya jahit sendiri. Kalau lepas, itu gaya.', ujang: 'Ini motor antar galon. Tiap hari dicuci, soalnya galonnya bocor.', jampang: 'Saya datang dari kemarin. Biar nggak buru-buru.',
    lilis: 'Tante ikut kontes karena arisannya libur.', acung: 'Bautnya emas. Yang asli saya taruh di rumah.', bayu: '...',
  };
  const PUJI = {
    cat: ['Catnya mengilap. Saya bisa lihat kumis saya di sini.', 'Warnanya berani. Kayak menantu saya waktu melamar.', 'Ini cat apa kaca? Saya hampir menyisir di sini.'], kaki: ['Kaki-kakinya rapi. Lebih rapi dari kaki saya.', 'Velgnya cakep. Diputar sedikit, saya jadi pusing.', 'Bannya tipis, gayanya tebal.'],
    detail: ['Bautnya saja berdandan. Istri saya kalah.', 'Detailnya banyak. Saya hitung sampai lupa mulai dari mana.', 'Ini yang bikin pasti orangnya susah tidur.'], serasi: ['Warnanya akur semua. Coba keluarga saya begini.', 'Dari depan ke belakang nyambung, kayak gosip arisan.', 'Serasi. Tinggal diantar ke penghulu.'],
  };
  const KRITIK = {
    cat: ['Catnya malu-malu. Kena matahari sedikit, minta pulang.', 'Warnanya mirip cucian luntur.'], kaki: ['Kaki-kakinya masih bawaan pabrik. Pabriknya juga sudah lupa.', 'Velgnya polos. Kayak dompet saya.'],
    detail: ['Detailnya kurang. Saya cari-cari, ketemunya stiker pajak.', 'Bautnya belum diajak dandan.'], serasi: ['Warnanya berantem. Saya hampir melerai.', 'Depannya mau pesta, belakangnya mau ke pasar.'],
  };
  // Kejadian kecil sebelum penjurian: [cerita, [[tombol, tambahan nilai, rating, balasan]]]. '@' = salah satu peserta, 'nilai' memilih kriteria.
  const ACARA = [
    [w => [[w, 'Bang, spion saya copot. Padahal cuma saya puji sebentar.'], ['kamu', 'Tenang. Saya bawa kunci sepuluh.']], [['Bantu pasang spionnya', {}, 3, w => [[w, 'Makasih, Bang. Nanti kalau saya menang, spionnya saya sebut di pidato.']]], ['Poles motor sendiri dulu', { detail: 4 }, 0, w => [[w, 'Nggak apa-apa, Bang. Saya pegangin saja sampai acara selesai.']]]]],
    [w => [[w, 'Bang, ada kucing tidur di jok motormu.'], ['kamu', 'Sejak kapan?'], [w, 'Sejak pembukaan. Dia kira ini hotel.']], [['Biarkan, dia tamu', { serasi: 3 }, 1, () => [['p2', 'Kucingnya termasuk? Bagus. Serasi dengan joknya.']]], ['Pindahkan pelan-pelan', { cat: 3 }, 0, w => [[w, 'Sekarang dia tidur di motor saya. Terima kasih, ya.']]]]],
    [w => [[w, 'Lampu panggung mati, Bang. Panitianya cuma bawa senter.'], ['kamu', 'Saya ada aki cadangan di mobil bak.']], [['Pinjamkan akinya', {}, 4, () => [['p7', 'Lampu nyala! Tepuk tangan buat Makibao Squad, sponsor listrik dadakan!']]], ['Lap motor selagi gelap', { cat: 4 }, -1, w => [[w, 'Gelap begini ngelapnya motor siapa, Bang? Itu punya saya.']]]]],
    [w => [[w, 'Bang, ada anak kecil pegang-pegang motormu. Tangannya habis makan gulali.'], ['kamu', 'Waduh. Yang sebelah mana?'], [w, 'Semua sebelah.']], [['Ajak dia bantu ngelap', { cat: 2 }, 3, () => [['p5', 'Itu cucu saya! Di rumah disuruh ngelap meja saja pura-pura demam.']]], ['Lap sendiri cepat-cepat', { detail: 3 }, 0, w => [[w, 'Bersih, Bang. Tapi sekarang motormu wangi stroberi.']]]]],
    [w => [[w, 'Bang, tukar tips yuk. Motormu dilap pakai apa?'], ['kamu', 'Kaos lama. Yang penting ikhlas.']], [['Kasih kaos cadangan', {}, 3, w => [[w, 'Ini kaos partai, Bang. Motor saya jadi punya visi dan misi.']]], ['Pakai buat motor sendiri', { kaki: 4 }, 0, w => [[w, 'Ya sudah, saya pakai kaus kaki. Yang sebelah.']]]]],
  ];
  function susun(S, idUtama, motor, rnd = Math.random) {
    const ambil = a => a.splice(rnd() * a.length | 0, 1)[0], sisa = Object.keys(BL.LAWAN).filter(id => id !== idUtama && !(id === 'reno' && S.tim?.reno)), r = S.kontes.rival, s = S.kontes.selera, puncak = L.total(r, s), ikut = [.93, .84, .72, .58].map(u => {
      const id = ambil(sisa), jago = K[rnd() * 4 | 0], n = Object.fromEntries(K.map(k => [k, Math.round(L.jepit(r[k] * u * (.86 + rnd() * .24) + (k === jago ? 7 : 0), 5, 99))])); while (L.total(n, s) >= puncak * .97) for (const k of K) n[k] = Math.max(1, n[k] - 2); return { id, n };
    }).sort(() => rnd() - .5), orang = q => ({ ...q, w: BL.LAWAN[q.id].gambar, nama: BL.LAWAN[q.id].nama, bengkel: BENGKEL[q.id], m: { ...BL.LAWAN[q.id].motor } });
    return [...ikut.map(orang), { aku: 1, id: 'kamu', w: 'kamu', nama: 'Kamu', bengkel: 'Makibao Squad', m: motor, n: L.nilai(motor) }, orang({ id: idUtama, n: r })].map((q, i) => ({ ...q, no: i + 1, buka: 0 }));
  }
  const skor = (q, s, buka = 4) => K.slice(0, buka).reduce((a, k) => a + q.n[k] * (k === s ? 2 : 1), 0);
  // Kalau nilainya sama, kamu yang di atas (sama seperti aturan lama).
  const urut = (P, s) => [...P].sort((a, b) => skor(b, s) - skor(a, s) || (b.aku || 0) - (a.aku || 0));
  const tambah = (q, x) => { q.n = { ...q.n }; for (const k in x) q.n[k] = Math.min(100, q.n[k] + x[k]); };
  function komentar(q, rnd = Math.random) { const u = [...K].sort((a, b) => q.n[b] - q.n[a]), a = PUJI[u[0]], b = KRITIK[u[3]]; const bagus = q.n[u[0]] >= 45, jelek = q.n[u[3]] < 60, puji = a[rnd() * a.length | 0], kritik = b[rnd() * b.length | 0]; if (!q.aku) return [bagus && (rnd() < .6 || !jelek) ? puji : kritik]; return [...(bagus ? [puji] : ['Motornya jujur. Apa adanya sekali.']), jelek ? kritik : 'Saya cari kurangnya di mana. Belum ketemu.']; }
  const HADIAH = [1, .35, .15];

  // ---------- tampilan ----------
  const X = i => (i - 2.5) * 2.15; let kam = null;
  // fokus: nomor motor yang sedang dinilai (-1 = semua). juara: urutan pemenang yang sudah diumumkan.
  function gambar(c, P, o) {
    const G = akar.G, T = akar.PANGGUNG; G.latar(c, 'kontes'); if (!T.on(c)) { const q = P[o.fokus] || P[5], a = P.find(p => p.aku); G.orang(c, q.aku ? P[5].w : q.w, 1222, 470, 235); G.motor(c, q.aku ? P[5].m : q.m, 1075, 474, .8); G.orang(c, 'kamu', 58, 470, 235); return G.motor(c, a.m, 205, 474, .8); }
    const f = o.fokus, mau = f < 0 ? { x: .35, j: 15.9, y: 1.5, yaw: .1, p: .17 } : { x: X(f) + .1, j: 7.4, y: 1.62, yaw: .3, p: .13 }, u = kam ? .07 : 1; kam ||= { ...mau }; for (const k in mau) kam[k] += (mau[k] - kam[k]) * u; T.arah({ yaw: kam.yaw, pitch: kam.p, jarak: kam.j, fov: 27, tuju: [kam.x, kam.y, .1] });
    P.forEach((q, i) => { const menang = o.juara?.includes(q.no); T.taruhMotor('kt' + i, q.m, X(i), .92, .35, -.85, { skala: 1.08 }); T.taruhOrang('ko' + i, q.w, X(i) - .55, .92, -1.05, .1, { mode: menang ? 'senang' : f === i ? 'pose' : 'tunggu', skala: 1.02, lompat: menang ? Math.abs(Math.sin(G.t * 6 + i)) * .16 : 0 }); });
    const jx = f < 0 ? 0 : X(f) - 1.05; T.taruhOrang('juri', 'p2', o.jx = o.jx === undefined ? jx : o.jx + Math.sign(jx - o.jx) * Math.min(Math.abs(jx - o.jx), .045), .92, 1.35, Math.abs(jx - o.jx) > .1 ? Math.sign(jx - o.jx) * Math.PI / 2 : f < 0 ? 0 : 2.2, { mode: Math.abs(jx - o.jx) > .1 ? 'jalan' : o.bicara ? 'bicara' : 'tunggu', skala: 1.02 });
  }
  function papan(c, P, s, o) {
    const G = akar.G, { kotak, tulis } = G, x = 24 - G.E, r = P.filter(q => q.buka).sort((a, b) => skor(b, s, b.buka) - skor(a, s, a.buka) || (b.aku || 0) - (a.aku || 0)); if (r.length) { kotak(c, x, 132, 300, 46 + r.length * 40, 14, '#0e0d12e0'); tulis(c, 'Papan nilai', x + 18, 164, 26, '#fff', { rata: 'left', tebal: 700 }); r.forEach((q, i) => { const y = 200 + i * 40; if (q.aku) kotak(c, x + 8, y - 25, 284, 36, 8, '#ff0a9059'); tulis(c, String(i + 1), x + 30, y, 25, '#ffc93a', { tebal: 700 }); tulis(c, q.nama, x + 54, y, 25, '#fff', { rata: 'left', tebal: q.aku ? 700 : 600 }); tulis(c, String(skor(q, s, q.buka)), x + 282, y, 27, '#8dff6a', { rata: 'right', tebal: 700 }); }); }
    const q = P[o.fokus]; if (!q) return; const X0 = 956 + G.E; kotak(c, X0, 132, 300, 246, 14, '#0e0d12e0'); tulis(c, `Nomor ${q.no}. ${q.nama}`, X0 + 18, 164, 27, q.aku ? '#ff6dbd' : '#fff', { rata: 'left', tebal: 700 }); tulis(c, q.bengkel, X0 + 18, 192, 21, '#bbb8c6', { rata: 'left', tebal: 600 }); K.forEach((k, i) => { const y = 230 + i * 34, n = q.n[k] * (k === s ? 2 : 1); tulis(c, L.KRITERIA[k] + (k === s ? ' x2' : ''), X0 + 18, y, 24, k === s ? '#ffc93a' : '#fff', { rata: 'left', tebal: 600 }); tulis(c, i < q.buka ? String(n) : '...', X0 + 282, y, 27, i < q.buka ? '#8dff6a' : '#77747f', { rata: 'right', tebal: 700 }); }); tulis(c, 'Total', X0 + 18, 368, 24, '#fff', { rata: 'left', tebal: 700 }); tulis(c, q.buka ? String(skor(q, s, q.buka)) : '...', X0 + 282, 368, 29, '#8dff6a', { rata: 'right', tebal: 700 });
  }
  akar.KONTES = { SAPA, ACARA, BENGKEL, HADIAH, susun, skor, urut, tambah, komentar, gambar, papan, ulang() { kam = null; } }; if (typeof module !== 'undefined') module.exports = akar.KONTES;
})(typeof window !== 'undefined' ? window : globalThis);
