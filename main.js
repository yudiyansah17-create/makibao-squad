(function () {
  const $ = i => document.getElementById(i), kanvas = $('k'), c = kanvas.getContext('2d'), A = L.ATUR, B = L.BARANG, rnd = Math.random, SU = MINI.S, KUNCI = 'makibao-2';
  const angka = n => (n * 1000).toLocaleString('id-ID'), rp = n => (n < 0 ? '-' : '') + 'Rp ' + angka(Math.abs(n)), pilih = a => a[rnd() * a.length | 0];
  const baru = () => ({ hari: 1, fase: 'siang', uang: A.modal, nama: 50, level: 1, hitung: 0, stok: L.stokAwal(), waspada: A.waspadaAwal, motor: L.bawaan(), punya: {}, tahan: 0, telat: false, balap: 0, menangBalap: 0, ditangkap: 0, piala: 0, kontes: L.kontesBaru(0, rnd), tahu: false });
  let S = null; try { S = JSON.parse(localStorage.getItem(KUNCI)); if (S) S.motor = { ...L.bawaan(), ...S.motor }; } catch { }
  const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch { } };
  const TEMPAT = ['Kontes Parkiran Ruko', 'Kontes Alun-Alun', 'Piala Provinsi', 'Kontes Nasional'], tempat = () => TEMPAT[Math.min(3, S.piala)];
  const KATEGORI = { model: 'Model motor', cat: 'Cat', velg: 'Velg', ban: 'Ban', shock: 'Shock', rem: 'Rem', knalpot: 'Knalpot', setang: 'Setang', baut: 'Baut', mesin: 'Mesin' }, PELANGGAN = ['Dimas', 'Pak Haji Somad', 'Mbak Rini', 'Yoga'];

  // ---------- alat UI ----------
  let adegan = () => G.latar(c, 'garasi'), mini = null, jam = 0, konfeti = [], kerja = null;
  const el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
  const tombol = (x, f, k = '', mati) => { const b = el('button', k, x); b.disabled = !!mati; b.onclick = () => { SU.buka(); SU.klik(); f(b); }; return b; };
  const isi = (id, ...a) => { $(id).hidden = !a.length; $(id).replaceChildren(...a); };
  const bersih = () => ['kiri', 'kanan', 'pesan', 'ucap', 'bawahKiri', 'bawahKanan', 'modal'].forEach(i => isi(i));
  const ucap = (n, t, s) => { const a = [el('b', '', n + ':'), document.createTextNode(t)]; if (s) a.push(el('small', '', s)); isi('ucap', ...a); };
  const lencana = (id, nama, f, tanda, mati) => { const b = tombol('', f, '', mati); b.append(G.ikonElemen(id), document.createTextNode(nama)); if (tanda) b.append(el('i', '', tanda)); return b; };
  const jamTeks = w => { const m = Math.floor(w * 60 + 1e-6); return String(m / 60 | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  function hud(tampil = true, waktu) {
    $('hudKiri').hidden = $('hudKanan').hidden = !tampil; $('penuh').classList.toggle('sembunyi', !tampil); if (!tampil) return; const k = A.kontesTiap - S.hari % A.kontesTiap, n = Math.round(S.nama / 20), m = waktu == null ? null : Math.floor(waktu * 60);
    const bintang = el('span', '', 'Nama bengkel '); bintang.append(el('em', 'bintang', '★'.repeat(n) + '☆'.repeat(5 - n))); bintang.lastChild.style.fontStyle = 'normal';
    $('hudKiri').replaceChildren(el('b', '', m == null ? 'Hari ' + S.hari : jamTeks(waktu)), el('span', '', (m == null ? '' : `Hari ${S.hari}  ·  `) + (S.hari % A.kontesTiap ? `Kontes ${k} hari lagi` : 'Hari kontes')), bintang);
    const u = el('b', '', rp(S.uang)); u.id = 'uang'; $('hudKanan').replaceChildren(u, el('span', '', `Level ${S.level}  ·  ${S.hitung}/${L.targetLevel(S.level)} pelanggan`), el('span', '', `Waspada polisi ${S.waspada}%`));
  }
  const antreTunggu = [], tunggu = d => new Promise(ok => antreTunggu.push({ d, ok })); let kabarKe = 0;
  async function kabar(t, k = '', d = 1.4) { const n = ++kabarKe, e = $('kabar'); e.textContent = t; if (k) e.append(el('small', '', k)); e.hidden = false; await tunggu(d); if (n === kabarKe) e.hidden = true; }
  const tanya = (a, ops) => new Promise(ok => { const t = el('div', 'tombol'); ops.forEach(([x, v, k, m]) => t.append(tombol(x, () => { isi('modal'); ok(v); }, k, m))); isi('modal', ...a, t); });
  let lanjutDialog = null;
  async function dialog(siapa, nama, baris, latar = 'bengkel', motor) {
    bersih(); adegan = () => { G.latar(c, latar); if (motor) G.motor(c, motor, 720, 590, .95); G.orang(c, siapa, motor ? 450 : 640, 610, 300); };
    for (const b of baris) { ucap(nama, b, 'Klik untuk lanjut'); await new Promise(ok => lanjutDialog = ok); } isi('ucap');
  }
  async function mainkan(m) { hud(false); bersih(); mini = m; await new Promise(ok => m.selesai = ok); mini = null; hud(); return m; }
  const rayakan = () => { SU.sorak(); for (let i = 0; i < 130; i++) konfeti.push({ x: rnd() * (1280 + 2 * G.E) - G.E, y: -rnd() * 300, v: 240 + rnd() * 260, g: rnd() * 6, w: pilih([G.PINK, G.BIRU, '#fff', '#ffb800']) }); };

  // ---------- siang: pelanggan datang, klik barangnya ----------
  function kotakBarang(id, f, perlu) {
    const b = B[id], n = S.stok[id], e = tombol('', x => f(id, x), 'barang' + (perlu ? ' perlu' : '') + (b.beli && n < 1 ? ' kosong' : '')); e.dataset.id = id; e.append(G.ikonElemen(id), el('span', '', b.nama), el('small', '', b.beli ? angka(b.beli) : 'jasa')); if (b.beli) e.append(el('i', n ? '' : 'habis', n)); return e;
  }
  function panelBarang() {
    const K = kerja; if (!K) return; const p = K.aktif, belum = p && !p.kerjakan && p.x < 1 ? K.def.butuh.filter(b => !p.ada.includes(b)) : [];
    for (const [s, j] of [['kiri', 'Oli dan part'], ['kanan', 'Part mesin dan jasa']]) { const k = el('div', 'kisi'); for (const id in B) if (B[id].sisi === s) k.append(kotakBarang(id, klikBarang, S.hari === 1 && belum.includes(id))); isi(s, el('h2', '', j), k); }
    $('bawahKanan').firstChild?.classList.toggle('panggil', belum.some(b => B[b].beli && S.stok[b] < 1));
  }
  function panelPesan() {
    const K = kerja, p = K && K.aktif; if (!p) { isi('pesan'); isi('ucap'); return; }
    const h = el('h2'), u = el('ul'); h.append(el('span', '', K.def.nama), el('span', '', `${p.ada.length}/${K.def.butuh.length}`)); for (const b of K.def.butuh) { const l = el('li', p.ada.includes(b) ? 'ok' : ''); l.append(G.ikonElemen(b), el('span', '', B[b].nama)); u.append(l); } isi('pesan', h, u);
    ucap(PELANGGAN[p.orang - 1], p.kerjakan ? 'Mantap, tak tungguin.' : p.kata, !p.kerjakan && S.hari === 1 && S.hitung < 2 && S.level === 1 ? 'Klik barang yang ada di kertas pesanan' : '');
  }
  function klikBarang(id, tmb) {
    const K = kerja, p = K && K.aktif; if (!p || p.kerjakan) return;
    if (!K.def.butuh.includes(id) || p.ada.includes(id)) { if (!p.ada.includes(id)) { p.salah++; p.t += 2; SU.buruk(); } tmb.classList.add('goyang'); return; }
    if (B[id].beli) { if (S.stok[id] < 1) { SU.buruk(); tmb.classList.add('goyang'); kabar('Stok habis!', 'Belanja dulu di tombol Stok', 1.1); return; } S.stok[id]--; }
    p.ada.push(id); K.lempar.push({ id, t: 0, kiri: B[id].sisi === 'kiri' }); SU.nada(520 + p.ada.length * 110, 700 + p.ada.length * 110, .12, .2);
    if (p.ada.length === K.def.butuh.length) { p.kerjakan = K.def.kerja; p.lama = K.def.kerja; } hud(true, K.waktu); panelBarang(); panelPesan();
  }
  async function belanja() {
    // Keranjang dulu, uang baru berkurang saat tombol Beli diklik.
    kerja && (kerja.jeda = true); $('modal').classList.add('toko');
    await new Promise(ok => {
      const isiK = {}, baris = {}, k = el('div', 'rak'), total = el('div', 'total'), t = el('div', 'tombol'), hitung = () => Object.keys(isiK).reduce((a, id) => a + isiK[id] * B[id].beli, 0);
      const ubah = (id, n) => { isiK[id] = Math.max(0, isiK[id] + n); segar(); };
      for (const id in B) if (B[id].beli) {
        isiK[id] = 0; const e = el('div', 'jual'), n = el('b'), atur = el('div', 'atur'), min = tombol('−', () => ubah(id, -1)), plus = tombol('+', () => ubah(id, 1));
        min.setAttribute('aria-label', 'Kurangi ' + B[id].nama); plus.setAttribute('aria-label', 'Tambah ' + B[id].nama); atur.append(min, n, plus);
        const punya = el('i', S.stok[id] ? '' : 'habis', 'Stok ' + S.stok[id]); e.append(G.ikonElemen(id), el('span', '', B[id].nama), el('small', '', rp(B[id].beli)), punya, atur); e.dataset.id = id; baris[id] = { e, n, min, plus }; k.append(e);
      }
      const penuhi = tombol('Penuhi stok', () => { for (const id in isiK) isiK[id] = Math.max(isiK[id], A.stokPenuh - S.stok[id]); segar(); }), batal = tombol('Tutup', () => hitung() ? (Object.keys(isiK).forEach(id => isiK[id] = 0), segar()) : ok()), beli = tombol('', () => { S.uang -= hitung(); for (const id in isiK) S.stok[id] += isiK[id]; SU.baik(); hud(true, kerja?.waktu); ok(); }, 'utama');
      function segar() {
        const h = hitung(), sisa = S.uang - h, jml = Object.values(isiK).reduce((a, n) => a + n, 0);
        for (const id in baris) { const q = baris[id]; q.n.textContent = isiK[id]; q.min.disabled = !isiK[id]; q.plus.disabled = sisa < B[id].beli; q.e.classList.toggle('ada', isiK[id] > 0); }
        const s = el('span', sisa < 0 ? 'kurang' : '', sisa < 0 ? 'Uang kurang ' + rp(-sisa) : 'Sisa uang ' + rp(sisa)); total.replaceChildren(el('span', '', jml ? `Total ${jml} barang` : 'Total belanja'), el('b', '', rp(h)), s);
        penuhi.disabled = Object.keys(isiK).every(id => S.stok[id] + isiK[id] >= A.stokPenuh); batal.textContent = h ? 'Kosongkan' : 'Tutup'; beli.textContent = h ? 'Beli ' + rp(h) : 'Beli'; beli.disabled = !h || sisa < 0;
      }
      t.append(penuhi, batal, beli); segar(); const tutup = tombol('×', ok, 'silang'); tutup.setAttribute('aria-label', 'Tutup belanja'); isi('modal', el('h2', '', 'Belanja stok'), tutup, k, total, t);
    });
    isi('modal'); $('modal').classList.remove('toko'); if (kerja) { kerja.jeda = false; panelBarang(); } simpan();
  }
  // Yang datang servis hanya matic dan bebek standar. servis 1-2 = foto matic, 3-4 = foto bebek.
  function motorServis(servis) { const matic = servis === 'Oli matic' || rnd() < .45; return { ...L.bawaan(), model: matic ? 'matic' : 'bebek', servis: (matic ? 1 : 3) + (rnd() * 2 | 0), cat: pilih(['kusam', 'biru', 'kuning', 'merah', 'putih']) }; }
  function langkahSiang(dt) {
    const K = kerja; if (!K || K.jeda) return; const buka = K.waktu < A.tutup; K.waktu += dt * (A.tutup - A.buka) / A.detik; // lewat jam tutup tetap jalan sampai pelanggan terakhir beres
    if ((K.berikut -= dt) <= 0 && buka && K.antre.length < 3) { const p = L.pelanggan(S.hari, rnd), d = L.KERJA[p.kerja], ada = [K.aktif, K.pergi, ...K.antre].filter(Boolean).map(q => q.orang), sisa = [1, 2, 3, 4].filter(o => !ada.includes(o)); if (sisa.length) p.orang = pilih(sisa); K.antre.push({ ...p, kata: pilih(d.kata), ada: [], salah: 0, t: 0, x: 1, maju: 0, motor: motorServis(d.nama) }); K.berikut = L.jeda(S.nama, rnd); SU.nada(880, 880, .1, .12); }
    if (!K.aktif && K.antre.length) { K.aktif = K.antre.shift(); K.def = L.KERJA[K.aktif.kerja]; K.aktif.x = .99; panelBarang(); panelPesan(); }
    const p = K.aktif; for (const q of K.antre) q.t += dt;
    if (p) {
      p.maju = Math.min(1, p.maju + dt * 2.5); if (!p.kerjakan) p.t += dt; else if ((p.kerjakan -= dt) <= 0) {
        p.kerjakan = 0; const h = L.harga(K.def, S.level), sisa = 1 - p.t / p.sabar, n = L.puas(sisa, p.salah), tip = n === 3 ? 5 : 0; S.uang += h + tip; S.nama = L.jepit(S.nama + n, 0, 100); K.dapat += h + tip - L.modal(K.def); K.layani++; SU.baik();
        kabar(n === 3 ? 'Puas banget!' : n > 0 ? 'Beres!' : 'Beres, tapi manyun', '+' + rp(h + tip), 1.1); if (++S.hitung >= L.targetLevel(S.level)) { S.hitung = 0; S.level++; kabar(`Level ${S.level}!`, 'Ongkos jasa naik 6%', 1.8); rayakan(); } K.aktif = null; K.pergi = { motor: p.motor, orang: p.orang, t: 0 }; hud(true, K.waktu); panelBarang(); panelPesan();
      }
    }
    const kabur = q => { S.nama = Math.max(0, S.nama - 4); K.batal++; SU.buruk(); kabar(PELANGGAN[q.orang - 1] + ' pergi', 'Kelamaan nunggu', 1.1); };
    if (p && K.aktif === p && !p.kerjakan && p.t > p.sabar) { K.aktif = null; K.pergi = { motor: p.motor, orang: p.orang, t: 0 }; kabur(p); panelBarang(); panelPesan(); } K.antre = K.antre.filter(q => q.t < q.sabar + 14 || kabur(q));
    if (K.pergi && (K.pergi.t += dt * 1.6) > 1) K.pergi = null; for (const l of K.lempar) l.t += dt * 2.6; K.lempar = K.lempar.filter(l => l.t < 1);
    const teks = jamTeks(K.waktu); if (teks !== K.teks) $('hudKiri').firstChild.textContent = K.teks = teks; if (!buka && !K.aktif && !K.antre.length && !K.pergi) { const f = K.tutup; kerja = null; f(K); }
  }
  function cincin(x, y, sisa) { G.bulat(c, x, y, 15, 15, '#0e0d12'); c.lineCap = 'butt'; c.strokeStyle = sisa > .5 ? '#4be07a' : sisa > .25 ? '#ffb800' : '#ff3b4e'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, sisa)); c.stroke(); }
  function gambarSiang() {
    G.latar(c, 'bengkel'); const K = kerja; if (!K) return; const p = K.aktif;
    K.antre.forEach((q, i) => { G.orang(c, 'p' + q.orang, 888 + i * 62, 590 - i * 4, 235); cincin(888 + i * 62, 338 - i * 4, 1 - q.t / (q.sabar + 14)); });
    if (K.pergi) { c.globalAlpha = 1 - K.pergi.t; G.motor(c, K.pergi.motor, 620 + K.pergi.t * 260, 590, .82, { putar: K.pergi.t * 8 }); c.globalAlpha = 1; }
    if (p) { const u = 1 - Math.pow(1 - p.maju, 3), g = p.kerjakan ? Math.sin(jam * 40) * 1.2 : 0; c.globalAlpha = u; G.motor(c, p.motor, 620 - (1 - u) * 150, 590 + g, .82, { putar: (1 - u) * -3 }); c.globalAlpha = 1; G.orang(c, 'p' + p.orang, 810, 602, 265); if (!p.kerjakan) cincin(810, 322, 1 - p.t / p.sabar); }
    G.orang(c, 'kamu', p && p.kerjakan ? 448 + Math.sin(jam * 5) * 8 : 395, 604, 270);
    if (p && p.kerjakan) { for (let i = 0; i < 6; i++) { const a = rnd() * 6.3, l = 12 + rnd() * 30; G.garis(c, [[590, 530], [590 + Math.cos(a) * l, 530 + Math.sin(a) * l]], 3, i % 2 ? '#ffe36b' : '#fff'); } G.kotak(c, 520, 322, 200, 16, 8, '#0e0d12'); G.kotak(c, 523, 325, 194 * (1 - p.kerjakan / p.lama), 10, 5, G.PINK); }
    for (const l of K.lempar) { const u = l.t, x0 = l.kiri ? 280 : 1000; G.ikon(c, l.id, x0 + (610 - x0) * u, 360 + 170 * u - Math.sin(Math.PI * u) * 130, 74); }
  }
  async function siang() {
    if (S.tahan > 0 && --S.tahan === 0) await dialog('polisi', 'Pak Dirman', ['Motormu sudah boleh diambil. Jangan saya lihat lagi jam satu malam.']);
    if (S.hari % A.kontesTiap === 3 && !S.tahu) { S.tahu = true; await dialog('p' + (1 + S.hari % 4), PELANGGAN[S.hari % 4], [`Bang, ikut ${tempat()} kan? Kata sepupu saya, jurinya paling cerewet soal ${L.KRITERIA[S.kontes.selera].toLowerCase()}.`]); }
    adegan = gambarSiang; const mulai = S.telat ? A.bukaTelat : A.buka; if (S.telat) kabar('Bangun kesiangan!', 'Bengkel baru buka jam ' + jamTeks(A.bukaTelat), 2); S.telat = false;
    const h = await new Promise(ok => { kerja = { waktu: mulai, berikut: .6, antre: [], aktif: null, lempar: [], dapat: 0, layani: 0, batal: 0, tutup: ok }; hud(true, mulai); panelBarang(); isi('bawahKanan', lencana('stok', 'Stok', () => { if (!kerja?.jeda) belanja(); })); });
    isi('pesan'); isi('ucap'); isi('bawahKanan'); await tanya([el('h2', '', 'Bengkel tutup'), el('p', '', `${h.layani} motor beres${h.batal ? `, ${h.batal} pelanggan pergi` : ''}. Untung hari ini ${rp(h.dapat)}.`)], [['Lanjut ke malam', 1, 'utama']]);
  }

  // ---------- malam ----------
  function papanNilai(m) { const n = L.nilai(m), d = el('div', 'nilai'); for (const k in L.KRITERIA) { const s = S.tahu && k === S.kontes.selera, i = el('i'); i.style.setProperty('--n', n[k] + '%'); d.append(el('span', s ? 'suka' : '', L.KRITERIA[k] + (s ? ' x2' : '')), i, el('span', '', n[k])); } const t = el('i'), q = Math.round(L.tenaga(m) * 100); t.style.setProperty('--n', (q - 95) * 3.6 + '%'); d.append(el('span', '', 'Mesin'), t, el('span', '', q)); return d; }
  function fotoPart(kat, id) { const k = document.createElement('canvas'); k.width = 260; k.height = 160; const q = k.getContext('2d'), m = { ...S.motor, [kat]: id }, z = { model: [130, 150, .62], cat: [130, 146, .58], velg: [-30, 190, 1.25], ban: [-30, 190, 1.25], shock: [265, 205, 1.3], rem: [-30, 190, 1.25], knalpot: [255, 165, 1.2], setang: [35, 330, 1.25], baut: [150, 190, 1.05], mesin: [140, 175, 1.35] }[kat]; G.motor(q, m, z[0], z[1], z[2], { tanpaBayang: 1 }); const i = new Image(); i.src = k.toDataURL(); i.alt = ''; i.style.cssText = 'width:100%;height:auto'; return i; }
  async function modif() {
    let kat = 'model', coba = { ...S.motor }; bersih(); adegan = () => { G.latar(c, 'garasi'); G.motor(c, coba, 640, 592, 1.15); };
    for (; ;) {
      hud(); const kini = L.ambil(kat, coba[kat]), punya = !kini.harga || S.punya[kat + kini.id], pas = S.motor[kat] === kini.id;
      const a = await new Promise(ok => {
        const k = el('div', 'kisi'); k.style.gridTemplateColumns = 'repeat(3,1fr)'; for (const q in KATEGORI) { const b = tombol(KATEGORI[q], () => ok(['kat', q]), 'barang' + (q === kat ? ' pilih' : '')); b.style.cssText = 'padding:.9cqw 0;font-size:1.7cqw' + (q === 'model' ? ';grid-column:1/-1' : ''); k.append(b); }
        const d = el('div', 'kisi'); d.style.cssText = `grid-template-columns:repeat(${L.PART[kat].length > 6 ? 3 : 2},1fr)`; for (const p of L.PART[kat]) { const b = tombol('', () => ok(['coba', p.id]), 'barang' + (p.id === kini.id ? ' pilih' : '')), g = !p.harga || S.punya[kat + p.id]; b.append(fotoPart(kat, p.id), el('span', '', p.nama), el('small', '', S.motor[kat] === p.id ? 'Terpasang' : g ? 'Punya' : rp(p.harga))); d.append(b); }
        const n = papanNilai(coba); n.style.marginTop = '1.1cqw';
        isi('kiri', el('h2', '', 'Bagian motor'), k, n); isi('kanan', el('h2', '', KATEGORI[kat]), d, tombol(pas ? 'Terpasang' : punya ? 'Pasang' : `Beli ${rp(kini.harga)}`, () => ok(['pasang']), 'lebar utama', pas || (!punya && kini.harga > S.uang))); isi('bawahKiri', lencana('garasi', 'Selesai', () => ok(['keluar'])));
      });
      if (a[0] === 'keluar') return bersih(); if (a[0] === 'kat') { kat = a[1]; coba = { ...S.motor }; } if (a[0] === 'coba') coba = { ...S.motor, [kat]: a[1] };
      if (a[0] === 'pasang') { if (!punya) { S.uang -= kini.harga; S.punya[kat + kini.id] = 1; } S.motor = { ...coba }; SU.baik(); simpan(); }
    }
  }
  const jalanan = razia => () => { G.latar(c, 'kota'); G.motor(c, S.motor, 640, 590, 1.1, { joki: G.PINK }); if (razia) { c.fillStyle = Math.sin(jam * 13) > 0 ? '#ff203850' : '#2060ff50'; c.fillRect(-G.E, 0, 1280 + 2 * G.E, 720); } };
  async function balapLiar() {
    const n = S.menangBalap, t = Math.min(S.uang, A.taruhan + n * 50), mr = { ...L.bawaan(), model: pilih(['bebek', 'matic', 'sport']), cat: pilih(['kuning', 'biru', 'putih']), velg: 'krom', ban: 'tipis', knalpot: 'krom', setang: 'jepit' };
    await dialog('rival', 'Bos Reno', [n ? 'Masih berani, tukang oli? Kali ini saya serius.' : 'Bengkel seberang jalan nih. Motor modifanmu bisa lari, atau cuma bisa dipajang?', `Taruhannya ${rp(t)}. Lurus sampai jembatan.`], 'kota');
    S.balap++; const m = await mainkan(MINI.balap(L.tenaga(S.motor), L.lawanBalap(n), S.motor, mr)); adegan = jalanan(false);
    if (m.menang) { S.uang += t; S.menangBalap++; rayakan(); } else S.uang -= t; hud(); await kabar(m.menang ? 'Menang balapan!' : 'Kalah tipis...', rp(m.menang ? t : -t), 1.8);
    const razia = rnd() * 100 < S.waspada || (!S.ditangkap && S.balap >= 2); S.waspada = Math.min(95, S.waspada + A.waspadaBalap); if (!razia) return simpan();
    SU.sirene(); adegan = jalanan(true);
    const kabur = await tanya([el('h2', '', 'ADA POLISI!'), el('p', '', `Menyerah: denda ${rp(A.dendaSerah)}, motor ditahan ${A.tahanSerah} hari. Kabur lalu tertangkap: denda ${rp(A.dendaKabur)}, ditahan ${A.tahanKabur} hari.`)], [['Kabur lewat gang', true, 'utama'], ['Menyerah', false]]);
    if (kabur) { const k = await mainkan(MINI.kabur()); if (k.lolos) { S.waspada = Math.min(95, S.waspada + 5); adegan = jalanan(false); rayakan(); await kabar('LOLOS!', 'Tapi polisi makin hafal motormu', 2); return simpan(); } }
    const denda = kabur ? A.dendaKabur : A.dendaSerah, pertama = !S.ditangkap++; S.uang -= denda; S.tahan = kabur ? A.tahanKabur : A.tahanSerah; S.telat = true; S.nama = Math.max(0, S.nama - 8); S.waspada = 10; hud(); simpan();
    await dialog('polisi', 'Pak Dirman', pertama ? ['Lepas helmnya. Lho... kamu kan yang ganti aki motor saya minggu lalu?', `Tetap saya tilang. Denda ${rp(denda)}, motor nginap ${S.tahan} hari.`, 'Tanganmu itu tangan mekanik, sayang kalau patah di aspal.', 'Kalau mau ngebut, ada jalur resmi di sirkuit. Pikirkan.'] : ['Kamu lagi, kamu lagi. Sampai saya hafal nomor rangkanya.', `Denda ${rp(denda)}, motor nginap ${S.tahan} hari.`], 'kota');
  }
  async function malam() {
    let ajakan = !S.tahan && S.uang >= 50 && S.hari % A.kontesTiap !== 0 && (S.hari === 2 || (S.hari > 2 && rnd() < .5)), ikut = false;
    for (; ;) {
      bersih(); hud(); simpan(); adegan = () => { G.latar(c, 'garasi'); if (S.tahan) G.tulis(c, 'Motormu di kantor polisi', 640, 540, 40, '#fff', { tepi: G.HITAM }); else G.motor(c, S.motor, 660, 590, 1.05); G.orang(c, 'kamu', 390, 608, 300); };
      ucap('Kamu', S.tahan ? `Motor ditahan ${S.tahan} hari lagi. Sepi garasi ini.` : S.tahu ? `${tempat()}: jurinya paling suka ${L.KRITERIA[S.kontes.selera].toLowerCase()}.` : `Waktunya nyiapin motor buat ${tempat()}.`);
      const a = await new Promise(ok => { isi('bawahKiri', lencana('hp', 'HP', () => ok('hp'), ajakan ? '1' : ''), lencana('garasi', 'Modif', () => ok('modif'), '', !!S.tahan)); isi('bawahKanan', lencana('stok', 'Stok', () => ok('stok')), lencana('tidur', 'Tidur', () => ok('tidur'))); });
      if (a === 'tidur') break; if (a === 'modif') await modif(); if (a === 'stok') { bersih(); await belanja(); }
      if (a === 'hp') { bersih(); if (!ajakan) await tanya([el('h2', '', 'Tidak ada pesan'), el('p', '', 'Grup motor lagi sepi. Waspada polisi turun kalau kamu libur balapan.')], [['Tutup', 1, 'utama']]); else if (await tanya([el('h2', '', 'Nomor tak dikenal'), el('p', '', `"Malam ini, jalan baru, jam 1. Berani?" Peluang digerebek polisi sekitar ${S.waspada}%.`)], [['Ikut balap liar', true, 'utama'], ['Nanti saja', false]])) { ajakan = false; ikut = true; await balapLiar(); } }
    }
    if (!ikut) S.waspada = Math.max(0, S.waspada - A.waspadaLibur); bersih();
  }

  // ---------- kontes ----------
  async function kontes() {
    bersih(); hud(); const rival = { model: ['bebek', 'matic', 'sport', 'sport'][Math.min(3, S.piala)], cat: pilih(['kuning', 'putih', 'biru']), velg: 'emas', ban: 'tipis', shock: 'ceper', rem: 'cakram', knalpot: 'krom', setang: 'jepit', baut: 'emas', mesin: 'std' };
    adegan = () => { G.latar(c, 'kontes'); G.orang(c, 'rival', 1222, 470, 235); G.motor(c, rival, 1075, 474, .8); G.orang(c, 'kamu', 58, 470, 235); if (!S.tahan) G.motor(c, S.motor, 205, 474, .8); };
    if (S.tahan) { const t = await tanya([el('h2', '', tempat()), el('p', '', `Hari ini kontes, tapi motormu masih di kantor polisi. Tebus sekarang ${rp(A.tebus)}?`)], [['Tebus motor', true, 'utama', S.uang < A.tebus], ['Lewatkan kontes', false]]); if (!t) { S.kontes = L.kontesBaru(S.piala, rnd); S.tahu = false; S.tahan--; return; } S.uang -= A.tebus; S.tahan = 0; hud(); }
    await tanya([el('h2', '', tempat()), el('p', '', `Lawanmu Bos Reno, bengkel seberang jalan. Nilai ${L.KRITERIA[S.kontes.selera].toLowerCase()} dihitung dua kali.`)], [['Mulai penjurian', 1, 'utama']]);
    const n = L.nilai(S.motor), r = S.kontes.rival, s = S.kontes.selera, papan = el('div', 'adu'), judul = el('h2', '', 'Penjurian'), kolom = [el('span', '', ''), ...Object.keys(L.KRITERIA).map(k => el('span', k === s ? 'suka' : '', L.KRITERIA[k] + (k === s ? ' x2' : ''))), el('span', '', 'Total')], kita = [el('span', 'm', 'Kamu')], dia = [el('span', 'r', 'Reno')]; for (let i = 0; i < 5; i++) { kita.push(el('b', 'm', '–')); dia.push(el('b', 'r', '–')); } papan.append(...kolom, ...kita, ...dia); isi('modal', judul, papan);
    for (const [i, k] of Object.keys(L.KRITERIA).entries()) { await tunggu(.9); const x = k === s ? 2 : 1; kita[i + 1].textContent = n[k] * x; dia[i + 1].textContent = r[k] * x; n[k] >= r[k] ? SU.nada(600, 900, .15, .2) : SU.nada(300, 200, .2, .2); }
    await tunggu(1); const a = L.total(n, s), b = L.total(r, s), menang = a >= b, hadiah = A.hadiah + S.piala * 300; kita[5].textContent = a; dia[5].textContent = b; judul.textContent = menang ? S.piala === 3 ? 'JUARA NASIONAL!' : 'JUARA 1!' : 'Kalah kali ini';
    if (menang) { S.uang += hadiah; S.nama = Math.min(100, S.nama + 10); rayakan(); } else SU.buruk(); hud();
    await new Promise(ok => $('modal').append(el('p', '', menang ? `Hadiah ${rp(hadiah)}. Nama bengkelmu naik.` : 'Reno senyum-senyum. Perbaiki nilai yang paling jauh kalah, lalu balas lagi.'), tombol('Pulang', ok, 'lebar utama')));
    if (menang) S.piala++; S.kontes = L.kontesBaru(S.piala, rnd); S.tahu = false;
  }

  // ---------- alur utama ----------
  async function mulai() {
    adegan = () => { G.latar(c, 'garasi'); G.motor(c, { cat: 'ungu', velg: 'emas', ban: 'tipis', shock: 'tabung', rem: 'cakram', knalpot: 'titan', setang: 'jepit', baut: 'emas', mesin: 'bore' }, 640, 500, 1.15); };
    const p = await tanya([el('p', '', 'Siang servis motor pelanggan. Malam bangun motor Thailook-mu, lalu menangkan kontesnya.')], S ? [[`Lanjut hari ${S.hari}`, 1, 'utama'], ['Mulai dari awal', 2]] : [['Buka bengkel', 2, 'utama']]);
    if (p === 2) { if (S && !await tanya([el('p', '', 'Hapus permainan yang lama?')], [['Ya, mulai baru', true, 'utama'], ['Batal', false]])) return mulai(); S = baru(); simpan(); hud(); await dialog('kamu', 'Kamu', ['Makibao Squad resmi buka! Modalnya kunci pas, kompresor bekas, dan motor tua satu.', 'Siang cari duit dari servis. Malamnya motor tua ini saya jadikan Thailook paling cakep se-kota.', 'Lima hari lagi ada kontes. Waktunya kerja.'], 'bengkel', S.motor); }
    for (; ;) {
      if (S.fase === 'siang') { await (S.hari % A.kontesTiap ? siang() : kontes()); S.fase = 'malam'; simpan(); }
      await malam(); S.hari++; S.fase = 'siang'; simpan(); hud(); await kabar('Hari ' + S.hari, S.hari % A.kontesTiap ? '' : 'Hari kontes!', 1.1);
    }
  }

  // ---------- putaran gambar & masukan ----------
  function langkah(dt) { jam += dt; for (const x of [...antreTunggu]) if ((x.d -= dt) <= 0) { antreTunggu.splice(antreTunggu.indexOf(x), 1); x.ok(); } langkahSiang(dt); if (mini && mini.hasil === undefined) { mini.langkah(dt); if (mini.hasil !== undefined) mini.selesai(); } for (const k of konfeti) { k.y += k.v * dt; k.x += Math.sin(jam * 4 + k.g) * 50 * dt; } konfeti = konfeti.filter(k => k.y < 740); }
  function gambar() { c.save(); mini ? mini.gambar(c) : adegan(); c.restore(); for (const k of konfeti) { c.save(); c.translate(k.x, k.y); c.rotate(jam * 5 + k.g); c.fillStyle = k.w; c.fillRect(-5, -3, 10, 6); c.restore(); } }
  function tekan(p) { SU.buka(); if (lanjutDialog) { const f = lanjutDialog; lanjutDialog = null; SU.klik(); return f(); } if (mini && mini.hasil === undefined) { mini.tekan(p); if (mini.hasil !== undefined) mini.selesai(); } }
  kanvas.addEventListener('pointerdown', e => { tekan({ x: e.offsetX / kanvas.clientHeight * 720 - G.E, y: e.offsetY / kanvas.clientHeight * 720 }); /* offset tetap benar walau layar diputar */ });
  addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat && (lanjutDialog || mini) && e.target.tagName !== 'BUTTON') { e.preventDefault(); tekan({ x: 1100, y: 690 }); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) SU.mesin(0); });
  // ---------- layar penuh (iPhone tidak menyediakannya, tombolnya disembunyikan) ----------
  { const d = document, r = d.documentElement, minta = r.requestFullscreen || r.webkitRequestFullscreen, b = $('penuh'), aktif = () => d.fullscreenElement || d.webkitFullscreenElement;
    if (minta && (d.fullscreenEnabled || d.webkitFullscreenEnabled)) { b.hidden = false; const tanda = () => { b.classList.toggle('aktif', !!aktif()); b.setAttribute('aria-label', aktif() ? 'Keluar dari layar penuh' : 'Layar penuh'); ukur(); }; tanda();
      b.onclick = async () => { b.blur(); try { if (aktif()) await (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { await minta.call(r); await screen.orientation?.lock?.('landscape'); } } catch { } };
      for (const e of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(e, tanda); } }
  function ukur() { const d = Math.min(2, devicePixelRatio || 1), l = kanvas.clientWidth, t = kanvas.clientHeight; kanvas.width = Math.max(1, l * d); kanvas.height = Math.max(1, t * d); const z = kanvas.height / 720; G.E = Math.max(0, (kanvas.width / z - 1280) / 2); c.setTransform(z, 0, 0, z, G.E * z, 0); gambar(); }
  let lalu = 0; function putar(n) { let s = Math.min(.25, Math.max(0, (n - lalu) / 1000)); while (s > 0) { langkah(Math.min(.04, s)); s -= .04; } lalu = n; // perangkat lambat: waktu dikejar, jam tidak ikut melambat
    gambar(); requestAnimationFrame(putar); }
  G.muat(n => $('muat').style.setProperty('--n', n * 100 + '%')).then(() => { $('muat').remove(); mulai(); addEventListener('resize', ukur); ukur(); requestAnimationFrame(n => { lalu = n; putar(n); }); });
  window.GAME = { get S() { return S; }, get mini() { return mini; }, get kerja() { return kerja; }, get dialog() { return !!lanjutDialog; }, langkah, gambar, tekan };
})();
