// Gambar layar awal: motor Thailook di bawah lampu gantung, part beterbangan, knalpot menyembur api.
// JUDUL.gambar(c) dipanggil tiap gambar; ukuran logika 1280x720 ditambah G.E di kiri dan kanan. Dipakai juga oleh merek/gambar.html.
(function () {
  const TAU = Math.PI * 2, PINK = '#ff0a90', BIRU = '#12c8ff', X = 925, Y = 622, S = 1.62, diam = matchMedia('(prefers-reduced-motion:reduce)');
  const MOTOR = () => ({ ...L.bawaan(), model: 'matic', cat: 'pink', velg: 'emas', ban: 'tipis', shock: 'tabung', rem: 'cakram', knalpot: 'titan', setang: 'jepit', baut: 'emas', mesin: 'bore' });
  // part yang terlempar melingkar di atas motor: gambar, x, y, tinggi, miring
  const PART = [['ikon_busi', 624, 352, 72, -.5], ['ikon_rantai', 706, 262, 104, .3], ['ikon_piston', 838, 176, 108, -.25], ['velg_emas', 954, 134, 128, 0], ['ikon_klep', 1066, 156, 92, .35], ['ikon_oli', 1140, 226, 124, .42], ['ikon_saringan', 1206, 336, 90, .3], ['ikon_kampas', 1226, 452, 72, -.3]];
  const kanvas = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, w | 0); k.height = Math.max(1, h | 0); return [k, k.getContext('2d')]; };
  const acak = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  let simpan = null, kunci = '', kecil = {}, motor = null, cahaya = {};
  // titik cahaya lembut, digambar sekali per warna
  function pendar(c, x, y, rx, ry, w, a) { let k = cahaya[w]; if (!k) { let q; [k, q] = kanvas(128, 128); const g = q.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, w); g.addColorStop(.35, w + '99'); g.addColorStop(1, w + '00'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); cahaya[w] = k; } c.globalAlpha = a; c.drawImage(k, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = 1; }
  const lurus = (c, x0, y0, x1, y1, ...w) => { const g = c.createLinearGradient(x0, y0, x1, y1); w.forEach(([p, v]) => g.addColorStop(p, v)); return g; };
  function dasar(E, z) {
    const W = 1280 + 2 * E, [k, c] = kanvas(W * z, 720 * z); c.scale(z, z); c.translate(E, 0); c.fillStyle = '#0c0a18'; c.fillRect(-E, 0, W, 720);
    // bengkel malam yang diburamkan: dikecilkan bertahap lalu dibesarkan lagi (jalan di semua browser)
    const g = G.img.garasi || G.img.bengkel; if (g) { const s = g.width / 1920; let [a, q] = kanvas(480, 200); q.drawImage(g, 540 * s, 452 * s, 840 * s, 350 * s, 0, 0, 480, 200); for (const n of [.5, .25, .5, 1]) { const [b, r] = kanvas(480 * n, 200 * n); r.imageSmoothingQuality = 'high'; r.drawImage(a, 0, 0, b.width, b.height); a = b; } c.imageSmoothingQuality = 'high'; const t = 640, l = Math.max(W, t * 2.4); c.drawImage(a, 640 - l / 2 + 60, -30, l, t); }
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#8a78c8'; c.fillRect(-E, 0, W, 720); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) pendar(c, -E + acak(i) * W, 60 + acak(i + 50) * 400, 14 + acak(i + 90) * 34, 14 + acak(i + 90) * 34, ['#ffb45a', '#ff5fbb', '#57dff2'][i % 3], .1 + acak(i + 130) * .22);
    pendar(c, X, 330, 470, 330, '#ff9a4a', .4); pendar(c, X + 300, 420, 330, 260, PINK, .2); c.globalCompositeOperation = 'source-over';
    // lantai mengilap
    c.fillStyle = lurus(c, 0, 530, 0, 720, [0, '#1a1428'], [.25, '#15101f'], [1, '#07060c']); c.fillRect(-E, 530, W, 190); c.fillStyle = '#ffffff0c'; c.fillRect(-E, 530, W, 2);
    c.strokeStyle = '#ffffff0d'; c.lineWidth = 2; for (let i = -14; i < 15; i++) { c.beginPath(); c.moveTo(X + i * 90, 531); c.lineTo(X + i * 250, 720); c.stroke(); } for (const y of [566, 620]) { c.beginPath(); c.moveTo(-E, y); c.lineTo(1280 + E, y); c.stroke(); }
    c.globalCompositeOperation = 'lighter'; pendar(c, X, 640, 520, 120, PINK, .5); pendar(c, X + 60, 660, 330, 70, '#ffb45a', .35); pendar(c, X - 380, 650, 260, 70, BIRU, .3); c.globalCompositeOperation = 'source-over';
    // panggung motor dengan tepi neon
    const p = (y, d) => { c.beginPath(); c.moveTo(X - 300 - d, y); c.lineTo(X + 300 + d, y); c.lineTo(X + 345 + d, y + 44); c.lineTo(X - 345 - d, y + 44); c.closePath(); }; p(598, 0); c.fillStyle = lurus(c, 0, 598, 0, 642, [0, '#3a3546'], [1, '#211d2b']); c.fill(); c.fillStyle = '#14111c'; c.fillRect(X - 345, 642, 690, 20); c.shadowColor = PINK; c.shadowBlur = 26 * z; c.fillStyle = '#ff6fbf'; c.fillRect(X - 345, 640, 690, 5); c.shadowBlur = 0;
    // gelap di kiri supaya logo dan tombol jelas
    c.fillStyle = lurus(c, -E, 0, 700, 0, [0, '#07060eee'], [.55, '#07060eb0'], [1, '#07060e00']); c.fillRect(-E, 0, 700 + E, 720); c.fillStyle = lurus(c, 0, 0, 0, 190, [0, '#07060ecc'], [1, '#07060e00']); c.fillRect(-E, 0, W, 190);
    // tenda bergaris dan lampu-lampu kecil
    for (let i = 0, x = -E; x < 560 - E * .3; i++, x += 62) { c.fillStyle = i % 2 ? '#e9dfe8' : '#d6147c'; c.beginPath(); c.roundRect(x, -20, 62, 62, [0, 0, 31, 31]); c.fill(); c.fillStyle = lurus(c, 0, 0, 0, 44, [0, '#07060e90'], [1, '#07060e20']); c.fill(); }
    c.strokeStyle = '#191522'; c.lineWidth = 3; const L0 = 560 - E * .3, L1 = 1280 + E; c.beginPath(); c.moveTo(L0, 6); for (let i = 0; i < 4; i++) { const a = L0 + (L1 - L0) * i / 4, b = L0 + (L1 - L0) * (i + 1) / 4; c.quadraticCurveTo((a + b) / 2, 76, b, 6); } c.stroke();
    for (let i = 0; i < 16; i++) { const u = i / 16 * 4 % 1, y = 6 + 140 * u * (1 - u), x = L0 + (L1 - L0) * (i + .5) / 16; c.fillStyle = '#191522'; c.fillRect(x - 4, y, 8, 9); c.globalCompositeOperation = 'lighter'; pendar(c, x, y + 17, 30, 30, '#ffb45a', .7); c.globalCompositeOperation = 'source-over'; G.bulat(c, x, y + 17, 8, 10, '#ffe7b0'); }
    return k; }
  function siapkan(E, z) {
    const n = [E | 0, z.toFixed(2), !!G.img.garasi, !!G.img.motor_matic].join(); if (n === kunci) return; kunci = n; simpan = dasar(E, z);
    const [k, q] = kanvas(700 * z, 420 * z); q.scale(z, z); G.motor(q, MOTOR(), 350, 400, S, { tanpaBayang: 1 }); motor = k; kecil = {};
    for (const [id, , , t] of PART) { const g = G.img[id]; if (!g) continue; const w = t * g.width / g.height, m = 26, [a, b] = kanvas((w + m * 2) * z, (t + m * 2) * z); b.scale(z, z); b.shadowColor = '#ffae3d'; b.shadowBlur = 16 * z; b.imageSmoothingQuality = 'high'; b.drawImage(g, m, m, w, t); b.shadowBlur = 0; b.drawImage(g, m, m, w, t); a.l = w + m * 2; a.t = t + m * 2; kecil[id] = a; } }
  function gambar(c) {
    const E = G.E, z = c.canvas.height / 720, t = diam.matches ? 1.2 : G.t; siapkan(E, z); const dx = E * .45; c.drawImage(simpan, -E, 0, 1280 + 2 * E, 720); c.save(); c.translate(0, 0);
    // lampu gantung berayun pelan, cahayanya jatuh ke motor
    c.save(); c.translate(X - 222, -14); c.rotate(Math.sin(t * .9) * .035); c.scale(.86, .86); c.globalCompositeOperation = 'lighter'; c.fillStyle = lurus(c, 0, 120, 0, 640, [0, '#ffcf7a34'], [1, '#ffcf7a00']); c.beginPath(); c.moveTo(-62, 122); c.lineTo(66, 122); c.lineTo(420, 640); c.lineTo(-130, 640); c.closePath(); c.fill(); pendar(c, 0, 128, 170, 120, '#ffc56b', .75); c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#17131f'; c.fillRect(-4, 0, 8, 60); c.beginPath(); c.roundRect(-20, 44, 40, 30, 8); c.fill(); c.beginPath(); c.moveTo(-26, 68); c.quadraticCurveTo(-84, 78, -92, 124); c.lineTo(92, 124); c.quadraticCurveTo(84, 78, 26, 68); c.closePath(); c.fillStyle = lurus(c, -92, 0, 92, 0, [0, '#6d0a43'], [.35, '#ff4fae'], [.6, '#d6147c'], [1, '#5a0837']); c.fill(); G.bulat(c, 0, 124, 92, 13, '#ffe9b8'); G.bulat(c, 0, 130, 26, 22, '#fffbe9'); c.restore();
    // pantulan dan motor
    c.save(); c.globalAlpha = .16; c.translate(X, Y + 38); c.scale(1, -.5); c.drawImage(motor, -350, -400, 700, 420); c.restore(); G.bulat(c, X, Y + 3, 300, 13, '#00000088');
    c.drawImage(motor, X - 350, Y - 400, 700, 420);
    // api dari ujung knalpot: biru di pangkal, jingga di ujung
    const ax = X - 160 * S, ay = Y - 78 * S; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const u = (i / 34 + t * 1.9) % 1, g = Math.sin(t * 23 + i * 2.1); pendar(c, ax - u * (108 + g * 9), ay - u * 34 + g * u * 11, (13 + u * 30) * (1 - u * .5), (12 + u * 24) * (1 - u * .5), u < .28 ? '#3a8dff' : u < .62 ? '#ff9a2a' : '#ff4a1a', (1 - u) * .9); } pendar(c, ax - 30, ay, 120, 90, '#ff8a2a', .3 + .08 * Math.sin(t * 19)); c.globalCompositeOperation = 'source-over';
    // part melayang
    PART.forEach(([id, x, y, , m], i) => { const g = kecil[id]; if (!g) return; const a = t * .9 + i * 1.7; c.save(); c.translate(x + Math.cos(a * .7) * 6, y + Math.sin(a) * 9); c.rotate(id === 'velg_emas' ? t * .8 : m + Math.sin(a * .8) * .12); c.drawImage(g, -g.l / 2, -g.t / 2, g.l, g.t); c.restore(); });
    // percikan: baut emas dan bunga api yang naik lalu jatuh
    c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 46; i++) { const u = (acak(i) + t * (.16 + acak(i + 9) * .2)) % 1, x = X + (acak(i + 20) - .5) * 700 + Math.sin(t + i) * 12, y = 600 - u * 520, r = 1.6 + acak(i + 40) * 2.6; pendar(c, x, y, r * 3.4, r * 3.4, i % 4 ? '#ffb23d' : '#ff6fbf', Math.sin(Math.PI * u) * .95); } c.globalCompositeOperation = 'source-over'; c.restore(); }
  window.JUDUL = { gambar };
})();
