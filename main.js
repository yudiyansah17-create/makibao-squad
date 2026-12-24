(function () {
  const $ = i => document.getElementById(i), kanvas = $('k'), c = kanvas.getContext('2d'), A = L.ATUR, B = L.BARANG, rnd = Math.random, SU = MINI.S, U = window.SUASANA, KEL = window.KELUARGA, SLOT = ['makibao-2', 'makibao-2-b', 'makibao-2-c'];
  const angka = n => (n * 1000).toLocaleString('id-ID'), rp = n => (n < 0 ? '-' : '') + 'Rp\u00a0' + angka(Math.abs(n)), pilih = a => a[rnd() * a.length | 0];
  const baru = () => ({ hari: 1, fase: 'siang', uang: A.modal, nama: 50, level: 1, hitung: 0, stok: L.stokAwal(), waspada: A.waspadaAwal, motor: L.bawaan(), punya: {}, tahan: 0, telat: false, balap: 0, menangBalap: 0, ditangkap: 0, piala: 0, kontes: L.kontesBaru(0, rnd), tahu: false, skala: 1, kel: KEL.baru() });
  // Tiga slot simpanan. Slot pertama memakai kunci lama supaya permainan yang sudah ada tetap terbaca.
  const bacaSlot = i => { try { const s = JSON.parse(localStorage.getItem(SLOT[i])); if (s) { s.motor = { ...L.bawaan(), ...s.motor }; s.kel = { ...KEL.baru(), ...s.kel }; MISI.pindah(s); } return s; } catch { return null; } };
  let slot = 0, S = null; try { slot = +localStorage.getItem('makibao-slot') || 0; } catch { } if (!SLOT[slot] || !bacaSlot(slot)) slot = Math.max(0, SLOT.findIndex((_, i) => bacaSlot(i))); S = bacaSlot(slot);
  const simpan = () => { try { localStorage.setItem(SLOT[slot], JSON.stringify(S)); localStorage.setItem('makibao-slot', slot); } catch { } };
  const TEMPAT = ['Kontes Parkiran Ruko', 'Kontes Alun-Alun', 'Piala Provinsi', 'Kontes Nasional'], tempat = () => TEMPAT[Math.min(3, S.piala)];
  const KATEGORI = { model: 'Model motor', cat: 'Cat', velg: 'Velg', ban: 'Ban', shock: 'Shock', rem: 'Rem', knalpot: 'Knalpot', setang: 'Setang', baut: 'Baut', stiker: 'Stiker', lampu: 'Lampu', kolong: 'Neon', spion: 'Spion', mesin: 'Mesin' }, PELANGGAN = ['Dimas', 'Pak Haji Somad', 'Mbak Rini', 'Yoga', 'Bu Tini', 'Kevin', 'Mbak Sari', 'Pak Made']; // nomor 5-8 baru datang kalau gambarnya sudah ada

  // Komentar pelanggan. {b} = barang yang habis.
  const ULASAN = {
    habis: ['Udah jauh-jauh datang, {b} aja nggak ada.', 'Disuruh balik lagi nanti. {b} kosong, Bang?', 'Bengkel kok {b} habis. Raknya buat pajangan?', 'Katanya nunggu {b} masuk. Saya masuk bengkel sebelah aja.', 'Pulang dorong motor gara-gara {b} habis.', '{b} kosong. Niat buka bengkel nggak sih?'],
    lama: ['Nunggu sampai jenggotan, nggak disentuh juga.', 'Saya pulang, motornya masih sakit.', 'Antre bengkel rasa antre sembako.', 'Kopinya habis, sabarnya juga habis.', 'Kelamaan. Keburu lulus cicilan motornya.', 'Datang ganteng, pulang masuk angin.'],
    salah: ['Mekaniknya nebak-nebak, motor saya jadi kelinci percobaan.', 'Beres sih, tapi sempat salah pasang.', 'Yang rusak apa, yang dibongkar apa.', 'Salah ambil barang mulu, saya ikut deg-degan.', 'Akhirnya bener juga, setelah muter-muter.', 'Tolong mekaniknya dikasih kacamata.'],
    lambat: ['Hasilnya oke, nunggunya lumayan.', 'Beres, tapi agak lama. Untung ada wifi tetangga.', 'Lumayan. Bisa lebih cepat lagi harusnya.', 'Motor sehat, pantat pegal.', 'Oke lah, asal jangan pas buru-buru.', 'Rapi kerjanya, santai orangnya.'],
    puas: ['Cepat banget, helm belum sempat dilepas!', 'Sekali dengar langsung tahu rusaknya. Sakti!', 'Motor saya jadi enteng, dompet juga aman.', 'Langganan di sini aja, nggak pindah-pindah.', 'Mekaniknya ngerti motor, ngerti perasaan juga.', 'Mantap! Tetangga satu gang saya ajak ke sini.', 'Belum duduk udah beres. Rekomen!', 'Rapi, cepat, nggak banyak drama.'],
    ojol: ['Orderan selamat, bintang lima buat bengkelnya!', 'Cocok buat ojol, sat set langsung narik lagi.', 'Penumpang belum cancel, motor udah beres.'],
    sultan: ['Kembaliannya ambil saja. Bengkelnya saya suka.', 'Sopir saya bakal sering ke sini.', 'Cepat, rapi, sopan. Besok saya bawa motor yang satunya.'],
    nawar: ['Mau nawar jadi malu, kerjanya cepat banget.', 'Udah murah, cepat lagi. Besok saya tawar lagi.', 'Bayar penuh pun ikhlas.'],
  };
  const deretBintang = n => '★'.repeat(n) + '☆'.repeat(5 - n), teksRating = () => Math.max(1, S.nama / 20).toFixed(1).replace('.', ',');
  // Satu pelanggan = satu ulasan. Kembali: { b: bintang, t: komentar }.
  function ulas(q, jenis, b, barang = '') {
    const lalu = S.ulasan ||= [], teks = ULASAN[jenis].map(t => { const x = t.replace('{b}', barang.toLowerCase()); return x[0].toUpperCase() + x.slice(1); }), segar = teks.filter(t => !lalu.some(u => u.t === t)), u = { o: q.orang, b, t: pilih(segar.length ? segar : teks), h: S.hari };
    lalu.unshift(u); lalu.length = Math.min(lalu.length, 12); S.jumlahUlasan = (S.jumlahUlasan || 0) + 1; S.nama = L.rating(S.nama, b); if (kerja) { kerja.ulasan.push(u); MASALAH.catat(S, b); } return u;
  }
  function kartuUlasan(u) { const e = el('div', 'ulas' + (u.b < 3 ? ' jelek' : '')), a = el('div'); a.append(el('b', '', PELANGGAN[u.o - 1]), el('em', 'bintang', deretBintang(u.b)), el('small', '', 'Hari ' + u.h)); e.append(a, el('span', '', u.t)); return e; }
  async function lihatUlasan() {
    const a = (S.ulasan || []).slice(0, 8), k = el('div', 'buku'); for (const u of a) k.append(kartuUlasan(u)); $('modal').classList.add('toko');
    await tanya([el('h2', '', 'Kata pelanggan'), el('p', '', a.length ? `Rating ${teksRating()} dari 5, sudah ${S.jumlahUlasan} ulasan. Rating bagus, pelanggan makin ramai.` : 'Belum ada ulasan. Layani pelanggan dulu.'), k], [['Tutup', 1, 'utama']]); $('modal').classList.remove('toko');
  }

  // ---------- alat UI ----------
  let adegan = () => G.latar(c, 'garasi'), mini = null, jam = 0, konfeti = [], kerja = null;
  const el = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = G.isi(x); return e; };
  const tombol = (x, f, k = '', mati) => { const b = el('button', k, x); b.disabled = !!mati; b.onclick = () => { SU.buka(); SU.klik(); f(b); }; return b; };
  const isi = (id, ...a) => { $(id).hidden = !a.length; $(id).replaceChildren(...a); };
  const bersih = () => ['kiri', 'kanan', 'pesan', 'ucap', 'kombo', 'komen', 'bawahKiri', 'bawahKanan', 'modal'].forEach(i => isi(i)) || lepasAnalog(true);
  const ucap = (n, t, s) => { const a = [el('b', '', n + ':'), document.createTextNode(G.isi(t))]; if (s) a.push(el('small', '', s)); isi('ucap', ...a); };
  // Analog: digeser jari atau mouse. Di laptop bisa juga tombol panah / WASD, Enter untuk masuk.
  const tekanan = new Set(), PANAH = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
  // x, y = letak jari (-1..1) menurut layar game. Jari yang nyaris diam atau sedikit melenceng tidak dihitung; saat naik motor, belok butuh geseran yang jelas.
  const ambang = (n, a) => Math.sign(n) * Math.max(0, Math.abs(n) - a) / (1 - a);
  function stik(x, y) { if (mini?.stik) { const p = Math.hypot(x, y), k = p ? ambang(p, .1) / p : 0; mini.stik = { x: ambang(x * k, mini.tuas ? .16 : 0), y: y * k }; if (x || y) isi('ucap'); } const e = $('analog'); e.style.setProperty('--x', x * 5.4 + 'cqw'); e.style.setProperty('--y', y * 5.4 + 'cqw'); }
  function lepasAnalog(sembunyi) { tekanan.clear(); stik(0, 0); if (sembunyi) $('analog').hidden = true; }
  { const e = $('analog'), tegak = matchMedia('(max-width:500px) and (orientation:portrait)'); let jari = null; // HP tegak: gamenya diputar 90 derajat (index.html), arah jarinya ikut diputar
    const geser = v => { const r = e.getBoundingClientRect(), a = (v.clientX - r.left - r.width / 2) / (r.width * .36), b = (v.clientY - r.top - r.height / 2) / (r.height * .36), [x, y] = tegak.matches ? [b, -a] : [a, b], p = Math.max(1, Math.hypot(x, y)); stik(x / p, y / p); }, lepas = v => { if (v.pointerId === jari) { jari = null; lepasAnalog(); } };
    e.addEventListener('pointerdown', v => { v.preventDefault(); SU.buka(); jari = v.pointerId; try { e.setPointerCapture(jari); } catch { } geser(v); }); e.addEventListener('pointermove', v => { if (v.pointerId === jari) geser(v); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(n, lepas);
    const kunci = () => { let x = 0, y = 0; for (const k of tekanan) { x += PANAH[k][0]; y += PANAH[k][1]; } const p = Math.max(1, Math.hypot(x, y)); stik(x / p, y / p); };
    addEventListener('keydown', v => { const k = v.key.toLowerCase(); if (!mini?.stik || $('analog').hidden) return; if (PANAH[k]) { v.preventDefault(); tekanan.add(k); kunci(); } else if (k === 'enter' && v.target.tagName !== 'BUTTON') mini.masuk(); }); addEventListener('keyup', v => { if (tekanan.delete(v.key.toLowerCase())) kunci(); }); addEventListener('blur', () => lepasAnalog()); }
  const lencana = (id, nama, f, tanda, mati) => { const b = tombol('', f, '', mati); b.append(G.ikonElemen(id), document.createTextNode(nama)); if (tanda) b.append(el('i', '', tanda)); return b; };
  const jamTeks = w => { const m = Math.floor(w * 60 + 1e-6); return String(m / 60 | 0).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  // Jam di luar jam kerja: jalan terus dari tutup bengkel sampai tidur. laju = menit permainan per detik, batas = tidak lewat dari jam ini.
  let jH = null; const aturJam = (w, laju, batas) => { jH = { w: Math.min(w, batas), laju, batas }; S.jam = jH.w; }, majuJam = h => { if (jH) { jH.w = Math.min(jH.batas, jH.w + h); S.jam = jH.w; tulisJam(); } };
  function tulisJam() { const e = $('hudKiri').firstChild, t = jamTeks(jH.w); if (e && e.textContent !== t) e.textContent = t; }
  function langkahJam(dt) { if (!jH || kerja || (mini && !mini.pergi) || $('hudKiri').hidden) return; jH.w = Math.min(jH.batas, jH.w + dt * jH.laju / 60); S.jam = jH.w; tulisJam(); }
  function hud(tampil = true, waktu = kerja ? undefined : jH?.w) {
    $('hudKiri').hidden = $('hudKanan').hidden = !tampil; $('penuh').classList.toggle('sembunyi', !tampil); $('menu').hidden = !tampil; if (!tampil) return; const k = A.kontesTiap - S.hari % A.kontesTiap, n = Math.max(1, Math.round(S.nama / 20)), m = waktu == null ? null : Math.floor(waktu * 60);
    const bintang = el('span', '', `Rating ${teksRating()} `); bintang.append(el('em', 'bintang', deretBintang(n))); bintang.lastChild.style.fontStyle = 'normal';
    $('hudKiri').replaceChildren(el('b', '', m == null ? 'Hari ' + S.hari : jamTeks(waktu)), el('span', '', L.namaHari(S.hari) + (m == null ? '' : `, hari ${S.hari}`) + '  ·  ' + (S.hari % A.kontesTiap ? `Kontes ${k} hari lagi` : 'Hari kontes')), bintang, ...(MASALAH.ringkas(S) ? [el('span', 'masalah', MASALAH.ringkas(S))] : []));
    const u = el('b', '', rp(S.uang)); u.id = 'uang'; $('hudKanan').replaceChildren(u, el('span', '', `${S.master ? 'Master ' + S.master : 'Level ' + S.level}  ·  ${S.hitung}/${L.targetLevel(S.level)} pelanggan`), el('span', '', (S.misi ? `Misi ${MISI.beres(S).filter(Boolean).length}/${1 + S.misi.tugas.length}  ·  ` : '') + `Waspada polisi ${S.waspada}%`));
  }
  const antreTunggu = [], tunggu = d => new Promise(ok => antreTunggu.push({ d, ok })); let kabarKe = 0;
  async function kabar(t, k = '', d = 1.4) { const n = ++kabarKe, e = $('kabar'); e.textContent = G.isi(t); if (k) e.append(el('small', '', k)); e.classList.toggle('siang', !!kerja); e.hidden = false; await tunggu(d); if (n === kabarKe) e.hidden = true; }
  // Komentar pelanggan: kartu kecil di atas tombol Stok, tidak menutupi pesanan.
  let komenKe = 0; async function komen(u) { const n = ++komenKe; isi('komen', kartuUlasan(u)); await tunggu(4); if (n === komenKe) isi('komen'); }
  const tanya = (a, ops) => new Promise(ok => { const t = el('div', 'tombol'); ops.forEach(([x, v, k, m]) => t.append(tombol(x, () => { isi('modal'); ok(v); }, k, m))); isi('modal', ...a, t); });
  let lanjutDialog = null, bicaraMulai = 0;
  // ---------- nama bengkel: dipilih pemain, dipasang di papan depan dan dipakai naskah lewat {bengkel} ----------
  const rapikan = t => t.replace(/[{}<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20), SARAN = ['Jaya Motor', 'Berkah Motor', 'Dua Saudara', 'Sinar Knalpot', 'Raja Velg', 'Maju Lancar', 'Oli Bersaudara', 'Gaspol Garage'];
  async function namai(wajib) {
    const i = el('input'), k = el('canvas', 'plakat'), s = el('div', 'saran'), lukis = () => G.plakat(rapikan(i.value) || 'Bos Bengkel', k); Object.assign(i, { type: 'text', maxLength: 20, value: S.bengkel || '', placeholder: 'Bos Bengkel', autocomplete: 'off', spellcheck: false, enterKeyHint: 'done', oninput: lukis }); i.setAttribute('aria-label', 'Nama bengkel');
    i.onkeydown = v => { v.stopPropagation(); if (v.key === 'Enter') { i.blur(); $('modal').querySelector('.tombol .utama')?.click(); } }; k.setAttribute('aria-hidden', 'true'); let n = rnd() * SARAN.length | 0; s.append(i, tombol('Acak', () => { i.value = SARAN[n = (n + 1) % SARAN.length]; lukis(); })); lukis(); document.fonts?.load('italic 800 40px "Barlow Condensed"').then(lukis, () => { });
    if (await tanya([el('h2', '', 'Beri nama bengkelmu'), k, s, el('p', 'kecil', 'Dipasang di papan depan dan dipakai di cerita. Bisa diganti lagi lewat tombol Squad.')], [...(wajib ? [] : [['Batal', 0]]), ['Pasang papan', 1, 'utama']])) { S.bengkel = G.nama = rapikan(i.value) || 'Bos Bengkel'; simpan(); }
  }
  // ---------- cerita: naskahnya di cerita.js ----------
  const punya = id => !!S?.tim?.[id] && !(id === 'yoga' && MASALAH.yogaPergi(S)), langkahCerita = () => CERITA.LANGKAH[S.bab || 0], siapCerita = x => x && (!x.syarat || x.syarat(S));
  async function omong(baris, latar = 'garasi', motor) {
    bersih(); let siapa = 'kamu', lawan = baris.find(b => b[0] !== 'kamu')?.[0], foto = '', lewati = false; const lukis = typeof latar === 'function' ? latar : () => G.latar(c, latar);
    if (latar !== 'tetap') adegan = () => { const b = w => ({ bicara: siapa === w && lanjutDialog && jam - bicaraMulai < 1.6 }); lukis(); if (motor || !lawan) (typeof motor === 'function' ? motor : (...a) => G.motor(c, S.motor, ...a))(lawan ? 640 : 700, lawan ? 560 : 592, lawan ? .85 : 1.05); G.orang(c, 'kamu', lawan ? 330 : 390, 612, 320, b('kamu')); if (lawan) G.orang(c, lawan, 950, 612, 320, b(lawan)); if (foto) { c.fillStyle = '#08070bb8'; c.fillRect(-G.E, 0, 1280 + 2 * G.E, 720); G.foto(c, foto === 'utuh', 640, 300, 560); } };
    isi('bawahKanan', tombol('Lewati', () => { lewati = true; const f = lanjutDialog; lanjutDialog = null; f?.(); }));
    for (const [w, t, f] of baris) { siapa = w; if (w !== 'kamu') lawan = w; if (f !== undefined) foto = f; bicaraMulai = jam; ucap(CERITA.TOKOH[w], t, 'Klik untuk lanjut'); if (!lewati) await new Promise(ok => lanjutDialog = ok); } isi('ucap'); isi('bawahKanan'); return lewati;
  }
  const kartuBab = ([no, judul]) => { bersih(); return tanya([el('p', 'suka', no), el('h2', '', judul)], [['Lanjut', 1, 'utama']]); };
  // ---------- kisah Laras: naskahnya di keluarga.js ----------
  const MOTOR_LARAS = { ...L.bawaan(), model: 'matic', servis: 1, cat: 'kusam' }, langkahKisah = () => KEL.LANGKAH[S.kel.bab], siapKisah = x => !!x && S.hari >= S.kel.jeda && x.syarat(S);
  const roda3 = (x, y, z) => { if (PANGGUNG.on(c)) return G.motor(c, { ...MOTOR_LARAS, cat: 'biru' }, x, y, z, { roda3: 1 }); const g = G.img.perabot_roda3; if (g) { const w = 350 * z, s = w / 508; G.bulat(c, x - w / 2 + 168 * s, y - 68 * s, 50 * s, 60 * s, '#1a1a20'); G.bulat(c, x - w / 2 + 172 * s, y - 68 * s, 24 * s, 32 * s, '#8d93a0'); return c.drawImage(g, x - w / 2, y - w * g.height / g.width, w, w * g.height / g.width); } G.kotak(c, x - 196 * z, y - 104 * z, 120 * z, 16 * z, 7 * z, '#ff0a90'); G.bulat(c, x - 184 * z, y - 46 * z, 33 * z, 48 * z, '#17161c'); G.bulat(c, x - 184 * z, y - 46 * z, 20 * z, 32 * z, '#c3c9d3'); G.bulat(c, x - 184 * z, y - 46 * z, 6 * z, 9 * z, '#17161c'); G.garis(c, [[x - 184 * z, y - 46 * z], [x - 110 * z, y - 46 * z]], 8 * z, '#5a5d66'); G.motor(c, { ...MOTOR_LARAS, cat: 'biru' }, x, y, z); };
  async function kisah(saat, info = {}) {
    const x = langkahKisah(), k = S.kel; if (!siapKisah(x) || x.saat !== saat || (x.tempat && x.tempat !== info.tempat)) return false; if (x.saat === 'nikah') return menikah(x); if (x.bab) await kartuBab(x.bab);
    await omong(x.isi(S), x.tempat ? () => MINI.latarToko(c, x.tempat) : x.latar || 'garasi', x.motor === 'roda3' ? roda3 : x.motor && ((...a) => G.motor(c, MOTOR_LARAS, ...a))); k.bab++; k.jeda = S.hari + x.tunggu; KEL.ubah(S, 5); if (k.bab === 4) { rayakan(); await kabar('Jadian!', 'Jaga baik-baik ya', 2); } if (k.bab === 7) { rayakan(); await kabar('Restu didapat!', 'Pak Arif naik motor lagi', 2.2); } simpan(); return true;
  }
  async function menikah(x) {
    const [kecil, besar] = KEL.NIKAH; await kartuBab(x.bab); const a = await tanya([el('h2', '', 'Mau nikah seperti apa?'), el('p', '', 'Laras bilang yang penting sah dan tamunya kenyang. Pesta besar membuat satu kampung bicara soal bengkelmu.')], [[`Sederhana ${rp(kecil)}`, 1, 'utama'], [`Meriah ${rp(besar)}`, 2, '', S.uang < besar], ['Belum dulu', 0]]); if (!a) return false;
    S.uang -= a === 2 ? besar : kecil; if (a === 2) S.nama = Math.min(100, S.nama + 12); bersih(); hud(); const tamu = a === 2 ? [['p4', 120], ['p1', 240], ['rival', 1190], ['p2', 1060], ['mira', -10], ['ujang', 1310]] : [['p4', 150], ['p1', 1140]]; let bicara = '';
    adegan = () => { G.latar(c, 'nikah'); for (const [o, x] of tamu) if (G.img[o]) G.orang(c, o, x, 640, 285, { lompat: Math.abs(Math.sin(jam * 3 + x)) * 7 }); G.orang(c, 'polisi', 300, 632, 290, { bicara: bicara === 'polisi' }); G.orang(c, 'arif', 420, 640, 300, { bicara: bicara === 'arif' }); G.orang(c, 'p3', 960, 632, 285, { bicara: bicara === 'p3' }); G.orang(c, 'kamu_nikah', 590, 606, 318, { bicara: bicara === 'kamu' }); G.orang(c, 'laras_nikah', 726, 606, 306, { bicara: bicara === 'laras' }); };
    rayakan(); await kabar('SAH!', a === 2 ? 'Satu kampung datang' : 'Sederhana dan hangat', 2.2);
    for (const [w, t] of [['arif', 'Jaga dia. Dan jaga dirimu juga, itu bagian yang sering dilupakan orang bengkel.'], ['polisi', 'Hari ini saya tidak menilang siapa-siapa. Kecuali yang ambil rendangnya dua kali.'], ['p3', 'Dari es teh dua gelas, jadi pelaminan. Warung saya memang membawa berkah.'], ['laras', 'Mas, spionku miring.'], ['kamu', 'Coba saya lihat lebih lama.']]) { bicara = w; bicaraMulai = jam; ucap(CERITA.TOKOH[w], t, 'Klik untuk lanjut'); await new Promise(ok => lanjutDialog = ok); } isi('ucap'); rayakan();
    Object.assign(S.kel, { bab: S.kel.bab + 1, nikah: S.hari, akur: Math.max(80, S.kel.akur) }); await gabung('laras'); simpan(); return true;
  }
  const petunjukKisah = () => { const x = langkahKisah(); return !x ? 'Kisah berikutnya: anggota keluarga baru. Segera datang.' : S.hari < S.kel.jeda && x.syarat(S) ? 'Tunggu besok.' : x.saat === 'nikah' && x.syarat(S) ? 'Semuanya siap. Buka menu Rumah malam hari.' : siapKisah(x) && x.saat === 'pagi' && S.kel.bab < 2 ? 'Buka bengkel besok pagi. Ada pelanggan yang istimewa.' : siapKisah(x) && x.saat === 'malam' ? 'Besok malam ada yang mau Laras bicarakan.' : x.petunjuk; };
  // ---------- rumah ----------
  const hatiAkur = () => { const n = Math.round(S.kel.akur / 20); for (let i = 0; i < 5; i++) { c.save(); c.translate(552 + i * 44, 118); c.scale(1.05, 1.05); G.jalur(c, 'M0,14 C-22,-2 -16,-19 -5,-16 C-1,-15 0,-11 0,-9 C0,-11 1,-15 5,-16 C16,-19 22,-2 0,14 Z', i < n ? '#ff3d7f' : '#2b2a36', '#fff', 3); c.restore(); } };
  let senang = -9; async function obrolan(daftar, nama, latar) {
    const k = S.kel, no = k[nama] || 0, [t, ...jawab] = daftar[no % daftar.length]; k[nama] = no + 1; bersih(); adegan = latar; bicaraMulai = jam; const ops = (no % 2 ? [...jawab].reverse() : jawab).map(j => [j[0], j]), j = await tanya([el('p', 'suka', 'Laras'), el('p', '', t)], ops);
    KEL.ubah(S, j[1]); if (j[1] > 4) { SU.baik(); senang = jam; } else if (j[1] < 0) SU.buruk(); bicaraMulai = jam; ucap('Laras', j[2], (j[1] > 0 ? 'Makin akur' : 'Laras agak kesal') + '. Klik untuk lanjut'); await new Promise(ok => lanjutDialog = ok); simpan();
  }
  async function rumah(ikut) {
    const k = S.kel; let makan = false; const layar = () => { RUMAH.gambar(c, k, { makan }); const b = lanjutDialog && jam - bicaraMulai < 1.6, l = jam - senang < 1 ? Math.abs(Math.sin((jam - senang) * 7)) * 16 : 0; G.orang(c, 'kamu', 478, 660, 330); if (k.nikah && !ikut) G.orang(c, 'laras', 812, 660, 316, { bicara: b, lompat: l }); if (k.nikah || KEL.kenal(S)) hatiAkur(); };
    for (; ;) {
      bersih(); hud(); simpan(); adegan = layar; const kenal = KEL.kenal(S), sudah = k.malam === S.hari, x = langkahKisah(), tua = ikut && k.nikah;
      ucap(k.nikah ? 'Laras' : 'Kamu', tua ? 'Zzz... makanannya di bawah tudung saji, Mas.' : k.nikah ? k.akur >= 70 ? 'Besok aku bikinkan bekal buat pelanggan juga.' : k.akur >= 40 ? 'Sini duduk dulu, Mas.' : 'Oh, ingat rumah juga.' : KEL.RUMAH[k.rumah - 1].kata, petunjukKisah());
      const a = await new Promise(ok => { isi('bawahKiri', ...(k.nikah ? [lencana('makan', 'Makan', () => ok('makan'), '', tua || k.makan === S.hari), lencana('obrol', 'Ngobrol', () => ok('obrol'), '', tua || sudah)] : kenal ? [lencana('obrol', 'Telepon', () => ok('telp'), sudah ? '' : '1', sudah)] : []), lencana('perabot', 'Perabot', () => ok('perabot')), ...(k.rumah < 3 ? [lencana('pindah', 'Pindah', () => ok('pindah'), S.level >= KEL.RUMAH[k.rumah].lv && S.uang >= KEL.RUMAH[k.rumah].harga ? '!' : '')] : [])); isi('bawahKanan', ...(x?.saat === 'bangun' ? [lencana('roda3', 'Roda tiga', () => ok('roda3'), '!')] : x?.saat === 'nikah' && siapKisah(x) ? [lencana('obrol', 'Menikah', () => ok('nikah'), '!')] : []), lencana('garasi', 'Garasi', () => ok(0))); });
      if (!a) break; if (a === 'telp') { k.malam = S.hari; await obrolan(KEL.TELEPON, 'telp', layar); } if (a === 'obrol') { k.malam = S.hari; await obrolan(KEL.NGOBROL, 'obrol', layar); }
      if (a === 'makan') { k.makan = S.hari; makan = true; bersih(); KEL.ubah(S, 5); SU.baik(); senang = jam; ucap('Laras', 'Ayo makan dulu, Mas.'); await kabar('Makan malam', pilih(KEL.MAKAN), 2.6); makan = false; }
      if (a === 'perabot' || a === 'roda3') isi('ucap'); if (a === 'nikah') await kisah('nikah'); if (a === 'perabot') await beliPerabot(); if (a === 'pindah') await pindahRumah(); if (a === 'roda3') await bangunRoda3();
    }
    bersih();
  }
  async function beliPerabot() {
    const k = S.kel; for (; ;) {
      const e = el('div', 'buka perabot'), a = await new Promise(ok => { for (const id in KEL.PERABOT) { const q = KEL.PERABOT[id], b = tombol('', () => ok(id), k.perabot[id] ? 'punya' : '', k.perabot[id] || S.uang < q.beli); b.append(RUMAH.perabotElemen(id), el('b', '', q.nama), el('span', '', k.perabot[id] ? 'Sudah ada' : rp(q.beli))); e.append(b); } isi('modal', el('h2', '', 'Isi rumah'), el('p', '', KEL.pacar(S) ? 'Rumah yang nyaman bikin kalian makin akur.' : 'Sedikit demi sedikit, kontrakannya jadi rumah.'), e, tombol('Tutup', () => ok(0), 'lebar utama')); });
      if (!a) return isi('modal'); S.uang -= KEL.PERABOT[a].beli; k.perabot[a] = 1; if (KEL.pacar(S)) KEL.ubah(S, 4); SU.baik(); hud(); simpan();
    }
  }
  async function pindahRumah() {
    const k = S.kel, r = KEL.RUMAH[k.rumah], kurang = S.level < r.lv; bersih(); adegan = () => G.latar(c, 'rumah' + (k.rumah + 1)); const a = await tanya([el('h2', '', r.nama), el('p', '', r.kata), el('p', 'suka', kurang ? `Terbuka di level ${r.lv}` : rp(r.harga))], [['Beli rumah ini', 1, 'utama', kurang || S.uang < r.harga], ['Nanti dulu', 0]]); if (!a) return;
    S.uang -= r.harga; k.rumah++; if (KEL.pacar(S)) KEL.ubah(S, 10); hud(); simpan(); rayakan(); await kabar(r.nama + '!', 'Perabotnya sudah ikut pindah', 2.2);
  }
  async function bangunRoda3() {
    const k = S.kel, h = KEL.biayaRoda3(S), e = el('div', 'misi'), baris = (ok, t, n) => { const d = el('div', ok ? 'ok' : ''); d.append(el('i', '', ok ? '✓' : ''), el('span', '', t), el('b', '', ok ? 'Beres' : n)); e.append(d); }; baris(k.bersih >= KEL.HARI_BERSIH, `${KEL.HARI_BERSIH} malam tanpa balapan liar`, `${Math.min(k.bersih, KEL.HARI_BERSIH)}/${KEL.HARI_BERSIH}`); baris(k.akur >= KEL.AKUR_RESTU, 'Akur dengan Laras', `${k.akur}/${KEL.AKUR_RESTU}`);
    const siap = siapKisah(langkahKisah()), a = await tanya([el('h2', '', 'Motor roda tiga'), el('p', '', 'Pak Arif kangen naik motor. Buatkan yang semua tuasnya di tangan.'), e], [[`Bangun ${rp(h)}`, 1, 'utama', !siap || S.uang < h], ['Tutup', 0]]); if (!a) return; S.uang -= h; hud(); await kisah('bangun'); await kabar('Motornya jadi!', 'Besok pagi Pak Arif datang', 2);
  }
  // ---------- malam Minggu: naik motor berdua ----------
  const TUJUAN = { pasar: ['Pasar malam', 'pasar_malam'], mini: ['Minimarket', 'minimarket'] };
  async function malamMinggu() {
    const teman = KEL.pacar(S) || S.kel.bab >= 3 ? 'laras' : punya('yoga') ? 'p4' : 'p1', nama = MINI.TEMAN[teman].nama, cinta = teman === 'laras', sudah = {}, mampir = {}; bersih(); hud(); adegan = () => { G.latar(c, 'garasi'); G.motor(c, motorJalan(), 640, 592, 1.05); G.orang(c, 'kamu', 390, 608, 300); G.orang(c, teman, 930, 608, 292); };
    if (!await tanya([el('h2', '', 'Malam Minggu!'), el('p', '', cinta ? 'Laras sudah siap dengan helmnya. Kamu yang pegang setang, bebas mau ke mana: minimarket, atau pasar malam di ujung jalan.' : `${nama} juga lagi nggak ada kerjaan. Kamu yang pegang setang, bebas mau ke mana: minimarket, atau pasar malam di ujung jalan.`)], [['Naik motor', 1, 'utama'], ['Di rumah saja', 0]])) return false;
    if (!S.tahan) await pilihMotor('malming'); const empuk = S.tahan ? 2 : GARASI.EMPUK[S.motor.model] ?? 1; if (GARASI.daftar(S).length > 1) { adegan = () => { G.latar(c, 'garasi'); G.motor(c, motorJalan(), 640, 592, 1.05); G.orang(c, 'kamu', 390, 608, 300); G.orang(c, teman, 930, 608, 292, { bicara: 1 }); }; await omong([[teman, GARASI.KATA[cinta ? 'laras' : 'lain'][empuk]]], 'tetap'); } if (cinta) KEL.ubah(S, empuk - 1);
    const j = MINI.kendara(motorJalan(), teman);
    for (; ;) { j.lanjut(); const jalan = mainkan(j); $('analog').hidden = false; await jalan; lepasAnalog(true); if (j.hasil === 'rumah') break; adegan = () => j.gambar(c); mampir[j.hasil] = 1; await diTempat(j.hasil, teman, nama, cinta, sudah); }
    const n = Object.keys(mampir).length ? Math.round(Math.min(10, j.hati * .35) + j.nyaman / 25) - (j.nyaman < 30 ? 6 : 0) : 2; if (cinta) KEL.ubah(S, n); else S.nama = Math.min(100, S.nama + 2); adegan = () => { G.latar(c, 'garasi'); G.motor(c, motorJalan(), 640, 592, 1.05); G.orang(c, 'kamu', 390, 608, 300); G.orang(c, teman, 930, 608, 292, { bicara: 1 }); }; hud(); simpan();
    await tanya([el('h2', '', 'Pulang dengan selamat'), el('p', '', `Kenyamanan ${Math.round(j.nyaman)} dari 100, ${cinta ? 'hati' : 'poin seru'} terkumpul ${j.hati}.${j.pas ? ' Tertib di lampu merah.' : ''}`), el('p', 'suka', cinta ? j.nyaman > 70 ? '"Boncengannya enak, Mas. Aku hampir ketiduran."' : '"Lain kali pelan-pelan ya, Mas."' : j.nyaman > 70 ? '"Mantap, Bang. Jok belakang bintang lima."' : '"Minggu depan saya jalan kaki saja, Bang."')], [['Masuk', 1, 'utama']]); bersih(); return true;
  }
  async function diTempat(ke, teman, nama, cinta, sudah) {
    const [judul, latar] = TUJUAN[ke]; hud(); for (; ;) {
      adegan = () => { G.latar(c, latar); G.orang(c, 'kamu', 470, 648, 325); G.orang(c, teman, 830, 648, 314, { bicara: 1 }); }; hud(); const lama = adegan, ops = ke === 'pasar' ? [['Jajan', 'jajan'], ['Lempar balon Rp 20.000', 'balon', 20], ['Naik bianglala Rp 30.000', 'bianglala', 30]] : [['Jajan', 'jajan'], ['Duduk di depan sambil ngobrol', 'duduk']];
      const a = await tanya([el('h2', '', judul), el('p', '', 'Mau ngapain?')], [...ops.map(([t, id, h = 0]) => [t, id, 'utama', sudah[ke + id] || S.uang < h]), ['Naik motor lagi', 0]]); if (!a) break; sudah[ke + a] = 1;
      if (a === 'jajan') { const m = await mainkan(MINI.jajan(ke, teman)), h = m.beli * 15; S.uang -= h; if (cinta) KEL.ubah(S, m.benar * 3 - 2); else S.nama = Math.min(100, S.nama + m.benar); adegan = lama; hud(); if (m.benar > 2) rayakan(); await tanya([el('h2', '', m.benar > 3 ? 'Tahu banget seleranya!' : m.benar > 1 ? 'Kenyang!' : 'Salah beli melulu'), el('p', '', `${m.benar} dari 4 jajanan tepat. Habis ${rp(h)}.`)], [['Lanjut', 1, 'utama']]); }
      if (a === 'balon') { S.uang -= 20; const m = await mainkan(MINI.balon()); adegan = lama; hud(); const dapat = m.kena >= 3, baruPunya = dapat && !S.kel.perabot.boneka; if (dapat) { rayakan(); if (cinta) KEL.ubah(S, 6); S.kel.perabot.boneka = 1; } await tanya([el('h2', '', dapat ? 'Dapat boneka!' : 'Belum beruntung'), el('p', '', `${m.kena} balon pecah. ` + (dapat ? baruPunya ? 'Bonekanya dipajang di rumah.' : 'Boneka kedua diberikan ke anak kecil yang menonton dari tadi.' : 'Abangnya senyum, tapi senyumnya mencurigakan.'))], [['Lanjut', 1, 'utama']]); }
      if (a === 'bianglala') { S.uang -= 30; hud(); await omong(cinta ? pilih([[['laras', 'Dari atas sini bengkelmu kelihatan, Mas. Yang lampunya paling kecil.'], ['kamu', 'Nanti saya bikin yang paling terang.'], ['laras', 'Yang kecil juga nggak apa-apa. Asal lampunya selalu nyala.']], [['laras', 'Mas takut ketinggian?'], ['kamu', 'Nggak. Cuma bautnya itu lho, saya lihat ada yang kendor.'], ['laras', 'Mas, malam ini jangan jadi mekanik dulu.']]]) : [[teman, 'Bang, kok kita berdua naik bianglala?'], ['kamu', 'Jangan dibahas.'], [teman, 'Siap. Pemandangannya bagus sih.']], latar); adegan = lama; if (cinta) KEL.ubah(S, 6); }
      if (a === 'duduk') { if (cinta) await obrolan(KEL.KENCAN, 'kencan', lama); else await omong([[teman, 'Enaknya duduk di depan minimarket itu gratis, Bang.'], ['kamu', 'Kopinya nggak.'], [teman, 'Ya makanya saya yang duduk, Abang yang beli kopi.']], latar); adegan = lama; }
      simpan();
    }
    bersih();
  }
  // Memainkan langkah cerita kalau waktunya cocok. info = { tempat, beres } untuk sore dan kerja.
  async function cerita(saat, info = {}) {
    const x = langkahCerita(); if (!siapCerita(x) || x.saat !== saat || (x.tempat && x.tempat !== info.tempat) || (x.target && info.beres < x.target)) return false;
    if (x.bab && !(saat === 'pilih' && S.akhir)) await kartuBab(x.bab);
    const latar = x.tempat ? () => MINI.latarToko(c, x.tempat) : saat === 'pagi' ? 'bengkel' : saat === 'juara' ? 'kontes' : 'garasi'; if (saat === 'pilih') return pilihanAkhir(x);
    await omong(x.isi, latar, x.motor); S.bab = (S.bab || 0) + 1; if (x.gabung) await gabung(x.gabung); if (saat === 'juara') { rayakan(); await tanya([el('p', 'suka', 'Tamat'), el('h2', '', '{bengkel}, lengkap lagi'), el('p', '', 'Fotonya utuh, bengkelnya ramai, dan Pak Dirman akhirnya tersenyum. Bengkel tetap buka, dan drag resmi di sirkuit sekarang bisa diikuti lewat HP.')], [['Lanjut main', 1, 'utama']]); }
    simpan(); return true;
  }
  const wajah = (id, gelap) => { const k = document.createElement('canvas'), g = G.img[id]; k.width = k.height = 128; if (!g) G.orang(k.getContext('2d'), id, 64, 300, 290); if (g) { const w = g.width * .82; k.getContext('2d').drawImage(g, (g.width - w) / 2, -g.height * .012, w, w, 0, 0, 128, 128); if (gelap) { const q = k.getContext('2d'); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#17161c'; q.fillRect(0, 0, 128, 128); } } const i = new Image(); i.src = k.toDataURL(); i.alt = ''; return i; };
  const kartuSquad = id => { const q = CERITA.SQUAD[id], ikut = !!S.tim?.[id], e = el('div', ikut ? '' : 'belum'); e.append(wajah(q.orang, !ikut), el('b', '', ikut ? q.nama : '???'), el('span', '', !ikut ? 'Belum bergabung' : punya(id) ? q.guna : 'Sedang kerja di tempat lain')); return e; };
  async function gabung(id) { (S.tim ||= {})[id] = 1; simpan(); rayakan(); const k = el('div', 'regu'); k.style.gridTemplateColumns = '1fr'; k.append(kartuSquad(id)); await tanya([el('h2', '', CERITA.SQUAD[id].nama + ' bergabung!'), k], [['Selamat datang', 1, 'utama']]); }
  async function lihatSquad() {
    const x = langkahCerita(), k = el('div', 'regu'), bab = CERITA.LANGKAH.slice(0, (S.bab || 0) + 1).reverse().find(y => y.bab)?.bab; for (const id in CERITA.SQUAD) k.append(kartuSquad(id));
    const petunjuk = !x ? 'Cerita tamat. Squad-nya sudah lengkap.' : siapCerita(x) || x.saat === 'pilih' ? x.petunjuk : S.tahan && x.saat === 'pagi' ? 'Tunggu motormu bebas dari kantor polisi.' : x.bab && !(S.bab || 0) ? x.petunjuk : S.piala < 3 && x.syarat && S.hari > 3 ? `Menangkan ${tempat()} untuk membuka cerita berikutnya.` : 'Tunggu besok.';
    if (!await tanya([el('h2', '', 'Squad {bengkel}'), k, el('p', '', (x && bab ? bab.join(': ') + '. ' : '') + petunjuk), el('p', 'suka', 'Laras: ' + petunjukKisah())], [['Ganti nama bengkel', 0], ['Tutup', 1, 'utama']])) await namai();
  }
  async function pilihanAkhir(x) {
    await omong(S.akhir ? x.ulang : x.isi, 'garasi', true); const t = Math.min(S.uang, 1000);
    const balap = await tanya([el('h2', '', 'Balapan di jembatan?'), el('p', '', `Taruhannya ${rp(t)}. Keputusan ini menentukan akhir cerita.`)], [['Tolak', false, 'utama'], ['Terima tantangan', true]]);
    if (!balap) { await omong(x.tolak, 'garasi', true); S.bab++; simpan(); return true; }
    const m = await mainkan(MINI.balap(L.tenaga(S.motor), L.lawanBalap(3), S.motor, { ...L.bawaan(), model: 'sport', cat: 'kuning', velg: 'emas', ban: 'tipis', knalpot: 'krom', setang: 'jepit' }));
    S.uang += m.menang ? t : -t; S.nama = Math.max(0, S.nama - 10); S.akhir = 'jalanan'; S.balap++; hud(); SU.sirene(); await omong(x.terima, () => { G.latar(c, 'kota'); c.fillStyle = Math.sin(jam * 13) > 0 ? '#ff203850' : '#2060ff50'; c.fillRect(-G.E, 0, 1280 + 2 * G.E, 720); }, true); simpan();
    await tanya([el('p', 'suka', 'Akhir yang pahit'), el('h2', '', m.menang ? 'Raja Jalanan' : 'Kalah Segalanya'), el('p', '', `${m.menang ? 'Menang' : 'Kalah'} ${rp(t)}, tapi fotonya tetap sobek. Di malam sebelum kontes berikutnya, kamu masih bisa memilih jalan lain.`)], [['Lanjut', 1, 'utama']]); return true;
  }
  // ---------- misi tiap level: aturannya di misi.js ----------
  const isiMisi = m => m.bangun ? { judul: m.bangun.length > 1 ? 'Renovasi besar-besaran' : 'Bangun ' + MISI.FASILITAS[m.bangun[0]].nama.toLowerCase(), guna: m.bangun.length > 1 ? 'Semua yang belum sempat dibangun: ' + m.bangun.map(f => MISI.FASILITAS[f].nama.toLowerCase()).join(', ') + '.' : MISI.FASILITAS[m.bangun[0]].guna + '.' } : { judul: MISI.ACARA[m.acara].nama, guna: MISI.ACARA[m.acara].kata };
  const namaPart = ([k, id]) => { const n = L.ambil(k, id).nama.toLowerCase(), j = KATEGORI[k].toLowerCase(); return ['mesin', 'cat', 'rem'].includes(k) || n.startsWith(j) ? n : j + ' ' + n; };
  // Kartu bergambar untuk semua yang terbuka di satu level; part kecil cukup disebut namanya.
  function isiTerbuka(l) {
    const t = L.terbuka(l), k = el('div', 'buka'), besar = t.part.filter(([x, id]) => x === 'model' || id === 'makibao'), kecil = t.part.filter(p => !besar.includes(p)), kartu = (gbr, nama, ket) => { const e = el('div'); e.append(gbr, el('b', '', nama), el('span', '', ket)); k.append(e); };
    for (const b of t.barang) kartu(G.ikonElemen(b), B[b].nama, B[b].beli ? 'Dapat 3 gratis' : 'Jasa baru'); for (const x of t.alat) kartu(G.ikonElemen(x), L.ALAT[x].nama, L.ALAT[x].guna); for (const [x, id] of besar) kartu(fotoPart(x, id), L.ambil(x, id).nama, x === 'model' ? 'Bisa dibeli' : 'Cat khusus');
    if (l > 1 && L.tahap(l) > L.tahap(l - 1)) { kartu(fotoTahap(L.tahap(l)), L.TAHAP[L.tahap(l) - 1].nama, 'Bangunan baru'); k.prepend(k.lastChild); k.firstChild.className = 'gedung'; }
    const jenis = [...new Set(kecil.map(p => p[0]))]; return { k, kecil: kecil.length > 3 ? `${kecil.length} part modif baru: ${jenis.map(x => KATEGORI[x].toLowerCase()).join(', ')}.` : kecil.length ? `Part modif baru: ${kecil.map(namaPart).join(', ')}.` : '' };
  }
  let pindahan = 0; // tahap yang sedang ditampilkan selama bangunannya berganti
  const fotoTahap = t => { const u = PANGGUNG.potret('tahap' + t + (G.nama || ''), 480, 270, c => G.latar(c, 'bengkel', 0, t)); if (u) { const i = new Image(); i.src = u; i.alt = ''; return i; } const k = document.createElement('canvas'); k.width = 480; k.height = 270; const q = k.getContext('2d'), e = G.E; G.E = 0; q.scale(.375, .375); G.latar(q, 'bengkel', 0, t); G.E = e; const i = new Image(); i.src = k.toDataURL('image/jpeg', .85); i.alt = ''; return i; };
  // Bangunan lama memudar menjadi bangunan baru.
  async function gantiBangunan(lama, t) {
    bersih(); const awal = jam; pindahan = t; adegan = () => { const u = L.jepit((jam - awal - .9) / 1.1, 0, 1); if (PANGGUNG.on(c)) { G.latar(c, 'bengkel', 0, u > .5 ? t : lama); G.orang(c, 'kamu', 420, 604, 270); if (u > 0 && u < 1) { c.fillStyle = `rgba(255,255,255,${Math.max(0, 1 - Math.abs(u - .5) * 2.4)})`; c.fillRect(-G.E, 0, 1280 + 2 * G.E, 720); } return; } G.latar(c, 'bengkel', 0, lama); if (u > 0) { c.save(); c.globalAlpha = u; G.latar(c, 'bengkel', 0, t); c.restore(); } G.fasilitas(c, S.fasil, u > .5 ? t : lama); G.orang(c, 'kamu', 420, 604, 270); };
    await tunggu(1.3); rayakan(); kabar(L.TAHAP[t - 1].nama + '!', 'Bengkelmu naik kelas', 2.2); await tunggu(2.4); pindahan = 0;
  }
  const ringkas = l => { const t = L.terbuka(l), a = [...(L.tahap(l) > L.tahap(l - 1) ? [L.TAHAP[L.tahap(l) - 1].nama] : []), ...t.barang.map(b => B[b].nama), ...t.alat.map(x => L.ALAT[x].nama), ...t.part.filter(p => p[0] === 'model').map(p => L.ambil(...p).nama)]; return a.slice(0, 3).join(', '); };
  async function cekNaik() {
    const lama = L.tahap(S.level); if (!MISI.naik(S)) return false; hud(); simpan(); rayakan(); const l = S.level, adeganLama = adegan; if (L.tahap(l) > lama) { await gantiBangunan(lama, L.tahap(l)); adegan = adeganLama; }
    if (S.master) await tanya([el('p', 'suka', `Master bengkel, putaran ${S.master}`), el('h2', '', S.master === 1 ? 'Level tertinggi tamat!' : 'Beres lagi!'), el('p', '', S.master === 1 ? 'Semua tantangan sudah kamu taklukkan. Bengkel tetap buka, dan misi master berikutnya makin berat.' : 'Misi master berikutnya sudah menunggu.')], [['Lanjut', 1, 'utama']]);
    else { const q = L.LEVEL[l - 1], t = isiTerbuka(l); await tanya([el('p', 'suka', 'Naik ke level ' + l), el('h2', '', q.nama), t.k, ...(t.kecil ? [el('p', 'kecil', t.kecil)] : []), el('p', '', 'Tantangan: ' + q.tantangan)], [['Siap', 1, 'utama']]); }
    return true;
  }
  // Proyek besar: tempat menabung untuk jangka panjang.
  async function lihatProyek() {
    for (; ;) {
      const p = MISI.proyek(S), k = el('div', 'misi'); for (const q of MISI.PROYEK) { const e = el('div', MISI.punya(S, q.id) ? 'ok' : q === p ? 'kini' : 'nanti'), t = el('span', '', q.nama); t.append(el('small', '', q.guna)); e.append(el('i', '', MISI.punya(S, q.id) ? '✓' : ''), t, el('b', '', MISI.punya(S, q.id) ? 'Jadi' : S.level < q.lv ? 'Level ' + q.lv : rp(q.harga))); k.append(e); }
      const bisa = p && S.level >= p.lv && S.uang >= p.harga, a = await tanya([el('h2', '', 'Proyek besar'), el('p', '', p ? 'Mimpi jangka panjang {bengkel}, dibangun satu per satu.' : 'Semua mimpi {bengkel} sudah berdiri.'), k], [...(p ? [[S.level < p.lv ? `Terbuka di level ${p.lv}` : bisa ? `Bangun ${rp(p.harga)}` : `Uang kurang ${rp(p.harga - S.uang)}`, 1, 'utama', !bisa]] : []), ['Kembali', 0]]);
      if (!a) return; const q = MISI.bangun(S); if (!q) return; SU.baik(); rayakan(); hud(); simpan(); await tanya([el('p', 'suka', 'Proyek selesai'), el('h2', '', q.nama), el('p', '', q.kata), el('p', '', q.guna + '.')], [['Mantap', 1, 'utama']]);
    }
  }
  async function lihatMisi() {
    for (; ;) {
      const m = S.misi, x = isiMisi(m), ok = MISI.beres(S), k = el('div', 'misi'), t = L.targetLevel(S.level), baris = (beres, teks, angka) => { const e = el('div', beres ? 'ok' : ''); e.append(el('i', '', beres ? '✓' : ''), el('span', '', teks), el('b', '', beres ? 'Beres' : angka)); k.append(e); };
      m.lihat = true; baris(m.bayar, x.judul, rp(m.biaya)); m.tugas.forEach(([id, n], i) => baris(ok[i + 1], MISI.TUGAS[id].teks(n), `${Math.min(n, MISI.maju(S, id))}/${n}`)); baris(S.hitung >= t, `Layani ${t} pelanggan`, `${S.hitung}/${t}`);
      const a = await tanya([el('h2', '', S.master ? `Misi master ${S.master}` : `Level ${S.level}: ${L.LEVEL[S.level - 1].nama}`), el('p', '', L.LEVEL[S.level - 1].tantangan), k, ...(S.level < L.MAKS ? [el('p', 'kecil', `Terbuka di level ${S.level + 1}: ${ringkas(S.level + 1)}`)] : [])], [...(m.bayar ? [] : [[S.uang < m.biaya ? `Uang kurang ${rp(m.biaya - S.uang)}` : `Bayar ${rp(m.biaya)}`, 1, 'utama', S.uang < m.biaya]]), ['Proyek besar', 2], ['Tutup', 0, m.bayar ? 'utama' : '']]);
      if (!a) return simpan(); if (a === 2) { await lihatProyek(); continue; } const awal = S.nama; if (!MISI.bayar(S)) return; SU.baik(); rayakan(); hud(); simpan();
      await tanya([el('h2', '', m.bangun ? 'Renovasi selesai!' : 'Lunas!'), ...(m.bangun ? m.bangun.length > 1 ? [el('p', '', m.bangun.map(f => MISI.FASILITAS[f].guna).filter((g, i, z) => z.indexOf(g) === i).join('. ') + '.')] : [el('p', '', x.guna)] : [el('p', '', `Rating bengkel naik ${((S.nama - awal) / 20).toFixed(1).replace('.', ',')}.`)])], [['Mantap', 1, 'utama']]); await cekNaik();
    }
  }
  async function dialog(siapa, nama, baris, latar = 'bengkel', motor) {
    bersih(); adegan = () => { G.latar(c, latar); if (motor) G.motor(c, motor, 720, 590, .95); const b = { bicara: lanjutDialog && jam - bicaraMulai < 1.6 }; if (typeof siapa === 'function') siapa(b); else G.orang(c, siapa, motor ? 450 : 640, 610, 300, b); };
    for (const b of baris) { bicaraMulai = jam; ucap(nama, b, 'Klik untuk lanjut'); await new Promise(ok => lanjutDialog = ok); } isi('ucap');
  }
  async function mainkan(m) { hud(false); bersih(); mini = m; if (m.tuas) { $('analog').hidden = false; tampilTuas(m.tuas); } await new Promise(ok => m.selesai = ok); mini = null; if (m.tuas) { lepasAnalog(true); tampilTuas(); } hud(); return m; }
  // Tombol berkendara: REM ditahan, KLAKSON dan PUTAR ditekan. Di laptop: spasi, K, dan R.
  const TUAS = { rem: 'REM', klakson: 'KLAKSON', putar: 'PUTAR' }, rem = u => { if (mini?.rem) mini.rem(u); $('tuas').querySelector('.rem')?.classList.toggle('tekan', u); };
  function tampilTuas(a = []) { isi('tuas', ...a.map(id => { const b = el('button', id, TUAS[id]); b.type = 'button'; b.onpointerdown = v => { v.preventDefault(); SU.buka(); if (id !== 'rem') return mini?.[id]?.(); try { b.setPointerCapture(v.pointerId); } catch { } rem(true); }; if (id === 'rem') b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => rem(false); b.onkeydown = v => { if (v.key === 'Enter' && !v.repeat && id !== 'rem') mini?.[id]?.(); }; return b; })); }
  addEventListener('keydown', v => { if (!mini?.tuas || $('tuas').hidden) return; const k = v.key.toLowerCase(); if (k === ' ') { v.preventDefault(); rem(true); } else if (!v.repeat && k === 'k') mini.klakson(); else if (!v.repeat && k === 'r') mini.putar?.(); }); addEventListener('keyup', v => { if (v.key === ' ' && mini?.tuas) rem(false); }); addEventListener('blur', () => { if (mini?.tuas) rem(false); });
  const rayakan = () => { SU.sorak(); for (let i = 0; i < 130; i++) konfeti.push({ x: rnd() * (1280 + 2 * G.E) - G.E, y: -rnd() * 300, v: 240 + rnd() * 260, g: rnd() * 6, w: pilih([G.PINK, G.BIRU, '#fff', '#ffb800']) }); };

  // ---------- siang: pelanggan datang, klik barangnya ----------
  function kotakBarang(id, f) {
    const b = B[id], n = S.stok[id], e = tombol('', x => f(id, x), 'barang' + (b.beli ? n < 1 ? ' kosong' : '' : ' jasa')); e.dataset.id = id; e.append(G.ikonElemen(id), el('span', '', b.nama)); if (b.beli) e.append(el('i', n ? '' : 'habis', n)); return e;
  }
  // Barang disimpan di etalase di tembok kiri. Begitu motor siap, kamera mendekat ke sana; begitu pesanan lengkap, kamera kembali ke motor.
  // Etalase untuk barang; kompresor, ember, dan alat lain langsung diketuk di bengkel.
  const diBengkel = id => !!window.ETALASE?.ALAT[id], masihBarang = K => K.def.butuh.some(b => !K.aktif.ada.includes(b) && !diBengkel(b));
  const bisaBuka = K => !!(K?.aktif?.siap && !K.aktif.kerjakan && !K.aktif.pamit);
  function bukaEtalase(u) {
    const K = kerja; if (!K || K.buka || !!K.etalase === u) return; if (u && !bisaBuka(K)) { SU.klik(); return kabar('Etalase', K.aktif ? 'Tunggu motornya siap dulu' : 'Belum ada pelanggan', 1); }
if (u && !masihBarang(K)) { SU.klik(); return kabar('Barangnya sudah lengkap', 'Tinggal alat di dekat motor', 1.1); }
    K.etalase = u; SU.nada(u ? 420 : 760, u ? 880 : 420, .12, .14); panelBarang();
  }
  const pintu = tombol('', () => bukaEtalase(true), 'pintu'); pintu.append(el('span', '', 'Etalase')); pintu.hidden = true; $('main').insertBefore(pintu, $('kiri'));
  const cq = a => a.map(n => (n / 12.8).toFixed(2) + 'cqw'), letak = (e, a) => { const s = cq(a), k = s.join(); if (e.letak !== k) { e.letak = k; [e.style.left, e.style.top, e.style.width, e.style.height] = s; } };
  function letakPintu(tampak) {
    const K = kerja, e = window.ETALASE, u = !!(tampak && K && !K.etalase && !(D3?.maju > .02)), r = $('kanan'), p = K?.aktif; if (pintu.hidden === u) pintu.hidden = !u;
    if (tampak && p) { const s = $('pesan').querySelector('.sabar i'), v = Math.round(100 * L.jepit(1 - p.t / p.sabar, 0, 1)); if (s && s.nilai !== v) { s.nilai = v; s.style.width = v + '%'; s.style.background = v > 50 ? '#1fae55' : v > 25 ? '#ffb800' : '#e0202f'; } }
    if (K?.etalase) { const [a, b, x, y] = (D3 && e?.kotak) || [250, 130, 1050, 560], t = !D3 || e.tiba; if (t) letak(r, [a, b, x - a, y - b]); if (r.classList.contains('tiba') !== t) { r.classList.toggle('tiba', t); r.classList.toggle('keluar', t); if (t) setTimeout(() => r.classList.remove('keluar'), 800); } } else if (r.letak) { r.letak = ''; r.classList.remove('tiba', 'keluar'); r.removeAttribute('style'); }
    if (r.classList.contains('alatan')) { const v = tampak && !(D3?.maju > .02); for (const b of r.children) { const k = D3 && e?.alat[b.dataset.id] || (([x, y]) => [x, y, x + 90, y + 90])([190 + 120 * [...r.children].indexOf(b), 480]); letak(b, [k[0], k[1], k[2] - k[0], k[3] - k[1]]); if (b.hidden === v) b.hidden = !v; } }
    if (e) e.nyala = u && bisaBuka(K) ? Object.keys(e.ALAT).filter(id => !p.ada.includes(id)) : [];
    if (!u) return; const [a, b, x, y] = (D3 && e?.kotak) || [150, 210, 300, 330]; letak(pintu, [a, b, x - a, y - b]); const q = bisaBuka(K) && masihBarang(K); if (pintu.classList.contains('siap') !== q) pintu.classList.toggle('siap', q);
  }
  function panelBarang() {
    if (!kerja) return; // barang yang dibutuhkan sengaja tidak disorot, pemain mencari sendiri
const K = kerja; if (!bisaBuka(K)) K.etalase = false; $('kanan').classList.toggle('lemari', !!K.etalase);
    const alat = !K.etalase && bisaBuka(K); $('kanan').classList.toggle('alatan', alat);
    if (alat) isi('kanan', ...L.barang(S.level).filter(diBengkel).map(id => { const b = kotakBarang(id, klikBarang); if (D3) { b.replaceChildren(); b.setAttribute('aria-label', B[id].nama); } return b; })); else if (!K.etalase) isi('kanan'); else {
      const a = L.barang(S.level).filter(id => !diBengkel(id)), n = a.length, k = el('div', 'papan'), x = tombol('✕', () => bukaEtalase(false), 'tutup'); k.style.setProperty('--kolom', n < 5 ? 2 : n < 7 ? 3 : n < 9 ? 4 : n < 11 ? 5 : n < 19 ? 6 : 8); $('kanan').classList.toggle('datar', !D3); x.setAttribute('aria-label', 'Lihat bengkel');
      [...a.filter(id => B[id].beli), ...a.filter(id => !B[id].beli)].forEach((id, i) => { const b = kotakBarang(id, klikBarang); b.style.setProperty('--ke', i); k.append(b); }); const kol = +k.style.getPropertyValue('--kolom'); for (let i = n; i % kol; i++) k.append(el('div', 'alas')); isi('kanan', k, x);
    }
    panelStok();
  }
  // Kertas pesanan selalu menyebut barangnya; pemain tinggal mencarinya di panel.
  function panelPesan() {
    const K = kerja, p = K && K.aktif; panelKombo(); if (!p || !p.siap) { isi('pesan'); isi('ucap'); return; } // pesanan baru muncul setelah motornya ditaruh
    const h = el('h2'), u = el('ul'), a = []; h.append(el('span', '', K.def.nama), el('span', '', `${p.ada.length}/${K.def.butuh.length}`));
    for (const b of K.def.butuh) { const l = el('li', p.ada.includes(b) ? 'ok' : ''); l.dataset.nota = b; l.append(G.ikonElemen(b), el('span', '', B[b].nama)); u.append(l); }
    if (p.tipe) a.push(el('p', p.tipe, L.TIPE[p.tipe].tanda)); if (p.rombong) a.push(el('p', 'rombong', 'Rombongan: bereskan ketiganya')); const sb = el('div', 'sabar'); sb.append(el('i')); isi('pesan', h, sb, u, ...a);
    if (p.pamit) { isi('pesan'); return ucap(PELANGGAN[p.orang - 1], p.kataPamit ||= (x => x[0].toUpperCase() + x.slice(1))(pilih(PAMIT).replace('{b}', B[p.butuhBarang].nama.toLowerCase()))); }
    ucap(PELANGGAN[p.orang - 1], p.kerjakan ? 'Mantap, tak tungguin.' : p.kata, !p.kerjakan && S.hari === 1 && S.hitung < 2 && S.level === 1 ? 'Barang ada di etalase, alat yang menyala bisa diketuk' : '');
  }
  const angkaK = x => String(x).replace('.', ',');
  function panelKombo() {
    const K = kerja, n = K ? K.kombo : 0; if (!n) return isi('kombo'); const x = L.kali(n), naik = [...L.KOMBO].reverse().find(([a]) => a > n);
    isi('kombo', el('b', '', 'Kombo ' + n), el('span', x > 1 ? 'kali' : '', x > 1 ? `Ongkos x${angkaK(x)}` : `${naik[0] - n} lagi jadi x${angkaK(naik[1])}`)); $('kombo').classList.toggle('panas', x > 1);
  }
  const putusKombo = () => { if (kerja) kerja.kombo = 0; panelKombo(); };
  // Barang yang dibutuhkan kosong dan tidak sedang diantar: pelanggan pamit sendiri, part yang sempat dipasang dicopot lagi.
  const kosong = p => kerja.def.butuh.find(b => B[b].beli && !p.ada.includes(b) && S.stok[b] < 1 && !kerja.kurir.some(q => q.isi[b]));
  const PAMIT = ['{b} kosong ya? Ya sudah, nanti kalau sudah ada saya balik lagi.', 'Yah, {b}-nya habis. Nggak apa-apa, saya balik lagi nanti.', 'Belum ada {b}? Saya keliling dulu deh, nanti ke sini lagi.'];
  function pamit(p, id) {
    const K = kerja; for (const x of p.ada) if (B[x].beli) { S.stok[x]++; K.pakai[x]--; }
    p.ada = []; p.pamit = 2.2; if (p.rombong) p.rombong.gagal = true; p.butuhBarang = id; K.lempar = []; K.cari = true; K.pakai[id] = (K.pakai[id] || 0) + 1; putusKombo(); SU.buruk(); hud(true, K.waktu); panelBarang(); panelPesan();
  }
  function pusat(e) { if (!e?.isConnected) return null; const z = 1280 / $('main').clientWidth; let x = e.offsetWidth / 2, y = e.offsetHeight / 2; for (; e && e.id !== 'main'; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x: x * z, y: y * z }; }
  function klikBarang(id, tmb) {
    const K = kerja, p = K && K.aktif; if (!p || !p.siap || p.kerjakan || p.pamit) return; const goyang = () => document.querySelector(`.sisi [data-id=${id}]`)?.classList.add('goyang');
    if (p.ada.includes(id)) return goyang(); const dari = pusat(tmb), ke = diBengkel(id) && D3 ? { x: D3.bay.x, y: D3.bay.y + 60 } : pusat($('pesan').querySelector(`[data-nota=${id}]`));
    if (!K.def.butuh.includes(id)) {
      p.salah++; p.t += A.salahDetik; SU.buruk(); putusKombo(); const rugi = S.hari > 1 && !MISI.ada(S, 'rak') && S.stok[id] > 0 && B[id].beli; if (rugi) { S.stok[id]--; K.pakai[id] = (K.pakai[id] || 0) + 1; K.dapat -= rugi; }
      kabar('Bukan itu!', rugi ? `${B[id].nama} terbuang, rugi ${rp(rugi)}` : 'Pelanggan makin kesal', 1.1); if (p.tipe === 'sultan') { p.marah = true; p.t = p.sabar + 1; } panelBarang(); panelPesan(); goyang(); const h = kosong(p); if (h && !p.marah) pamit(p, h); return;
    }
    if (B[id].beli && S.stok[id] < 1 && K.kurir.some(q => q.isi[id])) { goyang(); kabar('Sebentar ya', 'Kurirnya masih di jalan', 1.1); return; }
    if (B[id].beli) { S.stok[id]--; K.pakai[id] = (K.pakai[id] || 0) + 1; }
    p.ada.push(id); if (id === 'cuci' || id === 'angin') p[id] = jam; K.lempar.push({ id, t: 0, ...dari, ke }); SU.nada(520 + p.ada.length * 110, 700 + p.ada.length * 110, .12, .2);
    if (p.ada.length === K.def.butuh.length && p.susul) { // pesanan susulan: satu barang lagi di detik terakhir
      p.susul = false; const b = pilih(L.barang(S.level).filter(b => !p.ada.includes(b) && !['kruk', 'piston', 'aki', 'scan', 'las'].includes(b) && (!B[b].beli || S.stok[b] > 0))); if (b) { K.def = { ...K.def, butuh: [...K.def.butuh, b], jasa: K.def.jasa + 18 }; p.susulan = true; p.t = Math.max(0, p.t - 4); p.kata = `Eh, sekalian ${B[b].nama.toLowerCase()} ya, Bang!`; SU.nada(500, 900, .2, .2); }
    }
    if (p.ada.length === K.def.butuh.length) { if (D3) p.ada.filter(b => ['cat', 'velg', 'pipa'].includes(b)).forEach((b, i) => setTimeout(() => D3.dandan(p, b), 950 + i * 450)); /* berubah setelah kamera kembali ke motor */ p.kerjakan = p.lama = K.def.kerja * (punya('yoga') ? .7 : 1) * MISI.kerja(S) * MASALAH.kerja(S) * (K.cepat > 0 ? .35 : 1); if (K.cepat > 0) K.cepat--; panelAlat(); } else K.etalase = masihBarang(K); hud(true, K.waktu); panelBarang(); panelPesan();
  }
  // Alat bengkel: jatahnya terisi lagi tiap pagi.
  function panelAlat() { const K = kerja; if (!K) return; for (const id in L.ALAT) { const b = document.querySelector(`[data-alat=${id}]`); if (b) { b.disabled = !K.alat[id]; b.querySelector('i').textContent = K.alat[id]; b.classList.toggle('nyala', id === 'impact' && K.cepat > 0); } } }
  function pakaiAlat(id) {
    const K = kerja; if (!K || K.buka || !K.alat[id]) return; if (id === 'termos') { const a = [K.aktif, ...K.antre].filter(q => q && !q.kerjakan && !q.pamit); if (!a.length) return kabar('Belum ada orang', 'Kopinya simpan dulu', 1.1); for (const q of a) q.t = 0; kabar('Kopi gratis!', 'Semua pelanggan sabar lagi', 1.2); } else { if (K.cepat > 0) return; K.cepat = 3; kabar('Kunci impact!', 'Tiga motor berikutnya kilat', 1.2); }
    K.alat[id]--; SU.baik(); panelAlat();
  }
  const tombolAlat = () => Object.keys(L.ALAT).filter(id => L.ALAT[id].lv <= S.level).map(id => { const b = lencana(id, L.ALAT[id].nama.split(' ').pop().replace('gratis', 'Kopi').replace('impact', 'Impact'), () => pakaiAlat(id), String(L.ALAT[id].jatah)); b.dataset.alat = id; b.title = L.ALAT[id].guna; return b; }).reverse();
  // Pemberitahuan kiriman: siapa kurirnya, isinya, dan berapa detik lagi sampai.
  function panelKiriman() {
    const K = kerja, a = K ? K.kurir : [], w = $('kiriman'); if (!a.length && !(K?.antar)) { if (!w.hidden) isi('kiriman'); return; }
    if (w.childElementCount !== Math.max(1, a.length) || w.dataset.n !== a.map(q => q.id).join()) { w.dataset.n = a.map(q => q.id).join(); isi('kiriman', ...(a.length ? a : [null]).map(q => { const e = el('div'), t = el('div'); t.append(el('b'), el('span', '', q ? `${Object.values(q.isi).reduce((x, n) => x + n, 0)} barang, kurir ${q.nama}` : 'Barang sudah masuk stok')); e.append(G.ikonElemen('stok'), t, el('u')); return e; })); }
    (a.length ? a : [null]).forEach((q, i) => { const e = w.children[i], t = q ? `Paket sedang dikirim · ${Math.max(1, Math.ceil(q.t))} detik` : 'Paket sampai!'; if (e.querySelector('b').textContent !== t) e.querySelector('b').textContent = t; e.classList.toggle('sampai', !q); e.lastChild.style.setProperty('--n', q ? 100 - q.t / q.lama * 100 + '%' : '100%'); });
  }
  let nomorKirim = 0;
  // Tombol Stok: angka = detik sampai kurir datang, berkedip kalau ada barang yang dibutuhkan tapi habis.
  function panelStok() {
    const K = kerja, b = $('bawahKanan').lastChild; if (!K || !b) return; const p = K.aktif, butuh = p?.siap && !p.kerjakan ? K.def.butuh.filter(x => !p.ada.includes(x)) : [], s = K.kurir.length ? Math.ceil(Math.min(...K.kurir.map(q => q.t))) : 0;
    b.classList.toggle('panggil', !s && (!!K.cari || butuh.some(x => B[x].beli && S.stok[x] < 1))); let i = b.querySelector('i'); if (!s) i?.remove(); else { if (!i) b.append(i = el('i')); if (i.textContent !== s + '') i.textContent = s; }
  }
  async function belanja() {
    // Keranjang dulu, uang baru berkurang saat tombol Beli diklik.
    // Siang: jam dan kesabaran pelanggan berhenti selama belanja, barang diantar kurir dan lebih mahal. Malam: harga normal, langsung masuk.
    const K = kerja; if (K) { if (K.buka) return; K.buka = true; K.cari = false; panelStok(); } $('modal').classList.add('toko');
    const hrg = id => K ? B[id].beli : Math.round(B[id].beli * MISI.grosir(S)), biayaKirim = q => L.ongkir(q, S.level, punya('dimas')), sasaran = id => Math.max(A.stokPenuh, K ? 0 : (S.pakai && S.pakai[id]) || 0);
    await new Promise(ok => {
      const isiK = {}, baris = {}, k = el('div', 'rak' + (L.barang(S.level).filter(id => B[id].beli).length > 12 ? ' tujuh' : '')), total = el('div', 'total'), t = el('div', 'tombol'), barang = () => Object.keys(isiK).reduce((a, id) => a + isiK[id] * hrg(id), 0), kirim = el('div', 'kirim'); let jasa = L.KURIR.find(q => q.id === S.jasaKurir) || L.KURIR[1];
      const hitung = () => { const b = barang(); return b && K ? b + biayaKirim(jasa) : b; };
      if (K) for (const q of L.KURIR) { const b = tombol('', () => { jasa = q; S.jasaKurir = q.id; segar(); }); b.dataset.jasa = q.id; b.append(el('b', '', q.nama), el('span', '', `Sampai ${q.detik} detik`), el('small', '', rp(biayaKirim(q)))); kirim.append(b); }
      const ubah = (id, n) => { isiK[id] = Math.max(0, isiK[id] + n); segar(); };
      for (const id of L.barang(S.level)) if (B[id].beli) {
        isiK[id] = 0; const e = el('div', 'jual'), n = el('b'), atur = el('div', 'atur'), min = tombol('−', () => ubah(id, -1)), plus = tombol('+', () => ubah(id, 1));
        min.setAttribute('aria-label', 'Kurangi ' + B[id].nama); plus.setAttribute('aria-label', 'Tambah ' + B[id].nama); atur.append(min, n, plus);
        const punya = el('i', S.stok[id] ? '' : 'habis', 'Stok ' + S.stok[id] + (!K && S.pakai?.[id] ? ` · pakai ${S.pakai[id]}` : '')); e.append(G.ikonElemen(id), el('span', '', B[id].nama), el('small', '', rp(hrg(id))), punya, atur); e.dataset.id = id; baris[id] = { e, n, min, plus }; k.append(e);
      }
      const penuhi = tombol('Penuhi stok', () => { for (const id in isiK) isiK[id] = Math.max(isiK[id], sasaran(id) - S.stok[id]); segar(); }), batal = tombol('Tutup', () => hitung() ? (Object.keys(isiK).forEach(id => isiK[id] = 0), segar()) : ok()), beli = tombol('', () => { const h = hitung(); S.uang -= h; if (K) { K.dapat -= biayaKirim(jasa); K.kurir.push({ id: ++nomorKirim, nama: jasa.nama, lama: jasa.detik, t: jasa.detik, isi: Object.fromEntries(Object.entries(isiK).filter(([, n]) => n)) }); } else for (const id in isiK) S.stok[id] += isiK[id]; SU.baik(); hud(true, kerja?.waktu); ok(); }, 'utama');
      function segar() {
        for (const b of kirim.children) b.classList.toggle('pilih', b.dataset.jasa === jasa.id);
        const h = hitung(), sisa = S.uang - h - (K && !h ? biayaKirim(jasa) : 0), jml = Object.values(isiK).reduce((a, n) => a + n, 0);
        for (const id in baris) { const q = baris[id]; q.n.textContent = isiK[id]; q.min.disabled = !isiK[id]; q.plus.disabled = sisa < hrg(id); q.e.classList.toggle('ada', isiK[id] > 0); }
        const s = el('span', sisa < 0 ? 'kurang' : '', h && sisa < 0 ? 'Uang kurang ' + rp(-sisa) : 'Sisa uang ' + rp(h ? sisa : S.uang)); total.replaceChildren(el('span', '', jml ? `Total ${jml} barang${K ? ' + ongkir' : ''}` : 'Total belanja'), el('b', '', rp(h)), s);
        penuhi.disabled = Object.keys(isiK).every(id => S.stok[id] + isiK[id] >= sasaran(id)); batal.textContent = h ? 'Kosongkan' : 'Tutup'; beli.textContent = (K ? 'Pesan' : 'Beli') + (h ? ' ' + rp(h) : ''); beli.disabled = !h || sisa < 0;
      }
      t.append(penuhi, batal, beli); segar(); const tutup = tombol('×', ok, 'silang'); tutup.setAttribute('aria-label', 'Tutup belanja'); isi('modal', el('h2', '', K ? 'Pesan kurir' : 'Belanja stok'), tutup, el('p', '', K ? 'Waktu berhenti selama kamu memilih. Setelah dipesan, waktu jalan lagi sampai kurir datang.' : MISI.ada(S, 'gudang') ? 'Harga grosir, 10% lebih murah. Siapkan stok buat besok.' : 'Harga normal. Siapkan stok buat besok.'), k, ...(K ? [kirim] : []), total, t);
    });
    isi('modal'); $('modal').classList.remove('toko'); if (K) { K.buka = false; panelBarang(); panelKiriman(); } else simpan();
  }
  // Yang datang servis hanya matic dan bebek standar. servis 1-2 = foto matic, 3-4 = foto bebek.
  function motorServis(servis) { const matic = servis === 'Oli matic' || servis === 'Servis CVT' || (servis !== 'Ganti rantai' && rnd() < .45); return { ...L.bawaan(), model: matic ? 'matic' : 'bebek', servis: (matic ? 1 : 3) + (rnd() * 2 | 0), cat: pilih(['kusam', 'biru', 'kuning', 'merah', 'putih']) }; }
  // Pelanggan minta utang: waktu berhenti sampai dijawab, sama seperti belanja stok.
  async function mintaUtang(o, jml) {
    const K = kerja; K.buka = true; const separuh = Math.round(jml / 20) * 10, tolak = Math.round(jml * .7 / 10) * 10, siapa = PELANGGAN[o - 1], ut = UTANG.buku(S); isi('pesan'); isi('ucap');
    const a = await tanya([el('h2', '', `${siapa} mau ngutang`), el('p', 'suka', UTANG.MINTA[o].join(' ')), el('p', '', `Ongkosnya ${rp(jml)}, janji bayar dua hari lagi. ${UTANG.riwayat(S, o)}`)], [['Boleh, dua hari ya', 1, 'utama'], [`Separuh dulu ${rp(separuh)}`, 2], [`Bayar sekarang, adanya ${rp(tolak)}`, 3]]);
    const n = a === 1 ? 0 : a === 2 ? separuh : tolak; S.uang += n; K.dapat += n; if (a < 3) UTANG.beri(S, o, jml - n, rnd); S.nama = L.jepit(S.nama + [0, 2, 0, -2][a], 0, 100); ut.jeda = S.hari + 2 + (rnd() * 2 | 0); isi('ucap'); K.buka = false; hud(true, K.waktu); panelBarang(); panelPesan();
    kabar(a === 1 ? 'Dicatat di buku' : `+${rp(n)}`, a === 1 ? 'Pelanggan senang, semoga ingat' : a === 2 ? `Sisa utang ${rp(jml - n)}` : 'Lebihnya diikhlaskan sambil manyun', 1.6);
  }
  function langkahSiang(dt) {
    langkahJam(dt); const K = kerja; if (!K || K.buka) return; K.kamera = Math.min(1, (K.kamera || 0) + dt * 1.3); const buka = K.waktu < A.tutup;
    // Pesanan baru muncul setelah motornya sampai di tempat servis (paling lama 8 detik). Selama itu jam, kesabaran, dan kurir ikut berhenti, jadi hasil sehari tetap sama.
    const baru = K.aktif && !K.aktif.siap ? K.aktif : null, jemput = !!(baru && !(D3 ? D3.tiba(baru) : baru.mx != null && !baru.naik) && (baru.jemput = (baru.jemput || 0) + dt) < 8); if (baru && !jemput) { baru.siap = true; K.etalase = masihBarang(K); SU.nada(660, 880, .12, .14); panelBarang(); panelPesan(); } const dtJam = jemput ? 0 : dt; K.waktu += buka ? dtJam * (A.tutup - A.buka) / A.detik : dt / 60; // lewat jam tutup jamnya terus berjalan, semenit tiap detik, sampai pelanggan terakhir beres
    if (!K.kabarSibuk && L.sibuk(K.waktu, S.level)) { K.kabarSibuk = true; K.berikut = Math.min(K.berikut, .5); kabar('Jam sibuk!', 'Sampai jam 13.00', 1.6); }
    // Rombongan: tiga orang beruntun. Pelanggan lain ditahan sampai antrean kosong, supaya adil.
    const tahan = S.level > 7 && !K.rombong && K.waktu > K.jamRombong && K.waktu < 14.5; if (tahan && !K.antre.length) { K.rombong = { sisa: 3, gagal: false }; K.sisaRombong = 3; K.berikut = 0; kabar('Rombongan datang!', 'Tiga motor sekaligus', 1.6); }
    const rombong = K.sisaRombong > 0 ? K.rombong : undefined;
    if ((K.berikut -= dtJam) <= 0 && buka && (!tahan || rombong) && K.antre.length < 3) { const p = L.pelanggan(S.hari, rnd, S.level), d = L.KERJA[p.kerja], di = a => a.filter(Boolean).map(q => q.orang), ada = di([K.aktif, ...K.antre]), semua = PELANGGAN.map((_, i) => i + 1).filter(o => G.img['p' + o] && !ada.includes(o)), sisa = semua.filter(o => !di(K.pergi).includes(o)), luar = sisa.filter(o => o !== 4 || !punya('yoga')); p.orang = pilih([luar, sisa, semua].find(a => a.length) || [p.orang]); if (punya('rini')) p.sabar *= 1.15; p.sabar *= MISI.sabar(S) * KEL.sabar(S) * (rombong ? 1.25 : 1); K.antre.push({ ...p, kata: pilih(d.kata), ada: [], salah: 0, t: 0, x: 1, maju: 0, motor: motorServis(d.nama), susul: S.level > 6 && !rombong && rnd() < (S.level === 7 ? .35 : .22), rombong }); K.berikut = rombong && --K.sisaRombong > 0 ? .5 : L.jeda(S.nama, rnd, S.level) * MISI.jeda(S) * MASALAH.jeda(S) * (L.sibuk(K.waktu, S.level) ? .6 : 1); SU.nada(880, 880, .1, .12); }
    if (!K.aktif && K.antre.length) { K.aktif = K.antre.shift(); K.def = L.KERJA[K.aktif.kerja]; K.aktif.x = .99; K.cari = false; K.aktif.t = Math.min(K.aktif.t, K.aktif.sabar * A.sabarAntre); panelBarang(); panelPesan(); }
    const sabar = dtJam; for (const q of K.antre) q.t += sabar;
    if (K.aktif?.siap && !K.aktif.kerjakan && !K.aktif.pamit && K.aktif.maju >= 1) { const h = kosong(K.aktif); if (h) pamit(K.aktif, h); }
    if (K.aktif?.pamit && (K.aktif.pamit -= dt) <= 0) { const q = K.aktif; K.aktif = null; K.batal++; K.habis++; K.pergi.push(U.pulang(q, 'biasa')); if (!q.balik) K.janji.push(q); komen(ulas(q, 'habis', 1, B[q.butuhBarang].nama)); hud(true, K.waktu); panelBarang(); panelPesan(); }
    // Yang tadi pamit datang lagi begitu barangnya ada.
    if (buka && K.antre.length < 3) { const i = tahan ? -1 : K.janji.findIndex(q => L.KERJA[q.kerja].butuh.every(b => !B[b].beli || S.stok[b] > 0) && ![K.aktif, ...K.pergi, ...K.antre].some(o => o?.orang === q.orang)); if (i >= 0) { const q = K.janji.splice(i, 1)[0]; K.batal--; K.habis--; K.antre.push({ kerja: q.kerja, orang: q.orang, tipe: q.tipe, sabar: q.sabar, motor: q.motor, balik: true, kata: `Katanya ${B[q.butuhBarang].nama.toLowerCase()} sudah ada? Saya balik lagi nih.`, ada: [], salah: 0, t: 0, x: 1, maju: 0 }); SU.nada(880, 1100, .12, .15); } }
    const p = K.aktif;
    if (p) {
      p.maju = Math.min(1, p.maju + dt * 2.5); if (!p.kerjakan) p.t += p.pamit ? 0 : sabar; else if (!jemput && (p.kerjakan -= dt) <= 0) {
        p.kerjakan = 0; const sisa = 1 - p.t / p.sabar, n = L.bintang(sisa, p.salah), u = ulas(p, p.salah ? 'salah' : n < 5 ? 'lambat' : p.tipe && rnd() < .6 ? p.tipe : 'puas', n), lama = L.kali(K.kombo); K.kombo = L.kombo(K.kombo, sisa, p.salah); K.puncak = Math.max(K.puncak, K.kombo); const y = L.bayar(K.def, S.level, p.tipe, sisa, K.kombo), h = Math.round((L.modal(K.def) + (y.harga - L.modal(K.def)) * MASALAH.ongkos(S)) * (punya('reno') ? 1.1 : 1) * (punya('laras') ? 1.05 : 1)), tip = y.tip + (n === 5 ? 5 : 0), x = L.kali(K.kombo); total = h + tip, utang = UTANG.boleh(S, p, rnd); if (!utang) S.uang += total; K.dapat += (utang ? 0 : total) - L.modal(K.def); K.layani++; SU.baik();
        if (x > lama) rayakan(); kabar(x > lama ? `KOMBO x${angkaK(x)}!` : n === 5 ? 'Puas banget!' : n > 2 ? 'Beres!' : 'Beres, tapi manyun', utang ? 'Tapi belum bayar...' : '+' + rp(total), 1.1); komen(u); S.hitung++; if (n > 3) MISI.catat(S, 'bintang'); MISI.catat(S, 'kombo', K.kombo); MISI.catat(S, 'sehari', K.layani); if (K.def.nama.startsWith('Turun mesin')) MISI.catat(S, 'turun'); if (K.def.nama === 'Servis CVT') MISI.catat(S, 'cvt'); if (K.def.nama === 'Servis injeksi') MISI.catat(S, 'scan');
        if (p.tipe === 'ojol' && n > 3) MISI.catat(S, 'ojol'); if (p.tipe === 'nawar' && sisa >= .5) MISI.catat(S, 'nawar'); if (p.tipe === 'sultan' && !p.salah) MISI.catat(S, 'sultan'); if (p.susulan) MISI.catat(S, 'susul'); if (L.sibuk(K.waktu, S.level)) MISI.catat(S, 'sibuk');
        if (p.rombong && --p.rombong.sisa < 1 && !p.rombong.gagal) { const u = Math.round(60 * L.tumbuh(S.level)); S.uang += u; K.dapat += u; MISI.catat(S, 'rombong'); rayakan(); kabar('Rombongan beres!', `Bonus ${rp(u)}`, 1.8); } K.aktif = null; K.pergi.push(U.pulang(p, n > 3 ? 'senang' : n > 2 ? 'biasa' : 'kesal')); U.koin(...(D3 ? [D3.bay.x, D3.bay.y] : [620, 470]), utang ? 0 : 5 + Math.min(7, K.kombo)); hud(true, K.waktu); panelBarang(); panelPesan(); if (utang) mintaUtang(p.orang, total);
      }
    }
    const kabur = q => { K.batal++; K.pergi.push(U.pulang(q, 'kesal')); if (q.rombong) q.rombong.gagal = true; SU.buruk(); putusKombo(); kabar(PELANGGAN[q.orang - 1] + ' pergi', q.marah ? 'Sultan tidak suka salah pasang' : 'Kelamaan nunggu', 1.1); komen(ulas(q, q.marah ? 'salah' : 'lama', 1)); hud(true, K.waktu); };
    // Laras menenangkan pelanggan yang hampir pergi, dua kali sehari, asal rumah tangganya akur.
    if (punya('laras') && K.laras > 0 && S.kel.akur >= 40) { const q = [K.aktif, ...K.antre].find(q => q && !q.kerjakan && !q.pamit && !q.marah && q.t > (q === K.aktif ? q.sabar * .88 : q.sabar + 10)); if (q) { K.laras--; q.t = q.sabar * .35; K.senyum = 1.6; U.ledak('hati', ...U.atas(q, 350), 3); SU.baik(); kabar('Laras turun tangan', `${PELANGGAN[q.orang - 1]} sabar lagi`, 1.3); } } if (K.senyum > 0) K.senyum -= dt;
    if (p && K.aktif === p && !p.kerjakan && !p.pamit && p.t > p.sabar) { K.aktif = null; kabur(p); panelBarang(); panelPesan(); } K.antre = K.antre.filter(q => q.t < q.sabar + 14 || kabur(q));
    const susul = (q, x, v) => { const d = x - q.px, l = Math.min(Math.abs(d), v * dt); if (l < .5) { q.px = x; return q.gerak = undefined; } q.px += Math.sign(d) * l; q.tempuh = (q.tempuh || 0) + l; q.gerak = { jalan: q.tempuh, arah: Math.sign(d) }; };
    if (D3) { U.A.d3 = true; D3.langkah(dt, K, S, info3d()); } else {
    // Tampilan: motor masuk dari kanan, pemiliknya turun lalu berjalan ke tempat menunggu.
    const pakai = K.pergi.some(q => !q.v && q.mx < 760), gerakkan = (q, t, x) => { U.siapkan(q); U.geserMotor(q, t.x, t.y, t.z, dt, q.naik ? 1500 : 760); if (q.naik && Math.abs(q.mx - t.x) < 16) { q.naik = false; q.px = q.mx; q.turun = .25; } if (q.turun > 0) q.turun -= dt; if (q.naik) q.px = q.mx; else susul(q, x, 520); };
    for (const [i, q] of K.antre.entries()) gerakkan(q, U.parkir(i), 872 + i * 48); if (K.aktif) gerakkan(K.aktif, pakai ? { x: 900, y: 600, z: .74 } : { ...U.BAY, z: .82 }, 810);
    const servis = K.aktif?.kerjakan && Math.abs(K.aktif.mx - U.BAY.x) < 40;
    { const k = K.aku ||= { px: 395 }, l = K.lempar.at(-1); susul(k, K.aktif?.kerjakan ? G.img.kerja1 ? 448 : 560 : l ? 470 : 395, K.aktif?.kerjakan ? 620 : 330); k.jongkok = L.jepit((k.jongkok || 0) + (servis && !k.gerak ? dt * 6 : -dt * 6), 0, 1); }
    if (punya('yoga')) { const y = K.yoga ||= { px: 480 }; susul(y, K.aktif?.kerjakan ? 690 : 480, 420); y.jongkok = L.jepit((y.jongkok || 0) + (servis && !y.gerak ? dt * 6 : -dt * 6), 0, 1); }
    if (servis) { const y = 540 - (MISI.ada(S, 'lift') ? 24 : 0); if (rnd() < dt * 26) U.efek('percik', 590 + rnd() * 50, y, { vx: (rnd() - .5) * 420, vy: -90 - rnd() * 240, umur: .35 + rnd() * .3, w: rnd() < .5 ? '#ffe36b' : '#fff' }); if (rnd() < dt * 5) U.asap(600 + rnd() * 60, y - 30, rnd() < .5 ? 1 : -1, 16); }
    K.pergi = K.pergi.filter(q => U.jalanPulang(q, dt)); }
    U.langkah(dt, K.waktu, K); for (const l of K.lempar) l.t += dt * 2.6; K.lempar = K.lempar.filter(l => l.t < 1);
    if (K.kurir.length) { for (const q of K.kurir) q.t -= dtJam; const tiba = K.kurir.filter(q => q.t <= 0); K.kurir = K.kurir.filter(q => q.t > 0); for (const q of tiba) for (const id in q.isi) S.stok[id] += q.isi[id]; if (tiba.length) { K.antar = { t: 0 }; K.cari = false; SU.baik(); kabar('Kurir datang!', 'Barang sudah masuk stok', 1); panelBarang(); } else panelStok(); }
    if (K.antar && (K.antar.t += dt) > 2.6) K.antar = null; panelKiriman();
    const teks = jamTeks(K.waktu); if (teks !== K.teks) $('hudKiri').firstChild.textContent = K.teks = teks; if (!buka && !K.buka && !K.aktif && !K.antre.length && !K.pergi.length && !K.antar && !K.kurir.length) { const f = K.tutup; kerja = null; panelKiriman(); f(K); }
  }
  function cincin(x, y, sisa) { G.bulat(c, x, y, 15, 15, '#0e0d12'); c.lineCap = 'butt'; c.strokeStyle = sisa > .5 ? '#4be07a' : sisa > .25 ? '#ffb800' : '#ff3b4e'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, sisa)); c.stroke(); }
  // Bengkel 3D (tiga-d/siang.js). D3 = null kalau perangkatnya tidak punya WebGL; gambar 2D lama dipakai.
  let D3 = null, pakai3d = false; const info3d = () => ({ tahap: G.tahap, lift: MISI.ada(S, 'lift'), yoga: punya('yoga'), laras: punya('laras'), waktu: kerja?.waktu ?? A.tutup, deras: U.A?.deras || 0, basah: (U.A?.deras || 0) > .05, efek: U.efek, asap: U.asap });
  const siapkan3d = () => { D3 = window.SIANG3D?.siap() ? window.SIANG3D : null; PANGGUNG.siapkan(); if (U.A && !D3) U.A.d3 = false; };
  function gambarSiang3D() {
    const K = kerja, p = K?.aktif; pakai3d = true; D3.gambar(K, S, info3d()); if (!K) return;
    K.antre.forEach(q => { if (q.layar) cincin(q.layar.x, q.layar.y, 1 - q.t / (q.sabar + 14)); }); if (p?.layar && !p.kerjakan && !p.pamit) cincin(p.layar.x, p.layar.y, 1 - p.t / p.sabar);
    if (p?.kerjakan && D3.tiba(p)) { const { x, y } = D3.bay; G.kotak(c, x - 70, y - 8, 140, 15, 8, '#0e0d12'); G.kotak(c, x - 67, y - 5, 134 * (1 - p.kerjakan / p.lama), 9, 5, G.PINK); }
    for (const l of K.lempar) { const u = l.t, x0 = l.x ?? 300, y0 = l.y ?? 330, t = l.ke || D3.kamu; G.ikon(c, l.id, x0 + (t.x - x0) * u, y0 + (t.y - y0) * u - Math.sin(Math.PI * u) * 130, 64 - 26 * u); }
    if (p && !(D3.maju > .1)) gambarAlat(p); U.depan(c, K.waktu);
  }
  // Selang dari kompresor ke roda belakang, dan busa saat dicuci.
  function gambarAlat(p) {
    const { x, y } = D3.bay, a = window.ETALASE?.alat.angin, u = jam - (p.angin ?? -9), v = jam - (p.cuci ?? -9);
    if (a && u < 1.8) { const k = Math.min(1, u / .35) * Math.min(1, (1.8 - u) / .3), x0 = (a[0] + a[2]) / 2, y0 = (a[1] + a[3]) / 2 + 20, x1 = x0 + (x + 40 - x0) * k, y1 = y0 + (y + 130 - y0) * k; c.lineCap = 'round'; for (const [w, l] of [['#0e0d12', 11], ['#ff3b4e', 6]]) { c.strokeStyle = w; c.lineWidth = l; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 70 * k, x1, y1); c.stroke(); } if (k === 1) for (let i = 0; i < 5; i++) { const s = (jam * 2.4 + i / 5) % 1, r = i * 1.3; G.bulat(c, x1 + Math.cos(r) * s * 34, y1 + Math.sin(r) * s * 26, 5 + s * 7, 5 + s * 7, `rgba(255,255,255,${.7 * (1 - s)})`); } }
    if (v < 2) for (let i = 0; i < 22; i++) { const s = Math.sin(Math.PI * L.jepit((v - i % 6 * .07) / 1.6, 0, 1)), q = (5 + i % 5 * 2.6) * s; if (q > .5) { const X = x - 88 + i * 41 % 185, Y = y + 45 + i * 29 % 95 - v * 12; G.bulat(c, X, Y, q, q, '#ffffffd0'); G.bulat(c, X - q * .3, Y - q * .3, q * .3, q * .3, '#fff'); } }
  }
  function gambarSiang() {
    siapkan3d(); if (D3) return gambarSiang3D();
    const geser = U.GESER * (1 - (1 - L.jepit(kerja?.kamera ?? 1, 0, 1)) ** 3); G.latar(c, 'bengkel', geser); c.translate(-geser, 0); G.fasilitas(c, S.fasil); const naik = MISI.ada(S, 'lift') ? 24 : 0, K = kerja; if (!K) return; const p = K.aktif;
    U.belakang(c); const orang = (q, y, t, sisa) => { if (!q.naik && q.mx != null) G.orang(c, 'p' + q.orang, q.px, y, t, { ...U.sikap(sisa), ...q.gerak, lompat: q.turun > 0 ? Math.sin(q.turun / .25 * Math.PI) * 22 : 0 }); };
    for (const q of [...K.antre].reverse()) if (q.mx != null) U.gambarMotor(c, q);
    K.antre.forEach((q, i) => { const s = 1 - q.t / (q.sabar + 14); orang(q, 590 - i * 4, 235, s); if (q.mx != null) cincin(q.px, (q.naik ? 392 : 338) - i * 4, s); });
    if (punya('laras')) { G.orang(c, 'laras', 236, 576, 250, { bicara: K.senyum > 0, lompat: K.senyum > 0 ? Math.abs(Math.sin(jam * 7)) * 9 : 0 }); RUMAH.kasir(c, 236, 604); }
    // Kamu dan Yoga bekerja di belakang motor: badannya merendah, kakinya tertutup motor.
    const pekerja = (id, k, t, y) => { const j = k.jongkok || 0; c.save(); if (j > 0) { c.beginPath(); c.rect(k.px - 200, 0, 400, 584 - naik * .5); c.clip(); } G.orang(c, id, k.px, y + j * 62, t, j > .5 ? { kerja: 1, arah: id === 'p4' ? -1 : 1 } : k.gerak); c.restore(); };
    if (K.yoga && ![p, ...K.antre, ...K.pergi].some(q => q?.orang === 4)) pekerja('p4', K.yoga, 238, 572 + (K.yoga.jongkok || 0) * 14);
    const aku = K.aku || { px: 395 }, pose = G.img.kerja1, dibelakang = !pose && (aku.jongkok > 0 || (p?.kerjakan && aku.px > 440)); if (dibelakang) pekerja('kamu', aku, 270, 590);
    if (p && p.mx != null) { const tiba = Math.abs(p.mx - U.BAY.x) < 40; U.gambarMotor(c, p, tiba ? { dy: -naik + (p.kerjakan ? Math.sin(jam * 40) * 1.2 : 0), miring: p.kerjakan ? Math.sin(jam * 9) * .006 : 0 } : {}); const s = 1 - p.t / p.sabar; orang(p, 602, 265, s); if (!p.kerjakan && !p.pamit) cincin(p.px, p.naik ? 372 : 322, s); }
    if (pose && aku.jongkok > .5) { const f = G.img['kerja' + (1 + Math.floor(jam * 6) % 3)] || pose, h = 186 * f.height / pose.height; G.bulat(c, aku.px, 604, 62, 9, '#00000050'); c.drawImage(f, aku.px - h * f.width / f.height / 2, 606 - h, h * f.width / f.height, h); } else if (!dibelakang) G.orang(c, 'kamu', aku.px, 604, 270, aku.gerak);
    U.tengah(c); for (const q of K.pergi) { if (!q.naik) G.orang(c, 'p' + q.orang, q.px, 602, 265, { ...(q.gerak || (q.hati === 'kesal' ? { gelisah: 2 } : {})), lompat: q.lompat }); U.gambarMotor(c, q); }
    if (p && p.kerjakan) { G.kotak(c, 520, 372, 200, 16, 8, '#0e0d12'); G.kotak(c, 523, 375, 194 * (1 - p.kerjakan / p.lama), 10, 5, G.PINK); if (punya('yoga')) G.tulis(c, 'Dibantu Yoga', 620, 364, 24, '#fff', { tebal: 600, tepi: G.HITAM }); }
    for (const l of K.lempar) { const u = l.t, x0 = l.x ?? 300, y0 = l.y ?? 330; G.ikon(c, l.id, x0 + (610 - x0) * u, y0 + (530 - y0) * u - Math.sin(Math.PI * u) * 130, 74); }
    gambarKurir(K); U.depan(c, K.waktu);
  }
  // Kurir datang dari kiri lewat jalan depan bengkel, berhenti, melempar paket, lalu pergi ke kanan.
  function gambarKurir(K) {
    const tuju = 300, luar = G.E + 260, s = .62, y = 676; let x = null, paket = true, putar = 0;
    if (K.antar) { const t = K.antar.t; paket = t < .25; if (t < .9) { x = tuju; const u = (t - .25) / .6; if (u > 0 && u < 1) G.ikon(c, 'stok', tuju - 70 + (430 - tuju + 70) * u, 540 - Math.sin(Math.PI * u) * 110 - 20 * u, 58); } else { const u = (t - .9) / 1.7; x = tuju + u * u * (1280 + luar - tuju); } }
    else if (K.kurir.length) { const u = 1 - Math.min(...K.kurir.map(q => q.t)) / 1.8; if (u > 0) x = -luar + (1 - (1 - u) * (1 - u)) * (tuju + luar); }
    if (x !== null) G.motor(c, { ...L.bawaan(), model: 'matic', servis: 2 }, x, y + (x === tuju ? 0 : Math.sin(jam * 30) * .8), s, { joki: '#ff7a1a', kurir: paket ? 2 : 1 });
  }
  async function pagi() {
    for (const n of GARASI.pagi(S)) await dialog('polisi', 'Pak Dirman', [`${n} sudah boleh diambil. Bensinnya habis dipakai manasin mesin tiap pagi.`]);
    if (S.tahan > 0 && --S.tahan === 0) await dialog('polisi', 'Pak Dirman', ['Motormu sudah boleh diambil. Jangan saya lihat lagi jam satu malam.']);
    if (S.hari % A.kontesTiap === 3 && !S.tahu) { S.tahu = true; await dialog('p' + (1 + S.hari % 4), PELANGGAN[S.hari % 4], [`Bang, ikut ${tempat()} kan? Kata sepupu saya, jurinya paling cerewet soal ${L.KRITERIA[S.kontes.selera].toLowerCase()}.`]); }
    await cerita('pagi') || await kisah('pagi') || await MASALAH.susulan(S, alatMasalah) || (S.hari > 3 && !L.minggu(S.hari) && await MASALAH.main(S, alatMasalah, 'pagi'));
  }
  async function siang() {
    await pagi();
    if (S.hari > 1 && !S.ajar) { S.ajar = true; await dialog('kamu', 'Kamu', ['Mulai sekarang harus teliti. Salah pasang, barangnya terbuang.', 'Kalau barangnya habis, pelanggan langsung pulang dan kasih bintang satu. Belanja malam lebih murah, siang bisa pesan kurir tapi bayar ongkir.', 'Enam motor beres cepat tanpa salah, ongkosnya jadi satu setengah kali. Dua belas, jadi dobel!', 'Tiap tutup ada tagihan listrik, sewa, dan gaji. Jangan sampai dompetnya kosong.']); }
    jH = null; adegan = gambarSiang; siapkan3d(); const mulai = S.telat ? A.bukaTelat : A.buka; if (S.telat) kabar('Bangun kesiangan!', 'Bengkel baru buka jam ' + jamTeks(A.bukaTelat), 2); S.telat = false;
    const h = await new Promise(ok => { U.baru(S.hari); kerja = { waktu: mulai, berikut: .6, antre: [], aktif: null, pergi: [], lempar: [], kurir: [], janji: [], pakai: {}, kombo: 0, puncak: 0, alat: Object.fromEntries(Object.entries(L.ALAT).map(([id, x]) => [id, x.lv <= S.level ? x.jatah : 0])), cepat: 0, laras: 2, jamRombong: 10.8 + rnd() * 2.6, ulasan: [], habis: 0, dapat: 0, layani: 0, batal: 0, tutup: ok }; hud(true, mulai); panelBarang(); isi('bawahKanan', ...tombolAlat(), lencana('stok', 'Stok', belanja)); panelStok(); });
    aturJam(Math.max(A.tutup, h.waktu), 1, 17.75); if (h.layani && h.batal <= 3) MISI.catat(S, 'rapi');
    const biaya = L.harian(S.level, gaji()); if (punya('yoga')) biaya.gaji += MASALAH.gaji(S); const tagihan = Math.min(Math.max(0, S.uang), biaya.listrik + biaya.gaji); S.uang -= tagihan; if (MISI.punya(S, 'derek')) S.nama = Math.min(100, S.nama + 1.5); MISI.manfaat(S); hud(true, jH.w);
    // komentar terbaik dan terburuk hari ini
    const urut = [...h.ulasan].sort((a, b) => b.b - a.b), sorot = urut.length ? [el('p', '', `Rating bengkel ${teksRating()} dari 5`), ...new Set([urut[0], urut.at(-1)])].map(x => x.t ? kartuUlasan(x) : x) : [];
    S.pakai = h.pakai; const rekor = h.puncak > (S.rekor || 0); if (rekor) S.rekor = h.puncak;
    isi('pesan'); isi('ucap'); isi('kombo'); isi('komen'); isi('bawahKanan'); isi('bawahKiri'); await tanya([el('h2', '', 'Bengkel tutup'), el('p', '', `${h.layani} motor beres${h.batal ? `, ${h.batal} pelanggan pergi${h.habis ? ` (${h.habis} karena stok habis)` : ''}` : ''}. ${h.dapat < 0 ? 'Rugi' : 'Untung'} servis ${rp(Math.abs(h.dapat))}.`), el('p', '', `Listrik dan sewa -${rp(biaya.listrik)}${biaya.gaji ? `, gaji squad -${rp(biaya.gaji)}` : ''}. ${h.dapat - tagihan < 0 ? 'Rugi' : 'Bersih'} hari ini ${rp(Math.abs(h.dapat - tagihan))}.`), el('p', 'suka', `Kombo terbaik ${h.puncak}${rekor ? ', rekor baru!' : `. Rekormu ${S.rekor || 0}`}`), ...sorot], [[S.hari === 1 ? 'Jalan-jalan sore' : 'Lanjut ke sore', 1, 'utama']]); await MASALAH.tutup(S, alatMasalah); hud(true, jH.w); await cekNaik();
  }

  // ---------- malam ----------
  function papanNilai(m, dulu) { const n = L.nilai(m), l = dulu && L.nilai(dulu), d = el('div', 'nilai' + (l ? ' beda' : '')), ubah = v => { if (l) d.append(el('em', v > 0 ? 'naik' : 'turunNilai', v ? (v > 0 ? '+' : '-') + Math.abs(v) : '')); }; for (const k in L.KRITERIA) { const s = S.tahu && k === S.kontes.selera, i = el('i'); i.style.setProperty('--n', n[k] + '%'); d.append(el('span', s ? 'suka' : '', L.KRITERIA[k] + (s ? ' x2' : '')), i, el('span', '', n[k])); ubah(l ? n[k] - l[k] : 0); } const t = el('i'), q = Math.round(L.tenaga(m) * 100); t.style.setProperty('--n', (q - 95) * 3.6 + '%'); d.append(el('span', '', 'Mesin'), t, el('span', '', q)); ubah(l ? q - Math.round(L.tenaga(dulu) * 100) : 0); return d; }
  function fotoPart(kat, id, dasar = S.motor) { const k = document.createElement('canvas'); k.width = 260; k.height = 160; const q = k.getContext('2d'), m = { ...dasar, [kat]: id }, z = { model: [130, 150, .62], cat: [130, 146, .58], velg: [-30, 190, 1.25], ban: [-30, 190, 1.25], shock: [265, 205, 1.3], rem: [-30, 190, 1.25], knalpot: [255, 165, 1.2], setang: [35, 330, 1.25], baut: [150, 190, 1.05], stiker: [130, 146, .58], lampu: [-10, 250, 1], kolong: [130, 120, .6], spion: [70, 345, 1.2], mesin: [140, 175, 1.35] }[kat], u = PANGGUNG.potretMotor(m, (130 - z[0]) / z[2], (80 - z[1]) / z[2], 160 / z[2]); if (u) { const i = new Image(); i.src = u; i.alt = ''; i.style.cssText = 'width:100%;height:auto;border-radius:6px'; return i; } G.motor(q, m, z[0], z[1], z[2], { tanpaBayang: 1 }); const i = new Image(); i.src = k.toDataURL(); i.alt = ''; i.style.cssText = 'width:100%;height:auto'; return i; }
  // Layar pilih motor. acara: balap | kontes | sunmori | malming | garasi. Motor yang dipilih langsung jadi motor yang dipakai.
  async function pilihMotor(acara, waktu) {
    const q = GARASI.ACARA[acara], D = GARASI.daftar(S); if (acara !== 'garasi' && D.length < 2) return; const nilai = D.map(x => x.sita ? -99 : q.nilai(x.m, S)), top = Math.max(...nilai); let i = Math.max(0, D.findIndex(x => x.id === S.motor.model)), geser = 0; bersih(); const latar = adegan;
    adegan = () => { geser *= .86; G.latar(c, acara === 'kontes' || acara === 'sunmori' ? 'bengkel' : 'garasi'); const n = D.length, taruh = (k, x, y, z) => { const e = D[(k % n + n) % n]; if (!e.sita) G.motor(c, e.m, x, y, z); }; if (n > 2) taruh(i - 1, 250 + geser * 60, 505, .6); if (n > 1) taruh(i + 1, 830 + geser * 60, 500, .6); const e = D[i]; if (e.sita) G.tulis(c, `Di kantor polisi, ${e.sita} hari lagi`, 560, 470, 34, '#fff', { tepi: G.HITAM }); else G.motor(c, e.m, 560 + geser * 150, 610, 1.12); };
    for (; ;) {
      hud(true, waktu ?? jH?.w); const e = D[i], b = GARASI.berikut(S), dipakai = e.id === S.motor.model, a = await new Promise(ok => {
        const baris = el('div', 'garasi'), kiri = tombol('‹', () => ok('kiri')), kanan = tombol('›', () => ok('kanan')), isiKartu = el('div'); kiri.setAttribute('aria-label', 'Motor sebelumnya'); kanan.setAttribute('aria-label', 'Motor berikutnya'); kiri.disabled = kanan.disabled = D.length < 2;
        isiKartu.append(el('b', '', e.nama), el('p', nilai[i] === top && acara !== 'garasi' ? 'suka' : '', e.sita ? 'Ditahan polisi' : acara === 'garasi' ? dipakai ? 'Sedang dipakai' : 'Siap dipakai' : q.tulis(nilai[i]) + (nilai[i] === top && D.length > 1 ? ', terbaik' : ''))); baris.append(kiri, isiKartu, kanan);
        const kaki = (acara === 'garasi' ? [tombol(dipakai ? 'Sedang dipakai' : 'Pakai motor ini', () => ok('pilih'), 'lebar utama', dipakai || !!e.sita), tombol('Kembali', () => ok('tutup'), 'lebar')] : [tombol('Berangkat', () => ok('pilih'), 'lebar utama', !!e.sita)]);
        isi('kanan', el('h2', '', `${q.judul}${acara === 'garasi' ? ` ${D.length} dari ${L.PART.model.length} motor` : ''}`), baris, ...(e.sita ? [] : [papanNilai(e.m)]), el('p', 'kecil', acara === 'garasi' ? b ? b.lv > S.level ? `Berikutnya ${b.nama}, terbuka di level ${b.lv}` : `Berikutnya ${b.nama}, ${rp(hargaP(b))} di Model motor` : 'Koleksimu lengkap!' : q.cari), ...kaki);
      });
      if (a === 'kiri' || a === 'kanan') { const d = a === 'kiri' ? -1 : 1; i = (i + d + D.length) % D.length; geser = d; SU.klik(); continue; } isi('kanan'); isi('kiri'); isi('bawahKiri'); if (a === 'pilih') { GARASI.pakai(S, e.id); simpan(); SU.baik(); } adegan = latar; return hud(true, waktu ?? jH?.w);
    }
  }
  const hargaP = p => MISI.hargaPart(S, p);
  // Panel kanan modif dan rakit: mulanya kotak tiap bagian, setelah diketuk isinya terbuka menurun di bawah kotak itu.
  const baris = (foto, nama, ket, f, k = '', mati) => { const b = tombol('', f, 'baris' + k, mati), t = el('span'); t.append(el('b', '', nama), el('small', '', ket)); b.append(foto, t); return b; };
  function daftarBagian(m, bagian, ok, gulir) { const d = el('div', 'turun gulir'); for (const q of bagian) d.append(baris(fotoPart(q, m[q], m), KATEGORI[q], L.ambil(q, m[q]).nama, () => ok(['kat', q, d.scrollTop]), ' bagian')); isi('kanan', el('h2', '', 'Pilih bagian'), d); d.scrollTop = gulir; }
  const kepala = (kat, ok) => { const b = tombol('', () => ok(['kat', null]), 'kepala'); b.setAttribute('aria-label', 'Kembali ke semua bagian'); b.append(el('i', '', '‹'), el('b', '', KATEGORI[kat])); return b; };
  async function modif() {
    let kat = null, gulir = 0, gulirMenu = 0, coba = { ...S.motor }; bersih(); adegan = () => { G.latar(c, 'garasi'); G.motor(c, coba, 632, 626, 1.8, { besar: 1.72 }); };
    for (; ;) {
      hud(); const kini = kat && L.ambil(kat, coba[kat]), punya = kat && (!kini.harga || S.punya[kat + kini.id]), pas = kat && S.motor[kat] === kini.id, disita = kat === 'model' && !!S.sita?.[kini.id], terkunci = p => p.lv > S.level && !S.punya[kat + p.id] && S.motor[kat] !== p.id, kunci = kat && terkunci(kini);
      const a = await new Promise(ok => {
        isi('kiri', el('h2', '', GARASI.daftar(S).find(x => x.id === coba.model)?.nama || L.ambil('model', coba.model).nama), papanNilai(coba, S.motor)); isi('bawahKiri', lencana('garasi', 'Selesai', () => ok(['keluar'])), lencana('rumah', 'Garasi', () => ok(['garasi']), GARASI.daftar(S).length));
        if (!kat) return daftarBagian(S.motor, Object.keys(KATEGORI), ok, gulirMenu);
        const daftar = L.PART[kat].filter(p => kat !== 'model' || !p.harga || G.img['motor_' + p.id]).sort((a, b) => terkunci(a) - terkunci(b) || (terkunci(a) ? a.lv - b.lv : 0)), d = el('div', 'turun gulir isian');
        for (const p of daftar) { const g = !p.harga || S.punya[kat + p.id]; d.append(baris(fotoPart(kat, p.id, kat === 'model' && g ? GARASI.ambil(S, p.id) : S.motor), p.nama, S.motor[kat] === p.id ? 'Terpasang' : g ? 'Punya' : terkunci(p) ? 'Level ' + p.lv : rp(hargaP(p)), () => { gulir = d.scrollTop; ok(['coba', p.id]); }, (p.id === kini.id ? ' pilih' : '') + (terkunci(p) ? ' kunci' : ''))); }
        isi('kanan', kepala(kat, ok), d, tombol(disita ? 'Di kantor polisi' : pas ? kat === 'model' ? 'Sedang dipakai' : 'Terpasang' : punya && kat === 'model' ? 'Pakai motor ini' : punya ? 'Pasang' : kunci ? `Terbuka di level ${kini.lv}` : `Beli ${rp(hargaP(kini))}`, () => { gulir = d.scrollTop; ok(['pasang']); }, 'lebar utama', disita || pas || kunci || (!punya && hargaP(kini) > S.uang))); d.scrollTop = gulir;
      });
      if (a[0] === 'keluar') return bersih(); if (a[0] === 'garasi') { const latar = adegan; await pilihMotor('garasi'); adegan = latar; coba = { ...S.motor }; continue; } if (a[0] === 'kat') { if (a[1]) gulirMenu = a[2]; kat = a[1]; gulir = 0; coba = { ...S.motor }; } if (a[0] === 'coba') coba = kat === 'model' ? { ...GARASI.ambil(S, a[1]) } : { ...S.motor, [kat]: a[1] };
      if (a[0] === 'pasang') { if (!punya) { S.uang -= hargaP(kini); S.punya[kat + kini.id] = 1; } if (kat === 'model') GARASI.pakai(S, kini.id); else S.motor = { ...coba }; coba = { ...S.motor }; SU.baik(); simpan(); }
    }
  }
  // Layar rakit untuk pesanan pelanggan: dananya milik pelanggan, jadi barang bebas dibongkar pasang sampai motornya diserahkan.
  async function rakitPesanan(a, w) {
    const p = RAKIT.cari(a.id), dasar = { ...a.m, ...Object.fromEntries(Object.keys(L.PART).filter(k => k !== 'model').map(k => [k, L.PART[k][0].id])) }; let kat = null, gulir = 0, gulirMenu = 0, kata = ''; bersih(); adegan = () => { G.latar(c, 'garasi'); G.motor(c, a.m, 632, 626, 1.8, { besar: 1.72 }); };
    for (; ;) {
      hud(true, jH?.w); const sisa = a.dana - RAKIT.modal(a.m), kini = kat && L.ambil(kat, a.m[kat]);
      const x = await new Promise(ok => {
        const t = el('div', 'mau'); for (const i of a.mau) t.append(el('p', '', p.mau[i][0])); const dana = el('div', 'dana'); dana.append(el('span', '', 'Sisa dana'), el('b', '', rp(sisa)));
        isi('kiri', el('h2', '', 'Maunya ' + CERITA.TOKOH[w]), t, dana); isi('bawahKiri', lencana('obrol', 'Tanya', () => ok(['tanya']), a.tanya ? '1' : '', !a.tanya), lencana('garasi', 'Serahkan', () => ok(['selesai']))); if (kata) ucap(CERITA.TOKOH[w], kata);
        if (!kat) return daftarBagian(a.m, Object.keys(KATEGORI).filter(q => q !== 'model'), ok, gulirMenu);
        const d = el('div', 'turun gulir'); for (const q of L.PART[kat].filter(q => q.lv <= S.level)) { const pas = q.id === kini.id; d.append(baris(fotoPart(kat, q.id, dasar), q.nama, pas ? 'Terpasang' : q.harga ? rp(q.harga) : 'Bawaan', () => { gulir = d.scrollTop; ok(['pasang', q.id]); }, pas ? ' pilih' : '', !pas && q.harga - kini.harga > sisa)); }
        isi('kanan', kepala(kat, ok), d); d.scrollTop = gulir;
      });
      if (x[0] === 'kat') { if (x[1]) gulirMenu = x[2]; kat = x[1]; gulir = 0; } if (x[0] === 'pasang') { a.m[kat] = x[1]; SU.baik(); simpan(); }
      if (x[0] === 'tanya') { a.tanya = 0; const h = RAKIT.hasil(a); kata = h.meleset.length ? p.mau[h.meleset[0]][3] + (h.meleset.length > 1 ? ` Masih ada ${h.meleset.length - 1} lagi yang kurang pas.` : ' Sisanya sudah cocok.') : 'Semua yang saya minta sudah ada. Tinggal dipercantik kalau dananya cukup.'; simpan(); } else kata = '';
      if (x[0] === 'selesai') { bersih(); if (await tanya([el('h2', '', 'Serahkan motornya?'), el('p', '', `Sisa dana ${rp(sisa)}. Setelah diserahkan tidak bisa diubah lagi.`)], [['Serahkan', true, 'utama'], ['Rakit lagi', false]])) { bersih(); return; } }
    }
  }
  const jalanan = razia => () => { G.latar(c, 'kota'); G.motor(c, S.motor, 640, 590, 1.1, { joki: G.PINK }); if (razia) { c.fillStyle = Math.sin(jam * 13) > 0 ? '#ff203850' : '#2060ff50'; c.fillRect(-G.E, 0, 1280 + 2 * G.E, 720); } };
  // Lawan tanpa foto wajah tampil di atas motornya, lengkap dengan helm.
  const tampilLawan = (id, x = 640, y = 610, z = 1.02) => b => { const q = BALAP.LAWAN[id]; if (G.img[q.gambar]) { G.motor(c, q.motor, x + 170, y - 15, z * .85); return G.orang(c, q.gambar, x - 130, y, 300 * z, b); } c.save(); c.translate(x, y - 10); c.scale(-1, 1); G.motor(c, q.motor, 0, 0, z, { joki: q.motor.joki }); c.restore(); };
  async function kalahkan(id) {
    const q = BALAP.LAWAN[id], [k, p] = q.hadiah, part = L.ambil(k, p), sudah = S.punya[k + p]; if (sudah) S.uang += part.harga; else S.punya[k + p] = 1; hud(); rayakan(); simpan();
    await tanya([el('p', 'suka', 'Tiga misi beres'), el('h2', '', q.nama + ' takluk!'), el('p', '', sudah ? `Part khasnya sudah kamu punya, jadi diganti uang ${rp(part.harga)}.` : `Kamu dapat ${part.nama} miliknya. Pasang lewat Modif, bagian ${KATEGORI[k]}.`)], [['Mantap', 1, 'utama']]);
  }
  // ---------- HP ----------
  const jamHP = () => { const w = jH ? jH.w : 19; return String(w | 0).padStart(2, '0') + '.' + String((w % 1) * 60 | 0).padStart(2, '0'); }, fotoHP = id => () => id && G.img[id] ? wajah(id) : fotoKosong(id);
  function fotoKosong(id) { const k = document.createElement('canvas'), q = k.getContext('2d'); k.width = k.height = 96; q.fillStyle = id === 'bayu' ? '#2a2140' : '#9a95a6'; q.fillRect(0, 0, 96, 96); q.fillStyle = '#ffffffd0'; q.beginPath(); q.arc(48, 38, 17, 0, 7); q.arc(48, 96, 33, 0, 7); q.fill(); return k; }
  const layarHP = o => { const m = S.motor, latar = S.tahan ? null : PANGGUNG.potretMotor(m, 0, -92, 830, 300, 600); return HP.buka({ jam: jamHP(), hari: `${L.namaHari(S.hari)}, hari ${S.hari}`, latar, ...o }); };
  function pesanBiasa() { return PESAN.malamIni(S, rnd).map(p => { const w = typeof p.w === 'function' ? p.w(S) : p.w, jw = S.hp.baca[p.id]; return { id: p.id, nama: p.grup || p.siapa || CERITA.TOKOH[w], sub: p.grup ? '23 anggota' : p.siapa ? 'tidak ada di kontak' : 'online', foto: fotoHP(w), baru: p.baru.map(t => Array.isArray(t) ? t : ['', t]), dibaca: jw !== undefined, tutup: false, balas: jw > 0 ? null : p.balas.map(([t, f, j], i) => [t, i + 1, j]), aksi: p.balas }; }); }
  const pesanUtang = () => UTANG.pesan(S, rp).map(q => ({ ...q, utang: 1, tutup: false, foto: fotoHP(q.w) }));
  const ajakanHP = daftar => daftar.map(id => { const q = BALAP.LAWAN[id], n = BALAP.tahap(S, id), t = BALAP.taruhan(S, id), [kata, setuju] = PESAN.AJAK[id]; return { id, balapan: 1, nama: q.nama, sub: `Misi ${n}/3 · ${n < 3 ? BALAP.JENIS[BALAP.jenis(S, id)].teks : 'tanding ulang'}`, foto: fotoHP(G.img[q.gambar] ? q.gambar : id), baru: kata.map(x => ['', x]), info: punya('reno') ? 'Balapan resmi di sirkuit, tanpa razia' : `Peluang digerebek polisi sekitar ${S.waspada}%`, balas: [[`Terima, ${punya('reno') ? 'pendaftaran' : 'taruhan'} ${rp(t)}`, id, setuju, false, `Oke. ${rp(t)}.`], ['Nanti dulu', '', id === 'bayu' ? '... Oke.' : 'Saya tunggu. Jangan kelamaan.']] }; });
  // Kembali: id lawan kalau ajakannya diterima, '' kalau HP ditutup.
  async function pilihLawan(daftar) {
    const pesan = [...pesanBiasa(), ...pesanUtang(), ...ajakanHP(daftar)]; for (const q of pesan) if (q.balapan) q.balas[1][1] = null;
    const h = await layarHP({ pesan, baca: q => { if (q.utang) { q.tandai.baca = S.hari; simpan(); } else if (!q.balapan) { S.hp.baca[q.id] = 0; simpan(); } }, jawab: (q, n) => { if (q.balapan || !n) return; if (q.utang) { simpan(); return hud(true, jH?.w); } S.hp.baca[q.id] = n; q.aksi[n - 1][1]?.(S); simpan(); hud(true, jH?.w); } }); return h?.nilai || '';
  }
  async function balapLiar(id) {
    const q = BALAP.LAWAN[id], th = BALAP.tahap(S, id), p = BALAP.pacu(S, id), t = BALAP.taruhan(S, id), resmi = punya('reno'), mr = { ...q.motor }, pinjam = { ...L.bawaan(), model: 'bebek', cat: 'putih' };
    if (resmi && !S.kenalResmi) { S.kenalResmi = true; await dialog('polisi', 'Pak Dirman', ['Sirkuit sudah saya buka. Lampunya terang, ambulansnya siap.'], 'kota'); }
    await dialog(tampilLawan(id), q.nama, [th < 3 ? q.kata[th] : q.ulang, `${th < 3 ? p.teks : 'Tanding ulang, balapan lurus'}. ${resmi ? 'Uang pendaftaran' : 'Taruhannya'} ${rp(t)}.`], 'kota');
    if (!p.pinjam) await pilihMotor('balap'); S.balap++; const m = await mainkan(MINI.balap(p.pinjam ? 1.06 : L.tenaga(S.motor), { ...p, nama: q.nama }, p.pinjam ? pinjam : S.motor, p.pinjam ? { ...pinjam, cat: 'biru' } : mr)); adegan = jalanan(false);
    if (m.menang) { S.uang += t; S.menangBalap++; MISI.catat(S, 'balap'); rayakan(); } else S.uang -= t; hud(); await kabar(m.menang ? 'Menang balapan!' : 'Kalah tipis...', rp(m.menang ? t : -t), 1.8);
    if (m.menang && th < 3) { if (p.pas && m.pas < p.pas) await kabar('Misi belum lolos', `Oper PAS baru ${m.pas} dari ${p.pas}`, 2); else { (S.lawan ||= {})[id] = th + 1; if (th === 2) await kalahkan(id); else await kabar(`Misi ${q.nama} ${th + 1}/3`, 'Berikutnya lebih berat', 1.8); } } await cekNaik();
    if (resmi) return simpan();
    const razia = rnd() * 100 < S.waspada || (!S.ditangkap && S.balap >= 2); S.waspada = Math.min(95, S.waspada + A.waspadaBalap); if (!razia) return simpan();
    SU.sirene(); adegan = jalanan(true);
    const kabur = await tanya([el('h2', '', 'ADA POLISI!'), el('p', '', `Menyerah: denda ${rp(A.dendaSerah)}, motor ditahan ${A.tahanSerah} hari. Kabur lalu tertangkap: denda ${rp(A.dendaKabur)}, ditahan ${A.tahanKabur} hari.`)], [['Kabur lewat gang', true, 'utama'], ['Menyerah', false]]);
    if (kabur) { const k = await mainkan(MINI.kabur()); if (k.lolos) { S.waspada = Math.min(95, S.waspada + 5); adegan = jalanan(false); rayakan(); await kabar('LOLOS!', 'Tapi polisi makin hafal motormu', 2); return simpan(); } }
    const denda = kabur ? A.dendaKabur : A.dendaSerah, pertama = !S.ditangkap++; S.uang -= denda; const nginap = kabur ? A.tahanKabur : A.tahanSerah, ganti = GARASI.tahan(S, nginap); S.telat = true; S.nama = Math.max(0, S.nama - 8); S.waspada = 10; hud(); simpan();
    await dialog('polisi', 'Pak Dirman', pertama ? ['Lepas helmnya. Lho... kamu kan yang ganti aki motor saya minggu lalu?', `Tetap saya tilang. Denda ${rp(denda)}, motor nginap ${nginap} hari.`, 'Tanganmu itu tangan mekanik, sayang kalau patah di aspal.', 'Kalau mau ngebut, ada jalur resmi di sirkuit. Pikirkan.'] : ['Kamu lagi, kamu lagi. Sampai saya hafal nomor rangkanya.', `Denda ${rp(denda)}, motor nginap ${nginap} hari.`], 'kota'); if (ganti) await kabar('Motormu ditahan', `Sementara pakai ${ganti}`, 1.8);
  }
  // Yang dipakai masalah.js untuk bicara dengan permainan.
  const alatMasalah = {
    rp, pilih, acak: a => a.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), ada: id => !!G.img[id], simpan: () => { simpan(); if (!$('hudKiri').hidden) hud(true, jH?.w); }, rayakan: () => rayakan(), kabar: (...a) => kabar(...a), majuJam: j => majuJam(j),
    motor: () => { const m = motorServis(''); return (...a) => G.motor(c, m, ...a); }, omong: (b, latar, motor) => { hud(true, jH?.w); return omong(b, latar, motor || (() => { })); },
    tanya: (judul, teks, ops) => { hud(true, jH?.w); return tanya([el('h2', '', judul), el('p', '', teks)], ops); },
    // Satu ruang obrolan yang harus dijawab. balas: [[teks, nilai, balasan, mati]].
    hp: o => { bersih(); hud(true, jH?.w); return layarHP({ wajib: true, langsung: true, pesan: [{ id: 'x', ...o, foto: fotoHP(o.w) }] }).then(h => h.nilai); },
    // Foto kekalahan: buram, miring, dan jelas-jelas dari kejauhan.
    fotoKalah: () => { const k = document.createElement('canvas'), q = k.getContext('2d'), g = G.img.kamu; k.width = 340; k.height = 220; const l = q.createLinearGradient(0, 0, 0, 220); l.addColorStop(0, '#1b1a30'); l.addColorStop(.55, '#4a3a55'); l.addColorStop(.56, '#3a3a42'); l.addColorStop(1, '#23232a'); q.fillStyle = l; q.fillRect(0, 0, 340, 220); for (const [x, y, w] of [[40, 40, '#ffb85c'], [270, 30, '#ff5f8a'], [310, 70, '#ffd98a'], [90, 70, '#6fc3ff']]) { q.globalAlpha = .45; q.fillStyle = w; q.beginPath(); q.arc(x, y, 17, 0, 7); q.fill(); } q.globalAlpha = 1; if (g) { q.save(); q.translate(185, 225); q.rotate(-.1); q.filter = 'blur(1.6px)'; const h = 330; q.drawImage(g, -h * g.width / g.height / 2, -h * .56, h * g.width / g.height, h); q.restore(); } q.filter = 'none'; q.fillStyle = '#fff'; q.font = '800 34px "Barlow Condensed",Arial'; q.fillText('HAMPIR', 16, 204); return k; },
    gambarMotor: (m, joki) => (...a) => G.motor(c, m, ...a, ...(joki ? [{ joki: '#3d6fd0', id: joki }] : [])), rakit: rakitPesanan, sisaKontes: () => A.kontesTiap - S.hari % A.kontesTiap,
    cuci: () => mainkan(MINI.cuci(0)).finally(() => { bersih(); hud(true, jH?.w); }),
    balap: async (id, tambah) => { const q = BALAP.LAWAN[id], p = { ...BALAP.pacu(S, id), ...BALAP.JENIS.biasa, tenaga: q.t + .05 * Math.min(2, BALAP.tahap(S, id)), jarak: undefined, depan: undefined, pas: undefined, pinjam: undefined, nama: q.nama }; await pilihMotor('balap'); const m = await mainkan(MINI.balap(L.tenaga(S.motor) + tambah, p, S.motor, { ...q.motor })); adegan = jalanan(false); hud(true, jH?.w); return m; },
  };
  async function malam() {
    // jaring pengaman: tanpa uang dan tanpa stok, permainan tidak bisa lanjut
    if (S.uang < 60 && L.barang(S.level).reduce((x, id) => x + (S.stok[id] || 0), 0) < Math.min(6, 2 + S.level)) { S.uang += 150; await dialog('kamu', 'Kamu', ['Dompet kosong, rak kosong. Untung celengan ayam masih ada isinya, Rp 150.000.']); }
    aturJam(Math.max(19, S.fase === 'malam' && S.jam > 19 ? S.jam : 0), .5, 23.75); await cerita('malam') || await cerita('pilih') || await kisah('malam') || await MASALAH.dendam(S, alatMasalah) || (L.namaHari(S.hari) !== 'Sabtu' && S.hari % A.kontesTiap && await MASALAH.main(S, alatMasalah, 'malam')) || await RAKIT.kontes(S, alatMasalah) || ((S.rakit?.akt || (L.namaHari(S.hari) !== 'Sabtu' && S.hari % A.kontesTiap)) && await RAKIT.malam(S, alatMasalah)); if (!S.misi) MISI.buat(S); if (!S.misi.lihat) { bersih(); adegan = () => { G.latar(c, 'garasi'); if (!S.tahan) G.motor(c, S.motor, 660, 590, 1.05); G.orang(c, 'kamu', 390, 608, 300); }; hud(); await lihatMisi(); }
    let ajakan = !S.tahan && S.uang >= 50 && S.hari % A.kontesTiap !== 0 && (S.hari === 2 || (S.hari > 2 && rnd() < .8)), ikut = false, liar = false; const undangan = ajakan ? BALAP.tawaran(S, rnd) : []; if (L.namaHari(S.hari) === 'Sabtu' && S.kel.malming !== S.hari) { S.kel.malming = S.hari; const jadi = await MASALAH.main(S, alatMasalah, 'sabtu'); if (jadi === false) ajakan = false; else if (await malamMinggu()) { majuJam(1.5); ajakan = false; S.kel.malam = S.kel.nikah ? S.kel.malam : S.hari; S.kel.makan = S.hari; } }
    let sudahBunyi = false, hilang = null; const belumBaca = () => (ajakan ? undangan.length : 0) + [...pesanBiasa(), ...pesanUtang()].filter(p => !p.dibaca).length; UTANG.malam(S);
    for (; ;) {
      bersih(); hud(); simpan(); adegan = () => { G.latar(c, 'garasi'); if (S.tahan) G.tulis(c, 'Motormu di kantor polisi', 640, 540, 40, '#fff', { tepi: G.HITAM }); else G.motor(c, S.motor, 660, 590, 1.05); G.orang(c, 'kamu', 390, 608, 300); };
      ucap('Kamu', S.tahan ? `Motor ditahan ${S.tahan} hari lagi. Sepi garasi ini.` : S.tahu ? `${tempat()}: jurinya paling suka ${L.KRITERIA[S.kontes.selera].toLowerCase()}.` : `Waktunya nyiapin motor buat ${tempat()}.`);
      const a = await new Promise(ok => { isi('bawahKiri', lencana('hp', 'HP', () => ok('hp'), belumBaca() || ''), lencana('garasi', 'Modif', () => ok('modif'), '', !!S.tahan), lencana('rumah', 'Rumah', () => ok('rumah'), siapKisah(langkahKisah()) && ['nikah', 'bangun'].includes(langkahKisah().saat) ? '!' : ''), lencana('squad', 'Squad', () => ok('squad')), lencana('misi', 'Misi', () => ok('misi'), !S.misi.bayar && S.uang >= S.misi.biaya ? '!' : '')); isi('bawahKanan', lencana('ulasan', 'Ulasan', () => ok('ulasan')), lencana('stok', 'Stok', () => ok('stok')), lencana('tidur', 'Tidur', () => ok('tidur'))); if (!sudahBunyi) { sudahBunyi = true; const q = [...pesanUtang().filter(p => !p.dibaca), ...(ajakan ? ajakanHP(undangan) : []), ...pesanBiasa().filter(p => !p.dibaca)][0]; if (q) hilang = HP.spanduk({ foto: q.foto, nama: q.nama, teks: q.baru[0][1] }, () => ok('hp')); } }); hilang?.(); hilang = null;
      if (a === 'tidur') break; if (a === 'rumah') await rumah(ikut); if (a === 'misi') { bersih(); await lihatMisi(); } if (a === 'modif') { await modif(); await cekNaik(); } if (a === 'ulasan') { bersih(); await lihatUlasan(); } if (a === 'squad') { bersih(); await lihatSquad(); } if (a === 'stok') { bersih(); await belanja(); }
      if (a === 'hp') { bersih(); { const id = await pilihLawan(ajakan ? undangan : []); if (id) { ajakan = false; ikut = true; liar = !punya('reno'); const kalah = S.balap - S.menangBalap; await balapLiar(id); majuJam(1.25); if (S.balap - S.menangBalap > kalah) await MASALAH.kalah(S, alatMasalah, id); if (liar && KEL.pacar(S)) await dialog('laras', 'Laras', [S.kel.nikah ? 'Jam segini baru pulang? Aku nunggu dari tadi, Mas.' : 'Aku dengar Mas balapan lagi. Mas kan sudah janji.'], 'garasi'); } } }
    }
    if (!ikut) S.waspada = Math.max(0, S.waspada - A.waspadaLibur); KEL.tutupMalam(S, liar); bersih();
  }

  // ---------- sore dan hari Minggu: jalan kaki keliling kampung ----------
  const TEMPAT_SORE = { cuci: ['Cuci Motor Yoga', 'cuci', () => `Bantu Yoga mencuci motor. Dibayar ${rp(L.upah('cuci', S.level))} per motor kinclong.`, 'Mulai mencuci'], warung: ['Warung Mbak Rini', 'kopi', () => `Hafalkan pesanan pembeli. Dibayar ${rp(L.upah('warung', S.level))} per menu yang benar.`, 'Jaga warung'], kurir: ['Ekspedisi Dimas', 'stok', () => `Antar paket keliling kota. Dibayar ${rp(L.upah('antar', S.level))} per alamat.`, 'Antar paket'] };
  const motorJalan = () => S.tahan ? { ...L.bawaan(), model: 'matic', servis: 2 } : S.motor;
  const jamSore = () => jH?.w; const gaji = () => Object.keys(S.tim || {}).filter(q => q !== 'laras' && (q !== 'yoga' || punya(q))).length; // Laras istri, bukan karyawan
  async function hasilKerja(judul, teks, dapat) { S.uang += dapat; simpan(); hud(true, jamSore()); if (dapat > 0) SU.baik(); await tanya([el('h2', '', judul), el('p', '', teks), el('p', 'suka', `Dapat ${rp(dapat)}`)], [['Mantap', 1, 'utama']]); }
  async function kerjaSore(id) {
    const m = await mainkan(id === 'cuci' ? MINI.cuci(L.upah('cuci', S.level)) : id === 'warung' ? MINI.warung(L.upah('warung', S.level)) : MINI.antar(L.upah('antar', S.level), motorJalan())); S.tenaga--; majuJam(1); if (m.beres) MISI.catat(S, 'sore');
    await hasilKerja(m.beres ? 'Kerja beres' : 'Belum rezeki', id === 'cuci' ? `${m.beres} motor kinclong.` : id === 'warung' ? `${m.beres} pembeli pulang kenyang.` : `${m.beres} paket sampai tujuan.`, m.dapat); await cekNaik();
    if (!await cerita('kerja', { tempat: id, beres: m.beres })) { const x = langkahCerita(); if (x?.target && x.tempat === id && siapCerita(x)) await tanya([el('h2', '', 'Hampir!'), el('p', '', `Baru ${m.beres} dari ${x.target} ${x.satuan}. Coba lagi lain waktu.`)], [['Siap', 1, 'utama']]); }
  }
  async function datangi(id, J) {
    bersih(); hud(true, jamSore());
    if (id.startsWith('w:')) { // ngobrol di tempat, kamera mendekat
      const w = J.warga[+id.slice(2)], t = NGOBROL.pilih(S, w.id); w.sudah = true; if (!t) return; J.ngobrol = w; const lanjut = b => omong(NGOBROL.isi(b, S, w.id), 'tetap'); await lanjut(t[3]);
      if (t[4]) { const i = await tanya([el('h2', '', CERITA.TOKOH[w.id])], t[4].map((x, i) => [x[0], i, 'utama'])), x = t[4][i], n = Math.round(S.nama), u0 = S.uang; await lanjut(x[1]); if (S.uang > u0) { SU.baik(); rayakan(); hud(true, jamSore()); await kabar('Utang dibayar!', `+${rp(S.uang - u0)}`, 1.6); } const tahu = S.tahu; x[2]?.(S); if (x[2]) SU.baik(); hud(true, jamSore()); if (S.tahu && !tahu) await kabar('Bocoran juri!', `Kontes nanti suka ${L.KRITERIA[S.kontes.selera].toLowerCase()}`, 1.8); else if (Math.round(S.nama) > n) await kabar('Warga senang', 'Rating naik sedikit', 1.1); else if (t[0] === 'rakit' && !i) await kabar('Pesanan rakit', 'Orangnya datang malam ini', 1.4); }
      J.ngobrol = null; w.diam = 1.2; majuJam(.15); return;
    }
    if (id === 'mogok') {
      const q = J.mogok, d = L.KERJA[q.kerja], benar = d.butuh.find(b => B[b].beli) || d.butuh[0], lain = L.barang(S.level).filter(b => !d.butuh.includes(b)).sort(() => rnd() - .5).slice(0, 2), ops = [benar, ...lain].sort(() => rnd() - .5);
      const a = await tanya([el('h2', '', 'Motor mogok!'), el('p', '', `${PELANGGAN[q.nomor - 1]}: "${pilih(d.kata)}"`), el('p', '', 'Apa yang kamu ganti?')], ops.map(b => [B[b].nama, b])); J.mogok = null;
      if (a === benar) { const u = L.upah('mogok', S.level); S.uang += u; S.nama = Math.min(100, S.nama + 2); SU.baik(); hud(true, jamSore()); await kabar('Nyala lagi!', `+${rp(u)}, rating naik`, 1.6); } else { SU.buruk(); await kabar('Tetap mogok...', `Harusnya ${B[benar].nama.toLowerCase()}`, 1.6); } return;
    }
    if (id === 'dompet') {
      const a = await tanya([el('h2', '', 'Ada dompet jatuh'), el('p', '', 'Isinya uang dan foto Pak Haji Somad lagi senyum.')], [['Kembalikan', true, 'utama'], [`Ambil ${rp(L.SORE.dompet)}`, false]]); J.dompet = null;
      if (a) { S.nama = Math.min(100, S.nama + 6); SU.baik(); await kabar('Orang jujur!', 'Pak Haji cerita ke satu kampung, rating naik', 2); } else { S.uang += L.SORE.dompet; S.nama = Math.max(0, S.nama - 10); SU.buruk(); hud(true, jamSore()); await kabar('Ada yang lihat...', 'Dapat uang, rating turun', 2); } return;
    }
    await cerita('sore', { tempat: id }) || await kisah('sore', { tempat: id }); hud(true, jamSore()); const [nama, , teks, kerjaan] = TEMPAT_SORE[id], misi = langkahCerita()?.target && langkahCerita().tempat === id && siapCerita(langkahCerita()) ? langkahCerita().petunjuk + ' ' : '', habis = S.tenaga < 1, ops = [[kerjaan, 'kerja', 'utama', habis]];
    if (id === 'warung') ops.push([`Ngopi ${rp(L.SORE.ngopi)}`, 'ngopi', '', habis || S.uang < L.SORE.ngopi]); ops.push(['Tidak dulu', false]);
    const a = await tanya([el('h2', '', nama), el('p', '', habis ? 'Badanmu sudah capek. Pulang dulu, istirahat.' : misi + teks())], ops); if (!a) return;
    if (a === 'kerja') return kerjaSore(id);
    S.tenaga--; majuJam(.75); S.uang -= L.SORE.ngopi; S.waspada = Math.max(0, S.waspada - 10); const tahu = S.tahu; S.tahu = true; simpan(); hud(true, jamSore());
    await dialog('p3', 'Mbak Rini', [tahu ? 'Polisi yang suka ngopi di sini bilang jalanan lagi aman. Jangan bikin ulah ya.' : `Juri ${tempat()} kemarin ngopi di sini. Katanya paling suka lihat ${L.KRITERIA[S.kontes.selera].toLowerCase()}.`, 'Kopinya saya tambahin gula, biar hidupmu ikut manis.'], 'bengkel');
  }
  async function sore() {
    const libur = L.minggu(S.hari), penuh = libur ? L.SORE.tenagaMinggu : L.SORE.tenaga; if (!(S.tenaga >= 0)) S.tenaga = penuh;
    aturJam(Math.max(libur ? 10 : A.tutup, S.fase === 'sore' && S.jam < 18 ? S.jam || 0 : 0), libur ? 2 : 1, 17.75); const senja = () => L.jepit((jH.w - 14.6) / 3.4, 0, 1);
    const J = { get utang() { return UTANG.tempo(S).map(e => 'p' + e.o); }, x: MINI.tempat('bengkel'), get senja() { return senja(); } }, jauh = () => { let x; do x = 500 + rnd() * (MINI.panjangDunia - 1000); while (Math.abs(x - J.x) < 700); return x; };
    if (S.tenaga === penuh && S.hari > 1) { if (rnd() < .5) { const kerja = pilih([0, 2, 3, 4, 5].filter(i => L.KERJA[i].butuh.every(b => B[b].lv <= S.level))); /* yang lain jaga toko */ J.mogok = { x: jauh(), nomor: 2, orang: 'p2', kerja, motor: motorServis('') }; } if (rnd() < .25) { do J.dompet = { x: jauh() }; while (J.mogok && Math.abs(J.mogok.x - J.dompet.x) < 400); } }
    if (!S.ajarSore) { S.ajarSore = true; await dialog('kamu', 'Kamu', ['Bengkel sudah tutup, tapi hari masih panjang. Enaknya keliling kampung dulu.', 'Yoga butuh bantuan cuci motor, warung Mbak Rini lagi ramai, Dimas punya paket menumpuk.', 'Geser analog di kiri buat jalan. Tenaga saya cukup buat dua kerjaan, habis itu pulang.']); }
    for (; ;) {
      const x = langkahCerita(); J.cerita = siapCerita(x) && (x.saat === 'sore' || x.saat === 'kerja') ? x.tempat : siapKisah(langkahKisah()) && langkahKisah().saat === 'sore' ? langkahKisah().tempat : null; const j = MINI.jelajah(J), selesai = mainkan(j); hud(true, jamSore());
      const ke = (id, t) => lencana(TEMPAT_SORE[id][1], t, () => mini === j && j.pergi(id)); $('analog').hidden = false; isi('bawahKanan', ke('cuci', 'Cuci'), ke('warung', 'Warung'), ke('kurir', 'Paket'), lencana('garasi', 'Pulang', () => mini === j && j.pergi('bengkel')));
      ucap('Kamu', J.cerita && S.tenaga ? siapCerita(x) && x.tempat === J.cerita ? x.petunjuk : langkahKisah().petunjuk : S.tenaga ? `Tenaga cukup buat ${S.tenaga} kegiatan lagi.` : 'Capek. Waktunya pulang ke bengkel.', S.tenaga ? 'Geser analog, atau klik tokonya' : ''); await selesai; adegan = () => j.gambar(c);
      if (j.hasil !== 'bengkel') { await datangi(j.hasil, J); simpan(); continue; }
      bersih(); hud(true, jamSore()); if (!S.tenaga || await tanya([el('h2', '', 'Pulang sekarang?'), el('p', '', `Masih ada tenaga untuk ${S.tenaga} kegiatan lagi.`)], [['Pulang', true, 'utama'], ['Keliling lagi', false]])) break;
    }
    delete S.tenaga; bersih();
  }
  async function minggu() {
    aturJam(8, 1, 10); S.tenaga = L.SORE.tenagaMinggu; await pagi(); const pertama = !S.sunmori;
    if (!pertama && rnd() > L.SORE.sunmori) return;
    await dialog('rival', 'Bos Reno', pertama ? ['Oi, tukang oli! Minggu gini masih mau pegang kunci pas?', 'Komunitas mau sunmori ke puncak. Pelan-pelan, resmi, pakai helm. Ikut nggak?'] : [pilih(['Anak-anak sudah kumpul di depan. Sunmori lagi, yuk.', 'Puncak lagi cerah. Fotografernya juga banyak hari ini.', 'Hari ini jangan balapan dulu. Riding santai saja.'])]);
    if (!await tanya([el('h2', '', 'Sunmori bareng komunitas'), el('p', '', `${S.tahan ? 'Motormu masih ditahan, tapi Reno mau meminjamkan motornya. ' : 'Makin keren motormu, makin mahal fotonya. '}Memakai 1 tenaga.`)], [['Ikut sunmori', true, 'utama'], ['Libur saja', false]])) return; if (!S.tahan) await pilihMotor('sunmori');
    S.sunmori = (S.sunmori || 0) + 1; const n = L.nilai(S.motor), m = await mainkan(MINI.sunmori(motorJalan(), S.tahan ? .1 : L.total(n) / 400, S.rakit?.karya)); S.tenaga--; aturJam(12, 1, 17.75); S.nama = Math.min(100, S.nama + Math.min(8, m.salam)); S.uang += m.dapat; simpan();
    adegan = () => { G.latar(c, 'sunmori'); G.motor(c, motorJalan(), 640, 640, .95); G.orang(c, 'rival', 990, 640, 300); G.orang(c, 'p1', 1130, 632, 285); G.orang(c, 'p4', 180, 632, 285); G.orang(c, 'kamu', 345, 640, 300); }; hud(true); rayakan();
    const stiker = 40 + Math.round(S.nama * .8), kopi = 40, a = await tanya([el('h2', '', 'Sampai puncak!'), el('p', '', `${m.foto} foto terjual, dapat ${rp(m.dapat)}. ${m.salam} orang disapa, rating bengkel ikut naik.`)], [[`Jual stiker bengkel +${rp(stiker)}`, 1, 'utama'], [`Traktir kopi ${rp(kopi)}`, 2, '', S.uang < kopi]]);
    if (a === 1) { S.uang += stiker; hud(true); await kabar('Stiker laku!', '+' + rp(stiker), 1.6); } else { S.uang -= kopi; S.nama = Math.min(100, S.nama + 8); S.tahu = true; hud(true); await kabar('Satu komunitas kenyang', `Rating naik. Juri kontes suka ${L.KRITERIA[S.kontes.selera].toLowerCase()}`, 2.4); }
    simpan();
  }

  // ---------- kontes ----------
  async function kontes() {
    aturJam(16, 1, 18.5); bersih(); hud(); const utama = BALAP.kontes(S), s = S.kontes.selera; KONTES.ulang();
    if (S.tahan) { const t = await tanya([el('h2', '', tempat()), el('p', '', `Hari ini kontes, tapi motormu masih di kantor polisi. Tebus sekarang ${rp(A.tebus)}?`)], [['Tebus motor', true, 'utama', S.uang < A.tebus], ['Lewatkan kontes', false]]); if (!t) { S.kontes = L.kontesBaru(S.piala, rnd); S.tahu = false; S.tahan--; return; } S.uang -= A.tebus; S.tahan = 0; hud(); }
    await pilihMotor('kontes', 16);
    // Peserta disusun setelah tebusan, supaya motormu pasti ada.
    const P = KONTES.susun(S, utama, S.motor, rnd), aku = P.find(q => q.aku), bintang = P[5], tamu = P[rnd() * 4 | 0], o = { fokus: -1, juara: [] }; adegan = () => { o.bicara = lanjutDialog && jam - bicaraMulai < 1.6; KONTES.gambar(c, P, o); KONTES.papan(c, P, s, o); };
    await tanya([el('h2', '', tempat()), el('p', '', `Enam motor dari enam bengkel. ${L.KRITERIA[s]} dihitung dua kali.`), el('p', 'kecil', P.map(q => `${q.no}.\u00a0${q.nama.replace(' ', '\u00a0')}`).join(', '))], [['Masuk arena', 1, 'utama']]);
    let cepat = await omong([['p7', `Selamat datang di ${tempat()}! Tahun ini pesertanya enam. Tahun lalu dua, dan yang satu cuma numpang parkir.`], ['p2', 'Saya jurinya. Saya adil. Yang saya nilai motornya, bukan yang bawain gorengan.'], [bintang.w, KONTES.SAPA[bintang.id]], [tamu.w, KONTES.SAPA[tamu.id]]], 'tetap');
    { const [cerita, pilihan] = pilih(KONTES.ACARA); await omong(cerita(tamu.w), 'tetap'); const x = pilihan[await tanya([el('h2', '', 'Sebelum dinilai')], pilihan.map((q, i) => [q[0], i, 'utama']))]; KONTES.tambah(aku, x[1]); S.nama = L.jepit(S.nama + x[2], 0, 100); await omong(x[3](tamu.w), 'tetap'); hud(); const k = Object.keys(x[1])[0], t = [k && `${L.KRITERIA[k]} +${x[1][k]}`, x[2] > 0 && 'Rating naik', x[2] < 0 && 'Rating turun sedikit'].filter(Boolean); await kabar(t[0], t[1] || '', 1.2); }
    for (const [i, q] of P.entries()) {
      o.fokus = i; if (!cepat) { await tunggu(.7); cepat = await omong([...(q.aku ? [['p7', `Nomor ${q.no}, {bengkel}! Bengkel yang catnya lebih mahal dari sewanya!`]] : i === 5 ? [['p7', `Terakhir, ${q.nama} dari ${q.bengkel}! ${KONTES.skor(aku, s) === Math.max(...P.slice(0, 5).map(p => KONTES.skor(p, s))) ? 'Posisi pertama masih dipegang {bengkel}!' : 'Tolong jangan ada yang pingsan dulu!'}`]] : []), ...KONTES.komentar(q, rnd).map(t => ['p2', t])], 'tetap'); }
      for (let k = 1; k <= 4; k++) { await tunggu(cepat ? .12 : q.aku || i === 5 ? .6 : .3); q.buka = k; SU.nada(500 + k * 90, 700 + k * 90, .12, .16); } await tunggu(cepat ? .2 : .7);
    }
    const urut = KONTES.urut(P, s), posisi = urut.indexOf(aku) + 1, menang = posisi === 1, bagian = KONTES.HADIAH[posisi - 1] || 0, hadiah = Math.round((A.hadiah + S.piala * 300) * bagian / 10) * 10; o.fokus = -1; await tunggu(.8);
    if (!cepat) await omong([['p7', 'Penilaian selesai. Jurinya sudah menghitung dua kali, karena yang pertama kalkulatornya terbalik.']], 'tetap');
    for (const n of [3, 2, 1]) { const q = urut[n - 1]; if (n === 1) { SU.desis(1.2, .3, 300); await kabar('Juara satu...', '', cepat ? .8 : 1.8); } o.juara.push(q.no); if (q.aku) rayakan(); else SU.baik(); await kabar(`${n === 1 ? S.piala >= 3 ? 'Juara nasional' : 'Juara satu' : n === 2 ? 'Juara dua' : 'Juara tiga'}: ${q.aku ? '{bengkel}!' : q.nama}`, `${q.bengkel}, nilai ${KONTES.skor(q, s)}`, cepat ? 1 : 1.9); }
    S.uang += hadiah; S.nama = L.jepit(S.nama + ([10, 5, 3][posisi - 1] || 0), 0, 100); hud(); if (!bagian) SU.buruk(); const kurang = Object.keys(L.KRITERIA).sort((a, b) => (aku.n[a] - urut[0].n[a]) * (a === s ? 2 : 1) - (aku.n[b] - urut[0].n[b]) * (b === s ? 2 : 1))[0];
    await tanya([el('h2', '', menang ? S.piala === 3 ? 'JUARA NASIONAL!' : 'JUARA 1!' : `Peringkat ${posisi} dari 6`), el('p', '', (bagian ? `Hadiah ${rp(hadiah)}. ` : 'Belum dapat hadiah. ') + (menang ? 'Rating bengkelmu naik.' : `Kamu paling ketinggalan di ${L.KRITERIA[kurang].toLowerCase()}: ${aku.n[kurang]}, juaranya ${urut[0].n[kurang]}.`))], [['Pulang', 1, 'lebar utama']]);
    const nasional = S.piala >= 3; if (menang) S.piala++; simpan(); if (menang && nasional) await cerita('juara'); S.kontes = L.kontesBaru(S.piala, rnd); S.tahu = false;
  }

  // ---------- alur utama ----------
  // Layar awal: logo dan tombol di kiri, gambar hidup dari judul.js di kanan.
  const CARA = ['Siang: baca nota di kiri, ambil barang di etalase, lalu ketuk alat yang menyala.', 'Sore: jalan-jalan, kerja sampingan, dan ikuti ceritanya.', 'Malam: modif motormu jadi Thailook, lalu bawa ke kontes.'];
  async function mulai() {
    G.nama = null; if (!bacaSlot(slot)) slot = Math.max(0, SLOT.findIndex((_, i) => bacaSlot(i))); S = bacaSlot(slot); bersih(); adegan = () => JUDUL.gambar(c); const kosong = SLOT.findIndex((_, i) => !bacaSlot(i));
    const a = await new Promise(ok => {
      const g = new Image(), u = tombol('', () => ok(S ? 'lanjut' : 'baru'), 'utama'), k = el('div', 'pilihan'), t = el('span', '', S ? 'Lanjut main' : 'Mulai main'); g.src = window.ASET.logo; g.alt = 'Bos Bengkel Simulator'; u.append(t); if (S) u.append(el('small', '', `${S.bengkel ? S.bengkel + ', ' : ''}hari ${S.hari}, level ${S.level}`));
      if (S) k.append(tombol('Game baru', () => ok('baru')), tombol('Simpanan', () => ok('slot'))); k.append(tombol('Cara main', () => ok('cara'))); isi('judul', g, el('p', '', 'Bangun bengkelmu. Jadi bosnya.'), u, k);
    }); isi('judul');
    if (a === 'cara') { await tanya([el('h2', '', 'Cara main'), ...CARA.map(x => el('p', '', x))], [['Mengerti', 1, 'utama']]); return mulai(); }
    if (a === 'slot' || (a === 'baru' && kosong < 0)) return pilihSlot(); if (a === 'baru') slot = kosong; return main(a === 'baru');
  }
  // Layar simpanan: lanjutkan, mulai game baru di slot kosong, atau hapus satu slot.
  async function pilihSlot() {
    const kini = S && bacaSlot(slot) ? slot : -1, k = el('div', 'slot'), a = await new Promise(ok => {
      SLOT.forEach((_, i) => { const s = bacaSlot(i), e = el('div', i === kini ? 'kini' : ''), t = el('div'); t.append(el('b', '', s ? `${s.bengkel ? s.bengkel + ': h' : 'H'}ari ${s.hari}, level ${s.level}` : 'Slot kosong'), el('span', '', s ? `${rp(s.uang)}  ·  ${s.piala || 0} piala  ·  ${Object.keys(s.tim || {}).length} anggota squad` : 'Mulai dari hari 1')); e.append(el('i', '', i + 1), t); if (s) e.append(tombol('Hapus', () => ok(['hapus', i]))); e.append(tombol(s ? 'Lanjut' : 'Game baru', () => ok([s ? 'lanjut' : 'baru', i]), 'utama')); k.append(e); });
      isi('modal', el('h2', '', 'Pilih permainan'), k, el('p', 'kecil', 'Tersimpan otomatis di browser ini.'), tombol('Kembali', () => ok(['kembali']), 'lebar'));
    }); isi('modal'); if (a[0] === 'kembali') return mulai();
    if (a[0] === 'hapus') { const s = bacaSlot(a[1]); if (await tanya([el('h2', '', `Hapus slot ${a[1] + 1}?`), el('p', '', `Hari ${s.hari}, level ${s.level}, ${rp(s.uang)}. Yang sudah dihapus tidak bisa dikembalikan.`)], [['Batal', false, 'utama'], ['Hapus', true]])) { try { localStorage.removeItem(SLOT[a[1]]); } catch { } } return SLOT.some((_, i) => bacaSlot(i)) ? pilihSlot() : mulai(); }
    slot = a[1]; S = bacaSlot(slot); return main(a[0] === 'baru');
  }
  async function main(awal) {
    if (awal) S = baru(); G.nama = S.bengkel || 'Bos Bengkel'; if (awal || !S.bengkel) { adegan = () => G.latar(c, 'bengkel'); hud(); await namai(true); }
    if (awal) { hud(); await dialog('kamu', 'Kamu', ['{bengkel} resmi buka! Namanya saya contek dari stiker di motor tua peninggalan Bapak.', 'Dulu Bapak mekanik paling jago di sini. Terus tiba-tiba berhenti, dan nggak pernah mau cerita kenapa.', 'Siang cari duit dari servis. Malamnya motor Bapak saya jadikan Thailook paling cakep se-kota.'], 'bengkel', S.motor); }
    jH = null; if (!S.misi) MISI.buat(S); if (S.levelLama) { const l = S.levelLama; delete S.levelLama; await tanya([el('h2', '', 'Level ditata ulang'), el('p', '', `Sekarang level tertinggi adalah 10, tapi tiap level jauh lebih berat. Level ${l}-mu menjadi level 10, puncaknya.`), el('p', '', 'Uang, motor, part, renovasi, dan ceritamu tidak berubah.')], [['Siap', 1, 'utama']]); } simpan();
    for (; ;) {
      if (S.fase === 'siang') { const k = !(S.hari % A.kontesTiap); await (k ? kontes() : L.minggu(S.hari) ? minggu() : siang()); S.fase = k ? 'malam' : 'sore'; simpan(); }
      if (S.fase === 'sore') { await sore(); S.fase = 'malam'; simpan(); }
      await malam(); jH = null; S.hari++; S.fase = 'siang'; simpan(); hud(); await kabar('Hari ' + S.hari, S.hari % A.kontesTiap ? L.minggu(S.hari) ? 'Minggu, bengkel libur!' : L.namaHari(S.hari) : 'Hari kontes!', 1.1);
    }
  }

  // ---------- putaran gambar & masukan ----------
  function langkah(dt) { G.t = jam += dt; for (const x of [...antreTunggu]) if ((x.d -= dt) <= 0) { antreTunggu.splice(antreTunggu.indexOf(x), 1); x.ok(); } langkahSiang(dt); if (mini) { if (mini.hasil === undefined) mini.langkah(dt); if (mini.hasil !== undefined) mini.selesai(); } for (const k of konfeti) { k.y += k.v * dt; k.x += Math.sin(jam * 4 + k.g) * 50 * dt; } konfeti = konfeti.filter(k => k.y < 740); }
  function gambar() { G.tahap = pindahan || (S ? L.tahap(S.level) : 3); c.save(); pakai3d = false; PANGGUNG.mulai(c); if (!mini && adegan === gambarSiang && window.SIANG3D) c.clearRect(-G.E, 0, 1280 + 2 * G.E, 720); mini ? mini.gambar(c) : adegan(); if (PANGGUNG.akhir()) pakai3d = true; if (!pakai3d) window.SIANG3D?.sembunyi(); c.restore(); for (const k of konfeti) { c.save(); c.translate(k.x, k.y); c.rotate(jam * 5 + k.g); c.fillStyle = k.w; c.fillRect(-5, -3, 10, 6); c.restore(); } }
  function tekan(p) { SU.buka();  if (lanjutDialog) { const f = lanjutDialog; lanjutDialog = null; SU.klik(); return f(); } if (mini && mini.hasil === undefined) { mini.tekan(p); if (mini.hasil !== undefined) mini.selesai(); } }
  kanvas.addEventListener('pointerdown', e => { tekan({ x: e.offsetX / kanvas.clientHeight * 720 - G.E, y: e.offsetY / kanvas.clientHeight * 720 }); /* offset tetap benar walau layar diputar */ });
  addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat && (lanjutDialog || mini) && e.target.tagName !== 'BUTTON') { e.preventDefault(); tekan({ x: 1100, y: 690 }); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) SU.mesin(0); });
  // ---------- layar penuh (iPhone tidak menyediakannya: tombolnya membuka petunjuk Layar Utama) ----------
  { const d = document, r = d.documentElement, minta = r.requestFullscreen || r.webkitRequestFullscreen, b = $('penuh'), aktif = () => d.fullscreenElement || d.webkitFullscreenElement;
    const terpasang = navigator.standalone || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !aktif()), apel = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    if (terpasang) b.hidden = true; // sudah dibuka dari Layar Utama, tidak perlu tombol
    else if (minta && (d.fullscreenEnabled || d.webkitFullscreenEnabled)) { b.hidden = false; const tanda = () => { b.classList.toggle('aktif', !!aktif()); b.setAttribute('aria-label', aktif() ? 'Keluar dari layar penuh' : 'Layar penuh'); ukur(); }; tanda();
      b.onclick = async () => { b.blur(); try { if (aktif()) await (d.exitFullscreen || d.webkitExitFullscreen).call(d); else { await minta.call(r); await screen.orientation?.lock?.('landscape'); } } catch { } };
      for (const e of ['fullscreenchange', 'webkitfullscreenchange']) d.addEventListener(e, tanda); }
    else if (apel) { b.hidden = false; b.setAttribute('aria-label', 'Cara main layar penuh'); b.onclick = () => { b.blur(); $('petunjuk').hidden = false; }; $('tutupPetunjuk').onclick = () => $('petunjuk').hidden = true; } }
  // ---------- menu: game berhenti selama terbuka ----------
  $('menu').onclick = () => { $('menu').blur(); $('isiMenu').textContent = kerja ? 'Permainan tersimpan otomatis tiap ganti waktu. Kalau keluar sekarang, hari ini diulang dari pagi.' : 'Permainan tersimpan otomatis. Kalau sedang di tengah kegiatan, kegiatan itu diulang.'; $('kotakMenu').hidden = false; SU.mesin(0); };
  $('lanjutMenu').onclick = () => $('kotakMenu').hidden = true; $('keluarMenu').onclick = () => location.reload();
  function ukur() { const d = Math.min(2, devicePixelRatio || 1), l = kanvas.clientWidth, t = kanvas.clientHeight; kanvas.width = Math.max(1, l * d); kanvas.height = Math.max(1, t * d); const z = kanvas.height / 720; G.E = Math.max(0, (kanvas.width / z - 1280) / 2); c.setTransform(z, 0, 0, z, G.E * z, 0); gambar(); }
  let lalu = 0; function putar(n) { let s = !$('petunjuk').hidden || !$('kotakMenu').hidden ? 0 : Math.min(.25, Math.max(0, (n - lalu) / 1000)); while (s > 0) { langkah(Math.min(.04, s)); s -= .04; } lalu = n; // perangkat lambat: waktu dikejar, jam tidak ikut melambat
    gambar(); letakPintu(adegan === gambarSiang && !lanjutDialog && $('modal').hidden); if (pakai3d) SIANG3D.ukurLaju(n); requestAnimationFrame(putar); }
  G.muat(n => { $('muat').style.setProperty('--n', n * 100 + '%'); $('muat').querySelector('b').textContent = Math.round(n * 100) + '%'; }).then(() => new Promise(r => setTimeout(r, 1600 - performance.now()))).then(() => { siapkan3d(); const m = $('muat'); m.classList.add('usai'); setTimeout(() => m.remove(), 400); mulai(); addEventListener('resize', ukur); ukur(); requestAnimationFrame(n => { lalu = n; putar(n); }); });
  window.GAME = { get S() { return S; }, get mini() { return mini; }, get kerja() { return kerja; }, get dialog() { return !!lanjutDialog; }, langkah, gambar, tekan };
})();
