// Gerak di bengkel: pelanggan datang dan pergi naik motor, efek kecil (asap, hati, koin), dan suasana (orang lewat, kucing, burung, hujan, cahaya).
// Semua di sini hanya tampilan. Aturan permainan tetap di logika.js dan main.js.
(function () {
  const G = window.G, TAU = Math.PI * 2, acak = (a, b) => a + Math.random() * (b - a), pilih = a => a[Math.random() * a.length | 0], jepit = (x, a, b) => Math.max(a, Math.min(b, x));
  const BAY = { x: 620, y: 590 }, GESER = 128, LUAR = () => 1280 + G.E + GESER + 230, HELM = ['', '#ffb800', '#2f9e6b', '#8d5bff', '#d9e0ea', '#e07b39', '#2f6fd0', '#d8433a', '#3a9c94'];
  const parkir = i => ({ x: 1000 + i * 84, y: 578 - i * 9, z: .62 - i * .02 });
  let A = null;
  // GESER = kamera digeser ke kanan selama bengkel buka, karena panel barang ada di sisi kanan.
  // hujan ditentukan nomor hari, jadi hari yang sama selalu bercuaca sama
  function baru(hari) { const h = (hari * 7919 + 13) % 100; A = { efek: [], lewat: [], burung: [], daun: [], hujan: hari > 2 && h < 26 ? 11 + h % 3 : 0, deras: 0, berikut: 2, burungKe: 3, kucing: { x: 1120, y: 634, tuju: 1120, diam: 4, arah: -1, jalan: 0 }, daunKe: 1 }; return A; }

  // ---------- efek kecil ----------
  const efek = (jenis, x, y, o = {}) => { if (A && A.efek.length < 90) A.efek.push({ jenis, x, y, vx: 0, vy: -40, t: 0, umur: 1, u: 20, ...o }); };
  const asap = (x, y, arah = -1, u = 12) => efek('asap', x, y, { vx: arah * acak(30, 90), vy: acak(-34, -12), umur: acak(.5, .9), u });
  function koin(x, y, n) { for (let i = 0; i < n; i++) efek('koin', x + acak(-18, 18), y + acak(-14, 14), { t: -i * .06, umur: .85, u: 15 }); }
  function gambarEfek(c, e) {
    if (e.t < 0) return; const u = e.t / e.umur, x = e.x, y = e.y; c.save(); c.globalAlpha = e.jenis === 'koin' ? 1 : Math.min(1, (1 - u) * 1.8);
    if (e.jenis === 'asap') { c.globalAlpha *= .3; G.bulat(c, x, y, e.u * (.6 + u * 1.6), e.u * (.5 + u * 1.4), '#e9e6e2'); }
    else if (e.jenis === 'percik') G.garis(c, [[x, y], [x - e.vx * .035, y - e.vy * .035]], 3, e.w);
    else if (e.jenis === 'cipratan') G.bulat(c, x, y, 3, 3.6, '#cfe8f5');
    else if (e.jenis === 'koin') { const v = u * u, a = 1130 + G.E + (A.d3 ? 0 : GESER), b = 42, p = x + (a - x) * v, q = y + (b - y) * v - Math.sin(u * Math.PI) * 90, l = Math.abs(Math.cos(e.t * 14 + e.x)); G.bulat(c, p, q, e.u * (.25 + l * .75), e.u, '#a86a00'); G.bulat(c, p, q - 1, e.u * (.2 + l * .7), e.u - 2.5, '#ffc93a'); G.bulat(c, p, q - 1, e.u * l * .45, e.u * .55, '#ffe58a'); }
    else { c.translate(x, y); const z = e.u / 20 * (u < .15 ? u / .15 : 1); c.scale(z, z); c.rotate(Math.sin(e.t * 6 + e.x) * .15);
      if (e.jenis === 'hati') G.jalur(c, 'M0,14 C-22,-2 -16,-19 -5,-16 C-1,-15 0,-11 0,-9 C0,-11 1,-15 5,-16 C16,-19 22,-2 0,14 Z', '#ff3d7f', '#fff', 2.5);
      else if (e.jenis === 'bintang') { let d = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 7 : 16; d += (i ? 'L' : 'M') + Math.cos(a) * r + ',' + Math.sin(a) * r + ' '; } G.jalur(c, d + 'Z', '#ffd23c', '#fff', 2.5); }
      else if (e.jenis === 'marah') for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2 + .3); G.jalur(c, 'M4,-15 C4,-7 7,-4 15,-4', null, '#fff', 8); G.jalur(c, 'M4,-15 C4,-7 7,-4 15,-4', null, '#f02c3d', 4.5); c.restore(); }
      else if (e.jenis === 'keringat') G.jalur(c, 'M0,-14 C7,-2 9,3 9,7 C9,13 5,16 0,16 C-5,16 -9,13 -9,7 C-9,3 -7,-2 0,-14 Z', '#7fd3ff', '#fff', 2);
      else if (e.jenis === 'nada') { G.garis(c, [[5, 8], [5, -14], [16, -10]], 3.5, '#fff'); G.bulat(c, 0, 9, 6.5, 5, '#fff'); } }
    c.restore();
  }
  const ledak = (jenis, x, y, n) => { for (let i = 0; i < n; i++) efek(jenis, x + acak(-34, 34), y + acak(-16, 16), { t: -i * .09, vx: acak(-26, 26), vy: acak(-95, -55), umur: acak(.9, 1.3), u: acak(17, 25) }); };

  // ---------- pelanggan ----------
  // q.mx, q.my = posisi motor; q.naik = pemiliknya masih di atas motor; q.hadap = arah motor (-1 kiri, 1 kanan), berubah perlahan supaya terlihat berputar.
  function siapkan(q) { if (q.mx == null) Object.assign(q, { mx: LUAR(), my: 640, mz: .72, naik: true, hadap: -1, px: LUAR(), tempuh: 0 }); }
  function geserMotor(q, x, y, z, dt, laju) {
    const d = x - q.mx, v = jepit(d * 4.2, -laju, laju); q.mx += Math.abs(d) < 1.5 ? d : v * dt; q.my += (y - q.my) * Math.min(1, dt * 4.5); q.mz += (z - q.mz) * Math.min(1, dt * 4.5); q.laju = Math.abs(d) < 1.5 ? 0 : v;
    if (q.naik && Math.abs(v) > 90 && Math.random() < dt * 16) asap(q.mx + (v < 0 ? 1 : -1) * 150 * q.mz, q.my - 32 * q.mz, v < 0 ? 1 : -1);
  }
  // Pelanggan yang selesai atau pergi. hati: 'senang', 'biasa', 'kesal'.
  const atas = (q, y) => q.layar ? [q.layar.x, q.layar.y] : [q.px, y]; // di atas kepala: 3D memakai titik proyeksi, 2D memakai px
  const pulang = (q, hati) => { siapkan(q); if (hati === 'senang') { ledak('hati', ...atas(q, 350), 4); ledak('bintang', ...atas(q, 340), 3); } else if (hati === 'kesal') ledak('marah', ...atas(q, 345), 3); return { asal: q, motor: q.motor, orang: q.orang, hati, t: 0, mx: q.mx, my: q.my, mz: q.mz, hadap: q.hadap, naik: q.naik, px: q.px, tempuh: 0 }; };
  function jalanPulang(q, dt) {
    q.t += dt; const tunda = q.hati === 'senang' ? .42 : .12; q.lompat = q.hati === 'senang' && q.t < .42 ? Math.abs(Math.sin(q.t / .42 * TAU)) * 26 : 0;
    if (!q.naik) { if (q.t < tunda) return true; const d = q.mx - q.px, l = Math.min(Math.abs(d), 620 * dt); q.px += Math.sign(d) * l; q.tempuh += l; q.gerak = { jalan: q.tempuh, arah: Math.sign(d) || 1 }; if (Math.abs(q.mx - q.px) < 14) { q.naik = true; q.v = 0; for (let i = 0; i < 4; i++) asap(q.mx - 80, q.my - 24, -1, 15); } return true; }
    q.hadap = Math.min(1, q.hadap + dt * 6.5); if (q.hadap < 1) return true; q.v = Math.min(1150, (q.v || 0) + 1500 * dt); q.mx += q.v * dt; q.my += (668 - q.my) * Math.min(1, dt * 3.4); q.mz += (.84 - q.mz) * Math.min(1, dt * 3); if (Math.random() < dt * 22) asap(q.mx - 135, q.my - 26, -1, 13);
    return q.mx < LUAR() + 60;
  }
  function gambarMotor(c, q, o = {}) {
    const s = Math.abs(q.hadap) < .12 ? .12 * (q.hadap < 0 ? -1 : 1) : q.hadap, guncang = q.naik ? Math.sin(G.t * 34 + q.orang) * 1 : 0; c.save(); c.translate(q.mx, q.my + guncang + (o.dy || 0)); c.scale(s, 1);
    const laju = q.v ? jepit(q.v / 1150, 0, 1) * -.05 * (q.v < 700 ? 1.6 : .4) : (q.laju || 0) < -200 ? .012 : 0; c.rotate(laju + (o.miring || 0)); G.motor(c, q.motor, 0, 0, q.mz, q.naik ? { joki: HELM[q.orang] } : {}); c.restore();
  }
  // Makin habis sabarnya, makin gelisah.
  function gelisah(q, sisa, dt, x, y) { if (sisa < .4 && Math.random() < dt * (sisa < .2 ? 2.2 : 1)) efek(sisa < .2 ? 'marah' : 'keringat', x + acak(18, 34), y, { vy: -26, umur: .9, u: 17 }); }
  const sikap = sisa => sisa < .4 ? { gelisah: sisa < .2 ? 2 : 1 } : {};

  // ---------- langkah tiap saat ----------
  function langkah(dt, waktu, K) {
    if (!A) return; const L = LUAR();
    for (const e of A.efek) { e.t += dt; if (e.t > 0 && e.jenis !== 'koin') { e.x += e.vx * dt; e.y += e.vy * dt; if (e.jenis === 'percik' || e.jenis === 'cipratan') e.vy += 620 * dt; } } A.efek = A.efek.filter(e => e.t < e.umur);
    const basah = A.hujan && waktu > A.hujan && waktu < A.hujan + 1.6; A.deras += ((basah ? 1 : 0) - A.deras) * Math.min(1, dt * .8);
    if (A.d3) { A.berikut = 2; A.burungKe = 3; A.daunKe = 1; A.lewat = []; A.burung = []; A.daun = []; } // orang lewat, burung, dan daun punya versi 3D sendiri atau tidak dipakai
    if ((A.berikut -= dt) <= 0) {
      const arah = Math.random() < .5 ? 1 : -1, x = arah > 0 ? -L + 1280 : L, ramai = A.lewat.length; A.berikut = acak(3.5, 8);
      if (ramai < 2) { const r = Math.random(), tetangga = ['ujang', 'lilis', 'mira', 'jampang', 'polisi'].filter(id => G.img[id] && !A.lewat.some(q => q.id === id));
        if (r < .5) A.lewat.push({ jenis: 'motor', x, arah, v: acak(430, 640), y: 712, m: { ...window.L.bawaan(), model: pilih(['bebek', 'matic', 'maxi', 'retro', 'sport', 'mungil']), cat: pilih(['merah', 'biru', 'kuning', 'putih', 'hitam']) }, w: pilih(['#3d6fd0', '#d8433a', '#2f9e6b', '#e0a020', '#e6e8ee']) });
        else if (r < .68 && G.img.gerobak && !basah) A.lewat.push({ jenis: 'gerobak', x, arah, v: 62, y: 668, id: pilih(tetangga.filter(i => i !== 'polisi')) || 'p2', tempuh: 0 });
        else if (tetangga.length && !basah) A.lewat.push({ jenis: 'orang', x, arah, v: acak(80, 112), y: 648, id: pilih(tetangga), tempuh: 0, sapa: 0 }); }
    }
    for (const q of A.lewat) { const d = q.v * dt; if (q.jenis === 'orang' && !q.sudah && Math.abs(q.x - 250) < 24) { q.sudah = true; q.sapa = 1.5; efek('nada', q.x + 30, 400, { umur: 1.2, vy: -24 }); } if (q.sapa > 0) { q.sapa -= dt; continue; } q.x += q.arah * d; if (q.tempuh != null) q.tempuh += d; }
    A.lewat = A.lewat.filter(q => q.x > 1280 - L - 40 && q.x < L + 40);
    if ((A.burungKe -= dt) <= 0) { A.burungKe = acak(7, 15); if (A.deras < .2) { const n = 2 + Math.random() * 3 | 0, y = acak(48, 120), arah = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i++) A.burung.push({ x: (arah > 0 ? 1280 - L : L) - arah * i * acak(24, 38), y: y + acak(-14, 14), v: arah * acak(74, 88), f: acak(0, 6) }); } }
    for (const b of A.burung) b.x += b.v * dt; A.burung = A.burung.filter(b => b.x > 1100 - L && b.x < L + 180);
    if ((A.daunKe -= dt) <= 0) { A.daunKe = acak(1.2, 3); const kiri = Math.random() < .5; A.daun.push({ x: kiri ? acak(150, 240) : acak(1030, 1140), y: acak(200, 270), f: acak(0, 6), t: 0, w: pilih(['#7fa548', '#a8b24a', '#c99a3d']) }); }
    for (const d of A.daun) { d.t += dt; d.y += 46 * dt; d.x += Math.sin(d.t * 2.4 + d.f) * 44 * dt; } A.daun = A.daun.filter(d => d.y < 606);
    const k = A.kucing; if (A.deras > .3) k.tuju = 990; if (k.x !== k.tuju) { const d = k.tuju - k.x, l = Math.min(Math.abs(d), (A.deras > .3 ? 190 : 62) * dt); k.x += Math.sign(d) * l; k.arah = Math.sign(d) || k.arah; k.jalan += l; if (k.x === k.tuju) k.diam = acak(5, 11); } else if ((k.diam -= dt) <= 0) k.tuju = Math.round(pilih([1120, 1190, 1060, 236, 180]));
    if (K) { if (K.aktif && !K.aktif.kerjakan) gelisah(K.aktif, 1 - K.aktif.t / K.aktif.sabar, K.aktif.naik && !A.d3 ? 0 : dt, ...atas(K.aktif, 370)); K.antre.forEach(q => gelisah(q, 1 - q.t / (q.sabar + 14), q.naik && !A.d3 ? 0 : dt, ...atas(q, 392))); }
  }

  // ---------- gambar ----------
  function burung(c) { for (const b of A.burung) { const s = Math.sin(G.t * 9 + b.f) * 5; c.globalAlpha = .75; G.garis(c, [[b.x - 9, b.y - s], [b.x, b.y], [b.x + 9, b.y - s]], 2.4, '#3a3f4c'); c.globalAlpha = 1; } }
  function kucing(c, x, y, arah, jalan, duduk, z = 1) {
    const w = '#e39a4a', tua = '#b46d28', putih = '#fff3e0', e = Math.sin(G.t * 2.2) * 7; c.save(); c.translate(x, y); c.scale(arah * z, z); G.bulat(c, 0, 0, 26, 5, '#00000045');
    if (duduk) { G.jalur(c, `M-14,-6 C-34,-4 -36,${-20 + e} -28,${-28 + e}`, null, tua, 7); G.jalur(c, 'M-18,0 C-22,-22 -8,-38 6,-38 C16,-34 16,-12 15,0 Z', w, '#5b3513', 1.5); G.jalur(c, 'M4,-1 C2,-16 6,-28 12,-30 C16,-22 15,-10 14,-1 Z', putih); G.bulat(c, 8, -2, 8, 4, putih); for (const i of [0, 1, 2]) G.garis(c, [[-15 + i * 4, -14 - i * 7], [-6 + i * 4, -12 - i * 7]], 2.5, tua); c.translate(9, -44); }
    else { const s = Math.sin(jalan * .16) * 7; for (const [a, b] of [[-15, s], [-10, -s], [12, -s], [17, s]]) G.garis(c, [[a, -14], [a + b, -1]], 5.5, a === -10 || a === 12 ? tua : w); G.jalur(c, `M-18,-20 C-32,-24 -34,${-38 + e} -28,${-44 + e}`, null, tua, 6); G.jalur(c, 'M-22,-15 C-24,-30 -8,-31 6,-30 C22,-31 26,-20 20,-12 C8,-8 -12,-8 -22,-15 Z', w, '#5b3513', 1.5); for (const i of [0, 1, 2]) G.garis(c, [[-12 + i * 8, -28], [-10 + i * 8, -20]], 2.5, tua); c.translate(23, -34); }
    G.jalur(c, 'M-11,-7 L-10,-20 L-2,-12 Z', w, '#5b3513', 1.5); G.jalur(c, 'M11,-7 L10,-20 L2,-12 Z', w, '#5b3513', 1.5); G.bulat(c, 0, -2, 13, 11.5, '#5b3513'); G.bulat(c, 0, -2, 12, 10.5, w); G.bulat(c, 2, 3, 7, 5, putih); const kedip = Math.sin(G.t * .9) > .985; for (const q of [-4, 6]) kedip ? G.garis(c, [[q - 2, -3], [q + 2, -3]], 1.5, '#1d130b') : G.bulat(c, q, -3, 2, 2.8, '#1d130b'); G.bulat(c, 2, 1, 1.6, 1.2, '#d6607a'); c.restore();
  }
  function belakang(c) { if (!A) return; burung(c); }
  function tengah(c) { if (!A) return; const k = A.kucing; kucing(c, k.x, k.y, k.arah, k.jalan, k.x === k.tuju); }
  function depan(c, waktu) {
    if (!A) return; const E = G.E;
    for (const d of A.daun) { c.save(); c.translate(d.x, d.y); c.rotate(Math.sin(d.t * 2.4 + d.f)); G.bulat(c, 0, 0, 6, 2.6, d.w); c.restore(); }
    for (const q of [...A.lewat].sort((a, b) => a.y - b.y)) {
      if (q.jenis === 'motor') { c.save(); c.translate(q.x, q.y + Math.sin(G.t * 40) * .8); c.scale(q.arah, 1); G.bulat(c, 0, 0, 120, 7, '#00000040'); G.motor(c, q.m, 0, 0, .7, { joki: q.w, putar: q.x * q.arah / 36 }); c.restore(); }
      else if (q.jenis === 'gerobak') { const g = G.img.gerobak, w = 214, h = w * g.height / g.width; G.orang(c, q.id, q.x - q.arah * 128, q.y - 4, 232, { jalan: q.tempuh, arah: q.arah }); c.save(); c.translate(q.x, q.y + Math.abs(Math.sin(q.tempuh * .09)) * -2.4); c.scale(q.arah, 1); c.rotate(Math.sin(q.tempuh * .09) * .008); G.bulat(c, 0, 2, 96, 8, '#00000045'); c.drawImage(g, -w / 2, -h, w, h); c.restore(); }
      else G.orang(c, q.id, q.x, q.y, 240, q.sapa > 0 ? { bicara: 1, lompat: Math.abs(Math.sin(q.sapa * 7)) * 5 } : { jalan: q.tempuh, arah: q.arah });
    }
    for (const e of A.efek) gambarEfek(c, e);
    // hujan: garis miring, percikan di jalan, dan udara lebih redup
    if (A.deras > .02) { c.fillStyle = `rgba(38,54,84,${.3 * A.deras})`; c.fillRect(-E, 0, 1280 + 2 * E + GESER, 720); c.strokeStyle = `rgba(214,232,250,${.5 * A.deras})`; c.lineWidth = 1.8; c.beginPath(); const l = 1280 + 2 * E + GESER; for (let i = 0; i < 130; i++) { const s = (i * 97.3) % l, y = ((i * 61.7 + G.t * (880 + i % 7 * 45)) % 800) - 60, x = -E + ((s - y * .14) % l + l) % l; c.moveTo(x, y); c.lineTo(x - 4.5, y + 30); } c.stroke();
      c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i < 26; i++) { const f = (G.t * 1.7 + i * .37) % 1, n = Math.floor(G.t * 1.7 + i * .37), x = -E + ((i * 173 + n * 331) % l), y = 604 + (i * 53 + n * 29) % 110; c.moveTo(x + 3 + f * 11, y); c.ellipse(x, y, 3 + f * 11, 1 + f * 3.4, 0, 0, TAU); } c.stroke(); }
    // cahaya: hangat waktu buka, bening tengah hari, jingga menjelang tutup
    const pagi = jepit((11 - waktu) / 1, 0, 1), sore = jepit((waktu - 13) / 2.2, 0, 1), k = Math.max(pagi * .16, sore * .3) * (1 - A.deras * .7); if (k > .01) { const g = c.createLinearGradient(sore > pagi ? 1280 + E : -E, 0, sore > pagi ? 200 : 1080, 620), w = sore > pagi ? '255,138,48' : '255,214,130'; g.addColorStop(0, `rgba(${w},${k * 1.25})`); g.addColorStop(1, `rgba(${w},${k * .35})`); c.fillStyle = g; c.fillRect(-E, 0, 1280 + 2 * E + GESER, 720); }
  }
  window.SUASANA = { atas, BAY, GESER, parkir, baru, langkah, belakang, tengah, depan, efek, ledak, koin, asap, kucing, siapkan, geserMotor, gambarMotor, pulang, jalanPulang, sikap, get A() { return A; } };
})();
