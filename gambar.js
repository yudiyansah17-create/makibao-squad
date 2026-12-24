// Semua gambar. Aset Gemini di aset/daftar.js dipakai kalau ada; kalau tidak, digambar kode.
// Motor SELALU digambar kode, karena velg, cat, dan part-nya harus bisa diganti-ganti.
(function () {
  const W = 1280, H = 720, TAU = Math.PI * 2, PINK = '#ff0a90', BIRU = '#12c8ff', HITAM = '#0e0d12', img = {};
  // Dimuat enam-enam dan diulang kalau gagal; server kecil menolak puluhan permintaan sekaligus.
  async function muat(maju = () => {}) {
    const d = window.ASET || {}, antre = Object.keys(d), semua = antre.length; let jadi = 0;
    const satu = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
    // Server sempat mati? Game tetap jalan, gambarnya menyusul begitu server hidup lagi.
    const susul = async (k, n = 0) => { await new Promise(r => setTimeout(r, 3000)); try { img[k] = await satu(d[k] + '&susul=' + n); } catch { if (n < 40) susul(k, n + 1); else console.warn('Aset gagal dimuat:', d[k]); } };
    const kerja = async () => { for (let k; (k = antre.shift());) for (let n = 0; n < 4; n++) try { img[k] = await satu(d[k] + (n ? '&ulang=' + n : '')); break; } catch { if (n === 3) susul(k); else await new Promise(r => setTimeout(r, 200 * (n + 1))); } finally { if (n === 0) maju(++jadi / semua); } };
    await Promise.all(Array.from({ length: 6 }, kerja));
  }
  const bulat = (c, x, y, rx, ry, w) => { c.fillStyle = w; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
  const kotak = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const garis = (c, t, l, w) => { c.strokeStyle = w; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); t.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const jalur = (c, s, f, g, l) => { const p = new Path2D(s); if (f) { c.fillStyle = f; c.fill(p); } if (g) { c.strokeStyle = g; c.lineWidth = l || 2; c.lineJoin = 'round'; c.stroke(p); } return p; };
  // {bengkel} di naskah mana pun = nama bengkel buatan pemain. G.nama kosong = layar judul.
  const isi = t => typeof t === 'string' ? t.replaceAll('{bengkel}', G.nama || 'Bos Bengkel') : t;
  function tulis(c, t, x, y, u, w, o = {}) { t = isi(t); c.font = `${o.miring ? 'italic ' : ''}${o.tebal || 800} ${u}px "Barlow Condensed",system-ui,sans-serif`; c.textAlign = o.rata || 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; if (o.tepi) { c.strokeStyle = o.tepi; c.lineWidth = u * .2; c.strokeText(t, x, y); } c.fillStyle = w; c.fillText(t, x, y); }
  const terang = (h, k) => { const n = parseInt(h.slice(1), 16); return '#' + [16, 8, 0].map(s => { const v = n >> s & 255; return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)).toString(16).padStart(2, '0'); }).join(''); };

  // ---------- motor bebek, tampak samping, hadap kanan. (0,0) = tanah di tengah motor ----------
  function roda(c, x, y, m, putar, depan, R) {
    const tipis = m.ban && m.ban !== 'std', t = m.ban === 'slick' ? 9 : tipis ? 5 : R < 45 ? 13 : 10, rr = R - t, wv = VELG[m.velg], foto = wv ? wv[0] === 'krom' ? warnai('velg_krom', WARNA[wv[1]]) : palang(WARNA[wv[1]]) : img['velg_' + m.velg], cakram = m.rem && m.rem !== 'std' && (depan || m.rem === 'ganda'), kal = m.rem === 'emas' || m.rem === 'biru' ? WARNA[m.rem] : PINK, lis = m.ban === 'putih' ? '#fff' : m.ban === 'pink' ? '#ff4fa8' : '';
    c.save(); c.translate(x, y); c.strokeStyle = '#17161b'; c.lineWidth = t; c.beginPath(); c.arc(0, 0, R - t / 2, 0, TAU); c.stroke(); if (lis) { c.strokeStyle = lis; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 0, R - 2.4, 0, TAU); c.stroke(); } if (m.ban === 'slick') { c.strokeStyle = '#ffd23f'; c.lineWidth = 2.2; for (const a of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, R - 4.5, putar + a, putar + a + .8); c.stroke(); } }
    if (foto) { c.save(); c.rotate(putar); c.drawImage(foto, -rr - 2, -rr - 2, rr * 2 + 4, rr * 2 + 4); c.restore(); if (cakram) { c.strokeStyle = '#dfe4ec'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 21, 0, TAU); if (img.cakram) { c.save(); c.rotate(putar); c.drawImage(img.cakram, -24, -24, 48, 48); c.restore(); } else c.stroke(); kotak(c, -25, -10, 10, 18, 3, '#0d0c11'); kotak(c, -24, -9, 8, 16, 2.5, terang(kal, -.25)); kotak(c, -23, -8, 3, 14, 1, terang(kal, .35)); } return c.restore(); }
    c.save(); c.rotate(putar);
    const w = { std: '#8b8d96', krom: '#e9eef6', emas: '#f0b323', palang: '#2b2a33', pelangi: '#f0b323' }[m.velg] || WARNA[(wv || [])[1]] || '#8b8d96';
    if (m.velg === 'pelangi') { for (let i = 0; i < 18; i++) { const a = i * TAU / 18, b = a + (i % 2 ? .5 : -.5); c.strokeStyle = ['#ff4f9f', '#48d8ff', '#57e389', '#8d5bff', '#ffd257'][i % 5]; c.lineWidth = 1.8; c.beginPath(); c.moveTo(Math.cos(b) * 8, Math.sin(b) * 8); c.lineTo(Math.cos(a) * (rr - 2), Math.sin(a) * (rr - 2)); c.stroke(); } }
    else if (m.velg === 'krom' || m.velg === 'emas' || m.velg === 'std') {
      c.strokeStyle = terang(m.velg === 'std' ? '#777a82' : w, m.velg === 'krom' ? -.15 : 0); c.lineWidth = 1.1; c.beginPath();
      for (let i = 0; i < 18; i++) { const a = i * TAU / 18, b = a + (i % 2 ? .5 : -.5); c.moveTo(Math.cos(b) * 8, Math.sin(b) * 8); c.lineTo(Math.cos(a) * (rr - 2), Math.sin(a) * (rr - 2)); } c.stroke();
    } else { c.strokeStyle = w; c.lineWidth = 7; c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.moveTo(0, 0); c.lineTo(Math.cos(a) * (rr - 2), Math.sin(a) * (rr - 2)); } c.stroke(); }
    c.restore();
    c.strokeStyle = w; c.lineWidth = tipis ? 4 : 5; c.beginPath(); c.arc(0, 0, rr - 1, 0, TAU); c.stroke();
    c.strokeStyle = '#ffffff70'; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, rr, 3.6, 5.1); c.stroke();
    if (cakram) { c.strokeStyle = '#cfd5de'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 21, 0, TAU); c.stroke(); c.strokeStyle = '#7c818c'; c.lineWidth = 1.5; c.setLineDash([2, 5]); c.beginPath(); c.arc(0, 0, 21, putar, putar + TAU); c.stroke(); c.setLineDash([]); kotak(c, -26, -14, 11, 22, 4, PINK); }
    else bulat(c, 0, 0, 13, 13, '#6d7079');
    bulat(c, 0, 0, 6, 6, m.baut === 'pelangi' ? '#8d5bff' : WARNA[m.baut] || '#3a3b42'); c.restore();
  }
  // Velg palang warna: foto palang aslinya hitam, jadi dicerahkan dulu sebelum diwarnai.
  function palang(hex) {
    const k = 'palang' + hex, g = img.velg_palang; if (warnaPart[k] || !g) return warnaPart[k]; const v = document.createElement('canvas'); v.width = g.width; v.height = g.height; const q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(g, 0, 0); const d = q.getImageData(0, 0, v.width, v.height), p = d.data, w = rgb(hex);
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255, z = Math.min(1, .5 + l * 1.5), s = Math.max(0, l - .5) * 1.2; for (let j = 0; j < 3; j++) p[i + j] = w[j] * z * (1 - s) + 255 * s; }
    q.putImageData(d, 0, 0); return warnaPart[k] = v;
  }
  // Bentuk tiap model. isi = strip putih, jok, lampu, setang = geseran setang dari posisi bebek.
  const BENTUK = {
    bebek: {
      bodi: 'M-176,-158 C-150,-150 -130,-142 -96,-138 L-28,-128 C-10,-124 4,-108 24,-106 C46,-106 58,-128 66,-156 L74,-186 C88,-192 102,-186 106,-174 C104,-140 92,-96 68,-60 C62,-52 50,-52 44,-62 L34,-84 C10,-80 -18,-88 -38,-98 C-62,-92 -84,-100 -104,-118 C-130,-128 -158,-140 -176,-158 Z',
      strip: 'M-176,-150 C-120,-128 -60,-112 -30,-112 C0,-108 20,-90 44,-92 L52,-84 C20,-80 -10,-98 -40,-100 C-90,-104 -140,-130 -176,-150 Z', kilap: 'M94,-180 C92,-140 78,-100 56,-66', aksen: 'M-30,-126 L-14,-88 M-40,-126 L-24,-88',
      jok: 'M-168,-161 C-150,-172 -128,-162 -104,-154 C-76,-150 -50,-152 -24,-140 C-18,-136 -20,-128 -28,-127 L-98,-137 C-130,-141 -152,-150 -168,-161 Z', jahit: 'M-150,-161 C-120,-152 -76,-146 -32,-138', ekor: [-186, -164],
      batok: 'M66,-190 C70,-216 94,-224 112,-210 C120,-202 116,-186 106,-180 L72,-182 Z', lampu: 'M102,-213 C118,-208 120,-194 110,-186 C102,-192 98,-204 102,-213 Z', setang: [0, 0], tulisan: [-62, -105],
      baut: [[-150, -146], [-84, -122], [-44, -106], [-4, -98], [52, -72], [76, -110], [90, -160], [-30, -48], [8, -48], [-38, -76]],
    },
    matic: {
      bodi: 'M-184,-160 C-150,-158 -110,-146 -70,-142 L-18,-136 C-6,-120 -4,-92 2,-74 L58,-74 C70,-100 72,-140 70,-184 C84,-192 100,-188 106,-178 C116,-150 112,-112 96,-78 C90,-60 78,-52 62,-52 L-22,-52 C-40,-54 -52,-70 -72,-82 C-108,-98 -150,-120 -184,-160 Z',
      strip: 'M-184,-154 C-130,-134 -80,-122 -36,-118 L-22,-84 C-60,-84 -130,-116 -184,-154 Z', kilap: 'M96,-182 C102,-150 98,-112 82,-74', aksen: 'M-20,-128 L-8,-60 M-31,-128 L-19,-60',
      jok: 'M-172,-164 C-150,-176 -122,-168 -98,-160 C-70,-154 -44,-160 -20,-148 C-12,-143 -12,-136 -18,-134 L-72,-140 C-112,-144 -146,-154 -172,-164 Z', jahit: 'M-154,-165 C-120,-157 -70,-151 -26,-145', ekor: [-194, -165],
      batok: 'M60,-190 C66,-214 92,-222 110,-208 C116,-200 114,-188 106,-182 L68,-182 Z', lampu: 'M104,-172 C116,-160 116,-138 106,-122 C96,-134 94,-156 104,-172 Z', setang: [-4, 2], tulisan: [-84, -108],
      baut: [[-160, -146], [-104, -122], [-60, -100], [-30, -72], [20, -62], [64, -64], [92, -96], [80, -168], [-104, -58], [-60, -58]],
    },
    maxi: { // matic bongsor: bodi lebar, dek tengah tinggi, kaca depan
      bodi: 'M-190,-154 C-160,-158 -120,-150 -84,-138 L-30,-128 C-14,-122 -6,-106 8,-104 C28,-102 42,-118 50,-142 L64,-186 C84,-200 104,-192 116,-172 C130,-150 136,-134 129,-120 C112,-116 104,-100 96,-78 C90,-58 80,-48 62,-46 L-26,-46 C-44,-50 -52,-66 -66,-78 C-96,-92 -150,-112 -190,-154 Z',
      strip: 'M-190,-150 C-140,-124 -90,-116 -44,-108 L-10,-74 L78,-74 L70,-60 L-20,-60 C-50,-84 -140,-108 -190,-150 Z', kilap: 'M104,-184 C118,-160 114,-124 90,-84', aksen: 'M-44,-122 L-6,-80 L76,-80',
      jok: 'M-168,-158 C-152,-178 -120,-178 -102,-167 C-88,-160 -78,-157 -66,-156 C-48,-158 -28,-152 -20,-138 C-16,-130 -22,-126 -30,-126 L-84,-137 C-120,-148 -146,-153 -168,-158 Z', jahit: 'M-150,-162 C-124,-160 -90,-148 -30,-134', ekor: [-198, -158],
      batok: 'M62,-184 C62,-214 70,-238 84,-244 C98,-234 112,-206 117,-172 L104,-190 C92,-198 78,-196 62,-184 Z', lampu: 'M114,-172 C130,-158 137,-140 130,-124 C116,-130 108,-146 114,-172 Z', setang: [-22, 8], tulisan: [-92, -112],
      baut: [[-150, -138], [-104, -122], [-62, -106], [-30, -84], [0, -56], [44, -56], [82, -72], [102, -112], [74, -176], [-60, -58]],
    },
    sport: {
      bodi: 'M-190,-186 C-150,-172 -100,-146 -40,-138 L-26,-142 C-22,-172 6,-192 44,-190 C58,-188 66,-180 68,-168 L64,-204 C84,-222 112,-212 124,-180 C122,-150 106,-124 76,-108 L58,-122 C36,-122 0,-120 -24,-116 C-90,-118 -150,-150 -190,-186 Z',
      strip: 'M-190,-180 C-130,-146 -70,-134 -24,-132 C10,-132 44,-140 70,-150 L116,-160 C100,-140 90,-130 74,-122 C30,-124 -10,-120 -40,-120 C-100,-126 -150,-150 -190,-180 Z', kilap: 'M-10,-160 C2,-178 22,-184 46,-182', aksen: 'M84,-206 L64,-118 M96,-206 L76,-118',
      jok: 'M-176,-186 C-140,-180 -110,-158 -84,-156 C-60,-156 -40,-154 -28,-146 C-26,-140 -32,-136 -40,-137 C-96,-144 -140,-166 -176,-186 Z', jahit: 'M-160,-178 C-120,-160 -76,-150 -36,-145', ekor: [-198, -190],
      batok: 'M62,-204 C76,-230 98,-232 112,-208 C100,-214 78,-212 62,-204 Z', lampu: 'M110,-202 C124,-192 128,-178 122,-166 C110,-172 104,-188 110,-202 Z', setang: [-14, 20], tulisan: [20, -148],
      baut: [[-150, -160], [-90, -132], [-44, -126], [58, -130], [86, -122], [108, -152], [72, -194], [-30, -70], [10, -44], [-40, -96]],
    },
  };
  // Foto bodi dari Gemini dicat merah; di sini merahnya diganti warna pilihan pemain.
  // Model tambahan: bentuk dasar yang dipinjam sampai titik-titiknya sendiri diukur dari fotonya.
  const DASAR = { klasik: 'bebek', super: 'bebek', mungil: 'matic', retro: 'matic', touring: 'maxi' }; for (const k in DASAR) BENTUK[k] = BENTUK[DASAR[k]];
  const warnaJadi = {};
  // Stiker hanya menempel di bagian yang dicat. u, v = posisi 0..1 di foto. Kembali: warna pengganti, atau null.
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, luma = w => w[0] * .3 + w[1] * .59 + w[2] * .11;
  const STIKER = {
    balap: (u, v, l) => { const f = ((u * 1.9 + v * .55) * 2.6) % 1; return f < .2 || (f > .27 && f < .33) ? l : null; },
    duo: (u, v, l) => v > .5 + Math.sin(u * 9) * .05 ? l : null,
    catur: (u, v, l) => u < .5 && (Math.floor(u * 34) + Math.floor(v * 18)) % 2 ? l : null,
    kawung: (u, v, l) => { const a = u * 21 % 1 - .5, b = v * 11.5 % 1 - .5, p = Math.abs(a + b) - .5, q = Math.abs(a - b) - .5, e = (a - b) ** 2 / .035 + p * p / .13, f = (a + b) ** 2 / .035 + q * q / .13; return e < 1 || f < 1 ? l : null; },
    api: (u, v) => { const t = .6 + Math.sin(v * 26) * .09 + Math.sin(v * 47 + 1) * .04; return u > t + .05 ? [255, 92, 14] : u > t ? [255, 196, 30] : u > t - .02 ? [255, 240, 170] : null; },
    makibao: (u, v) => { const t = .66 + (v - .5) * .5 - u; return Math.abs(t) < .012 || Math.abs(t + .05) < .006 ? [18, 200, 255] : t < 0 ? [30, 26, 38] : null; }, // warna logo: pink, hitam, garis biru
    bunglon: (u, v) => { const t = u * 5 + v * 2.4; return [Math.round(140 + 115 * Math.sin(t)), Math.round(110 + 90 * Math.sin(t + 2.3)), Math.round(190 + 65 * Math.sin(t + 4))]; },
  };
  // Foto velg atau knalpot krom diwarnai: gelap tetap gelap, kilapnya tetap putih.
  const warnaPart = {};
  function warnai(nama, hex) {
    const k = nama + hex, g = img[nama]; if (warnaPart[k] || !g) return warnaPart[k]; const v = document.createElement('canvas'); v.width = g.width; v.height = g.height; const q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(g, 0, 0); const d = q.getImageData(0, 0, v.width, v.height), p = d.data, w = rgb(hex);
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) / 255, z = Math.min(1, l * 1.45), s = Math.max(0, (l - .8) / .2) * .75; for (let j = 0; j < 3; j++) p[i + j] = w[j] * z * (1 - s) + 255 * s; }
    q.putImageData(d, 0, 0); return warnaPart[k] = v;
  }
  const WARNA = { emas: '#f0b323', krom: '#e9eef6', merah: '#ff3040', biru: '#2f8dff', pink: '#ff4fa8', hijau: '#4be04a', ungu: '#a45bff', putih: '#ffffff', hitam: '#4a4b55', titan: '#8fb4ff', pelangi: '#f0b323' };
  const VELG = { jhitam: ['krom', 'hitam'], jmerah: ['krom', 'merah'], jbiru: ['krom', 'biru'], jpink: ['krom', 'pink'], jhijau: ['krom', 'hijau'], jungu: ['krom', 'ungu'], pputih: ['krom_palang', 'putih'], pemas: ['krom_palang', 'emas'], ptitan: ['krom_palang', 'titan'] };
  const pelangi = () => `hsl(${G.t * 60 % 360} 100% 60%)`;
  function catUlang(model, id, hex, stiker) {
    if (id === 'makibao' && !STIKER[stiker]) stiker = 'makibao';
    const pola = STIKER[stiker], k = model + id + (pola ? stiker : ''); if (warnaJadi[k]) return warnaJadi[k]; { const a = Object.keys(warnaJadi); if (a.length > 40) delete warnaJadi[a[0]]; } const lawan = luma(rgb(hex)) > 165 ? [28, 28, 36] : [250, 250, 252]; const g = img[model], v = document.createElement('canvas'); v.width = g.width; v.height = g.height; const q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(g, 0, 0); const d = q.getImageData(0, 0, v.width, v.height), p = d.data, n = parseInt(hex.slice(1), 16), W3 = [n >> 16, n >> 8 & 255, n & 255];
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const r = p[i], m = Math.min(p[i + 1], p[i + 2]), x = Math.max(p[i + 1], p[i + 2]), a = Math.min(1, Math.max(0, (r - x) / 70)), px = i / 4 % v.width, py = i / 4 / v.width | 0, tenun = id === 'karbon' ? ((px + py >> 3) + (px - py + 4096 >> 3)) % 2 ? 1.35 : .8 : 1; if (a > 0) { const W4 = pola && pola(px / v.width, py / v.height, lawan) || W3; for (let j = 0; j < 3; j++) p[i + j] = p[i + j] * (1 - a) + Math.min(255, (m * .7 + W4[j] * (r - m) / 215) * tenun) * a; } }
    q.putImageData(d, 0, 0); return warnaJadi[k] = v;
  }
  // Titik shock dan baut khusus untuk foto Gemini.
  const FOTO = {
    bebek: { shock: [[-109, -108], [-122, -64], 15], baut: [[-120, -125], [-155, -145], [-55, -110], [-30, -80], [-10, -52], [-30, -45], [17, -50], [85, -150], [70, -110], [115, -122]] },
    matic: { shock: [[-107, -117], [-121, -74], 14], baut: [[-130, -155], [-80, -130], [-50, -105], [-25, -70], [10, -38], [50, -38], [55, -110], [100, -170], [130, -115], [-40, -50]] },
    maxi: { shock: [[-125, -112], [-136, -62], 15], baut: [[-150, -153], [-110, -137], [-62, -120], [-18, -100], [38, -106], [84, -160], [110, -128], [-34, -50], [22, -34], [60, -48]] },
    sport: { shock: [[-42, -114], [-59, -74], 13], baut: [[-155, -158], [-105, -135], [-65, -95], [-35, -110], [15, -130], [45, -150], [10, -55], [-15, -70], [115, -155], [125, -110]] },
  };
  Object.assign(FOTO, {
    mungil: { shock: [[-106, -111], [-119, -69], 13], baut: [[-150, -157], [-100, -128], [-60, -110], [-26, -94], [-46, -57], [51, -37], [66, -62], [88, -172], [106, -156], [146, -103]] },
    retro: { shock: [[-110, -104], [-123, -68], 13], baut: [[-120, -147], [-60, -130], [-90, -111], [-38, -112], [-46, -62], [10, -44], [58, -48], [76, -172], [74, -105], [138, -106]] },
    touring: { shock: [[-124, -112], [-137, -66], 14], baut: [[-146, -160], [-101, -130], [-60, -121], [-20, -103], [46, -108], [47, -67], [108, -128], [95, -166], [70, -88], [150, -95]] },
    klasik: { shock: [[-107, -118], [-122, -66], 13], baut: [[-133, -124], [-91, -121], [-56, -93], [-60, -50], [-14, -69], [57, -137], [24, -43], [92, -117], [-32, -122], [138, -120]] },
    super: { shock: [[-45, -99], [-60, -61], 14], baut: [[-158, -157], [-110, -135], [-60, -114], [-4, -91], [-32, -53], [40, -124], [90, -134], [106, -161], [121, -82], [16, -112]] },
  });
  // Ujung setang (tangan joki) dan lampu depan di foto.
  const TANGAN = { bebek: [46, -209], matic: [46, -204], maxi: [30, -195], sport: [64, -182], mungil: [44, -193], retro: [44, -192], touring: [36, -185], klasik: [40, -195], super: [40, -193] }, LAMPU = { bebek: [104, -196], matic: [106, -150], maxi: [118, -156], sport: [112, -180], mungil: [79, -195], retro: [84, -198], touring: [126, -146], klasik: [78, -190], super: [82, -193] };
  const DUDUK = { mungil: -153, retro: -154, touring: -152, klasik: -148, super: -153 }, PIPA = { klasik: [[30, -28], [-10, -26], [-52, -34]], super: [[46, -60], [50, -42], [34, -24], [-52, -34]] };
  function koil(c, [a, b, l], w) {
    const n = 7, t = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2, p = Math.hypot(b[0] - a[0], b[1] - a[1]); c.save(); c.translate(...a); c.rotate(t);
    const g = c.createLinearGradient(-l / 2, 0, l / 2, 0); g.addColorStop(0, terang(w, -.55)); g.addColorStop(.35, terang(w, .55)); g.addColorStop(1, terang(w, -.45)); kotak(c, -l * .22, -3, l * .44, p + 6, 2, '#8d929c'); for (let i = 0; i < n; i++) { const y = p * (i + .2) / n; garis(c, [[-l / 2, y + 2.6], [l / 2, y - .6]], p / n * .66, '#17161c'); garis(c, [[-l / 2, y + 2.4], [l / 2, y - .8]], p / n * .46, g); } c.restore();
  }
  const pipaFoto = (c, t, l, w) => { garis(c, t, l, '#1d1b22'); garis(c, t, l - 2, terang(w, -.35)); garis(c, t.map(([x, y]) => [x, y - l * .14]), l * .34, terang(w, .35)); };
  function motor(c, m, x, y, s, o = {}) {
    const model = BENTUK[m.model] && (!DASAR[m.model] || img['motor_' + m.model]) ? m.model : DASAR[m.model] || 'bebek', dasar = DASAR[model] || model, B = BENTUK[model], cat = L.ambil('cat', m.cat).hex, tua = terang(cat, -.35), muda = terang(cat, .45), rendah = m.shock === 'ceper' ? 12 : 0, p = o.putar || 0, ink = '#1d1b22', servis = m.servis && img['servis' + m.servis];
    c.save(); c.translate(x, y); c.scale(s, s);
    if (m.kolong && m.kolong !== 'std') { const w = m.kolong === 'pelangi' ? pelangi() : WARNA[m.kolong]; c.save(); c.globalCompositeOperation = 'lighter'; c.scale(1, .2); for (const [r, a] of [[235, .55], [150, .7]]) { const q = c.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, w); q.addColorStop(1, 'transparent'); c.globalAlpha = a; c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); } c.restore(); }
    if (!o.tanpaBayang) bulat(c, 0, 3, 185, 10, '#00000055');
    if (servis) { const w = 372; c.drawImage(servis, -w / 2, -w * servis.height / servis.width, w, w * servis.height / servis.width); if (o.joki) { if (o.kurir) kotakKurir(c, o.kurir > 1); { if (o.bonceng) joki(c, o.bonceng, [-14, -222], -168, -132); joki(c, o.joki, [40, -203]); } } return c.restore(); }
    c.rotate(o.miring || 0);
    // Matic standar beroda kecil; begitu velgnya diganti langsung pakai ring 17 seperti Thailook asli.
    const cvt = dasar === 'matic' || dasar === 'maxi', R = cvt && m.velg === 'std' ? 41 : 50, hy = -R, foto = img['motor_' + model], pas = foto && window.ASET_POSISI && ASET_POSISI['motor_' + model];
    if (R < 50) c.translate(0, 8);
    c.save(); if (R < 50) c.translate(0, -8);
    roda(c, -128, hy, m, p, false, R); roda(c, 128, hy, m, p, true, R); c.restore();
    c.save(); c.translate(0, rendah); const py = hy - rendah - (R < 50 ? 8 : 0);
    const pr = m.shock === 'std' ? '#6d7079' : m.shock === 'ceper' ? PINK : WARNA[{ tabung: 'emas', sultan: 'krom' }[m.shock] || m.shock] || '#f0b323', shock = () => { garis(c, [[-112, py - 6], [-92, -122]], 5, '#c9ced8'); for (let i = 0; i < 6; i++) garis(c, [[-115 + i * 3.6, -70 - i * 9], [-101 + i * 3.6, -72 - i * 9]], 4, pr); if (m.shock === 'tabung') kotak(c, -118, -126, 11, 30, 5, '#f0b323'); };
    const kn = { std: '#5a5d66', krom: '#eef2f8', titan: '#4d7dff' }[m.knalpot] || WARNA[m.knalpot] || '#5a5d66', pipa = m.knalpot === 'std' ? '#5a5d66' : '#cfd5de';
    const knalpot = () => {
      if (pas) { if (dasar === 'bebek') pipaFoto(c, PIPA[model] || [[56, -56], [56, -36], [36, -29], [-52, -34]], 8, pipa); else if (cvt) pipaFoto(c, [[-26, -36], [-52, -35]], 8, pipa); else { pipaFoto(c, [[50, -78], [54, -56], [34, -31], [-2, -28]], 11, pipa); pipaFoto(c, [[-2, -28], [-52, -35]], 8, pipa); } }
      else if (model === 'bebek') garis(c, [[60, -54], [58, -34], [34, -30], [-52, -32]], 7, pipa); else if (cvt) garis(c, [[-14, -46], [-24, -34], [-52, -34]], 7, pipa); else { garis(c, [[40, -92], [54, -62], [36, -32]], 8, pipa); garis(c, [[36, -32], [-2, -28]], 17, pipa); garis(c, [[-2, -28], [-52, -34]], 9, pipa); }
      const f = img['knalpot_' + m.knalpot] || (WARNA[m.knalpot] && warnai(m.knalpot === 'ungu' ? 'knalpot_titan' : 'knalpot_krom', WARNA[m.knalpot])); if (f) { c.save(); c.translate(-50, -36); c.rotate(m.knalpot === 'std' ? .12 : .42); const w = 124; c.drawImage(f, -w, -w * f.height / f.width / 2, w, w * f.height / f.width); c.restore(); return; }
      if (m.knalpot === 'std') { garis(c, [[-52, -34], [-150, -48]], 17, kn); garis(c, [[-66, -40], [-140, -51]], 4, '#8b8e98'); }
      else { garis(c, [[-52, -34], [-92, -50]], 10, '#cfd5de'); garis(c, [[-92, -51], [-164, -82]], 21, ink); garis(c, [[-92, -51], [-164, -82]], 18, kn); garis(c, [[-94, -57], [-160, -86]], 4, '#ffffffa0'); if (m.knalpot === 'titan') { garis(c, [[-92, -51], [-108, -58]], 18, '#d060ff'); garis(c, [[-158, -79], [-164, -82]], 18, '#ffb347'); } bulat(c, -170, -85, 5, 8, ink); }
    };
    if (pas) {
      const z = 256 / (pas.depan[0] - pas.belakang[0]); c.save(); c.translate(-128, -50); c.rotate(-Math.atan2(pas.depan[1] - pas.belakang[1], pas.depan[0] - pas.belakang[0])); c.scale(z, z); c.drawImage(catUlang('motor_' + model, m.cat, cat, m.stiker), -pas.belakang[0], -pas.belakang[1]); c.restore(); if (m.shock !== 'std') { koil(c, FOTO[model].shock, pr); if (m.shock === 'sultan') { const [a, , l] = FOTO[model].shock; for (const x of [-1, 1]) { kotak(c, a[0] + x * (l * .9) - 4.5, a[1] - 2, 9, 26, 4, '#1d1b22'); kotak(c, a[0] + x * (l * .9) - 3.2, a[1] - .7, 6.4, 23.4, 3, '#dfe6f0'); } } } knalpot();
    } else {
      garis(c, [[128, py], [92, -165]], 9, m.shock === 'tabung' ? '#f0b323' : '#aeb4bf'); garis(c, [[108, -112], [92, -165]], 12, '#4a4c55');
      if (!cvt) garis(c, [[-128, py], [-38, -62]], 9, '#4a4c55'); if (model === 'sport') garis(c, [[-92, -118], [-84, -150]], 8, '#4a4c55'); shock();
      if (model === 'bebek') {
        garis(c, [[86, -160], [44, -92], [-60, -86]], 12, '#34343c'); kotak(c, -48, -84, 72, 44, 13, '#7c808b'); bulat(c, -22, -61, 19, 19, '#a4a9b4'); bulat(c, -22, -61, 11, 11, '#7c808b');
        c.save(); c.translate(24, -66); for (let i = 0; i < 6; i++) kotak(c, i * 7, -16 + (i > 4 ? 3 : 0), 4.5, 32, 2, m.mesin === 'std' ? '#969ba6' : i % 2 ? '#d7dce5' : PINK); c.restore();
        if (m.mesin !== 'std') { garis(c, [[36, -86], [22, -102], [6, -100]], 7, '#d7dce5'); if (m.mesin === 'balap') { bulat(c, 0, -100, 9, 9, '#f0b323'); bulat(c, -3, -100, 5, 6, '#6b4a10'); } }
        knalpot();
      } else if (cvt) {
        knalpot(); jalur(c, `M-10,-78 L-24,-44 L-118,${py + 14} C-146,${py + 12} -146,${py - 16} -120,${py - 18} L-60,-82 Z`, '#7c808b', ink, 2.5); bulat(c, -120, py - 1, 14, 14, m.mesin === 'std' ? '#a4a9b4' : PINK); bulat(c, -44, -60, 13, 13, m.mesin === 'std' ? '#a4a9b4' : BIRU); for (let i = 0; i < 4; i++) garis(c, [[-66 - i * 10, -66 + i], [-62 - i * 10, -50 + i]], 3, '#5a5d66');
      } else {
        kotak(c, -44, -84, 74, 50, 12, '#7c808b'); bulat(c, -20, -58, 18, 18, m.mesin === 'std' ? '#a4a9b4' : PINK); c.save(); c.translate(30, -96); c.rotate(.2); for (let i = 0; i < 6; i++) kotak(c, -20, i * 7 - 16, 38, 4.5, 2, m.mesin === 'std' ? '#a4a9b4' : i % 2 ? '#d7dce5' : PINK); c.restore();
        garis(c, [[88, -158], [-8, -112], [-44, -72]], 17, ink); garis(c, [[88, -158], [-8, -112], [-44, -72]], 13, '#c3c9d4'); garis(c, [[84, -160], [-8, -116]], 3, '#ffffffb0'); knalpot();
      }
      const g = c.createLinearGradient(0, -190, 0, -55); g.addColorStop(0, muda); g.addColorStop(.35, cat); g.addColorStop(1, tua);
      const klip = new Path2D(B.bodi); jalur(c, B.bodi, g, ink, 3);
      c.save(); c.clip(klip); if (m.cat === 'karbon') { c.strokeStyle = '#5f6370'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 36; i++) for (let j = 0; j < 17; j++) { const a = -195 + i * 9.5 + (j % 2) * 4.75, b = -215 + j * 10; c.moveTo(a, b - 5); c.lineTo(a + 4.75, b - 2); c.lineTo(a + 4.75, b + 3); c.lineTo(a, b + 6); c.lineTo(a - 4.75, b + 3); c.lineTo(a - 4.75, b - 2); } c.stroke(); } else jalur(c, B.strip, '#ffffffcc');
      jalur(c, B.kilap, null, '#ffffff66', 6); jalur(c, B.aksen, null, PINK, 5);
      if (m.cat === 'ungu' || m.cat === 'putih') { c.globalAlpha = .35; const q = c.createLinearGradient(-170, 0, 110, 0); ['#ff6ad5', '#8ad7ff', '#fff', '#c58aff', '#8ad7ff'].forEach((w, i) => q.addColorStop(i / 4, w)); c.fillStyle = q; c.fillRect(-200, -230, 340, 90); } c.restore();
      jalur(c, B.jok, '#1a191f', ink, 2); jalur(c, B.jahit, null, PINK, 1.6); kotak(c, B.ekor[0], B.ekor[1], 14, 9, 3, '#ff3b3b');
      jalur(c, B.batok, model === 'sport' || model === 'maxi' ? '#8ad7ffaa' : g, ink, 3); jalur(c, B.lampu, '#fff6cf', ink, 2);
      c.save(); c.translate(128, py); c.scale(R / 50, R / 50); jalur(c, 'M-50,-22 C-40,-50 -10,-62 18,-55 C32,-51 42,-42 46,-32 C28,-46 -8,-50 -28,-30 Z', g, ink, 2.5); c.restore();
      c.save(); c.translate(...B.setang); if (m.setang === 'jepit') { garis(c, [[84, -206], [62, -206]], 6, '#d7dce5'); garis(c, [[64, -206], [42, -202]], 9, ink); garis(c, [[62, -200], [40, -192]], 3, PINK); }
      else { garis(c, [[88, -212], [74, -230], [58, -230]], 6, '#6d7079'); garis(c, [[60, -230], [40, -227]], 9, ink); garis(c, [[80, -226], [88, -250]], 3, ink); bulat(c, 90, -254, 11, 8, ink); } c.restore();
      tulis(c, 'MKB', ...B.tulisan, 15, '#fff', { miring: 1, tepi: ink });
    }
    if (m.baut !== 'std' && pas) FOTO[model].baut.forEach(([a, b], i) => { const w = m.baut !== 'pelangi' ? WARNA[m.baut] : ['#ff4f9f', '#48d8ff', '#ffd257', '#8d5bff', '#57e389'][i % 5]; bulat(c, a, b + .6, 3.7, 3.7, '#0009'); bulat(c, a, b, 3.1, 3.1, terang(w, -.25)); bulat(c, a - .5, b - .6, 2, 2, terang(w, .4)); bulat(c, a, b, 1, 1, '#17161c'); });
    else if (m.baut !== 'std') B.baut.forEach(([a, b], i) => { bulat(c, a, b, 4.6, 4.6, ink); bulat(c, a, b, 3.4, 3.4, m.baut !== 'pelangi' ? WARNA[m.baut] : ['#ff4f9f', '#48d8ff', '#ffd257', '#8d5bff', '#57e389'][i % 5]); });
    if (m.spion && m.spion !== 'std') { const [a, b] = TANGAN[model], w = WARNA[m.spion]; garis(c, [[a + 12, b + 2], [a + 6, b - 24]], 4.5, ink); garis(c, [[a + 12, b + 2], [a + 6, b - 24]], 2.5, terang(w, -.2)); bulat(c, a + 2, b - 33, 14, 12, ink); bulat(c, a + 2, b - 33, 12.3, 10.3, w); bulat(c, a + 1, b - 33, 9, 7.3, '#a9d6ee'); garis(c, [[a - 4, b - 31], [a + 2, b - 38]], 2, '#ffffffcc'); }
    if (m.lampu && m.lampu !== 'std') { const [a, b] = LAMPU[model], w = { putih: '#f2f7ff', kuning: '#ffd84a' }[m.lampu] || WARNA[m.lampu]; c.save(); c.globalCompositeOperation = 'lighter'; const q = c.createRadialGradient(a, b, 0, a, b, 34); q.addColorStop(0, '#fff'); q.addColorStop(.25, w); q.addColorStop(1, 'transparent'); c.globalAlpha = .9; c.fillStyle = q; c.beginPath(); c.arc(a, b, 34, 0, TAU); c.fill(); const s = c.createLinearGradient(a, 0, a + 190, 0); s.addColorStop(0, w); s.addColorStop(1, 'transparent'); c.globalAlpha = .26; c.fillStyle = s; c.beginPath(); c.moveTo(a, b - 5); c.lineTo(a + 190, b + 12); c.lineTo(a + 190, b + 96); c.lineTo(a, b + 7); c.fill(); c.restore(); }
    if (o.joki) { const h = m.setang === 'jepit' ? [54, -206] : [52, -228]; if (o.bonceng) { const d = (pas && DUDUK[model]) || -160; joki(c, o.bonceng, [-14, d - 58], d - 7, -132); } joki(c, o.joki, pas ? TANGAN[model] : [h[0] + B.setang[0], h[1] + B.setang[1]], pas ? DUDUK[model] : undefined); }
    c.restore(); c.restore();
  }
  // Boks antaran di jok belakang. penuh = ada paket di atasnya.
  function kotakKurir(c, penuh) {
    if (penuh) { kotak(c, -172, -262, 58, 34, 3, '#a9743f'); kotak(c, -170, -260, 54, 30, 2, '#cf9a5e'); kotak(c, -148, -260, 11, 30, 0, '#f3dcb0'); }
    const g = c.createLinearGradient(0, -230, 0, -162); g.addColorStop(0, '#ff9a45'); g.addColorStop(1, '#d95a0c'); kotak(c, -184, -230, 82, 70, 7, '#1d1b22'); kotak(c, -181.5, -227.5, 77, 65, 5, g); kotak(c, -181.5, -227.5, 77, 13, 5, '#ffb676'); garis(c, [[-181, -213], [-105, -213]], 2, '#1d1b2288'); tulis(c, 'KURIR', -143, -184, 23, '#fff', { miring: 1 });
  }
  function joki(c, w, h, sy = -160, sx = -80) {
    const pos = (window.ASET_POSISI || {}).joki;
    if (img.joki && pos) { // Foto dipasang lewat dua titik: pinggul di jok, tangan di setang.
      const [ax, ay] = pos.pinggul, [bx, by] = pos.tangan, z = Math.hypot(h[0] - sx, h[1] - sy) / Math.hypot(bx - ax, by - ay), t = Math.atan2(h[1] - sy, h[0] - sx) - Math.atan2(by - ay, bx - ax);
      c.save(); c.translate(sx, sy); c.rotate(t); c.scale(z, z); c.drawImage(catUlang('joki', w, w), -ax, -ay); return c.restore();
    }
    c.save(); c.translate(sx + 80, 0); h = [h[0] - sx - 80, h[1]];
    const kaki = '#23222b', tua = terang(w, -.45), sepatu = '#e9e9ee';
    const anggota = (t, l, a) => { garis(c, t, l + 3, '#0d0c11'); garis(c, t, l, terang(a, -.3)); garis(c, t.map(([x, y]) => [x - l * .12, y - l * .16]), l * .55, a); };
    anggota([[-54, -152], [6, -142], [2, -98]], 21, kaki); anggota([[0, -90], [18, -88]], 10, sepatu);
    // badan condong ke depan
    const g = c.createLinearGradient(-60, -210, 0, -150); g.addColorStop(0, terang(w, .15)); g.addColorStop(1, tua); jalur(c, 'M-80,-158 C-78,-184 -44,-222 -10,-226 C10,-226 16,-212 8,-200 C-6,-184 -22,-164 -34,-146 C-52,-138 -76,-142 -80,-158 Z', g, '#0d0c11', 2.5); jalur(c, 'M-66,-172 C-48,-196 -28,-212 -6,-218', null, '#ffffff55', 3); jalur(c, 'M-60,-148 C-44,-170 -26,-190 -4,-206', null, '#17161c', 5);
    anggota([[-6, -210], [16, -180], h], 13, w); bulat(c, h[0], h[1], 8, 7.5, '#0d0c11');
    const k = c.createRadialGradient(10, -254, 3, 20, -240, 30); k.addColorStop(0, terang(w, .6)); k.addColorStop(.4, w); k.addColorStop(1, tua); jalur(c, 'M-6,-238 C-8,-262 14,-272 32,-264 C46,-258 50,-246 48,-232 C46,-220 34,-214 18,-214 C2,-214 -6,-224 -6,-238 Z', k, '#0d0c11', 2.5); jalur(c, 'M22,-252 C34,-254 44,-252 48,-246 L47,-233 C38,-230 28,-231 22,-235 Z', '#14141c', '#0d0c11', 1.5); jalur(c, 'M27,-249 L42,-247', null, '#8ad7ff', 2.5); jalur(c, 'M-4,-240 C6,-244 14,-244 21,-243', null, '#fff', 3); c.restore();
  }

  // ---------- tokoh ----------
  const ORANG = {
    kamu: { baju: '#17161c', celana: '#2d3450', kulit: '#b87848', rambut: '#1b120d', logo: 1, topi: PINK },
    p1: { baju: '#ffb800', celana: '#4b5a78', kulit: '#c98a58', rambut: '#22150e' }, p2: { baju: '#2f9e6b', celana: '#3a3440', kulit: '#a86d42', rambut: '#555', kumis: 1, peci: 1 },
    p3: { baju: '#8d5bff', celana: '#22212a', kulit: '#d29a68', hijab: '#f4a7c5' }, p4: { baju: '#f2f2f2', celana: '#4a5a86', kulit: '#9c6238', rambut: '#15100c' },
    polisi: { baju: '#8b6f47', celana: '#54432b', kulit: '#b07646', rambut: '#1b120d', kumis: 1, pet: 1 }, rival: { baju: '#e2452f', celana: '#17161c', kulit: '#c98a58', rambut: '#f0c23a', sinis: 1 },
    laras: { baju: '#ff86b8', celana: '#3a4468', kulit: '#dca577', rambut: '#2a1710', panjang: 1 }, arif: { baju: '#5a7d8f', celana: '#34323e', kulit: '#b07646', rambut: '#6b6660', kumis: 1, skala: .78 }, kamu_nikah: { baju: '#17161c', celana: '#17161c', kulit: '#b87848', rambut: '#1b120d', peci: 1 }, laras_nikah: { baju: '#fff3ee', celana: '#fff3ee', kulit: '#dca577', rambut: '#2a1710', panjang: 1 },
  };
  // o.jalan = jarak yang sudah ditempuh (kaki melangkah), o.arah = -1 menghadap kiri, o.bicara / o.kerja = gerak badan.
  // Kaki digambar per irisan tipis yang digeser makin jauh ke bawah, jadi melengkung mulus tanpa sambungan.
  const URUT = { kamu: 0, rival: 1, polisi: 2, p1: 3, p2: 4, p3: 5, p4: 6 };
  function badan(c, id, g, t, o) {
    const z = t / g.height, j = o.jalan != null, w = G.t + (URUT[id] || 0) * 1.7, [kx, ky] = (window.ASET_POSISI?.[id] || {}).kaki || [g.width / 2, g.height * .56], ph = j ? o.jalan / t * 8.5 : 0;
    if (j && id === 'kamu' && img.jalan1) { const n = 'jalan' + (1 + (Math.floor(o.jalan / t * 4.2) % 4 + 4) % 4), f = img[n] || img.jalan1, q = window.ASET_POSISI?.[img[n] ? n : 'jalan1'] || { sumbu: f.width / 2, tinggi: 1 }, h = t * q.tinggi, k = h / f.height; c.scale(o.arah || 1, 1); return c.drawImage(f, -q.sumbu * k, -h, f.width * k, h); }
    c.scale((o.arah || 1) * (j ? .92 : 1), 1); c.translate(-g.width * z / 2, -t); c.scale(z, z);
    const napas = j ? 0 : Math.sin(w * 2.1) * .006 + (o.bicara ? Math.abs(Math.sin(w * 7)) * .012 : 0) + (o.kerja ? Math.sin(w * 11) * .012 : 0), naik = j ? Math.abs(Math.cos(ph)) * g.height * .013 : 0, kaki = g.height - ky, N = 84;
    if (j) for (const s of [Math.sin(ph) > 0 ? 1 : -1, Math.sin(ph) > 0 ? -1 : 1]) {
      const a = Math.sin(ph) * s, angkat = Math.max(0, Math.cos(ph) * s) * g.height * .05, x0 = s < 0 ? 0 : kx, l = s < 0 ? kx : g.width - kx;
      for (let i = 0; i < N; i++) { const u = i / N, sy = ky + kaki * u, h = kaki / N; c.drawImage(g, x0, sy, l, Math.min(h + 1, g.height - sy), x0 + (a * g.height * .1 - s * g.width * .11) * Math.pow(u, 1.1), sy - angkat * u * u - naik * (1 - u), l, h + 1.6); }
    } else c.drawImage(g, 0, ky, g.width, g.height - ky, 0, ky, g.width, g.height - ky);
    c.translate(kx, ky - naik); c.rotate(j ? .035 + Math.sin(ph * 2) * .008 : (o.kerja ? .1 + Math.sin(w * 11) * .03 : Math.sin(w * 1.1) * .004)); c.scale(1, 1 + napas); c.drawImage(g, 0, 0, g.width, ky + 1, -kx, -ky, g.width, ky + 1);
  }
  function orang(c, id, x, y, t, gerak = {}) {
    const o = ORANG[id], g = img[id]; if (g && o?.skala) t *= o.skala; c.save(); c.translate(x, y); bulat(c, 0, 0, t * .2, t * .035, '#00000050'); if (gerak.lompat) c.translate(0, -gerak.lompat); if (gerak.gelisah) { const q = G.t * (gerak.gelisah > 1 ? 13 : 7) + x; c.rotate(Math.sin(q) * .016 * gerak.gelisah); c.translate(0, -Math.abs(Math.sin(q)) * 2.5 * gerak.gelisah); }
    if (g) { badan(c, id, g, t, gerak); c.restore(); return; }
    if (HALUS[id]) { halus(c, id, t, gerak); c.restore(); return; }
    if (o.roda) { const z = t / 100; for (const q of [-19, 19]) { bulat(c, q * z, -19 * z, 7 * z, 19 * z, '#17161c'); bulat(c, q * z, -19 * z, 4 * z, 15 * z, '#aab2bd'); } kotak(c, -17 * z, -62 * z, 34 * z, 42 * z, 4 * z, '#2b3a5a'); }
    if (o.panjang) { const z = t / 100; kotak(c, -19 * z, -92 * z, 38 * z, 44 * z, 15 * z, o.rambut); }
    if (gerak.jalan != null) c.rotate(Math.sin(gerak.jalan / t * 8.5) * .04); c.scale(gerak.arah || 1, 1);
    c.scale(t / 100, t / 100); const S = o.kulit;
    kotak(c, -13, -38, 11.5, 35, 4, o.celana); kotak(c, 1.5, -38, 11.5, 35, 4, o.celana); kotak(c, -16, -5, 15, 6, 3, '#f2f2f5'); kotak(c, 1, -5, 15, 6, 3, '#f2f2f5');
    garis(c, [[-14, -60], [-22, -46], [-19, -33]], 8, S); garis(c, [[14, -60], [22, -46], [19, -33]], 8, S); garis(c, [[-14, -61], [-19, -52]], 11, o.baju); garis(c, [[14, -61], [19, -52]], 11, o.baju);
    kotak(c, -15.5, -67, 31, 33, 8, o.baju); if (o.logo) { garis(c, [[-9, -53], [9, -53]], 4, PINK); garis(c, [[-6, -47], [7, -47]], 2.5, BIRU); } if (o.pet) { bulat(c, -8, -55, 3, 3.5, '#ffd257'); garis(c, [[-14, -37], [14, -37]], 4, '#17161c'); }
    const k = -82; if (o.hijab) { bulat(c, 0, k, 20, 21, o.hijab); jalur(c, 'M-18,-76 L18,-76 L13,-55 L-13,-55 Z', o.hijab); bulat(c, 0, k + 1, 14, 15, S); }
    else { bulat(c, -16, k + 1, 4, 5, S); bulat(c, 16, k + 1, 4, 5, S); bulat(c, 0, k, 16.5, 17, S); c.fillStyle = o.rambut; c.beginPath(); c.arc(0, k, 17.3, Math.PI * 1.02, -.06); c.quadraticCurveTo(6, k - 11, 0, k - 7); c.quadraticCurveTo(-9, k - 12, -17, k); c.fill(); }
    if (o.peci) kotak(c, -14, k - 23, 28, 14, 4, '#17161c'); if (o.topi) { c.fillStyle = o.topi; c.beginPath(); c.arc(0, k - 5, 17, Math.PI, 0); c.fill(); kotak(c, -4, k - 8, 25, 5, 2, terang(o.topi, -.25)); }
    if (o.pet) { kotak(c, -18, k - 22, 36, 11, 5, '#54432b'); kotak(c, -16, k - 13, 32, 5, 2, '#17161c'); bulat(c, 0, k - 16, 3, 3, '#ffd257'); }
    for (const q of [-6, 6]) { bulat(c, q, k + 1, 3.6, 4.3, '#fff'); bulat(c, q + .6, k + 1.6, 2, 2.4, '#1c120d'); }
    if (o.sinis) { garis(c, [[-10, k - 7], [-3, k - 4]], 2, '#17161c'); garis(c, [[10, k - 7], [3, k - 4]], 2, '#17161c'); }
    if (o.kumis) bulat(c, 0, k + 8, 7, 2.4, '#33302f'); else garis(c, o.sinis ? [[-3, k + 9], [5, k + 7]] : [[-4, k + 8], [0, k + 10], [4, k + 8]], 1.8, '#5b2a1a');
    c.restore();
  }

  // ---------- latar, digambar sekali lalu disimpan ----------
  const simpan = {};
  function acak(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  // Papan nama bengkel: nama buatan pemain, satu atau dua baris, hurufnya mengecil sendiri kalau panjang.
  function plakat(nama, k = document.createElement('canvas')) {
    const P = k.width = 1024, T = k.height = 545, c = k.getContext('2d'), kata = nama.toUpperCase().split(' '), F = u => `italic 800 ${u}px "Barlow Condensed",Impact,sans-serif`; let baris = [kata.join(' ')];
    if (kata.length > 1 && nama.length > 7) { let b = 1e9; for (let i = 1; i < kata.length; i++) { const a = [kata.slice(0, i).join(' '), kata.slice(i).join(' ')], n = Math.max(a[0].length, a[1].length); if (n < b) { b = n; baris = a; } } }
    c.clearRect(0, 0, P, T); c.textAlign = 'center'; c.lineJoin = 'round'; const tinggi = baris.length > 1 ? 196 : 300; const U = baris.map(b => { c.font = F(100); return Math.min(tinggi / .72, 88000 / c.measureText(b).width); });
    const l = baris.map((b, i) => [b, U[i], i || baris.length < 2 ? ['#ffffff', '#cfd4e0'] : ['#ff5bb4', PINK]]); if (baris.length < 2) l[0][2] = ['#ff5bb4', PINK]; const jumlah = l.reduce((a, q) => a + q[1] * .72, 0) + (l.length - 1) * 34; let y = 215 - jumlah / 2; for (const q of l) { y += q[1] * .72; q.push(y); y += 34; } l.push(['SERVIS & MODIF MOTOR', 74, [BIRU, BIRU], 512]);
    c.translate(P / 2, T / 2); c.rotate(-.035); c.translate(-P / 2, -T / 2); for (const [w, z] of [['#ffffff', 40], [HITAM, 26]]) for (const [b, u, , t] of l) { c.font = F(u); c.strokeStyle = w; c.lineWidth = Math.min(z, u * .4); c.strokeText(b, P / 2, t); }
    for (const [b, u, [a, z], t] of l) { const g = c.createLinearGradient(0, t - u * .72, 0, t); g.addColorStop(0, a); g.addColorStop(.5, a); g.addColorStop(.52, z); g.addColorStop(1, z); c.font = F(u); c.fillStyle = g; c.fillText(b, P / 2, t); } return k;
  }
  let papanKini = null, papanKunci = ''; // dibuat ulang kalau namanya diganti atau hurufnya baru selesai dimuat
  function tanda() { if (!G.nama) return img.logo; const k = G.nama + document.fonts?.check('italic 800 40px "Barlow Condensed"'); if (k !== papanKunci) { papanKunci = k; papanKini = plakat(G.nama); } return papanKini; }
  function logo(c, x, y, w, miring = 0) { const g = tanda(); if (g) w = Math.min(w, w * .56 * g.width / g.height); c.save(); c.translate(x, y); c.rotate(miring); if (g) c.drawImage(g, -w / 2, -w * g.height / g.width / 2, w, w * g.height / g.width); else tulis(c, 'BOS BENGKEL', 0, 10, w / 7, PINK, { miring: 1 }); c.restore(); }
  const LUKIS = {
    ruang(c, malam) {
      // langit, pohon, rumah tetangga
      let g = c.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, malam ? '#0d0b1e' : '#4fb3e8'); g.addColorStop(1, malam ? '#3a2358' : '#d9f1f5'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const r = acak(9), daun = malam ? ['#14263a', '#1a3044', '#101f30'] : ['#3f9a4c', '#55b257', '#2f8142'];
      for (let i = 0; i < 46; i++) { const x = i < 23 ? r() * 270 : 1010 + r() * 270; bulat(c, x, 230 + r() * 210, 34 + r() * 34, 30 + r() * 28, daun[i % 3]); }
      for (const x of [40, 1100]) { kotak(c, x, 300, 150, 170, 3, malam ? '#2a2440' : '#f0dcb4'); jalur(c, `M${x - 22},304 L${x + 20},244 L${x + 130},244 L${x + 172},304 Z`, malam ? '#3a2138' : '#c4552f'); kotak(c, x + 50, 345, 46, 46, 3, malam ? '#ffd98a' : '#9fd4e8'); }
      // bangunan bengkel
      const x0 = 236, x1 = 1044; kotak(c, x0, 150, x1 - x0, 372, 4, malam ? '#241f38' : '#4d5b76'); kotak(c, x0 + 22, 214, x1 - x0 - 44, 308, 2, malam ? '#332a4a' : '#7488a3');
      c.fillStyle = malam ? '#ffffff08' : '#ffffff16'; for (let y = 214; y < 470; y += 24) for (let x = x0 + 22 + (y / 24 | 0) % 2 * 28; x < x1 - 70; x += 56) c.fillRect(x, y, 53, 21);
      c.fillStyle = PINK; c.fillRect(x0 + 22, 438, x1 - x0 - 44, 11); c.fillStyle = BIRU; c.fillRect(x0 + 22, 453, x1 - x0 - 44, 5);
      // atap bergaris
      for (let i = 0; i < 17; i++) { const a = x0 - 24 + i * 50.4; jalur(c, `M${a + 12},138 L${a + 60},138 L${a + 52},212 Q${a + 26},236 ${a},212 Z`, i % 2 ? '#fff' : PINK); } c.fillStyle = '#00000028'; c.fillRect(x0 - 24, 138, x1 - x0 + 48, 10);
      kotak(c, 480, 6, 320, 178, 16, HITAM); logo(c, 640, 95, 292);
      // perkakas, rak oli, ban
      kotak(c, 330, 268, 168, 124, 5, malam ? '#473a34' : '#a9805a'); for (let i = 0; i < 6; i++) { const x = 352 + i * 22, l = 36 + i * 6; garis(c, [[x, 292], [x, 292 + l]], 5, '#d7dce5'); bulat(c, x, 290, 7, 7, '#d7dce5'); bulat(c, x, 288, 3.4, 4, '#6d5a48'); } garis(c, [[482, 292], [482, 316]], 5, '#d7dce5'); garis(c, [[482, 318], [482, 356]], 10, PINK);
      const w = [PINK, BIRU, '#ffb800', '#f2f2f5', '#17161c']; for (let q = 0; q < 2; q++) { kotak(c, 770, 296 + q * 72, 200, 9, 2, '#2b2a33'); for (let i = 0; i < 8; i++) { const x = 780 + i * 23, y = 296 + q * 72; kotak(c, x, y - 34, 18, 34, 3, w[(i * 2 + q) % 5]); kotak(c, x + 4, y - 41, 7, 8, 2, '#17161c'); kotak(c, x + 2, y - 22, 14, 11, 1, '#ffffffb0'); } }
      for (const [x, n] of [[262, 5], [958, 4]]) for (let i = 0; i < n; i++) { kotak(c, x, 488 - i * 21, 66, 20, 9, '#1b1a20'); c.fillStyle = '#3a3943'; for (let j = 0; j < 6; j++) c.fillRect(x + 7 + j * 9, 491 - i * 21, 4, 14); }
      // lantai bengkel, trotoar, jalan
      jalur(c, 'M236,500 L1044,500 L1120,606 L160,606 Z', malam ? '#3b3452' : '#aab2bd'); c.strokeStyle = '#00000018'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 14; i++) { c.moveTo(236 + i * 57.7, 500); c.lineTo(160 + i * 68.6, 606); } c.moveTo(212, 532); c.lineTo(1068, 532); c.moveTo(188, 566); c.lineTo(1092, 566); c.stroke();
      c.fillStyle = malam ? '#2c2740' : '#c9b9a0'; c.fillRect(0, 604, W, 34); for (let i = 0; i < 27; i++) kotak(c, i * 48, 632, 48, 12, 0, i % 2 ? '#fff' : '#26242e'); if (!malam) jalur(c, 'M0,470 L250,470 L160,606 L0,606 Z M1280,470 L1030,470 L1120,606 L1280,606 Z', '#7fb45a'); else jalur(c, 'M0,470 L250,470 L160,606 L0,606 Z M1280,470 L1030,470 L1120,606 L1280,606 Z', '#16283a');
      c.fillStyle = malam ? '#1a1824' : '#555966'; c.fillRect(0, 644, W, 76); c.fillStyle = '#ffffff66'; for (let i = 0; i < 8; i++) c.fillRect(i * 175 + 20, 690, 95, 6);
      if (malam) { g = c.createRadialGradient(640, 260, 30, 640, 420, 480); g.addColorStop(0, '#ffdca058'); g.addColorStop(1, '#ffdca000'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.shadowColor = BIRU; c.shadowBlur = 26; garis(c, [[400, 246], [880, 246]], 5, '#dff7ff'); c.shadowBlur = 0; }
    },
    bengkel(c) { this.ruang(c, false); }, garasi(c) { this.ruang(c, true); },
    kontes(c) {
      const g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, '#1d1036'); g.addColorStop(1, '#7a1a6c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) { const x = 100 + i * 180, w = i % 2 ? BIRU : PINK; c.save(); c.translate(x, 40); c.rotate((i - 3) * .13); const q = c.createLinearGradient(0, 0, 0, 440); q.addColorStop(0, w + '88'); q.addColorStop(1, w + '00'); c.fillStyle = q; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(80, 440); c.lineTo(-80, 440); c.fill(); c.restore(); kotak(c, x - 13, 26, 26, 22, 4, '#111'); }
      garis(c, [[-5, 32], [1285, 32]], 7, '#4a4658'); const r = acak(5); for (let b = 0; b < 4; b++) for (let i = -1; i < 43; i++) { const x = i * 31 + b * 14 + r() * 9, y = 290 + b * 20, w = terang('#3a1c4a', b * .06); bulat(c, x, y, 11, 12, w); kotak(c, x - 14, y + 9, 28, 40, 9, w); if (r() < .16) kotak(c, x + 6, y - 30, 9, 15, 2, '#dff7ff'); }
      c.fillStyle = '#17131f'; c.fillRect(0, 384, W, H); jalur(c, 'M130,384 L1150,384 L1240,480 L40,480 Z', '#33294b'); c.fillStyle = PINK; c.fillRect(40, 480, 1200, 6); c.fillStyle = '#211a2f'; c.fillRect(40, 486, 1200, 60); logo(c, 640, 150, 250);
    },
    kota(c) {
      const g = c.createLinearGradient(0, 0, 0, 400); g.addColorStop(0, '#0b0a18'); g.addColorStop(1, '#3d2468'); c.fillStyle = g; c.fillRect(0, 0, W, H); const r = acak(11);
      for (let i = 0; i < 80; i++) bulat(c, r() * W, r() * 200, 1.2, 1.2, '#ffffff90'); for (let i = 0; i < 20; i++) { const h = 80 + r() * 180, x = i * 64; c.fillStyle = i % 2 ? '#17132b' : '#1e1838'; c.fillRect(x, 385 - h, 65, h); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 26 - 1; b++) if (r() < .4) { c.fillStyle = r() < .5 ? '#ffd98a' : '#8ad7ff'; c.fillRect(x + 10 + a * 17, 395 - h + b * 26, 9, 12); } }
      c.fillStyle = '#3a3748'; c.fillRect(0, 380, W, 20); c.fillStyle = '#23212c'; c.fillRect(0, 398, W, H);
    },
  };
  // Jalan pegunungan pagi hari, dipakai sampai ada gambar Gemini sunmori.
  LUKIS.sunmori = c => {
    let g = c.createLinearGradient(0, 0, 0, 380); g.addColorStop(0, '#3f8fd0'); g.addColorStop(.55, '#a9d6ea'); g.addColorStop(1, '#ffe2b4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(W, 200, 8, W, 200, 330); /* di tepi ubin, jadi satu matahari utuh setelah dicerminkan */ g.addColorStop(0, '#fffdf0'); g.addColorStop(.12, '#fff2c4d0'); g.addColorStop(1, '#ffe2a000'); c.fillStyle = g; c.fillRect(0, 0, W, 420);
    const r = acak(21), awan = (x, y, s) => { for (let i = 0; i < 9; i++) bulat(c, x + (i - 4) * 17 * s, y + r() * 8, (16 + r() * 22) * s, (6 + r() * 9) * s, '#ffffff66'); }; awan(250, 110, 1.4); awan(640, 70, 1); awan(1090, 120, 1.2);
    const gunung = (dasar, tinggi, kasar, a, b, benih) => { const q = acak(benih), n = 64, t = []; const f = [1, 2, 3, 5, 9].map(k => [k, q() * 6.28, q()]); for (let i = 0; i <= n; i++) { const u = i / n; t.push([u * W, dasar - tinggi * (.5 + f.reduce((s, [k, p, w]) => s + Math.cos(u * Math.PI * k) * Math.cos(p) * (.3 + w) / k * kasar, 0) * .42)]); } const h = c.createLinearGradient(0, dasar - tinggi, 0, dasar + 60); h.addColorStop(0, a); h.addColorStop(1, b); c.fillStyle = h; c.beginPath(); c.moveTo(0, H); for (const p of t) c.lineTo(...p); c.lineTo(W, H); c.fill(); return t; };
    gunung(330, 210, 1.2, '#7fa3c4', '#c9dbe0', 7); gunung(360, 150, 1, '#5d8f9c', '#a9cbb8', 31); const t = gunung(400, 110, .8, '#4d8a55', '#7cb068', 12);
    for (let i = 0; i < 70; i++) { const x = r() * W, p = t[Math.round(x / W * 64)][1], y = p + r() * 14, s = 7 + r() * 9; jalur(c, `M${x},${y - s * 2.6} L${x + s},${y + 3} L${x - s},${y + 3} Z`, ['#2f6b40', '#3b7a48', '#28603a'][i % 3]); }
    // kebun teh berbaris mengikuti lereng
    g = c.createLinearGradient(0, 330, 0, 400); g.addColorStop(0, '#6cae4d'); g.addColorStop(1, '#4b8a3b'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 352); c.quadraticCurveTo(640, 318, W, 352); c.lineTo(W, 410); c.lineTo(0, 410); c.fill();
    for (let b = 0; b < 5; b++) for (let i = -1; i < 60; i++) { const x = i * 22 + b * 9, u = x / W, y = 358 + b * 11 - Math.sin(u * Math.PI) * 17 * (1 - b / 6); bulat(c, x, y, 13, 6 + b * .7, b % 2 ? '#3f8037' : '#569a43'); bulat(c, x - 2, y - 2, 9, 3, '#86c25c88'); }
    c.fillStyle = '#8d8f87'; c.fillRect(0, 402, W, 14); g = c.createLinearGradient(0, 414, 0, H); g.addColorStop(0, '#6b6e74'); g.addColorStop(1, '#4b4e55'); c.fillStyle = g; c.fillRect(0, 414, W, H); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? '#ffffff0d' : '#00000014'; c.fillRect(r() * W, 416 + r() * 304, 3, 2); } c.fillStyle = '#f2ead0cc'; c.fillRect(0, 422, W, 4);
  };
  // ---------- tahap bangunan bengkel, dilukis di atas foto bengkel sampai fotonya sendiri ada ----------
  const TANAH = 'M265,515 L1018,515 L1225,586 L50,586 Z';
  function seng(c, x, y, w, h, r) {
    for (let i = 0; i < w; i += 13) { const g = c.createLinearGradient(x + i, 0, x + i + 13, 0); g.addColorStop(0, '#6f7378'); g.addColorStop(.45, '#b9bcbd'); g.addColorStop(1, '#74777b'); c.fillStyle = g; c.fillRect(x + i, y + (Math.floor(i / 91) % 2) * 5, Math.min(13, w - i), h - (Math.floor(i / 91) % 2) * 5); }
    for (let i = 0; i < w * h / 520; i++) { const px = x + r() * w, py = y + r() * h * .5; c.fillStyle = ['#8a4a2433', '#a35a2a40', '#6d371c33'][i % 3]; c.fillRect(px, py, 3 + r() * 9, Math.min(y + h - py, 12 + r() * 55)); }
    for (let i = 91; i < w; i += 91) garis(c, [[x + i, y], [x + i, y + h]], 2, '#3f3a3888');
  }
  function papan(c, x, y, w, h, r, tegak) { const n = 17; for (let i = 0; i < (tegak ? w : h); i += n) { c.fillStyle = ['#7a5a3c', '#6b4d32', '#84653f', '#725438'][r() * 4 | 0]; tegak ? c.fillRect(x + i, y, Math.min(n - 1, w - i), h) : c.fillRect(x, y + i, w, Math.min(n - 1, h - i)); } }
  function ruangTunggu(c, x, y, w, h, besar) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fdf3e2'); g.addColorStop(1, '#e8d3b4'); c.fillStyle = g; c.fillRect(x, y, w, h); c.fillStyle = '#c9a06b'; c.fillRect(x, y + h - 26, w, 26);
    kotak(c, x + 22, y + 26, 78, 46, 4, '#15141b'); kotak(c, x + 26, y + 30, 70, 38, 2, '#1c86d8'); kotak(c, x + 26, y + 54, 70, 14, 0, '#4cb05a'); // TV
    kotak(c, x + 124, y + 30, 40, 40, 3, '#3a2b20'); kotak(c, x + 128, y + 34, 32, 32, 1, PINK); // poster
    const sofa = (sx, sw) => { kotak(c, sx, y + h - 78, sw, 36, 9, '#d6086f'); kotak(c, sx - 8, y + h - 60, sw + 16, 28, 9, PINK); for (let i = 1; i < 3; i++) garis(c, [[sx + sw * i / 3, y + h - 74], [sx + sw * i / 3, y + h - 36]], 2, '#a8055688'); kotak(c, sx, y + h - 33, 8, 10, 2, '#26242e'); kotak(c, sx + sw - 8, y + h - 33, 8, 10, 2, '#26242e'); };
    sofa(x + 24, 104); if (besar) sofa(x + 160, 74); kotak(c, x + w - 40, y + h - 92, 24, 66, 3, '#f4f6fa'); kotak(c, x + w - 38, y + h - 118, 20, 28, 7, '#6fc6f0'); // dispenser
    bulat(c, x + w - 62, y + h - 60, 15, 24, '#3c8d4a'); bulat(c, x + w - 70, y + h - 72, 9, 16, '#54a85c'); kotak(c, x + w - 72, y + h - 40, 20, 18, 3, '#b5623a'); garis(c, [[x + w / 2, y], [x + w / 2, y + 12]], 2, '#26242e'); bulat(c, x + w / 2, y + 17, 16, 7, '#ffdf8f');
    c.fillStyle = '#bfe6ff2e'; c.fillRect(x, y, w, h); for (const u of [.12, .55]) { c.fillStyle = '#ffffff38'; c.beginPath(); c.moveTo(x + w * u + 34, y); c.lineTo(x + w * u + 62, y); c.lineTo(x + w * u + 12, y + h); c.lineTo(x + w * u - 16, y + h); c.fill(); }
    c.strokeStyle = '#2b2a36'; c.lineWidth = 5; c.strokeRect(x, y, w, h); garis(c, [[x + w * .68, y], [x + w * .68, y + h]], 4, '#2b2a36');
  }
  function lukisTahap(q, t, malam) {
    const k = document.createElement('canvas'); k.width = W * 1.5; k.height = H * 1.5; const c = k.getContext('2d'), r = acak(40 + t); c.scale(1.5, 1.5);
    const redup = (w, m = 'multiply') => { q.save(); q.globalCompositeOperation = m; q.fillStyle = w; q.fillRect(305, 292, 672, 224); q.restore(); }, lantai = (w, isi) => { c.save(); c.clip(new Path2D(TANAH)); c.fillStyle = w; c.fillRect(0, 510, W, 80); isi(); c.restore(); };
    const keramik = (w, garisnya) => lantai(w, () => { for (let i = -14; i <= 14; i++) garis(c, [[641 + i * 54, 515], [641 + i * 84, 586]], 1.5, garisnya); for (const y of [529, 545, 565]) garis(c, [[0, y], [W, y]], 1.5, garisnya); const g = c.createLinearGradient(0, 515, 0, 586); g.addColorStop(0, '#ffffff55'); g.addColorStop(1, '#ffffff00'); c.fillStyle = g; c.fillRect(0, 510, W, 80); });
    if (t === 1) {
      c.globalAlpha = .88; papan(c, 347, 292, 588, 190, r, true); c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const x = 380 + r() * 520, y = 310 + r() * 120; c.save(); c.translate(x, y); c.rotate(r() - .5); kotak(c, -26, -7, 52, 14, 1, '#a07a4e'); c.restore(); }
      papan(c, 262, 284, 46, 236, r, true); papan(c, 974, 284, 46, 236, r, true); seng(c, 258, 132, 768, 92, r);
      // terpal biru pudar yang melorot
      const g = c.createLinearGradient(0, 214, 0, 296); g.addColorStop(0, '#4c7fa8'); g.addColorStop(1, '#2f5b80'); c.fillStyle = g; c.beginPath(); c.moveTo(250, 212); c.lineTo(1034, 216); c.lineTo(1064, 280); for (let i = 8; i >= 0; i--) c.quadraticCurveTo(226 + i * 104 + 50, 306 + (i % 3) * 5, 226 + i * 104, 280 + (i % 2) * 6); c.fill();
      for (let i = 1; i < 9; i++) garis(c, [[250 + i * 87, 214], [226 + i * 104, 284]], 2, '#ffffff22'); for (const [x, y, w, a] of [[350, 236, 62, .1], [860, 230, 74, -.12], [930, 256, 44, .2]]) { c.save(); c.translate(x, y); c.rotate(a); kotak(c, 0, 0, w, 30, 2, '#b58b4a'); c.strokeStyle = '#fff8'; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.strokeRect(3, 3, w - 6, 24); c.restore(); }
      lantai('#8d6b45', () => { for (let i = 0; i < 420; i++) { c.fillStyle = ['#6f5233', '#a58458', '#7d5e3b', '#b99a6c'][i % 4] + 'aa'; bulat(c, r() * W, 515 + r() * 72, 1 + r() * 4, 1 + r() * 1.6, c.fillStyle); } for (const [x, y, w] of [[250, 566, 62], [905, 556, 74]]) { bulat(c, x, y, w, 8, '#5c4a35'); bulat(c, x, y - 1, w - 6, 6, '#8fb0c2'); bulat(c, x - 14, y - 2, w * .4, 2, '#d8ecf5'); } });
      q.save(); redup('#a08a70'); q.restore();
    } else if (t === 2) {
      // tembok belum diplester rata, tenda kusam
      const bata = (x, y, w, h) => { c.save(); c.beginPath(); for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU; c.lineTo(x + w / 2 + Math.cos(a) * w / 2 * (.8 + r() * .3), y + h / 2 + Math.sin(a) * h / 2 * (.75 + r() * .35)); } c.clip(); c.fillStyle = '#c9b8a4'; c.fillRect(x - 20, y - 20, w + 40, h + 40); for (let j = 0; j < h / 11 + 3; j++) for (let i = -1; i < w / 25 + 2; i++) { c.fillStyle = ['#a9553a', '#b8634a', '#9b4a33'][r() * 3 | 0]; c.fillRect(x - 10 + i * 25 + (j % 2) * 12, y - 10 + j * 11, 23, 9); } c.restore(); };
      bata(278, 146, 120, 56); bata(842, 150, 150, 54); bata(268, 400, 36, 90); bata(980, 330, 36, 120); for (let i = 0; i < 26; i++) { c.fillStyle = '#5a5a4422'; c.fillRect(268 + r() * 745, 140, 3 + r() * 8, 14 + r() * 50); }
      lantai('#9a8f7f66', () => { for (let i = 0; i < 9; i++) { let x = 160 + r() * 960, y = 518; const p = [[x, y]]; while (y < 586) p.push([x += (r() - .5) * 46, y += 9 + r() * 12]); garis(c, p, 2, '#4f4a42aa'); } for (let i = 0; i < 9; i++) { const x = 130 + r() * 1000, y = 530 + r() * 52; for (let j = -2; j < 3; j++) garis(c, [[x, y], [x + j * 4, y - 9 - r() * 5]], 2, '#5f8a3c'); } });
      q.save(); q.beginPath(); q.moveTo(248, 220); q.lineTo(1034, 220); q.lineTo(1060, 286); q.lineTo(222, 286); q.clip(); q.globalCompositeOperation = 'saturation'; q.globalAlpha = .62; q.fillStyle = '#888'; q.fillRect(200, 200, 900, 100); q.globalAlpha = .4; q.globalCompositeOperation = 'multiply'; q.fillStyle = '#b09a78'; q.fillRect(200, 200, 900, 100); q.restore(); redup('#d8cbb8');
    } else {
      const top = t === 5 ? 34 : 134, g = c.createLinearGradient(0, top, 0, 216); g.addColorStop(0, '#34323f'); g.addColorStop(1, '#1d1c25'); c.fillStyle = g; c.fillRect(262, top, 760, 214 - top); for (let x = 262; x < 1020; x += 95) garis(c, [[x, top], [x, 214]], 1.5, '#0c0b10');
      const lampu = (y, w) => { c.save(); c.shadowColor = w; c.shadowBlur = 16; garis(c, [[266, y], [1018, y]], 4, w); c.restore(); }; lampu(top + 5, t === 5 ? '#ffcf5a' : PINK); lampu(208, BIRU);
      if (t === 5) { for (const x of [282, 382, 812, 912]) { kotak(c, x, 58, 86, 66, 4, '#0e0d12'); const h = c.createLinearGradient(0, 58, 0, 124); h.addColorStop(0, '#ffe9b0'); h.addColorStop(1, '#ffc86b'); c.fillStyle = h; c.fillRect(x + 4, 62, 78, 58); garis(c, [[x + 43, 62], [x + 43, 120]], 3, '#0e0d12'); c.fillStyle = '#ffffff44'; c.fillRect(x + 8, 62, 12, 58); } lampu(136, PINK); kotak(c, 262, 214, 760, 12, 0, '#c99a2e'); }
      for (const x of [265, 977]) { c.fillStyle = '#23222b'; c.fillRect(x, 286, 41, 232); garis(c, [[x + 20, 292], [x + 20, 510]], 4, t === 5 ? '#ffcf5a' : PINK); }
      c.fillStyle = '#eef1f6'; c.fillRect(305, 482, 672, 34); for (let x = 305; x < 977; x += 42) garis(c, [[x, 482], [x, 516]], 1, '#b9c0cc'); ruangTunggu(c, t === 5 ? 688 : 722, 300, t === 5 ? 286 : 252, 186, t === 5);
      keramik(t === 5 ? '#d9dde6' : '#c9ced6', t === 5 ? '#c99a2e99' : '#9aa2ae'); if (t === 5) for (const x of [232, 1050]) { kotak(c, x - 20, 500, 40, 38, 4, '#23222b'); for (let i = -3; i < 4; i++) garis(c, [[x, 502], [x + i * 13, 446 + Math.abs(i) * 11]], 6, i % 2 ? '#3c8d4a' : '#57b062'); }
    }
    if (malam) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#17123a' + (t > 3 ? '80' : '8c'); c.fillRect(0, 0, k.width, k.height); if (t > 3) { c.fillStyle = '#ffd98a22'; c.fillRect(0, 430, k.width, 480); } } q.drawImage(k, 0, 0, W, H);
  }
  // Foto siang dijadikan malam kalau foto malamnya belum ada.
  function jadiMalam(q) {
    q.save(); q.globalCompositeOperation = 'multiply'; q.translate(641, 410); q.scale(1, .42); const g = q.createRadialGradient(0, 0, 60, 0, 0, 470); g.addColorStop(0, '#ffe2b0'); g.addColorStop(.6, '#d9ae86'); g.addColorStop(1, '#4b4478'); q.fillStyle = g; q.fillRect(-700, -1100, 1400, 2200); q.restore();
  }
  // Potongan bangunan untuk jalan kampung; batasnya sama dengan latar-sore.py.
  const potongan = {};
  function gedung(t) {
    const g = img['bengkel' + t] || img.bengkel; if (t === 3 || !g) return img.sore_bengkel; if (potongan[t]?.foto === g) return potongan[t]; const u = document.createElement('canvas'), k = document.createElement('canvas'); u.width = W * 1.5; u.height = k.height = H * 1.5; k.width = 834 * 1.5; k.foto = g;
    const q = u.getContext('2d'); q.scale(1.5, 1.5); q.drawImage(g, 0, 0, W, H); if (!img['bengkel' + t]) lukisTahap(q, t); k.getContext('2d').drawImage(u, -224 * 1.5, 0); return potongan[t] = k;
  }
  // Lukisan sementara keluarga, proporsinya disamakan dengan tokoh bergambar. Satuan: tinggi badan = 330, kaki di 0,0.
  const HALUS = { laras: 1, laras_nikah: 1, arif: 1, kamu_nikah: 1 };
  function halus(c, id, t, q = {}) {
    const z = t / 330, L = '#2b1a14', kulit = id === 'arif' ? '#b57c50' : id === 'kamu_nikah' ? '#bd8154' : '#e2ae84', gelap = terang(kulit, -.14), gigit = q.jalan !== undefined ? Math.sin(q.jalan / 26) : 0, p = (d, w, s = 1.6) => jalur(c, d, w, L, s), b = (x, y, a, e, w) => bulat(c, x, y, a, e, w);
    bulat(c, 0, 0, 52 * z, 7 * z, '#00000045'); c.save(); if (q.arah < 0) c.scale(-1, 1); c.scale(z, z); c.translate(0, -(q.lompat || 0) / z - Math.abs(gigit) * 4); const napas = Math.sin(G.t * 2.2) * .8;
    const kepala = (x, y, gaya) => { c.save(); c.translate(x, y + napas + (q.bicara ? Math.sin(G.t * 9) * 1.1 : 0));
      if (gaya === 'panjang') p('M-25,-14 C-27,-42 27,-42 25,-14 C28,14 34,40 26,62 C12,70 -14,70 -27,62 C-34,40 -28,14 -25,-14 Z', '#2c1912');
      jalur(c, 'M-8,14 L-9,34 L9,34 L8,14 Z', gelap); p('M-19,-14 C-20,8 -11,23 0,24 C11,23 20,8 19,-14 C18,-32 -18,-32 -19,-14 Z', kulit, 1.3);
      for (const s of [-1, 1]) { b(s * 8, -4, 4, 2.9, '#fff'); b(s * 8, -4, 2.4, 2.7, '#2b1710'); b(s * 8 + .8, -5, .8, .8, '#fff'); jalur(c, `M${s * 3.4},-6.4 Q${s * 8},-9.4 ${s * 13},-5.6`, null, L, gaya === 'panjang' || gaya === 'kerudung' ? 1.9 : 1.2); jalur(c, `M${s * 3.4},-13 Q${s * 9},-16 ${s * 14},-12`, null, gaya === 'tua' ? '#77706a' : '#3a2318', gaya === 'panjang' ? 1.6 : 2.6); if (gaya === 'panjang' || gaya === 'kerudung') { c.globalAlpha = .35; b(s * 12, 5, 4, 2.4, '#ef6f86'); c.globalAlpha = 1; } }
      jalur(c, 'M-1,-2 Q-3,4 1,5', null, gelap, 1.5); const m = q.bicara ? 1.6 + Math.abs(Math.sin(G.t * 11)) * 2.6 : 0; if (m) b(0, 13, 4.6, m, '#7a2a2c'); else jalur(c, 'M-6,11.5 Q0,16 6,11.5', null, gaya === 'panjang' || gaya === 'kerudung' ? '#b8434f' : '#7c3d2c', 2.1);
      if (gaya === 'panjang') { p('M-23,2 C-29,-40 26,-46 24,2 C22,-10 16,-20 5,-24 C-2,-16 -16,-14 -23,2 Z', '#38211a', 1.3); jalur(c, 'M-14,-22 C-6,-32 8,-33 15,-24', null, '#6b4434', 2); b(16, -20, 3.4, 3.4, '#ff4fa3'); }
      if (gaya === 'tua') { p('M-20,-8 C-24,-40 24,-40 20,-8 C18,-20 12,-24 0,-24 C-12,-24 -18,-20 -20,-8 Z', '#8b867f', 1.3); jalur(c, 'M-8,9 Q0,4 8,9 Q0,8 -8,9 Z', '#6f6a64'); for (const s of [-1, 1]) jalur(c, `M${s * 12},2 Q${s * 15},4 ${s * 16},8`, null, gelap, 1.2); }
      if (gaya === 'peci') { p('M-20,-12 L-21,-24 L21,-24 L20,-12 Q0,-19 -20,-12 Z', '#17161c'); p('M-21,-23 L-18,-42 L18,-42 L21,-23 Q0,-29 -21,-23 Z', '#1f1d26'); jalur(c, 'M-20,-25 Q0,-31 20,-25', null, '#ffd257', 2.4); }
      if (gaya === 'kerudung') { c.beginPath(); c.fillStyle = '#fffaf4'; c.strokeStyle = '#d9c4a8'; c.lineWidth = 1.4; c.ellipse(0, -2, 28, 36, 0, 0, 7); c.ellipse(0, 0, 18, 23, 0, 0, 7, true); c.fill('evenodd'); c.stroke(); p('M-27,12 C-22,32 22,32 27,12 C34,44 28,56 0,62 C-28,56 -34,44 -27,12 Z', '#fffaf4', 1); for (let i = -4; i <= 4; i++) b(i * 5.4, -31 + Math.abs(i) * 1.6, 3.2, 3.2, i % 2 ? '#ffd257' : '#ff9ccb'); jalur(c, 'M-12,22 Q0,30 12,22', null, '#d9c4a8', 1.4); }
      c.restore(); };
    if (id === 'arif') { const roda = (x, w) => { b(x, -42, 42, 42, w); b(x, -42, 36, 36, '#cfd4dd'); b(x, -42, 33, 33, '#8a909c'); for (let i = 0; i < 8; i++) garis(c, [[x, -42], [x + Math.cos(i * .785) * 34, -42 + Math.sin(i * .785) * 34]], 1.6, '#e6eaf0'); b(x, -42, 5, 5, '#17161c'); };
      kotak(c, -46, -178, 16, 104, 6, '#22304c'); garis(c, [[-44, -170], [-62, -176]], 7, '#17161c'); roda(-14, '#17161c'); kotak(c, -40, -92, 88, 15, 5, '#22304c'); garis(c, [[44, -86], [62, -22]], 5, '#8a909c'); b(58, -11, 11, 11, '#17161c'); b(58, -11, 5, 5, '#aab2bd');
      p('M-32,-100 C-10,-112 30,-110 52,-98 C62,-92 62,-62 66,-30 L46,-28 C42,-56 40,-70 30,-76 L-30,-78 Z', '#3a3844'); p('M44,-32 L70,-34 C82,-28 84,-20 82,-18 L44,-18 Z', '#5a3a26'); p('M-30,-92 C-38,-140 -34,-176 -14,-184 L16,-184 C34,-176 32,-130 28,-92 Z', '#4f7486'); jalur(c, 'M0,-184 L0,-94', null, '#36525f', 1.6); for (const y of [-168, -146, -124]) b(4, y, 1.6, 1.6, '#e8eef0'); p('M-8,-184 L0,-170 L10,-184 Z', '#e9eef0', 1); p('M-22,-172 C-34,-140 -22,-122 6,-112 L34,-108 L34,-120 L10,-126 C-6,-134 -8,-150 -8,-166 Z', '#456777'); b(38, -114, 8, 6.5, kulit); garis(c, [[-30, -118], [40, -100]], 5, '#17161c'); kepala(0, -216, 'tua'); c.restore(); return; }
    if (id === 'laras') {
      for (const s of [-1, 1]) { p(`M${s * 2},-166 L${s * 27},-164 C${s * 28},-100 ${s * 22 + gigit * s * 9},-50 ${s * 19 + gigit * s * 13},-12 L${s * 6 + gigit * s * 13},-12 C${s * 6},-70 ${s * 2},-110 ${s * 2},-166 Z`, '#33507c'); jalur(c, `M${s * 21},-150 C${s * 22},-100 ${s * 17 + gigit * s * 9},-50 ${s * 15 + gigit * s * 13},-16`, null, '#4a6a9a', 1.5); p(`M${s * 4 + gigit * s * 13},-13 L${s * 21 + gigit * s * 13},-13 C${s * 27 + gigit * s * 13},-6 ${s * 27 + gigit * s * 13},0 ${s * 24 + gigit * s * 13},0 L${s * 4 + gigit * s * 13},0 Z`, '#fff'); }
      p('M-30,-262 C-14,-270 14,-270 30,-262 C34,-230 24,-212 27,-188 L33,-150 C14,-143 -14,-143 -33,-150 L-27,-188 C-24,-212 -34,-230 -30,-262 Z', '#f58bb4'); jalur(c, 'M-24,-196 Q0,-190 24,-196', null, '#cf5f8c', 1.8); jalur(c, 'M-11,-266 Q0,-252 11,-266 Z', kulit); for (const x of [-14, 0, 14]) jalur(c, `M${x},-190 L${x * 1.5},-150`, null, '#db6f9a', 1.2);
      for (const s of [-1, 1]) { const a = s > 0 && q.bicara ? 1 : 0; p(`M${s * 28},-261 C${s * 41},-252 ${s * 44},-232 ${s * 43},-214 L${s * 30},-212 C${s * 29},-228 ${s * 27},-238 ${s * 26},-246 Z`, '#ee7ea9'); if (a) { p('M42,-214 C48,-200 56,-206 60,-228 L52,-232 C49,-218 44,-222 31,-214 Z', kulit); b(57, -235, 6, 7, kulit); } else { p(`M${s * 42},-214 C${s * 42 - gigit * 8},-190 ${s * 39 - gigit * 12},-172 ${s * 37 - gigit * 14},-160 L${s * 29 - gigit * 14},-161 C${s * 30},-182 ${s * 30},-196 ${s * 31},-213 Z`, kulit); b(s * 33 - gigit * 14, -156, 5.5, 7.5, kulit); } }
      garis(c, [[-26, -258], [22, -176]], 3.4, '#7a4a2a'); p('M16,-184 L42,-184 L40,-156 L18,-156 Z', '#a3643a'); b(29, -176, 2.4, 2.4, '#ffd257'); kepala(0, -290, 'panjang');
    } else if (id === 'laras_nikah') {
      p('M-26,-180 C-34,-110 -46,-50 -52,-4 C-20,4 20,4 52,-4 C46,-50 34,-110 26,-180 Z', '#fff6ee'); for (const x of [-22, 0, 22]) jalur(c, `M${x * .6},-170 C${x},-100 ${x * 1.4},-50 ${x * 1.7},-4`, null, '#e6d2ba', 1.5); for (let i = 0; i < 13; i++) b(-48 + i * 8, -9 + Math.abs(i - 6) * -.4, 3, 3, i % 2 ? '#ffd257' : '#ffb7d3'); p('M-29,-262 C-14,-270 14,-270 29,-262 C33,-230 24,-212 28,-176 C12,-168 -12,-168 -28,-176 C-24,-212 -33,-230 -29,-262 Z', '#fffaf4'); for (let i = 0; i < 9; i++) b(-20 + (i % 3) * 20, -226 + (i / 3 | 0) * 20, 2, 2, '#ffd257');
      for (const s of [-1, 1]) p(`M${s * 27},-260 C${s * 42},-248 ${s * 43},-214 ${s * 34},-196 L${s * 6},-186 L${s * 6},-198 C${s * 26},-206 ${s * 27},-222 ${s * 25},-240 Z`, '#fff6ee'); b(0, -190, 9, 7, kulit); for (const [x, y, w] of [[-11, -204, '#ff86b8'], [0, -209, '#fff'], [11, -204, '#ff86b8'], [-5, -197, '#ffd257'], [6, -197, '#ff5f9e']]) b(x, y, 7, 6.5, w); kepala(0, -290, 'kerudung');
    } else {
      for (const s of [-1, 1]) { p(`M${s * 1},-164 L${s * 28},-164 C${s * 29},-100 ${s * 25},-50 ${s * 23},-12 L${s * 6},-12 Z`, '#1d1c24'); p(`M${s * 4},-13 L${s * 23},-13 C${s * 30},-6 ${s * 30},0 ${s * 27},0 L${s * 4},0 Z`, '#0e0d12'); } p('M-38,-262 C-16,-272 16,-272 38,-262 C42,-220 34,-180 36,-140 C14,-134 -14,-134 -36,-140 C-34,-180 -42,-220 -38,-262 Z', '#26242e'); p('M-34,-164 L34,-164 L40,-104 C14,-98 -14,-98 -40,-104 Z', '#9a6a2e'); for (let i = 0; i < 10; i++) b(-30 + i * 6.6, -132 + (i % 2) * 14, 2.6, 2.6, '#ffd257'); jalur(c, 'M0,-266 L0,-166', null, '#ffd257', 2.2); for (const y of [-246, -224, -202, -182]) b(5, y, 2.2, 2.2, '#ffd257');
      for (const s of [-1, 1]) { p(`M${s * 34},-261 C${s * 50},-250 ${s * 51},-200 ${s * 46},-164 L${s * 34},-164 C${s * 35},-200 ${s * 34},-220 ${s * 31},-240 Z`, '#2d2a36'); b(s * 40, -157, 6.5, 8.5, kulit); } b(-20, -236, 6, 6, '#fff'); b(-20, -236, 2.6, 2.6, '#ffd257'); kepala(0, -290, 'peci');
    }
    c.restore();
  }
  const TANPA_LOGO = ['kota', 'kota_sore', 'sunmori', 'rumah1', 'rumah2', 'rumah3', 'nikah', 'pasar_malam', 'minimarket'];
  function latar(c, n, dx = 0, tahap = G.tahap) {
    const asal = n, bangunan = n === 'bengkel' || n === 'garasi', t = bangunan ? tahap : 3, malam = n === 'garasi'; let g = img[n], ubah = null;
    if (t !== 3) { n = asal + t; if (img[n]) g = img[n]; else if (malam && img['bengkel' + t]) { g = img['bengkel' + t]; ubah = q => { jadiMalam(q); if (t === 5) { q.save(); q.globalAlpha = .85; q.beginPath(); q.rect(321, 120, 171, 86); q.rect(788, 120, 171, 86); q.clip(); q.drawImage(g, 0, 0, W, H); q.restore(); } }; } else if (g) ubah = q => lukisTahap(q, t, malam); }
    // simpanan lama dibuang kalau foto atau logonya baru datang belakangan
    if (!simpan[n] || simpan[n].foto !== g || simpan[n].logo !== tanda()) { const k = document.createElement('canvas'); k.width = W * 1.5; k.height = H * 1.5; const q = k.getContext('2d'); q.scale(1.5, 1.5); if (g) { const z = Math.max(W / g.width, H / g.height); q.drawImage(g, (W - g.width * z) / 2, (H - g.height * z) / 2, g.width * z, g.height * z); ubah?.(q); if (!TANPA_LOGO.includes(asal)) { if (asal !== 'kontes') kotak(q, 480, 6, 320, 178, 16, HITAM); logo(q, 640, 95, 292); } if (asal === 'minimarket') tulis(q, 'MINIMARKET 24 JAM', 640, 243, 40, '#fff', { miring: 1, tepi: '#0d3f8f' }); } else LUKIS[LUKIS[asal] ? asal : 'kota'](q); k.foto = g; k.logo = tanda(); simpan[n] = k; }
    // G.E = lebar tambahan di kiri dan kanan saat layar lebih lebar dari 16:9 (HP). Ubin ganjil dibalik kiri-kanan supaya sambungannya selalu mulus.
    const E = G.E; for (let i = Math.floor((dx - E) / W); i * W < dx + W + E; i++) { c.save(); c.translate(i * W - dx, 0); if (i % 2) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(simpan[n], 0, 0, W + 1, H); c.restore(); }
  }

  // ---------- foto lama Bapak: sobek sampai akhir cerita, lalu utuh dengan selotip ----------
  const fotoSimpan = {};
  function foto(c, utuh, x, y, w) {
    const n = utuh ? 'utuh' : 'sobek'; let k = fotoSimpan[n];
    if (!k || k.nama !== G.nama || k.foto !== img.foto_bapak || k.orang !== img.kamu) {
      k = fotoSimpan[n] = document.createElement('canvas'); k.nama = G.nama; k.foto = img.foto_bapak; k.orang = img.kamu; k.width = 880; k.height = 690; const q = k.getContext('2d'); q.scale(2, 2); kotak(q, 0, 0, 440, 345, 5, '#efe4cb'); q.save(); q.beginPath(); q.rect(18, 18, 404, 272); q.clip();
      if (k.foto) { const z = Math.max(404 / k.foto.width, 272 / k.foto.height); q.drawImage(k.foto, 220 - k.foto.width * z / 2, 154 - k.foto.height * z / 2, k.foto.width * z, k.foto.height * z); }
      else { const b = simpan.bengkel || img.bengkel; if (b) q.drawImage(b, -60, -20, 560, 315); motor(q, { ...L.bawaan(), model: 'bebek', cat: 'merah' }, 215, 284, .62); orang(q, 'kamu', 100, 290, 222); orang(q, 'p1', 330, 290, 222); }
      q.globalCompositeOperation = 'color'; q.fillStyle = '#b98d57'; q.fillRect(0, 0, 440, 345); q.globalCompositeOperation = 'source-over'; const g = q.createRadialGradient(220, 150, 90, 220, 150, 280); g.addColorStop(0, '#ffe9b820'); g.addColorStop(1, '#3a240f90'); q.fillStyle = g; q.fillRect(0, 0, 440, 345); q.restore();
      tulis(q, '{bengkel}', 220, 327, 27, '#5a4027', { miring: 1, tebal: 600 }); const robek = [[270, 0], [262, 22], [276, 48], [263, 76], [278, 104], [270, 128], [296, 139], [322, 132], [350, 146], [382, 136], [410, 147], [440, 138]];
      if (utuh) { garis(q, robek, 2.5, '#fff8e6'); for (const [a, b, t] of [[268, 62, 0], [355, 140, 1.57], [274, 118, .2]]) { q.save(); q.translate(a, b); q.rotate(t); q.fillStyle = '#fff6d0a8'; q.fillRect(-34, -10, 68, 20); q.restore(); } }
      else { q.globalCompositeOperation = 'destination-out'; q.beginPath(); for (const p of robek) q.lineTo(...p); q.lineTo(441, -1); q.closePath(); q.fill(); q.globalCompositeOperation = 'source-over'; garis(q, robek, 3, '#fffaf0'); }
    }
    c.save(); c.translate(x, y); c.rotate(-.035 + Math.sin(G.t * 1.2) * .006); const h = w * 345 / 440; c.shadowColor = '#000'; c.shadowBlur = 30; c.drawImage(k, -w / 2, -h / 2, w, h); c.restore();
  }

  // Renovasi dari misi, digambar di atas latar bengkel.
  function neon(c, t, x, y, u, w) { c.save(); c.shadowColor = w; c.shadowBlur = 18 + Math.sin(G.t * 9) * 4; tulis(c, t, x, y, u, '#fff', { miring: 1, tepi: w }); c.restore(); }
  function fasilitas(c, f, tahap = G.tahap) {
    if (!f) return; const mewah = tahap > 3; // ruang tunggunya sudah punya TV dan sofa sendiri
    if (f.neon) { kotak(c, 326, 158, 148, 48, 10, HITAM); neon(c, 'SERVIS', 400, 193, 34, PINK); }
    if (f.wifi) { kotak(c, 806, 158, 148, 48, 10, HITAM); tulis(c, 'WIFI GRATIS', 880, 192, 27, BIRU); if (!mewah) { garis(c, [[880, 268], [880, 296]], 5, HITAM); kotak(c, 828, 292, 104, 60, 6, HITAM); kotak(c, 834, 298, 92, 48, 3, '#1c6fd0'); kotak(c, 834, 328, 92, 18, 0, '#3aa04a'); bulat(c, 858 + Math.sin(G.t * 1.7) * 14, 330, 4, 4, '#fff'); } }
    if (f.rak) for (const [i, w] of [PINK, '#ffb800', BIRU, '#4be07a'].entries()) { const x = 318, y = 352 + i * 34; kotak(c, x, y, 40, 29, 3, w); kotak(c, x + 6, y + 9, 28, 11, 2, '#fff'); }
    if (f.gudang) for (const [x, y] of [[352, 536], [336, 566], [376, 566]]) ikon(c, 'stok', x, y, 46);
    if (f.kompresor) ikon(c, 'angin', mewah ? 636 : 742, 474, 88);
    if (f.kursi && !mewah) for (let i = 0; i < 3; i++) { const x = 856 + i * 42; kotak(c, x, 488, 36, 40, 6, PINK); kotak(c, x - 2, 526, 40, 9, 4, '#c4086f'); garis(c, [[x + 4, 535], [x + 4, 562]], 4, '#3a3744'); garis(c, [[x + 32, 535], [x + 32, 562]], 4, '#3a3744'); }
    if (f.lift) { garis(c, [[530, 592], [710, 572]], 8, '#ffb800'); garis(c, [[530, 572], [710, 592]], 8, '#ffb800'); kotak(c, 470, 564, 300, 11, 4, '#d92b3a'); kotak(c, 500, 590, 240, 10, 4, '#2b2a36'); }
  }
  // ---------- ikon barang, bidang 100x100 berpusat di (0,0) ----------
  const botol = (c, w, t) => { kotak(c, -22, -26, 44, 66, 9, w); kotak(c, -10, -42, 20, 18, 4, '#17161c'); kotak(c, -22, -8, 44, 28, 0, '#fff'); tulis(c, t, 0, 13, 20, '#17161c', { miring: 1 }); kotak(c, -17, -20, 5, 54, 2, '#ffffff66'); };
  const IKON = {
    cat: c => { kotak(c, -20, -22, 40, 66, 7, '#ff0a90'); kotak(c, -20, -2, 40, 22, 0, '#fff'); kotak(c, -15, -34, 30, 13, 4, '#c9ced8'); kotak(c, -8, -46, 16, 13, 3, '#2c2a35'); for (let i = 0; i < 3; i++) bulat(c, -22 - i * 9, -42 - i * 2, 4 + i * 1.6, 4 + i * 1.6, '#ff7cc4'); },
    velg: c => { bulat(c, 0, 0, 45, 45, '#b57f16'); bulat(c, 0, 0, 37, 37, '#2c2a35'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; garis(c, [[Math.cos(a) * 9, Math.sin(a) * 9], [Math.cos(a + .25) * 39, Math.sin(a + .25) * 39]], 3, '#ffd55c'); } c.strokeStyle = '#ffd55c'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 40, 0, Math.PI * 2); c.stroke(); bulat(c, 0, 0, 11, 11, '#ffd55c'); bulat(c, 0, 0, 5, 5, '#6b4a0c'); },
    pipa: c => { const k = img.knalpot_titan, z = k ? 96 / Math.max(k.width, k.height) : 0; if (k) c.drawImage(k, -k.width * z / 2, -k.height * z / 2, k.width * z, k.height * z); else garis(c, [[-40, 14], [40, -14]], 20, '#7a8ff0'); },
    rumah: c => { jalur(c, 'M-42,-2 L0,-40 L42,-2 L34,-2 L34,38 L-34,38 L-34,-2 Z', '#ffc93a', '#5a3413', 3); jalur(c, 'M-48,2 L0,-42 L48,2', null, '#e2452f', 10); kotak(c, -9, 8, 18, 30, 3, '#8a5a34'); kotak(c, -28, 6, 13, 13, 2, '#8ad7ff'); kotak(c, 15, 6, 13, 13, 2, '#8ad7ff'); },
    obrol: c => { kotak(c, -42, -34, 64, 44, 14, '#fff'); jalur(c, 'M-28,6 L-10,6 L-28,24 Z', '#fff'); kotak(c, -14, -4, 56, 38, 13, PINK); jalur(c, 'M14,30 L32,30 L34,46 Z', PINK); jalur(c, 'M14,24 C2,16 5,5 12,7 C14,8 14,10 14,11 C14,10 14,8 16,7 C23,5 26,16 14,24 Z', '#fff'); for (const x of [-28, -12, 4]) bulat(c, x, -14, 4, 4, '#8a8d99'); },
    makan: c => { bulat(c, 0, 16, 42, 15, '#dfe3ea'); bulat(c, 0, 8, 30, 20, '#fff'); bulat(c, -10, -4, 12, 9, '#ffc93a'); bulat(c, 13, 0, 10, 8, '#8a4a22'); garis(c, [[-40, -40], [-30, -4]], 5, '#b9c0cc'); bulat(c, -41, -40, 6, 10, '#d7dce5'); for (const x of [2, 16]) jalur(c, `M${x},-20 q7,-8 0,-16 q-7,-7 0,-13`, null, '#ffffffb0', 4); },
    perabot: c => { kotak(c, -40, -22, 80, 38, 12, '#c4086f'); kotak(c, -34, -2, 68, 24, 8, '#ff4fa3'); kotak(c, -47, -6, 17, 32, 8, '#e2288a'); kotak(c, 30, -6, 17, 32, 8, '#e2288a'); kotak(c, -36, 26, 8, 10, 2, '#d7dce5'); kotak(c, 28, 26, 8, 10, 2, '#d7dce5'); },
    pindah: c => { IKON.rumah(c); bulat(c, 28, 24, 20, 20, '#1fae55'); garis(c, [[28, 34], [28, 14]], 6, '#fff'); garis(c, [[19, 23], [28, 14], [37, 23]], 6, '#fff'); },
    roda3: c => { for (const x of [-26, 30]) { bulat(c, x, 24, 16, 16, '#17161c'); bulat(c, x, 24, 8, 8, '#aab2bd'); } bulat(c, -40, 18, 13, 14, '#33303c'); jalur(c, 'M-44,6 L-10,2 L8,10 L18,-22 L30,-22 L36,12 L10,22 L-40,18 Z', PINK); kotak(c, -42, -8, 34, 11, 5, '#17161c'); garis(c, [[16, -30], [32, -26]], 6, '#d7dce5'); },
    oli: c => botol(c, PINK, 'OLI'), gardan: c => botol(c, BIRU, 'GDN'),
    saringan: c => { kotak(c, -28, -32, 56, 64, 8, '#ffb800'); for (let i = 0; i < 7; i++) kotak(c, -24 + i * 7.2, -22, 4, 44, 2, '#b36f00'); kotak(c, -31, -37, 62, 12, 5, '#d7dce5'); kotak(c, -31, 25, 62, 12, 5, '#d7dce5'); },
    busi: c => { c.rotate(.5); kotak(c, -9, -44, 18, 40, 5, '#fff'); for (let i = 0; i < 3; i++) kotak(c, -10, -34 + i * 9, 20, 3, 1, '#b9bfca'); kotak(c, -16, -8, 32, 16, 3, '#aab0bc'); kotak(c, -10, 8, 20, 26, 2, '#7c808b'); garis(c, [[-6, 36], [-6, 44], [6, 44]], 4, '#d7dce5'); },
    aki: c => { kotak(c, -38, -22, 76, 56, 7, '#2b2a36'); kotak(c, -38, -22, 76, 15, 5, BIRU); kotak(c, -28, -33, 15, 12, 2, '#d7dce5'); kotak(c, 13, -33, 15, 12, 2, '#d7dce5'); jalur(c, 'M6,-3 L-12,16 L-1,16 L-6,30 L12,10 L1,10 Z', '#ffb800'); },
    lampu: c => { bulat(c, 0, -10, 40, 34, '#fff3b055'); bulat(c, 0, -10, 25, 27, '#ffe36b'); bulat(c, -8, -18, 6, 8, '#fff'); kotak(c, -13, 14, 26, 24, 4, '#969ba6'); garis(c, [[-13, 22], [13, 22]], 3, '#5a5d66'); garis(c, [[-13, 30], [13, 30]], 3, '#5a5d66'); },
    kampas: c => { for (const s of [-1, 1]) { c.strokeStyle = '#aab0bc'; c.lineWidth = 17; c.lineCap = 'butt'; c.beginPath(); s < 0 ? c.arc(-5, 0, 29, 2, 4.3) : c.arc(5, 0, 29, -1.15, 1.15); c.stroke(); c.strokeStyle = '#7a4a2a'; c.lineWidth = 8; c.beginPath(); s < 0 ? c.arc(-5, 0, 36, 2, 4.3) : c.arc(5, 0, 36, -1.15, 1.15); c.stroke(); } },
    ban: c => { c.strokeStyle = '#17161c'; c.lineWidth = 17; c.beginPath(); c.arc(0, 0, 32, 0, TAU); c.stroke(); c.strokeStyle = '#4a4855'; c.lineWidth = 3; c.setLineDash([5, 6]); c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.stroke(); c.setLineDash([]); c.strokeStyle = '#6d6a7a'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 23, 0, TAU); c.stroke(); },
    paking: c => { c.strokeStyle = '#e07b39'; c.lineWidth = 11; c.beginPath(); c.roundRect(-34, -30, 68, 60, 14); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 17, 0, TAU); c.stroke(); for (const x of [-34, 34]) for (const y of [-30, 30]) { bulat(c, x * .95, y * .95, 9, 9, '#e07b39'); bulat(c, x * .95, y * .95, 4, 4, '#26242e'); } },
    klep: c => { for (const x of [-19, 19]) { garis(c, [[x, -38], [x, 26]], 7, '#d7dce5'); jalur(c, `M${x - 18},38 L${x + 18},38 L${x + 5},20 L${x - 5},20 Z`, '#aab0bc'); for (let i = 0; i < 4; i++) garis(c, [[x - 10, -30 + i * 10], [x + 10, -26 + i * 10]], 4, '#ffb800'); } },
    piston: c => { kotak(c, -30, -40, 60, 42, 7, '#d7dce5'); for (let i = 0; i < 3; i++) kotak(c, -30, -34 + i * 9, 60, 4, 0, '#5a5d66'); garis(c, [[0, 0], [0, 32]], 13, '#969ba6'); bulat(c, 0, 33, 13, 11, '#969ba6'); bulat(c, 0, 33, 6, 5, '#26242e'); },
    kruk: c => { garis(c, [[-42, 0], [42, 0]], 13, '#969ba6'); bulat(c, -14, 4, 13, 33, '#d7dce5'); bulat(c, 14, 4, 13, 33, '#d7dce5'); kotak(c, -12, -24, 24, 12, 4, '#ffb800'); },
    angin: c => { kotak(c, -38, -8, 70, 36, 17, '#e2452f'); kotak(c, -30, 26, 9, 12, 2, '#17161c'); kotak(c, 16, 26, 9, 12, 2, '#17161c'); kotak(c, -22, -28, 34, 22, 4, '#5a5d66'); bulat(c, 25, -22, 13, 13, '#fff'); garis(c, [[25, -22], [31, -29]], 3, '#e2452f'); },
    setel: c => { c.rotate(.75); garis(c, [[0, -20], [0, 36]], 12, '#d7dce5'); c.strokeStyle = '#d7dce5'; c.lineWidth = 11; c.lineCap = 'butt'; c.beginPath(); c.arc(0, -30, 14, -.6, 3.75); c.stroke(); bulat(c, 0, 36, 10, 10, '#d7dce5'); bulat(c, 0, 36, 4.5, 4.5, '#26242e'); },
    cuci: c => { jalur(c, 'M-30,-8 L30,-8 L23,38 L-23,38 Z', BIRU); garis(c, [[-30, -8], [30, -8]], 6, '#fff'); for (const [x, y, q] of [[-15, -18, 13], [6, -23, 16], [22, -13, 9], [-3, -39, 7], [21, -36, 5]]) { bulat(c, x, y, q, q, '#ffffffe0'); bulat(c, x - q * .3, y - q * .3, q * .3, q * .3, BIRU); } },
    las: c => { garis(c, [[-36, 34], [-4, 2]], 13, '#17161c'); garis(c, [[-6, 4], [10, -12]], 6, '#d7dce5'); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, l = i % 2 ? 17 : 29; garis(c, [[14, -16], [14 + Math.cos(a) * l, -16 + Math.sin(a) * l]], 4, i % 2 ? '#fff' : '#ffb800'); } bulat(c, 14, -16, 8, 8, '#fff'); },
    hp: c => { kotak(c, -24, -44, 48, 88, 13, '#a9a49e'); kotak(c, -22, -42, 44, 84, 11, '#0b0a0e'); const g = c.createLinearGradient(-20, -40, 20, 40); g.addColorStop(0, PINK); g.addColorStop(.55, '#6a35c4'); g.addColorStop(1, '#12c8ff'); kotak(c, -19, -39, 38, 78, 8, g); kotak(c, -8, -35, 16, 6, 3, '#0b0a0e'); kotak(c, -15, 2, 30, 13, 5, '#ffffffe8'); kotak(c, -15, 18, 30, 13, 5, '#ffffffb8'); },
    garasi: c => { c.save(); c.translate(0, 26); motor(c, { ...L.bawaan(), cat: 'merah', velg: 'emas', ban: 'tipis' }, 0, 0, .26, { tanpaBayang: 1 }); c.restore(); },
    stok: c => { kotak(c, -36, -14, 72, 50, 4, '#c98f56'); jalur(c, 'M-36,-14 L-22,-36 L22,-36 L36,-14 Z', '#e0ab72'); kotak(c, -8, -36, 16, 40, 0, '#fff5d8'); },
    piala: c => { jalur(c, 'M-24,-38 L24,-38 C24,-6 12,6 0,8 C-12,6 -24,-6 -24,-38 Z', '#ffb800'); c.strokeStyle = '#ffb800'; c.lineWidth = 6; c.beginPath(); c.arc(-25, -22, 11, 1.2, 5); c.moveTo(35, -30); c.arc(25, -22, 11, -1.9, 1.9); c.stroke(); kotak(c, -5, 6, 10, 18, 0, '#d99400'); kotak(c, -20, 22, 40, 13, 3, '#5a3a1a'); },
    ulasan: c => { kotak(c, -36, -36, 72, 56, 11, '#fff'); jalur(c, 'M-18,18 L-18,38 L4,18 Z', '#fff'); jalur(c, 'M0,-31 L7,-15 L24,-13 L11,-2 L15,15 L0,6 L-15,15 L-11,-2 L-24,-13 L-7,-15 Z', '#ffb800'); },
    squad: c => { const g = img.maskot; bulat(c, 0, 0, 40, 40, PINK); if (g) c.drawImage(g, -37, -37, 74, 74); else jalur(c, 'M0,-31 L7,-15 L24,-13 L11,-2 L15,15 L0,6 L-15,15 L-11,-2 L-24,-13 L-7,-15 Z', '#fff'); },
    misi: c => { kotak(c, -30, -36, 60, 76, 7, '#c98f56'); kotak(c, -23, -26, 46, 60, 3, '#fff'); kotak(c, -14, -43, 28, 14, 5, '#5a5d66'); for (let i = 0; i < 3; i++) { garis(c, [[-17, -11 + i * 17], [-12, -6 + i * 17], [-5, -16 + i * 17]], 5, i < 2 ? '#0c8a3a' : '#c9c6d4'); garis(c, [[3, -10 + i * 17], [17, -10 + i * 17]], 5, '#8a8896'); } },
    kopi: c => { kotak(c, -30, -16, 50, 48, 9, '#fff'); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(23, 6, 13, -1.4, 1.4); c.stroke(); bulat(c, -5, -14, 23, 7, '#4b2a18'); garis(c, [[-14, -26], [-9, -35], [-14, -44]], 4, '#fff'); garis(c, [[5, -26], [10, -35], [5, -44]], 4, '#fff'); bulat(c, -5, 36, 38, 6, PINK); },
    vbelt: c => { c.lineJoin = 'round'; const j = () => { c.beginPath(); c.ellipse(0, 0, 36, 24, -.35, 0, TAU); c.stroke(); }; c.strokeStyle = '#17161c'; c.lineWidth = 15; j(); c.strokeStyle = '#6d6a7a'; c.lineWidth = 5; c.setLineDash([4, 5]); j(); c.setLineDash([]); },
    rantai: c => { c.strokeStyle = '#aab0bc'; c.lineWidth = 9; c.setLineDash([9, 4]); c.beginPath(); c.arc(-10, 4, 30, 0, TAU); c.stroke(); c.setLineDash([]); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; garis(c, [[-10 + Math.cos(a) * 14, 4 + Math.sin(a) * 14], [-10 + Math.cos(a) * 22, 4 + Math.sin(a) * 22]], 6, '#ffb800'); } bulat(c, -10, 4, 16, 16, '#ffb800'); bulat(c, -10, 4, 7, 7, '#26242e'); bulat(c, 30, -24, 13, 13, '#d7dce5'); bulat(c, 30, -24, 5, 5, '#26242e'); },
    scan: c => { kotak(c, -26, -40, 52, 72, 9, '#ff7a1a'); kotak(c, -19, -32, 38, 32, 4, '#0e2b1a'); garis(c, [[-16, -14], [-8, -14], [-3, -26], [4, -6], [8, -14], [16, -14]], 4, '#4be07a'); for (const [x, w] of [[-13, '#fff'], [0, BIRU], [13, PINK]]) bulat(c, x, 14, 5, 5, w); garis(c, [[0, 32], [0, 40], [22, 44]], 5, '#17161c'); },
    termos: c => { kotak(c, -20, -24, 40, 64, 9, PINK); kotak(c, -16, -44, 32, 20, 6, '#d7dce5'); kotak(c, -20, -4, 40, 12, 0, '#fff'); c.strokeStyle = '#17161c'; c.lineWidth = 7; c.beginPath(); c.arc(21, 8, 14, -1.3, 1.3); c.stroke(); kotak(c, -15, -18, 5, 52, 2, '#ffffff66'); },
    impact: c => { kotak(c, -30, -34, 54, 30, 9, '#e2452f'); kotak(c, 22, -27, 18, 16, 3, '#d7dce5'); jalur(c, 'M-22,-6 L2,-6 L-4,38 L-28,38 Z', '#26242e'); kotak(c, -34, 32, 36, 12, 4, '#ffb800'); kotak(c, 0, -2, 7, 12, 2, '#d7dce5'); },
    tidur: c => { bulat(c, 0, 0, 32, 32, '#ffe36b'); bulat(c, 13, -9, 28, 28, '#26242e'); tulis(c, 'z', 18, 4, 34, '#fff', { miring: 1 }); },
  };
  function ikon(c, id, x, y, u) { c.save(); c.translate(x, y); const g = img['ikon_' + id]; if (g) { const z = u / Math.max(g.width, g.height); c.drawImage(g, -g.width * z / 2, -g.height * z / 2, g.width * z, g.height * z); } else { c.scale(u / 100, u / 100); IKON[id](c); } c.restore(); }
  const ikonURL = {}; function ikonElemen(id) { if (!ikonURL[id]) { const k = document.createElement('canvas'); k.width = k.height = 160; ikon(k.getContext('2d'), id, 80, 80, 156); ikonURL[id] = k.toDataURL(); } const i = new Image(); i.src = ikonURL[id]; i.alt = ''; i.draggable = false; return i; }
  const G = window.G = { dalam: { roda, STIKER, catUlang, WARNA, FOTO, TANGAN, LAMPU, PIPA, DASAR }, E: 0, t: 0, tahap: 3, LUKIS, W, H, PINK, BIRU, HITAM, img, muat, bulat, kotak, garis, jalur, tulis, terang, motor, orang, foto, latar, gedung, logo, plakat, tanda, isi, nama: null, fasilitas, ikon, ikonElemen };
})();
