// Kegiatan di luar bengkel: jalan-jalan sore, cuci motor, jaga warung, antar paket, sunmori.
// Bentuknya sama dengan mini.js: { langkah(dt), gambar(c), tekan(p), hasil } ; hasil terisi = selesai.
(function () {
  const { PINK, BIRU, HITAM, bulat, kotak, garis, jalur, tulis } = G, S = MINI.S, rnd = Math.random, pilih = a => a[rnd() * a.length | 0];
  const angka = n => (n * 1000).toLocaleString('id-ID');

  // ---------- kampung: potongan latar berderet, toko diberi papan nama dan isi sendiri ----------
  const TOKO = {
    cuci: { nama: 'CUCI MOTOR', sub: 'Yoga', warna: '#1668e0', orang: 'p4' },
    bengkel: { nama: 'Bengkel' },
    warung: { nama: 'WARUNG', sub: 'Mbak Rini', warna: '#1d8a55', orang: 'p3' },
    kurir: { nama: 'EKSPEDISI', sub: 'Dimas', warna: '#e2621b', orang: 'p1' },
  };
  const DERET = [], KIRI = {}; let PANJANG = 0;
  for (const [g, l, id] of [['sore_rumah2', 444], ['sore_cuci', 600, 'cuci'], ['sore_rumah1', 448], ['sore_bengkel', 834, 'bengkel'], ['sore_rumah2', 444], ['sore_warung', 600, 'warung'], ['sore_rumah1', 448], ['sore_kurir', 600, 'kurir'], ['sore_rumah2', 444]]) { DERET.push({ g, l, id, x: PANJANG }); if (id) KIRI[id] = PANJANG; PANJANG += l; }
  const tengah = id => KIRI[id] + (id === 'bengkel' ? 417 : 300);

  const MENU = {
    kopi: { nama: 'Kopi', w: c => { kotak(c, -24, -18, 44, 44, 8, '#fff'); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.arc(24, 4, 12, -1.4, 1.4); c.stroke(); bulat(c, -2, -16, 20, 6, '#4b2a18'); garis(c, [[-10, -28], [-6, -36], [-10, -44]], 3, '#ffffffaa'); garis(c, [[6, -28], [10, -36], [6, -44]], 3, '#ffffffaa'); bulat(c, -2, 30, 34, 6, '#d9dbe2'); } },
    esteh: { nama: 'Es teh', w: c => { jalur(c, 'M-22,-30 L22,-30 L16,36 L-16,36 Z', '#d2691ed8'); jalur(c, 'M-22,-30 L22,-30 L21,-18 L-21,-18 Z', '#ffffff70'); kotak(c, -14, -14, 14, 14, 3, '#ffffff80'); kotak(c, 1, -2, 13, 13, 3, '#ffffff70'); garis(c, [[4, 26], [16, -46]], 5, PINK); } },
    bakso: { nama: 'Bakso', w: c => { for (const [x, y, q] of [[-15, -12, 13], [9, -16, 15], [24, -7, 10]]) { bulat(c, x, y, q, q, '#9c6b4a'); bulat(c, x - 4, y - 5, 4, 3, '#c89a78'); } jalur(c, 'M-40,-8 L40,-8 C38,22 22,34 0,34 C-22,34 -38,22 -40,-8 Z', '#f4f4f7'); c.fillStyle = '#1668e0'; c.fillRect(-36, 4, 72, 5); garis(c, [[-28, -14], [-20, -20], [-12, -14]], 4, '#4be07a'); } },
    mie: { nama: 'Mi goreng', w: c => { bulat(c, 0, 18, 42, 14, '#e9eaf0'); for (let i = 0; i < 7; i++) { c.strokeStyle = i % 2 ? '#e0a03c' : '#c97f22'; c.lineWidth = 5; c.beginPath(); c.arc(-18 + i * 6, 6 - (i % 3) * 5, 15, 2.6, 6.6); c.stroke(); } bulat(c, 4, -10, 15, 10, '#fff'); bulat(c, 5, -11, 6, 5, '#ffb800'); } },
    gorengan: { nama: 'Gorengan', w: c => { kotak(c, -38, 16, 76, 14, 6, '#a9805a'); for (const [x, y, a] of [[-20, 6, .3], [16, 8, -.3], [-2, -10, .1]]) { c.save(); c.translate(x, y); c.rotate(a); kotak(c, -20, -12, 40, 24, 9, '#c9792b'); kotak(c, -15, -9, 20, 7, 3, '#e8a452'); c.restore(); } } },
    kerupuk: { nama: 'Kerupuk', w: c => { bulat(c, 0, 0, 36, 33, '#ffe0a3'); for (let i = 0; i < 9; i++) { c.strokeStyle = '#e2b466'; c.lineWidth = 4; c.beginPath(); c.arc(-18 + (i % 3) * 18, -16 + (i / 3 | 0) * 16, 9, 0, 5); c.stroke(); } } },
  };
  const makanan = (c, id, x, y, u) => { c.save(); c.translate(x, y); c.scale(u / 100, u / 100); MENU[id].w(c); c.restore(); };

  function isiToko(c, id, polos) {
    const T = TOKO[id]; if (id === 'bengkel') { kotak(c, 308, 112, 216, 104, 12, HITAM); return G.logo(c, 416, 164, 186); } /* di bawah tulisan uang dan waspada */
    if (!polos) { kotak(c, 118, 148, 364, 58, 10, T.warna); kotak(c, 124, 154, 352, 46, 7, '#ffffff18'); tulis(c, T.nama, 300, 192, 42, '#fff', { miring: 1 }); kotak(c, 226, 212, 148, 28, 6, HITAM); tulis(c, T.sub, 300, 233, 22, '#fff', { tebal: 600 }); }
    c.save(); c.beginPath(); c.rect(128, 296, 344, 220); c.clip();
    if (id === 'cuci') {
      const g = c.createLinearGradient(0, 290, 0, 516); g.addColorStop(0, '#7fb9d6'); g.addColorStop(1, '#c4e4ee'); c.fillStyle = g; c.fillRect(128, 290, 344, 200); c.strokeStyle = '#ffffff70'; c.lineWidth = 2; c.beginPath(); for (let x = 128; x < 480; x += 34) { c.moveTo(x, 290); c.lineTo(x, 486); } for (let y = 300; y < 486; y += 34) { c.moveTo(128, y); c.lineTo(472, y); } c.stroke();
      c.fillStyle = '#8b98a0'; c.fillRect(128, 484, 344, 40); c.fillStyle = '#ffffff40'; bulat(c, 300, 503, 130, 9, '#dff4ff70'); kotak(c, 146, 400, 60, 88, 8, '#d8433a'); bulat(c, 176, 430, 18, 18, '#fff'); garis(c, [[176, 430], [186, 420]], 3, '#d8433a'); garis(c, [[206, 450], [240, 470], [214, 494], [262, 502]], 6, '#26242e'); for (const [x, w] of [[420, BIRU], [446, PINK]]) { kotak(c, x, 442, 22, 42, 4, w); kotak(c, x + 6, 434, 10, 10, 2, '#fff'); }
    } else if (id === 'warung') {
      c.fillStyle = '#6a4630'; c.fillRect(128, 290, 344, 230); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#7a5238' : '#74492f'; c.fillRect(128 + i * 40, 290, 38, 200); } const w = ['#e2452f', '#ffb800', '#1668e0', '#4be07a', PINK, '#fff'];
      for (let q = 0; q < 2; q++) { kotak(c, 140, 344 + q * 46, 320, 7, 2, '#c98f56'); for (let i = 0; i < 14; i++) { const h = 20 + (i * 7 + q * 5) % 14; const x = 148 + i * 22, y = 344 + q * 46; kotak(c, x + 4, y - h - 5, 7, 7, 1.5, '#e9e4da'); kotak(c, x, y - h, 15, h, 3, w[(i * 5 + q * 2) % 6]); kotak(c, x + 1, y - h * .62, 13, h * .36, 1, '#fff8'); c.fillStyle = '#0003'; c.fillRect(x + 11, y - h + 2, 4, h - 2); } }
      for (let i = 0; i < 17; i++) for (let j = 0; j < 2; j++) { const x = 138 + i * 19.5; kotak(c, x, 294 + j * 11, 16, 13, 1.5, w[(i / 3 | 0) % 6]); c.fillStyle = '#fff9'; c.fillRect(x + 3, 299 + j * 11, 10, 3); }
      c.fillStyle = '#20100a50'; c.fillRect(128, 290, 344, 145);
      kotak(c, 128, 440, 344, 80, 0, '#a86a3c'); kotak(c, 128, 434, 344, 13, 3, '#e0ab72'); makanan(c, 'gorengan', 180, 416, 52); makanan(c, 'kerupuk', 236, 416, 44); makanan(c, 'bakso', 420, 416, 50); makanan(c, 'kopi', 370, 418, 38);
    } else {
      c.fillStyle = '#e8dcc8'; c.fillRect(128, 290, 344, 230); c.fillStyle = '#9d9a94'; c.fillRect(128, 486, 344, 40); c.fillStyle = '#e2621b'; c.fillRect(128, 396, 344, 12);
      for (const [x, y, l, h] of [[136, 430, 74, 58], [214, 442, 58, 46], [144, 382, 56, 48], [370, 424, 92, 64], [384, 372, 60, 52], [330, 452, 40, 36], [222, 402, 42, 40]]) { kotak(c, x, y, l, h, 3, '#c98f56'); c.fillStyle = '#e6b981'; c.fillRect(x, y, l, 7); c.fillStyle = '#fff5d8'; c.fillRect(x + l / 2 - 5, y, 10, h * .55); }
    }
    c.fillStyle = '#00000022'; c.fillRect(128, 290, 344, 14); c.restore();
  }
  // Petak dunia dari x = kam, lebar layar + E di kiri dan kanan.
  function dunia(c, kam, z = 0) {
    const polos = z > 0; z ||= 1; const a = kam - G.E / z - 4, b = kam + (1280 + G.E) / z + 4;
    const satu = (d, dx) => { if (d.x + dx > b || d.x + dx + d.l < a) return; c.save(); c.translate(d.x + dx, 0); const g = d.id === 'bengkel' ? G.gedung(G.tahap) : G.img[d.g]; if (g) c.drawImage(g, 0, 0, d.l + .8, 720); else { c.fillStyle = '#9fc9dc'; c.fillRect(0, 0, d.l + 1, 720); c.fillStyle = '#8d8f87'; c.fillRect(0, 520, d.l + 1, 200); } if (d.id) isiToko(c, d.id, polos); c.restore(); };
    for (const d of DERET) { satu(d, 0); }
  }
  // Warna langit: 0 = siang terang, 1 = menjelang magrib.
  function cahaya(c, senja) { if (senja <= 0) return; c.save(); c.globalCompositeOperation = 'multiply'; const g = c.createLinearGradient(0, 0, 0, 720), m = (a, b) => Math.round(255 + (a - 255) * senja * b); for (const [p, r, gg, b] of [[0, 215, 120, 120], [.5, 255, 170, 110], [1, 190, 130, 140]]) g.addColorStop(p, `rgb(${m(r, 1)},${m(gg, 1)},${m(b, 1)})`); c.fillStyle = g; c.fillRect(-G.E, 0, 1280 + 2 * G.E, 720); c.restore(); }

  // ---------- jalan-jalan: klik tanah atau toko, tokohnya berjalan ke sana ----------
  // Analog (o.stik, -1..1) menggerakkan ke segala arah; tombol di atas kepala muncul saat dekat tempat yang bisa dimasuki.
  // a: { x, y, senja, mogok, dompet, cerita = tempat bertanda seru emas } ; hasil = id tempat yang didatangi.
  function jelajah(a) {
    let kam = 0, tempuh = 0, arah = 1, tuju = null, sasaran = null, tanda = 0; const L0 = 250, jarak = 440;
    const batas = x => Math.max(260, Math.min(PANJANG - 260, x)), luas = () => { const lo = G.E, hi = PANJANG - 1280 - G.E; return Math.max(lo, Math.min(hi, a.x - 640)); }; kam = luas(); a.y ??= 636;
    const LABEL = { bengkel: 'PULANG', mogok: 'BANTU', dompet: 'LIHAT' }, temui = () => a.warga.findIndex(w => !w.sudah && Math.abs(w.x - a.x) < 115), tinggi = () => L0 * (1 + (a.y - 636) * .0016);
    const dekat = () => { if (tuju !== null) return null; const e = acara().find(q => Math.abs(q.x - a.x) < 170); if (e) return e.id; const t = Object.keys(TOKO).find(id => Math.abs(tengah(id) - a.x) < 170); if (t !== 'bengkel') a.keluar = true; if (t && !(t === 'bengkel' && !a.keluar)) return t; const i = temui(); return i < 0 ? null : 'w:' + i; };
    // Dunia 3D (tiga-d/tempat.js, 'kampung'): 75 piksel = 1 meter.
    let tiga = false; const z3 = y => 1.5 + (y - 606) / 86 * 2.4, papan = () => { if (tiga) { const q = PANGGUNG.layar(a.x / 75, 2.25, z3(a.y)); return { x: q.x + kam, y: q.y }; } return { x: a.x, y: a.y - tinggi() - 34 }; };
    function alam() {
      const P = PANGGUNG, u = 75, PI = Math.PI, X = id => tengah(id) / u; P.pilih('kampung'); const ng = a.ngobrol, zw = i => 1 + i * .12; P.arah(ng ? { ...T3.TEMPAT.kampung.kam, yaw: .3, pitch: .24, jarak: 12.5, tuju: [(ng.x + a.x) / 2 / u, .95, 1.4] } : { ...T3.TEMPAT.kampung.kam, tuju: [(kam + 640) / u, .9, 0] }); P.senja(a.senja);
      P.taruhOrang('cuci', 'p4', X('cuci') + 1.3, .06, -.4, .3, { mode: 'siram' }); P.taruhMotor('cuci', { servis: 2 }, X('cuci') - .2, .07, -1, .2, {}); P.taruhOrang('warung', 'p3', X('warung') + .2, .06, -.75, .35, { mode: 'kasir' }); P.taruhOrang('kurir', 'p1', X('kurir') + 1.5, .06, -.95, .3, { mode: 'kasir' });
      a.warga.forEach((w, i) => P.taruhOrang('w' + i, w.id, w.x / u, 0, zw(i), w === ng ? Math.sign(a.x - w.x || 1) * 1.05 : w.diam > 0 ? .4 : w.arah * PI / 2, { mode: w === ng ? 'bicara' : w.diam > 0 ? 'tunggu' : 'jalan' }));
      if (a.mogok) { P.taruhMotor('mogok', a.mogok.motor, a.mogok.x / u + .3, 0, 1.4, .1, {}); P.taruhOrang('mogok', a.mogok.orang, a.mogok.x / u + 1.75, 0, 1.6, -.5, { mode: 'bicara' }); } if (a.dompet) P.benda('dompet', 'dompet', a.dompet.x / u, 0, 2.1);
      if (tanda > 0) P.benda('tanda', 'cincin', (tuju ?? a.x) / u, .02, z3(a.y), { skala: 1.5 - tanda }); P.taruhOrang('aku', 'kamu', a.x / u, 0, z3(a.y), ng ? Math.sign(ng.x - a.x || 1) * 1.6 : a.berjalan ? arah * PI / 2 - (o.stik.y || 0) * arah * .75 : arah * .75, { mode: ng ? 'tunggu' : a.berjalan ? 'jalan' : 'pose', laju: 3 }); if (a.lewat.m) P.taruhMotor('lewat', a.lewat.m, a.lewat.x / u, -.1, 6.2, 0, { joki: '#3d6fd0', id: 'p6', putar: a.lewat.x / 22 });
      // penanda di atas tempat dan kejadian (tetap tulisan 2D supaya terbaca)
      const c = P.c, seru = (x, y, z, w, r, wt) => { const q = P.layar(x, y, z), Y = q.y + Math.sin(G.t * 5) * 6; bulat(c, q.x, Y, r, r, w); if (wt !== '#fff') bulat(c, q.x, Y, r - 5, r - 5, HITAM); tulis(c, '!', q.x, Y + r * .55, r * 1.6, wt); };
      if (a.cerita) seru(X(a.cerita), a.cerita === 'bengkel' ? 6.6 : 5.2, .6, '#ffb800', 28, '#ffb800'); for (const e of acara()) seru(e.x / u + (e.id === 'mogok' ? .4 : 0), e.id === 'mogok' ? 2.5 : .9, 1.8, PINK, 22, '#fff'); if (sasaran && tuju !== null) { const q = P.layar(tuju / u, .5, z3(a.y)), y = q.y + Math.sin(G.t * 9) * 6; jalur(c, `M${q.x - 14},${y - 24} L${q.x + 14},${y - 24} L${q.x},${y} Z`, PINK); }
    }
    if (!a.warga) a.warga = [!a.mogok && ['p2', 700, 1], ['polisi', 2600, -1], ['rival', 3500, 1], ...['p5', 'p6', 'p7', 'p8'].filter(id => G.img[id]).sort(() => rnd() - .5).sort((x, y) => !!a.utang?.includes(y) - !!a.utang?.includes(x)).slice(0, 2).map((id, i) => [id, i ? 1250 : 4500, i ? 1 : -1])].filter(Boolean).map(([id, x, arah]) => ({ id, x: x + rnd() * 200, arah, tempuh: rnd() * 90, diam: rnd() * 4, v: 62 + rnd() * 30 }));
    if (!a.lewat) a.lewat = { x: -900, arah: 1, m: null, t: 1 };
    const acara = () => [a.mogok && { id: 'mogok', x: a.mogok.x }, a.dompet && { id: 'dompet', x: a.dompet.x }].filter(Boolean);
    const o = {
      stik: { x: 0, y: 0 }, masuk() { const d = dekat(); if (d) { if (d.startsWith('w:')) { const w = a.warga[+d.slice(2)], j = w.x - a.x; w.diam = 6; if (Math.abs(j) < 80) a.x = batas(w.x - (j < 0 ? -1 : 1) * 80); } S.klik(); o.hasil = d; } },
      pergi(id) { if (id.startsWith('w:')) { const w = a.warga[+id.slice(2)], sisi = a.x < w.x ? -1 : 1; w.diam = 6; sasaran = id; tuju = batas(w.x + sisi * 92); tanda = 0; return; } const e = acara().find(q => q.id === id); sasaran = id; tuju = batas(e ? e.x - 95 : tengah(id)); tanda = 0; },
      tekan(p) {
        const layarX = p.x, layarY = p.y; if (p.y < 60) return; let x = p.x + kam; const b = papan(); if (dekat() && Math.abs(x - b.x) < 110 && Math.abs(p.y - b.y) < 46) return o.masuk(); if (tiga) { const g = PANGGUNG.tanah(p.x, p.y), w = PANGGUNG.dinding(p.x, p.y, .4), toko = g.z < .4; x = (toko ? w.x : g.x) * 75; p = { x: x - kam, y: toko ? 400 : 640 }; const e = acara().find(q => { const s = PANGGUNG.layar(q.x / 75 + (q.id === 'mogok' ? .8 : 0), q.id === 'mogok' ? .9 : .2, 1.6); return Math.hypot(s.x - layarX, s.y - layarY) < 95; }); if (e) return o.pergi(e.id); const i = a.warga.findIndex((w, i) => { const s = PANGGUNG.layar(w.x / 75, .9, 1 + i * .12); return !w.sudah && Math.abs(s.x - layarX) < 48 && Math.abs(s.y - layarY) < 85; }); if (i >= 0) return o.pergi('w:' + i); } if (dekat() && Math.abs(x - b.x) < 110 && Math.abs(p.y - b.y) < 46) return o.masuk(); const e = acara().find(q => Math.abs(q.x - x) < 130 && p.y > 330); if (e) return o.pergi(e.id);
        const t = Object.keys(TOKO).find(id => Math.abs(tengah(id) - x) < (id === 'bengkel' ? 400 : 285)); if (t && p.y < 560) return o.pergi(t); sasaran = null; tuju = batas(x); tanda = .5;
      },
      langkah(dt) {
        tanda -= dt; a.berjalan = false; const { x: sx, y: sy } = o.stik;
        if (Math.hypot(sx, sy) > .16) { tuju = sasaran = null; const x0 = a.x, y0 = a.y; a.x = batas(a.x + sx * jarak * dt); a.y = Math.max(606, Math.min(692, a.y + sy * jarak * .5 * dt)); if (Math.abs(sx) > .12) arah = Math.sign(sx); const l = Math.hypot(a.x - x0, (a.y - y0) * 1.6), lama = tempuh; tempuh += l; if (Math.floor(tempuh / 46) !== Math.floor(lama / 46)) S.desis(.05, .05, 700); a.berjalan = l > .3; }
        if (tuju !== null) { const d = tuju - a.x, l = Math.min(Math.abs(d), jarak * dt); if (Math.abs(d) > 1) { arah = Math.sign(d); a.x += arah * l; const lama = tempuh; tempuh += l; if (Math.floor(tempuh / 46) !== Math.floor(lama / 46)) S.desis(.05, .05, 700); a.berjalan = true; } else { tuju = null; if (sasaran) o.hasil = sasaran; } }
        kam += (luas() - kam) * Math.min(1, dt * 7);
        for (const w of a.warga) { if (w.diam > 0) { w.diam -= dt; continue; } w.x += w.arah * w.v * dt; w.tempuh += w.v * dt; if (w.x < 200 || w.x > PANJANG - 200) w.arah *= -1; else if (rnd() < dt * .09) { w.diam = 1.5 + rnd() * 3; if (rnd() < .4) w.arah *= -1; } }
        const l = a.lewat; if ((l.t -= dt) < 0) { l.x += l.arah * 430 * dt; if (!l.m) { l.arah = 1; l.x = kam - G.E - 260; l.m = { ...window.L.bawaan(), model: pilih(['matic', 'bebek']), servis: 1 + (rnd() * 4 | 0) }; } if (l.x > kam + 1280 + G.E + 300) { l.m = null; l.t = 3 + rnd() * 5; } }
      },
      gambar(c) {
        tiga = PANGGUNG.on(c); if (tiga) alam(); else {
        c.save(); c.translate(-kam, 0); dunia(c, kam);
        for (const id of ['cuci', 'warung', 'kurir']) G.orang(c, TOKO[id].orang, tengah(id) + (id === 'warung' ? 0 : 60), id === 'warung' ? 508 : 545, id === 'warung' ? 205 : 210);
        kotak(c, tengah('warung') - 172, 447, 344, 70, 0, '#a86a3c'); kotak(c, tengah('warung') - 172, 436, 344, 13, 3, '#e0ab72'); // meja di depan Mbak Rini
        for (const w of a.warga) G.orang(c, w.id, w.x, 592, 228, w.diam > 0 ? {} : { jalan: w.tempuh, arah: w.arah });
        if (a.mogok) { G.motor(c, a.mogok.motor, a.mogok.x + 40, 612, .62); G.orang(c, a.mogok.orang, a.mogok.x + 178, 618, 236, { arah: -1, bicara: 1 }); if (Math.sin(G.t * 5) > -.4) for (let i = 0; i < 3; i++) bulat(c, a.mogok.x - 20 - i * 12, 520 - i * 16 - (G.t * 30 % 14), 9 + i * 4, 8 + i * 3, '#6b6b7455'); }
        if (a.dompet) { c.save(); c.translate(a.dompet.x, 622); kotak(c, -20, -15, 40, 24, 5, '#7a4a2a'); c.fillStyle = '#4be07a'; c.fillRect(-14, -19, 26, 6); kotak(c, 8, -8, 12, 9, 2, '#ffb800'); c.restore(); if (Math.sin(G.t * 6) > 0) bulat(c, a.dompet.x + 18, 602, 3, 3, '#fff'); }
        if (a.cerita) { const x = tengah(a.cerita), y = 112 + Math.sin(G.t * 5) * 7; bulat(c, x, y, 30, 30, '#ffb800'); bulat(c, x, y, 25, 25, HITAM); tulis(c, '!', x, y + 16, 46, '#ffb800'); }
        for (const e of acara()) { const y = (e.id === 'mogok' ? 395 : 560) + Math.sin(G.t * 5) * 6; bulat(c, e.x + (e.id === 'mogok' ? 40 : 0), y, 24, 24, PINK); tulis(c, '!', e.x + (e.id === 'mogok' ? 40 : 0), y + 14, 40, '#fff'); }
        if (tanda > 0) bulat(c, tuju ?? a.x, 632, 34 * (1.4 - tanda), 9 * (1.4 - tanda), '#ffffff70');
        if (sasaran && tuju !== null) { const y = 575 + Math.sin(G.t * 9) * 6; jalur(c, `M${tuju - 14},${y - 24} L${tuju + 14},${y - 24} L${tuju},${y} Z`, PINK); }
        const aku = () => G.orang(c, 'kamu', a.x, a.y, tinggi(), a.berjalan ? { jalan: tempuh, arah } : { arah }); if (a.y < 690) aku();
        if (a.lewat.m) G.motor(c, a.lewat.m, a.lewat.x, 708 + Math.sin(G.t * 40), .66, { joki: '#3d6fd0', putar: a.lewat.x / 40 }); if (a.y >= 690) aku();
        c.restore(); cahaya(c, a.senja);
        }
        const d = o.hasil === undefined && dekat(); if (d) { const b = papan(), x = b.x - kam, y = b.y + Math.sin(G.t * 5) * 4; kotak(c, x - 84, y - 27, 168, 54, 14, PINK); jalur(c, `M${x - 13},${y + 26} L${x + 13},${y + 26} L${x},${y + 40} Z`, PINK); tulis(c, LABEL[d] || (d.startsWith('w:') ? a.utang?.includes(a.warga[+d.slice(2)].id) ? 'TAGIH' : 'NGOBROL' : 'MASUK'), x, y + 13, 36, '#fff', { miring: 1 }); }
      },
    }; return o;
  }

  const atas = (c, judul, sisa, kanan) => { const LB = 1280 + 2 * G.E; kotak(c, -G.E, 0, LB, 74, 0, HITAM); c.fillStyle = PINK; c.fillRect(-G.E, 72, LB * Math.max(0, sisa), 7); tulis(c, judul, 28, 53, 42, '#fff', { miring: 1, rata: 'left' }); tulis(c, kanan, 1252, 53, 42, '#8dff6a', { rata: 'right' }); };
  function letupan() { const a = []; return { tambah(t, x, y, w = '#8dff6a') { a.push({ t, x, y, w, u: 0 }); }, langkah(dt) { for (const q of a) q.u += dt; while (a.length && a[0].u > .9) a.shift(); }, gambar(c) { for (const q of a) { c.globalAlpha = Math.min(1, (.9 - q.u) * 3); tulis(c, q.t, q.x, q.y - q.u * 60, 40, q.w, { miring: 1, tepi: HITAM }); c.globalAlpha = 1; } } }; }

  // ---------- cuci motor: klik noda dua kali, pertama disabun lalu dibilas ----------
  function cuci(upah) {
    const lama = 28, TITIK = [[-150, -52], [-112, -92], [-66, -58], [-98, -140], [-32, -102], [-20, -44], [22, -74], [60, -104], [84, -148], [112, -92], [150, -52], [44, -172]], z = 1.5, X = 640, Y = 622; let t = 0, motor, noda, masuk = 0, keluar = 0, air = [], semprot = null, st = 0; const l = letupan();
    const acak = () => { motor = { ...window.L.bawaan(), model: 'matic', servis: 1 + (rnd() * 4 | 0) }; noda = [...TITIK].sort(() => rnd() - .5).slice(0, 6).map(([x, y]) => ({ u: [x, y], x: X + x * z, y: Y + y * z, n: 2, b: Array.from({ length: 7 }, () => [rnd() * 44 - 22, rnd() * 34 - 17, 9 + rnd() * 13]) })); masuk = 0; keluar = 0; }; acak();
    const o = {
      beres: 0, dapat: 0,
      tekan(p) {
        if (keluar || masuk < 1) return; const n = noda.filter(q => q.n && Math.hypot(q.x - p.x, q.y - p.y) < 78).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; semprot = { x: p.x, y: p.y }; st = .18; S.desis(.16, .16, 2600);
        for (let i = 0; i < 9; i++) air.push({ x: p.x, y: p.y, a: rnd() * 260 - 130, b: -60 - rnd() * 190, t: 0, s: n && n.n === 2 }); if (!n) return; n.n--; S.nada(n.n ? 500 : 800, n.n ? 600 : 1100, .08, .15);
        if (noda.every(q => !q.n)) { keluar = .01; o.beres++; o.dapat += upah; l.tambah('KINCLONG! +' + angka(upah), X, 300); S.baik(); }
      },
      langkah(dt) { t += dt; st -= dt; masuk = Math.min(1, masuk + dt * 3.2); l.langkah(dt); if (keluar && (keluar += dt * 1.9) > 1.3) acak(); for (const q of air) { q.t += dt; q.x += q.a * dt; q.y += q.b * dt; q.b += 720 * dt; } air = air.filter(q => q.t < .55); if (t >= lama) o.hasil = 1; },
      gambar(c) {
        const tiga = PANGGUNG.on(c); let tangan = { x: 262, y: 470 }; if (tiga) { PANGGUNG.pilih('cuci'); const q = PANGGUNG.tanah(205, 672); tangan = PANGGUNG.layar(q.x + .42, q.y + 1.3, q.z + .25); } else { c.save(); c.translate(640, 640); c.scale(1.7, 1.7); c.translate(-tengah('cuci'), -545); dunia(c, tengah('cuci') - 640 / 1.7, 1.7); c.restore(); }
        const x = (1 - masuk) ** 2 * -900 + Math.max(0, keluar - .3) ** 2 * 1500; c.save(); c.translate(x, 0); G.motor(c, motor, X, Y, z); if (tiga) for (const q of noda) { const s = PANGGUNG.titik(...q.u); q.x = s.x - x; q.y = s.y; } /* noda menempel di bodi 3D */
        for (const q of noda) if (q.n === 2) for (const [a, b, r] of q.b) { bulat(c, q.x + a, q.y + b, r, r * .8, '#5a3d24e8'); bulat(c, q.x + a - 3, q.y + b - 3, r * .5, r * .35, '#7d5a3a'); } else if (q.n === 1) for (const [a, b, r] of q.b) { bulat(c, q.x + a, q.y + b, r * 1.15, r * 1.1, '#ffffffee'); bulat(c, q.x + a - 3, q.y + b - 4, r * .45, r * .4, '#bfeaff'); }
        if (keluar && keluar < .5) for (let i = 0; i < 6; i++) { const a = X - 190 + i * 76, b = 380 + (i * 83 % 170), u = 16 * Math.sin(keluar * 6.2); garis(c, [[a - u, b], [a + u, b]], 4, '#fff'); garis(c, [[a, b - u], [a, b + u]], 4, '#fff'); } c.restore();
        G.orang(c, 'kamu', 205, 672, 370, st > 0 ? { kerja: 1 } : {}); if (st > 0 && semprot) { garis(c, [[tangan.x, tangan.y], [semprot.x, semprot.y]], 9, '#bfeaffb0'); garis(c, [[tangan.x, tangan.y], [semprot.x, semprot.y]], 3, '#fff'); }
        for (const q of air) bulat(c, q.x, q.y, q.s ? 7 : 4, q.s ? 7 : 6, q.s ? '#ffffffd0' : '#bfeaffd0'); l.gambar(c); atas(c, 'CUCI MOTOR', 1 - t / lama, `${o.beres} motor`); if (t < 5) tulis(c, 'Klik noda: sabun dulu, lalu bilas', 640, 130, 34, '#fff', { tepi: HITAM, tebal: 600 });
      },
    }; return o;
  }

  // ---------- jaga warung: hafalkan pesanan, lalu klik menunya ----------
  function warung(upah) {
    const JML = 6, ID = Object.keys(MENU), kotakMenu = i => 640 + (i - 2.5) * 186; let ke = 0, p, t = 0, tahap, salah = 0, silau = {}; const l = letupan();
    const datang = () => { const n = Math.min(4, 2 + (ke / 2 | 0)); p = { orang: pilih([1, 2, 4].filter(q => !p || q !== p.orang)), x: 1280 + G.E + 120, jarak: 0, minta: [...ID].sort(() => rnd() - .5).slice(0, n), ada: [] }; tahap = 'datang'; t = 0; salah = 0; }; datang();
    const pulang = () => { tahap = 'pulang'; t = 0; }, hafal = () => .9 + p.minta.length * .55, sabar = () => 4 + p.minta.length * 1.6;
    const o = {
      beres: 0, dapat: 0,
      tekan(q) {
        if (tahap === 'lihat' && q.y > 540) { tahap = 'pilih'; t = 0; } if (tahap !== 'pilih' || q.y < 540) return; const i = ID.findIndex((_, i) => Math.abs(kotakMenu(i) - q.x) < 90), id = ID[i]; if (!id || p.ada.includes(id)) return;
        if (p.minta.includes(id)) { p.ada.push(id); silau[id] = .3; S.nada(520 + p.ada.length * 110, 720 + p.ada.length * 110, .12, .2); if (p.ada.length === p.minta.length) { const h = Math.round(upah * p.minta.length * (salah ? .6 : 1)); o.beres++; o.dapat += h; l.tambah((salah ? 'LUMAYAN +' : 'PAS SEMUA! +') + angka(h), 640, 250); S.baik(); pulang(); } }
        else { S.buruk(); silau[id] = -.4; if (++salah > 1) { l.tambah('SALAH PESANAN!', 640, 250, '#ff6a7a'); pulang(); } else l.tambah('Bukan itu!', kotakMenu(i), 530, '#ff6a7a'); }
      },
      langkah(dt) {
        t += dt; l.langkah(dt); for (const k in silau) silau[k] = Math.abs(silau[k]) < dt ? 0 : silau[k] - Math.sign(silau[k]) * dt; const jalan = d => { p.x += d * 620 * dt; p.jarak += 620 * dt; p.arah = d; };
        if (tahap === 'datang') { jalan(-1); if (p.x <= 800) { p.x = 800; tahap = 'lihat'; t = 0; S.nada(880, 880, .1, .12); } } else if (tahap === 'lihat' && t > hafal()) { tahap = 'pilih'; t = 0; } else if (tahap === 'pilih' && t > sabar()) { S.buruk(); l.tambah('KELAMAAN!', 640, 250, '#ff6a7a'); pulang(); }
        else if (tahap === 'pulang' && t > .35) { jalan(1); if (p.x > 1280 + G.E + 130) { if (++ke >= JML) o.hasil = 1; else datang(); } }
      },
      gambar(c) {
        const j = tahap === 'datang' || (tahap === 'pulang' && t > .35); let bx = 800;
        if (PANGGUNG.on(c)) { const P = PANGGUNG, X = 1.25 + (p.x - 800) / 125; P.pilih('toko_warung'); P.arah({ yaw: .3, pitch: .13, jarak: 7.6, fov: 27, tuju: [.15, 1.12, .3] }); P.taruhOrang('aku', 'kamu', -1.05, .06, -.72, .5, { mode: silauAktif() ? 'servis' : 'kasir' }); P.taruhOrang('tamu', 'p' + p.orang, X, 0, 1.5, j ? p.arah * Math.PI / 2 : -.35, { mode: j ? 'jalan' : tahap === 'lihat' ? 'bicara' : 'tunggu', laju: 2.4 }); if (!j) bx = P.layar(X, 1.8, 1.5).x; }
        else { c.save(); c.translate(640, 640); c.scale(1.45, 1.45); c.translate(-tengah('warung'), -560); dunia(c, tengah('warung') - 640 / 1.45, 1.45); c.restore();
        G.orang(c, 'kamu', 430, 566, 330, silauAktif() ? { kerja: 1 } : {}); G.orang(c, 'p' + p.orang, p.x, 574, 330, j ? { jalan: p.jarak, arah: p.arah } : { bicara: tahap === 'lihat' }); }
        if (tahap === 'lihat' || tahap === 'pilih') { const n = p.minta.length, w = n * 92 + 28, x = bx - w / 2, y = 116; kotak(c, x, y, w, 108, 18, '#fff'); jalur(c, `M${bx - 20},${y + 104} L${bx + 22},${y + 104} L${bx + 1},${y + 130} Z`, '#fff'); p.minta.forEach((id, i) => { const cx = x + 60 + i * 92; if (tahap === 'lihat' || p.ada.includes(id)) makanan(c, id, cx, y + 56, 72); else { bulat(c, cx, y + 54, 32, 32, '#dfe1e8'); tulis(c, '?', cx, y + 70, 46, '#8a8d99'); } }); }
        c.fillStyle = '#0e0d12e6'; c.fillRect(-G.E, 556, 1280 + 2 * G.E, 164); ID.forEach((id, i) => { const x = kotakMenu(i), s = silau[id] || 0; kotak(c, x - 86, 570, 172, 138, 14, s > 0 ? '#1fae55' : s < 0 ? '#c22a3a' : tahap === 'pilih' ? '#34323e' : '#22202a'); makanan(c, id, x, 624, 78); tulis(c, MENU[id].nama, x, 696, 27, '#fff', { tebal: 600 }); });
        l.gambar(c); atas(c, 'JAGA WARUNG', tahap === 'pilih' ? 1 - t / sabar() : 1, `${Math.min(ke + 1, JML)}/${JML}`); if (tahap === 'lihat' && ke < 2) tulis(c, 'Hafalkan pesanannya!', 300, 130, 36, '#fff', { tepi: HITAM }); if (tahap === 'pilih' && ke < 2) tulis(c, 'Klik menu yang tadi dipesan', 300, 130, 34, '#fff', { tepi: HITAM, tebal: 600 });
      },
    }; const silauAktif = () => Object.values(silau).some(v => v > 0); return o;
  }

  // ---------- antar paket: klik jalur untuk pindah, ambil titik alamat, hindari rintangan ----------
  const JALUR = [498, 582, 672], ukur = y => .52 + (y - 498) / 174 * .16;
  function antar(upah, m) {
    const lama = 30; let t = 0, px = 0, y = JALUR[1], j = 1, isi = [], ke = 0, kebal = 0, nyawa = 3; const l = letupan(), X = 270;
    let tiga = false; const z3 = y => 5.2 + (y - 498) / 174 * 5.2, kepala = () => tiga ? PANGGUNG.layar((px + X) / 75, 2.2, z3(y)) : { x: X + 40, y: y - 190 };
    function alam() {
      const P = PANGGUNG, x = (px + X) / 75; P.pilih('kota_sore'); P.arah({ yaw: .36, pitch: .3, jarak: 17.5, fov: 25, tuju: [x + 4.6, 1.1, 6.6] });
      for (const r of isi) { if (r.kena && r.id === 'alamat') continue; const a = r.x / 75, Z = z3(JALUR[r.j]); if (a - x > 24) continue; r.no ??= (alam.n = (alam.n || 0) + 1) % 24; P.benda(r.no, r.id, a, r.id === 'lubang' ? -.092 : -.1, Z, { ry: r.id === 'portal' ? Math.PI / 2 : r.id === 'alamat' ? Math.sin(t * 3) * .4 : 0, skala: r.id === 'alamat' ? 1.05 + Math.sin(t * 6 + r.x) * .05 : 1.1 }); }
      if (kebal <= 0 || Math.sin(t * 50) > 0) P.taruhMotor('aku', m, x, -.1, z3(y), -(JALUR[j] - y) * .004, { skala: 1.18, joki: PINK, putar: px / 22, rebah: (JALUR[j] - y) * .0028, naik: Math.sin(t * 45) * .004 });
    }
    const o = {
      beres: 0, dapat: 0,
      tekan(p) { if (tiga) { const z = PANGGUNG.tanah(p.x, p.y).z; if (z < 1) return; j = z < 6.5 ? 0 : z < 9.1 ? 1 : 2; return S.klik(); } if (p.y < 400) return; j = p.y < 545 ? 0 : p.y < 630 ? 1 : 2; S.klik(); },
      langkah(dt) {
        if (o.usai) { S.mesin(0); if ((o.usai += dt) > 1.2) o.hasil = 1; return l.langkah(dt); } t += dt; kebal -= dt; const v = 430 + t * 11; px += v * dt; y += (JALUR[j] - y) * Math.min(1, dt * 11); l.langkah(dt); S.mesin(.45 + t / lama * .25); if ((ke -= dt) <= 0 && t < lama - 2.5) {
          ke = .98 - t * .011; const urut = [0, 1, 2].sort(() => rnd() - .5), n = t < 5 || rnd() < .5 ? 1 : 2; for (let i = 0; i < n; i++) isi.push({ x: px + 1500 + G.E, j: urut[i], id: pilih(['gerobak', 'portal', 'lubang']) }); if (rnd() < .72) isi.push({ x: px + 1720 + G.E, j: urut[2], id: 'alamat' });
        }
        for (const q of isi) if (!q.kena && Math.abs(q.x - px - X) < (q.id === 'alamat' ? 95 : 82) && Math.abs(JALUR[q.j] - y) < 44) {
          if (q.id === 'alamat') { q.kena = true; o.beres++; o.dapat += upah; { const k = kepala(); l.tambah('+' + angka(upah), k.x, k.y); } S.nada(700, 1100, .1, .2); } else if (kebal <= 0) { q.kena = true; kebal = 1.1; nyawa--; S.desis(.3, .6, 500); { const k = kepala(); l.tambah(nyawa ? 'NABRAK!' : 'PAKET PENYOK!', k.x + 40, k.y, '#ff6a7a'); } if (!nyawa) o.usai = .01; }
        }
        isi = isi.filter(q => q.x > px - G.E - 300); if (t >= lama) { l.tambah('PAKET BERES!', 640, 300); o.usai = .01; }
      },
      gambar(c) {
        tiga = PANGGUNG.on(c); if (tiga) alam(); else {
        G.latar(c, 'kota_sore', px * .35); c.fillStyle = '#ffffff55'; for (const y of [538, 624]) for (let i = -4; i < 12; i++) c.fillRect(i * 180 - (px % 180), y, 95, 6);
        const hidup = kebal <= 0 || Math.sin(t * 50) > 0; for (let q = 0; q < 3; q++) {
          for (const r of isi) if (r.j === q && !(r.kena && r.id === 'alamat')) {
            const x = r.x - px, Y = JALUR[q] + 14, s = ukur(JALUR[q]) / .62; if (x > 1450 + G.E) continue; const f = G.img[r.id];
            if (r.id === 'alamat') { const u = Math.sin(t * 6 + r.x) * 6; bulat(c, x, Y - 4, 40, 11, '#ff0a9055'); G.ikon(c, 'stok', x, Y - 60 + u, 74 * s); jalur(c, `M${x - 17},${Y - 126 + u} A17,17 0 1 1 ${x + 17},${Y - 126 + u} L${x},${Y - 98 + u} Z`, PINK); bulat(c, x, Y - 128 + u, 7, 7, '#fff'); }
            else if (r.id === 'lubang') { bulat(c, x, Y - 6, 74 * s, 17 * s, '#2a2422'); bulat(c, x, Y - 2, 62 * s, 12 * s, '#0f0c0b'); garis(c, [[x - 80 * s, Y - 8], [x - 104 * s, Y - 14]], 3, '#2a2422'); garis(c, [[x + 76 * s, Y - 4], [x + 100 * s, Y + 3]], 3, '#2a2422'); }
            else if (f) { const z = Math.min(170 / f.width, 130 / f.height) * s; bulat(c, x, Y, 76 * s, 9, '#00000050'); c.drawImage(f, x - f.width * z / 2, Y - f.height * z, f.width * z, f.height * z); } else kotak(c, x - 60, Y - 70, 120, 70, 8, '#c8642c');
          }
          if (hidup && (y < 540 ? 0 : y < 627 ? 1 : 2) === q) G.motor(c, m, X, y + 18 + Math.sin(t * 45) * .8, ukur(y), { joki: PINK, putar: px / 46, miring: (JALUR[j] - y) * .0011 });
        }
        }
        l.gambar(c); atas(c, 'ANTAR PAKET', 1 - t / lama, `${o.beres} paket`); for (let i = 0; i < 3; i++) bulat(c, 560 + i * 44, 40, 14, 14, i < nyawa ? PINK : '#34323e'); if (t < 5) tulis(c, 'Klik jalurnya untuk pindah. Ambil alamat, hindari rintangan', 640, 130, 33, '#fff', { tepi: HITAM, tebal: 600 });
      },
    }; return o;
  }

  // ---------- sunmori: konvoi komunitas, klik fotografer / anak yang melambai / lubang sebelum lewat ----------
  function sunmori(m, keren) {
    const lama = 36, X = 470, model = ['bebek', 'matic', 'maxi', 'sport'], acakM = () => ({ ...window.L.bawaan(), model: pilih(model), cat: pilih(['merah', 'biru', 'kuning', 'ungu', 'putih']), velg: pilih(['emas', 'krom', 'pelangi']), ban: 'tipis', knalpot: pilih(['krom', 'titan']) });
    const kawan = [[60, 560, '#ff7a1a'], [890, 566, '#1fae55'], [1180, 640, '#3d6fd0'], [150, 690, '#8a4ad6']].map(([x, y, w]) => ({ x, y, w, m: acakM(), f: rnd() * 6 })), l = letupan(); let t = 0, px = 0, ke = 1.2, isi = [], lompat = 0, kilat = 0, senggol = 0;
    let tiga = false; const z3 = y => 4.4 + (y - 560) / 130 * 5.6, titik = q => tiga ? PANGGUNG.layar(q.x / 75, q.id === 'lubang' ? .1 : 1.3, q.id === 'lubang' ? z3(652) : 3.05) : { x: q.x - px, y: q.id === 'lubang' ? 650 : 400 };
    function alam(c) {
      const P = PANGGUNG, x = (px + X) / 75; P.pilih('sunmori'); P.arah({ yaw: .3, pitch: .16, jarak: 14.6, fov: 27, tuju: [x + 2.6, 1.6, 5.6] }); const lencana = (x, y, w, teks) => { kotak(c, x - 46, y - 17, 92, 34, 9, w); tulis(c, teks, x, y + 10, 27, '#fff'); };
      isi.forEach(q => { if (q.x - px > 1700 + G.E) return; q.no ??= (alam.n = (alam.n || 0) + 1) % 12; const a = q.x / 75; if (q.id === 'lubang') { P.benda(q.no, 'lubang', a, -.092, z3(652), { skala: 1.15 }); if (!q.ok && !q.lewat) { const s = P.layar(a, 1.1, z3(652)), y = s.y + Math.sin(G.t * 8) * 5; jalur(c, `M${s.x},${y - 30} L${s.x + 32},${y + 24} L${s.x - 32},${y + 24} Z`, '#ffb800'); tulis(c, '!', s.x, y + 18, 38, HITAM); } return; }
        P.taruhOrang('t' + q.no, q.orang, a, -.05, 3.05, -.25, { mode: q.id === 'foto' ? 'tangkap' : 'lambai', skala: 1.05 }); if (q.id === 'foto') P.benda('f' + q.no, 'foto', a - .1, 1.42, 3.5, { ry: -.25 }); if (!q.ok) { const s = P.layar(a, 2.25, 3.05); lencana(s.x, s.y - 6 + Math.sin(G.t * 8) * 3, q.id === 'foto' ? PINK : '#1fae55', q.id === 'foto' ? 'FOTO' : 'SALAM'); } });
      kawan.forEach((k, i) => P.taruhMotor('k' + i, k.m, (px + k.x + Math.sin(t * .7 + k.f) * 34) / 75, -.1, z3(k.y), 0, { skala: 1.1, joki: k.w, id: ['p1', 'p4', 'p6', 'p5'][i], putar: px / 22, naik: Math.sin(t * 42 + k.f) * .004 })); const n = lompat > 0 ? Math.sin(lompat / .55 * Math.PI) : 0; P.taruhMotor('aku', m, x, -.1, z3(652), senggol > 0 ? Math.sin(t * 50) * .05 : 0, { skala: 1.16, joki: PINK, putar: px / 22, naik: n * .85, angkat: n * .16 });
    }
    const foto = 14 + Math.round(keren * 22), o = {
      foto: 0, salam: 0, lubang: 0, dapat: 0,
      tekan(p) {
        const q = isi.filter(q => { const s = titik(q); return !q.ok && Math.abs(s.x - p.x) < 100 && Math.abs(s.y - p.y) < 125; }).sort((a, b) => a.x - b.x)[0]; if (!q) return S.klik(); q.ok = true;
        if (q.id === 'foto') { o.foto++; o.dapat += foto; kilat = .25; l.tambah('CEKREK! +' + angka(foto), titik(q).x, 240); S.desis(.08, .5, 3500); S.baik(); } else if (q.id === 'salam') { o.salam++; l.tambah('OM TELOLET!', titik(q).x, 240, '#fff'); S.nada(520, 520, .14, .2, 'square'); S.nada(660, 660, .2, .2, 'square', .16); } else { q.hindar = true; l.tambah('AWAS LUBANG!', titik(q).x, 560, '#ffe36b'); S.nada(500, 900, .15, .2); }
      },
      langkah(dt) {
        t += dt; px += 390 * dt; lompat -= dt; kilat -= dt; senggol -= dt; l.langkah(dt); S.mesin(.42 + Math.sin(t * 2) * .05);
        if ((ke -= dt) <= 0 && t < lama - 4) { ke = 1.25 - t * .013 - rnd() * .25; const r = rnd(); isi.push({ x: px + 1450 + G.E, id: r < .38 ? 'foto' : r < .64 ? 'salam' : 'lubang', orang: 'p' + (1 + (rnd() * 4 | 0)) }); }
        for (const q of isi) if (q.id === 'lubang' && !q.lewat && q.x - px < X + 90) { q.lewat = true; if (q.hindar) lompat = .55; else { senggol = .5; o.lubang++; o.dapat = Math.max(0, o.dapat - 10); S.desis(.3, .6, 400); l.tambah('GUBRAK! -10.000', X, 420, '#ff6a7a'); } }
        isi = isi.filter(q => q.x > px - G.E - 250); if (t >= lama) { S.mesin(0); o.hasil = 1; }
      },
      gambar(c) {
        tiga = PANGGUNG.on(c); if (tiga) alam(c); else {
        // Foto: tembok dan aspal (di bawah garis 431) melaju penuh, pemandangannya pelan.
        G.latar(c, 'sunmori', px * .16); if (G.img.sunmori) { c.save(); c.beginPath(); c.rect(-G.E, 431, 1280 + 2 * G.E, 289); c.clip(); G.latar(c, 'sunmori', px); c.restore(); } else { const tiang = 230; for (let i = -3; i < 9; i++) { const x = i * tiang - (px * .72 % tiang); kotak(c, x, 396, 11, 40, 2, '#e8e8ec'); c.fillStyle = '#e2452f'; c.fillRect(x, 402, 11, 8); } kotak(c, -G.E, 404, 1280 + 2 * G.E, 9, 0, '#c9ccd4'); kotak(c, -G.E, 411, 1280 + 2 * G.E, 3, 0, '#7f828c'); }
        c.fillStyle = '#ffffff90'; for (let i = -4; i < 11; i++) c.fillRect(i * 210 - (px % 210), 588, 120, 7);
        const lampu = x => { const u = Math.sin(G.t * 8); garis(c, [[x - 38, 246 + u * 5], [x - 20, 262]], 5, '#fff'); garis(c, [[x + 38, 246 + u * 5], [x + 20, 262]], 5, '#fff'); };
        for (const q of isi) if (q.id !== 'lubang') { const x = q.x - px; if (x > 1450 + G.E) continue; G.orang(c, q.orang, x, 486, 178, { bicara: q.id === 'salam', arah: -1 }); if (q.id === 'foto') { kotak(c, x - 27, 350, 48, 32, 6, '#17161c'); bulat(c, x - 5, 366, 13, 13, '#5a5d66'); bulat(c, x - 5, 366, 8, 8, '#12c8ff'); kotak(c, x - 20, 343, 16, 8, 2, '#17161c'); } else { garis(c, [[x + 18, 372], [x + 42, 318 + Math.sin(G.t * 12) * 9]], 9, '#d99a6c'); bulat(c, x + 43, 314 + Math.sin(G.t * 12) * 9, 8, 9, '#d99a6c'); } if (!q.ok) { lampu(x); kotak(c, x - 46, 262, 92, 34, 9, q.id === 'foto' ? PINK : '#1fae55'); tulis(c, q.id === 'foto' ? 'FOTO' : 'SALAM', x, 289, 27, '#fff'); } }
        for (const q of isi) if (q.id === 'lubang') { const x = q.x - px; bulat(c, x, 662, 78, 17, '#2a2422'); bulat(c, x, 666, 64, 12, '#0f0c0b'); if (!q.ok && !q.lewat) { const y = 606 + Math.sin(G.t * 8) * 5; jalur(c, `M${x},${y - 30} L${x + 32},${y + 24} L${x - 32},${y + 24} Z`, '#ffb800'); tulis(c, '!', x, y + 18, 38, HITAM); } }
        const gx = k => k.x + Math.sin(t * .7 + k.f) * 34, sendiri = { y: 652 }; for (const k of [...kawan, sendiri].sort((a, b) => a.y - b.y)) { if (k === sendiri) { const n = lompat > 0 ? Math.sin(lompat / .55 * Math.PI) * 74 : 0; if (n) bulat(c, X, 655, 100, 10, '#00000040'); G.motor(c, m, X, 652 - n + (senggol > 0 ? Math.sin(t * 60) * 5 : Math.sin(t * 40) * .8), .84, { joki: PINK, putar: px / 50, miring: n ? -.09 : senggol > 0 ? .06 : 0, tanpaBayang: !!n }); } else G.motor(c, k.m, gx(k), k.y + Math.sin(t * 42 + k.f) * .8, .56 + (k.y - 560) / 130 * .2, { joki: k.w, putar: px / 44 }); }
        }
        if (kilat > 0) { c.fillStyle = `rgba(255,255,255,${kilat * 2.6})`; c.fillRect(-G.E, 0, 1280 + 2 * G.E, 720); }
        l.gambar(c); atas(c, 'SUNMORI', 1 - t / lama, `Foto ${o.foto}  Salam ${o.salam}`); if (t < 6) tulis(c, 'Klik FOTO, SALAM, dan lubang sebelum terlewat', 640, 130, 34, '#fff', { tepi: HITAM, tebal: 600 });
      },
    }; return o;
  }
  const latarToko = (c, id) => { c.save(); c.translate(640, 640); c.scale(1.45, 1.45); c.translate(-tengah(id), -560); dunia(c, tengah(id) - 640 / 1.45, 1.45); c.restore(); };
  Object.assign(MINI, { letupan, atas, latarToko, jelajah, cuci, warung, antar, sunmori, tempat: tengah, panjangDunia: PANJANG });
})();
