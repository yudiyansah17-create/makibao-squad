// Bengkel siang hari dalam 3D. Aturan permainan tetap di main.js; di sini pelanggan, motor, dan mekanik hanya mengikuti keadaannya.
// window.SIANG3D: siap(), langkah(dt, K, S, info), gambar(K, S, info), titik(nama). Kalau WebGL tidak ada, siap() = false dan game memakai gambar 2D lama.
(function () {
  const PI = Math.PI, jepit = (x, a, b) => Math.max(a, Math.min(b, x)), acak = (a, b) => a + Math.random() * (b - a), pilih = a => a[Math.random() * a.length | 0], HP = matchMedia('(pointer:coarse)').matches;
  const { CIRI, HELM } = T3; // ciri tiap orang ada di modif.js
  const BAY = [-.55, -1.45], SLOT = [2.6, 3.45, 4.3, 5.15, 6], ARAH_SLOT = 1.93, SUDUT = { pos: [12.2, 15.6, 18], tuju: [.15, .95, -.9], fov: 23.5 };
  let tanahnya, lepas = false, T, r, s, kam, kv, matahari, langit, D = null, siapnya = null, logo = null, bangunan = null, kunciBangunan = '', meja = null, mejaKunci = '', lift, liftY = 0, kucing, kc = { x: 5.7, z: 1.15, tx: 5.7, tz: 1.15, diam: 5, ry: 0 }, kamu, yoga, laras, kurir, kurirMotor, paket, orangLewat = [], motorLewat = [], lewatKe = 5, motorKe = 1.5, gudangOrang = {}, G, lebar = 0, tinggi = 0, rasio = 1, lambat = 0, jam = 0, diGambar = 0, layarBay = { x: 500, y: 330 }, layarKamu = { x: 500, y: 330 }, semua = [];
  const lantai = z => z < .38 ? .06 : z < 4 ? 0 : -.1;

  function siap() {
    if (siapnya !== null) return siapnya && !lepas; G = window.G; try {
      T = window.THREE; kv = document.createElement('canvas'); kv.id = 'k3'; kv.setAttribute('aria-hidden', 'true'); r = new T.WebGLRenderer({ canvas: kv, antialias: true, powerPreference: 'high-performance' }); document.getElementById('k').before(kv); kv.style.visibility = 'hidden';
      kv.addEventListener('webglcontextlost', e => { e.preventDefault(); lepas = true; kv.style.visibility = 'hidden'; }); kv.addEventListener('webglcontextrestored', () => { lepas = false; }); // HP bisa mencabut 3D saat game ditinggal: 2D dipakai sampai pulih
      r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping; rasio = Math.min(HP ? 2.5 : 2, devicePixelRatio || 1);
      s = new T.Scene(); s.background = new T.Color('#9ccdf0'); s.fog = new T.Fog('#9ccdf0', 38, 80); langit = new T.HemisphereLight('#eef4ff', '#cdb79c', 1.75); s.add(langit); matahari = new T.DirectionalLight('#fff1dc', 2.15); matahari.position.set(6, 13, 9); matahari.castShadow = true; matahari.shadow.mapSize.setScalar(HP ? 1024 : 2048); Object.assign(matahari.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11, near: 1, far: 40 }); matahari.shadow.bias = -.0004; matahari.shadow.normalBias = .025; s.add(matahari); kam = new T.PerspectiveCamera(SUDUT.fov, 1, 1, 120);
      if (G.img.logo) logo = kain(G.img.logo); s.add(tanahnya = T3.dunia());
      kamu = buat('kamu'); yoga = buat('p4', 1); laras = buat('laras', 1); for (const f of [kamu, yoga, laras]) s.add(f.akar); taruh(kamu, -.9, -.25, .5); taruh(yoga, -2, -3.35, PI); taruh(laras, -3.35, .12, .3); kucing = T3.kucing(); kucing.position.set(kc.x, 0, kc.z); s.add(kucing);
      lift = T3.lift(); lift.position.set(BAY[0], .09, BAY[1]); lift.add(lift.userData.alas); s.add(lift); kurir = buat('kurir'); kurirMotor = T3.motor({ foto: 2, kurir: 1 }); paket = T3.paket(); s.add(kurir.akar, kurirMotor, paket); siapnya = true;
    } catch (e) { console.warn('3D tidak tersedia', e); kv?.remove(); siapnya = false; } return siapnya;
  }
  function buat(id, tanpaHelm) { const n = +id.slice(1), f = T3.orang({ ...CIRI[id], wajah: id, helm: CIRI[id].helm || (!tanpaHelm && id[0] === 'p' && HELM[n]) || undefined }); f.id = id; f.x = f.z = 0; f.ry = 0; f.laju = 0; return f; }
  // Orang dibuat sekali lalu dipakai ulang: 'p3' yang datang lagi besok memakai badan yang sama.
  const ambil = id => { const f = (gudangOrang[id] ||= []).pop() || buat(id); f.dorong = false; f.mode = 'diam'; f.laju = 0; s.add(f.akar); return f; }, simpan = f => { s.remove(f.akar); (gudangOrang[f.id] ||= []).push(f); };
  const taruh = (f, x, z, ry, y = lantai(z)) => { f.x = x; f.z = z; f.ry = ry; f.akar.position.set(x, y, z); f.akar.rotation.y = ry; };
  const putar = (a, b, k) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d * k; };

  // Berjalan ke titik tujuan: melaju dan mengerem halus, badan menoleh lebih dulu. true kalau sudah sampai.
  function jalan(f, x, z, dt, v = 1.5, hadap = null, diam = 'diam') {
    const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d < .05) { f.laju = 0; if (f.mode === 'jalan') f.mode = diam; if (hadap !== null) f.ry = putar(f.ry, hadap, 1 - Math.exp(-dt * 9)); taruh(f, f.x, f.z, f.ry, f.akar.position.y + (lantai(f.z) - f.akar.position.y) * Math.min(1, dt * 14)); return true; }
    const tuju = Math.atan2(dx, dz); f.ry = putar(f.ry, tuju, 1 - Math.exp(-dt * 11)); const lurus = Math.max(.25, Math.cos(tuju - f.ry)), vm = Math.min(v, .5 + d * 3.2) * lurus; f.laju += (vm - f.laju) * (1 - Math.exp(-dt * 9)); const l = Math.min(d, f.laju * dt); f.mode = 'jalan'; taruh(f, f.x + dx / d * l, f.z + dz / d * l, f.ry, f.akar.position.y + (lantai(f.z) - f.akar.position.y) * Math.min(1, dt * 14)); return false;
  }

  // ---------- motor mengikuti jalur lengkung ----------
  const depan = ry => [Math.cos(ry), -Math.sin(ry)];
  function jalur(m, titik, o = {}) { // o.mundur: motor berjalan mundur, o.v: laju tertinggi, o.henti: berhenti di ujung
    const [a, b] = depan(m.ry), g = o.mundur ? -1 : 1, p = [[m.x, m.z], [m.x + a * g * .55, m.z + b * g * .55], ...titik].map(q => new T.Vector3(q[0], 0, q[1])), k = new T.CatmullRomCurve3(p, false, 'centripetal'); k.arcLengthDivisions = 120; m.jalur = { k, s: 0, l: k.getLength(), mundur: !!o.mundur, v: o.v || 8, henti: o.henti !== false }; }
  function majuMotor(m, dt, cepat = 1) {
    const j = m.jalur; if (!j) return true; const sisa = j.l - j.s, u = jepit(j.s / j.l, 0, 1), t1 = j.k.getTangentAt(u), t2 = j.k.getTangentAt(Math.min(1, u + .9 / j.l)), belok = Math.atan2(t1.x * t2.z - t1.z * t2.x, t1.x * t2.x + t1.z * t2.z), vm = Math.min(j.v * cepat, j.henti ? .35 + sisa * 2.6 : 99, 1.9 * cepat + 7 * Math.max(0, 1 - Math.abs(belok) * 1.5)); m.v += jepit(vm - m.v, -16 * dt * cepat, 7.5 * dt * cepat); const d = Math.min(sisa, Math.max(.05, m.v) * dt); j.s += d; const p = j.k.getPointAt(jepit(j.s / j.l, 0, 1)), g = j.k.getTangentAt(jepit(j.s / j.l, 0, 1)), a = j.mundur ? -1 : 1;
    m.x = p.x; m.z = p.z; m.ry = Math.atan2(-g.z * a, g.x * a); m.miring += (jepit(belok * m.v * .16, -.38, .38) - m.miring) * Math.min(1, dt * 7); for (const w of m.g.userData.roda) w.rotation.z -= d * a / m.g.userData.r; if (j.s >= j.l - .004) { m.jalur = null; if (j.henti) m.v = 0; return true; } return false;
  }
  function letakMotor(m, dt, naik = 0) { m.yy = m.yy === undefined ? lantai(m.z) : m.yy + (lantai(m.z) + naik - m.yy) * Math.min(1, dt * 12); if (!m.jalur) m.miring += ((m.parkir ? -.09 : 0) - m.miring) * Math.min(1, dt * 7); m.g.position.set(m.x, m.yy, m.z); m.g.rotation.set(m.miring, m.ry, 0, 'YXZ'); }
  const motorBaru = o => { const g = T3.motor(o); s.add(g); return { g, x: -11, z: 5.5, ry: 0, v: 9, miring: 0 }; };
  // Titik di samping motor, sisi kiri pengendara. maju: geser ke arah setang.
  const sisi = (m, jauh = .5, maju = 0) => { const [a, b] = depan(m.ry); return [m.x + b * jauh + a * maju, m.z - a * jauh + b * maju]; };
  // Naik (u 0 ke 1) dan turun dari motor: bergeser dari samping ke atas jok sambil posenya berubah.
  function duduk(f, m, u = 1) { const [a, b] = depan(m.ry), e = u * u * (3 - 2 * u), [x, z] = sisi(m, .5); f.mode = 'naik'; f.dudukY = .97; f.helm.visible = u > .5; f.x = x + (m.x - a * .2 - x) * e; f.z = z + (m.z - b * .2 - z) * e; f.ry = m.ry + PI / 2; f.akar.position.set(f.x, m.g.position.y + Math.sin(u * PI) * .16, f.z); f.akar.rotation.set(0, f.ry, u === 1 ? -m.miring : 0, 'YXZ'); }

  // ---------- pelanggan ----------
  const keBay = [[1.75, 2.4], [1.6, .3], [.8, -1.15], [.25, -1.42], BAY], bayBebas = d => !semua.some(o => o !== d && ((o.kejar === 'bay' && !o.pergi) || Math.hypot(o.m.x - BAY[0], o.m.z - BAY[1]) < 1.25));
  const DANDAN = ['cat', 'velg', 'pipa']; let dandanKe = 0;
  const motorDandan = q => { q.gaya = { ...L.bawaan(), model: pilih(['bebek', 'matic', 'retro']), cat: 'kusam' }; q.no = 'dandan' + dandanKe++ % 4; const g = T3.modif(q.gaya, q.no); s.add(g); return { g, x: -11, z: 5.5, ry: 0, v: 9, miring: 0 }; };
  // Cat, velg, atau knalpot dipasang: motornya langsung berubah di tempat.
  function dandan(q, id) { const m = q.d3?.m; if (!m || !q.gaya || !DANDAN.includes(id)) return; const lama = m.g; q.gaya = { ...q.gaya, ...(id === 'cat' ? { cat: pilih(['merah', 'biru', 'kuning', 'ungu', 'hijau']) } : id === 'velg' ? { velg: 'emas' } : { knalpot: 'titan' }) }; m.g = T3.modif(q.gaya, q.no); m.g.position.copy(lama.position); m.g.rotation.copy(lama.rotation); s.remove(lama); s.add(m.g); }
  function datang(q) {
    const d = { q, f: ambil('p' + q.orang), m: DANDAN.some(b => L.KERJA[q.kerja]?.butuh.includes(b)) ? motorDandan(q) : motorBaru({ foto: q.motor.servis || 3 }), st: 'datang', t: 0 }; q.d3 = d; semua.push(d); d.m.x = -Math.max(9.5, 8 + G.E / 60); return d;
  }
  function pilihSlot(d) { const pakai = semua.map(o => o !== d && o.slot); let i = SLOT.findIndex((_, i) => !pakai.includes(i)); d.slot = i < 0 ? 4 : i; const x = SLOT[d.slot]; d.kejar = 'slot'; jalur(d.m, [[x - 3.4, 5.5], [x - .7, 5], [x + .5, 3.7], [x, 1.9]]); }
  const berdiri = d => { d.f.akar.rotation.set(0, d.f.ry, 0); };
  // Tempat menunggu: yang berikutnya berdiri di samping motornya, sisanya menunggu di ruang tunggu.
  const TUNGGU = [null, [2.7, -1.35, .5, 'hp'], [3.75, -1.1, -.4, 'tunggu'], [3.2, -.5, .1, 'tunggu']];
  // Kursi mengikuti isi bengkel: bangku kecil, bangku panjang, kursi plastik, atau sofa di ruang kaca. h = tinggi alas, masuk = lewat depan kaca.
  const KURSI = { kecil: { x: [2.7, 3.5], z: -3.68, h: .4 }, bangku: { x: [2.45, 3.2, 3.95], z: -3.8, h: .49 }, plastik: { x: [2.5, 3.22, 3.94], z: -3.68, h: .5 }, sofa: { x: [3.76, 2.5], z: -3.66, h: .5, masuk: -1.25 } };
  let kursi = KURSI.kecil; const lewatX = x => kursi.masuk ? x < 3 ? 2.28 : 3.86 : x;
  function pesanKursi(d) { if (d.kursi === undefined) { const i = kursi.x.findIndex((_, i) => !semua.some(o => o !== d && o.kursi === i)); if (i < 0) return false; d.kursi = i; } return true; }
  const sikap = (f, x, u) => { f.mode = 'duduk'; taruh(f, x, kursi.z + .44 * (1 - u), f.ry, .06 + u * (kursi.h - .5)); };
  function kedudukan(d, dt, v) {
    const f = d.f, x = kursi.x[d.kursi], k = d.kd ||= { u: 0, lewat: !kursi.masuk || f.z < kursi.masuk - .1 }; if (!k.lewat) { jalan(f, lewatX(x), kursi.masuk, dt, v); if (Math.hypot(f.x - lewatX(x), f.z - kursi.masuk) < .28) k.lewat = true; return; }
    if (!k.u && !jalan(f, x, kursi.z + .44, dt, v, 0)) return; if (Math.abs(f.ry) > .25 && !k.u) { f.ry = putar(f.ry, 0, Math.min(1, dt * 12)); taruh(f, f.x, f.z, f.ry); return; } f.ry = putar(f.ry, 0, Math.min(1, dt * 12)); k.u = Math.min(1, k.u + dt / .4); sikap(f, x, k.u);
  }
  // Berdiri dan keluar dari ruang tunggu. true kalau sudah bebas berjalan.
  function bangkit(d, dt, v) {
    const f = d.f, k = d.kd; if (!k) { d.kursi = undefined; return true; } const x = kursi.x[d.kursi]; if (k.u > 0) { k.u = Math.max(0, k.u - dt / .24); sikap(f, x, k.u); if (!k.u) f.mode = 'diam'; return false; }
    if (kursi.masuk && f.z < kursi.masuk - .25) { jalan(f, lewatX(x), kursi.masuk, dt, v); return false; } d.kd = null; d.kursi = undefined; return true;
  }
  function gerakPelanggan(d, dt, K) {
    const { q, f, m } = d, aktif = K.aktif === q, i = K.antre.indexOf(q); d.t += dt; if (!d.pergi && !aktif && i < 0) { if (!K.pergi.some(o => o.asal === q)) { d.pergi = 1; d.hati = 'biasa'; d.st = d.st === 'datang' ? 'kabur' : 'pamit'; d.t = 0; } }
    const buru = (aktif && !q.siap) || (d.pergi && K.aktif) ? 2.1 : aktif ? 1.4 : 1, naikLift = d.st === 'dibay' ? liftY : 0;
    if (d.st === 'datang') {
      if (!d.kejar) { if (aktif && bayBebas(d)) { d.kejar = 'bay'; jalur(m, [[-.6, 5.5], [1.2, 4.4], ...keBay]); } else pilihSlot(d); }
      else if (d.kejar === 'slot' && aktif && m.z > 4.9 && m.x < .4 && bayBebas(d)) { d.kejar = 'bay'; d.slot = undefined; jalur(m, [[Math.max(m.x + .8, -.2), 5.4], [1.3, 4.3], ...keBay]); }
      const tiba = majuMotor(m, dt, buru); letakMotor(m, dt); duduk(f, m); if (tiba) { d.st = 'turun'; d.t = 0; } return; }
    if (d.st === 'turun') { const u = 1 - d.t / .42; m.parkir = d.kejar === 'slot'; letakMotor(m, dt, naikLift); if (u > 0) duduk(f, m, u); else { berdiri(d); f.mode = 'diam'; d.st = d.kejar === 'bay' ? 'dibay' : 'parkir'; } return; }
    if (d.st === 'parkir') {
      if (aktif && bayBebas(d)) { if (!bangkit(d, dt, 3.4)) { letakMotor(m, dt); return; } const [x, z] = sisi(m, .46, .1); d.kejar = 'bay'; d.st = 'ambil'; d.tuju = [x, z]; }
      else if (i > 0 && pesanKursi(d)) kedudukan(d, dt, 1.5); else if (d.kd && !bangkit(d, dt, 1.8)) { } else { const p = i > 0 && TUNGGU[Math.min(3, i)]; if (p) { if (jalan(f, p[0], p[1], dt, 1.35, p[2]) && f.mode === 'diam') f.mode = p[3]; } else { const [x, z] = sisi(m, .62); if (jalan(f, x, z, dt, 1.6, .55)) f.mode = q.t > q.sabar * .75 ? 'kesal' : 'tunggu'; } if (f.mode !== 'jalan' && f.mode !== 'duduk' && q.t > q.sabar) f.mode = 'kesal'; } letakMotor(m, dt); return; }
    if (d.st === 'ambil') { if (jalan(f, ...d.tuju, dt, 2.6 * buru, m.ry + PI / 2)) { d.st = 'dorong'; m.parkir = false; const x = SLOT[d.slot]; d.slot = undefined; m.v = .4; jalur(m, x > 4 ? [[x - .75, .8], [2.9, .1], [1.5, -.6], [.3, -1.4], BAY] : [[x - .7, .75], [1.6, -.45], [.45, -1.36], BAY], { v: 2.4 * buru }); } letakMotor(m, dt); return; }
    if (d.st === 'dorong') { const tiba = majuMotor(m, dt, buru); letakMotor(m, dt); const [x, z] = sisi(m, .46, .1); f.dorong = true; f.mode = 'jalan'; f.laju = Math.max(.5, m.v); taruh(f, x, z, putar(f.ry, m.ry + PI / 2, Math.min(1, dt * 12))); if (tiba) { f.dorong = false; d.st = 'dibay'; } return; }
    // Pemilik tetap duduk sampai motornya beres; ia baru bangun setelah masuk daftar pulang (st 'pamit').
    if (d.st === 'dibay') { letakMotor(m, dt, liftY); if (!q.pamit && (d.kd || !q.kerjakan || q.kerjakan > 3) && pesanKursi(d)) { kedudukan(d, dt, 1.9); return; } if (!bangkit(d, dt, 3)) return; if (jalan(f, 1.2, -.72, dt, 1.7, -1.75)) { const u = 1 - q.t / q.sabar; f.mode = q.kerjakan ? 'tunggu' : u < .3 ? 'kesal' : u < .6 && !f.o.lipat ? 'hp' : 'tunggu'; } return; }
    // pulang
    if (d.st === 'pamit') { letakMotor(m, dt, 0); if (d.kd && !bangkit(d, dt, 3.6)) { d.t = 0; return; } if (d.t < (d.hati === 'senang' ? K.aktif ? .3 : .5 : .12)) { f.mode = d.hati === 'senang' ? 'senang' : d.hati === 'kesal' ? 'kesal' : 'lambai'; f.dorong = false; return; } const [x, z] = sisi(m, .5); if (jalan(f, x, z, dt, 2.4 * Math.sqrt(buru), m.ry + PI / 2)) { d.st = 'naik'; d.t = 0; m.parkir = false; } return; }
    if (d.st === 'naik') { letakMotor(m, dt); duduk(f, m, Math.min(1, d.t / .26)); if (d.t > .26) { m.v = 1.4; if (d.slot !== undefined || m.z > .9) { const x = m.x; d.st = 'mundur'; d.slot = undefined; jalur(m, [[x + .12, 3.4], [x - .5, 4.5], [x - 1.5, 4.8]], { mundur: 1, v: 3 }); } else { d.st = 'jalan'; jalur(m, m.ry > 1.2 || m.ry < -1.2 ? [[-2.05, -1], [-2.15, .4], [-1.3, 3], [.9, 5], [4, 5.6], [15, 5.6]] : [[-1, .6], [.2, 3.4], [2, 5.2], [5, 5.6], [15, 5.6]], { henti: false, v: 8.5 }); } } return; }
    if (d.st === 'mundur') { const tiba = majuMotor(m, dt, buru); letakMotor(m, dt); duduk(f, m); if (tiba) { d.st = 'jalan'; m.v = .3; jalur(m, [[m.x + 2, 5.3], [m.x + 5, 5.6], [16, 5.6]], { henti: false, v: 8.5 }); } return; }
    if (d.st === 'kabur') { jalur(m, m.z > 4.6 ? [[m.x + 2, 5.5], [16, 5.6]] : [[m.x + 1.2, Math.max(2.2, m.z)], [m.x + 2.6, 4.6], [m.x + 5, 5.6], [16, 5.6]], { henti: false, v: 8.5 }); d.st = 'jalan'; d.slot = undefined; }
    if (d.st === 'jalan') { const tiba = majuMotor(m, dt, 1.15); letakMotor(m, dt); duduk(f, m); if (tiba || m.x > 9 + G.E / 60) d.habis = true; }
  }
  // dipanggil dari main.js saat pelanggan masuk daftar pergi
  function pamitkan(e) { const d = e.asal?.d3; if (!d || d.pergi) return; d.pergi = 1; d.hati = e.hati; d.t = 0; if (d.st === 'turun') berdiri(d); if (d.st === 'datang') d.st = 'kabur'; else { d.st = 'pamit'; d.m.jalur = null; } }

  // ---------- langkah tiap saat ----------
  function langkah(dt, K, S, info) {
    if (!siapnya) return; jam += dt; { const k = bangunan?.userData.kaya ? KURSI.sofa : S.fasil?.kursi ? KURSI.plastik : (info.tahap || G.tahap) > 1 ? KURSI.bangku : KURSI.kecil; if (k !== kursi) { kursi = k; for (const d of semua) if (d.kd) { d.kd = null; d.kursi = undefined; } } } const E = G.E; for (const e of K.pergi) pamitkan(e); if (K.d3 !== 1) { K.d3 = 1; for (const d of semua) buang(d); semua = []; for (const o of orangLewat) simpan(o); orangLewat = []; }
    for (const q of [K.aktif, ...K.antre]) if (q && !q.d3) datang(q); for (const d of semua) gerakPelanggan(d, dt, K); for (const d of semua) if (d.habis) buang(d); semua = semua.filter(d => !d.habis); K.pergi = K.pergi.filter(e => semua.some(d => d.q === e.asal));
    const p = K.aktif, dp = p?.d3, dibay = dp && dp.st === 'dibay', kerja = !!(p?.kerjakan && dp && (dibay || (dp.st === 'turun' && dp.kejar === 'bay'))); liftY += ((info.lift && dibay ? .34 : 0) - liftY) * (1 - Math.exp(-dt * 6));
    // kamu: menunggu di dekat motor, menangkap barang yang dilempar, lalu jongkok menyervis
    if (kerja) { if (jalan(kamu, -.32, -.72, dt, 3, PI)) kamu.mode = 'servis'; } else if (jalan(kamu, p ? -.75 : -.95, -.32, dt, 1.9, K.lempar.length ? 1.35 : p ? 1.9 : .55)) kamu.mode = K.lempar.length ? 'tangkap' : 'diam';
    yoga.akar.visible = !!info.yoga && !semua.some(d => d.q.orang === 4); if (kerja) { if (jalan(yoga, -.95, -2.2, dt, 3.2, .12)) yoga.mode = 'servis'; } else if (jalan(yoga, -2.05, -3.3, dt, 1.7, PI)) yoga.mode = 'kasir';
    laras.mode = K.senyum > 0 ? 'lambai' : 'kasir'; lewat(dt, info); antarKurir(K, dt); jalanKucing(dt); for (const f of [kamu, yoga, laras, kurir, ...semua.map(d => d.f), ...orangLewat]) T3.gerak(f, dt);
    // posisi di layar untuk cincin sabar, hati, dan barang yang dilempar
    arahkan(K); for (const d of semua) { d.q.layar = layar(d.f.akar.position.x, d.f.akar.position.y + (d.f.mode === 'naik' ? 1.75 : 1.95) * d.f.o.tinggi, d.f.akar.position.z); } layarBay = layar(BAY[0], 1.55 + liftY, BAY[1]); layarKamu = layar(kamu.x, 1.25, kamu.z + .15);
    if (kerja && kamu.mode === 'servis') { if (Math.random() < dt * 22) { const a = layar(-.3 + acak(-.4, .4), .45 + liftY, -1.15); info.efek('percik', a.x, a.y, { vx: acak(-150, 150), vy: -acak(50, 190), umur: acak(.25, .5), w: Math.random() < .5 ? '#ffe36b' : '#fff' }); } if (Math.random() < dt * 4) { const a = layar(-.2, .5 + liftY, -1.2); info.asap(a.x, a.y, Math.random() < .5 ? 1 : -1, 9); } }
    for (const d of semua) if (d.m.jalur && d.st !== 'dorong' && d.m.v > 1.2 && Math.random() < dt * 5) { const [a, b] = depan(d.m.ry), l = layar(d.m.x - a, .2, d.m.z - b); info.asap(l.x, l.y, -1, 7); }
  }
  function buang(d) { d.kd = null; d.kursi = undefined; s.remove(d.m.g); berdiri(d); d.f.helm.visible = false; simpan(d.f); d.q.d3 = null; d.q.layar = null; }
  // Orang lewat hanya di tepi trotoar dekat jalan, satu per satu, dan memberi jalan pada motor. Tidak pernah masuk ke depan tempat servis.
  function lewat(dt, info) {
    if ((lewatKe -= dt) <= 0) { lewatKe = acak(11, 20); if (!orangLewat.length && !info.basah) { const f = ambil(pilih(['ujang', 'lilis', 'mira', 'jampang', 'polisi'])), a = Math.random() < .5 ? 1 : -1; f.arah = a; f.pelan = acak(1.1, 1.45); f.jadi = f.pelan; taruh(f, a > 0 ? -10 : 9, 3.62, a * PI / 2); orangLewat.push(f); } }
    for (const f of orangLewat) { const halang = semua.some(d => d.m.jalur && d.m.z > 1.6 && d.m.z < 5.4 && (d.m.x - f.x) * f.arah > -.5 && Math.abs(d.m.x - f.x) < 2.6) ; f.laju += ((halang ? 0 : f.pelan) - f.laju) * Math.min(1, dt * 7); f.mode = f.laju > .12 ? 'jalan' : 'diam'; taruh(f, f.x + f.arah * f.laju * dt, f.z, f.arah * PI / 2); if (f.x * f.arah > 10) f.lepas = 1; } for (const f of orangLewat) if (f.lepas) { f.lepas = 0; simpan(f); orangLewat = orangLewat.filter(o => o !== f); }
    if ((motorKe -= dt) <= 0) { motorKe = acak(3, 7); if (motorLewat.length < 2) { const id = pilih(['p6', 'p1', 'p7']), f = ambil(id), m = motorBaru({ foto: pilih([1, 2, 3, 4]) }); m.x = -14; m.z = 7; m.v = acak(6, 9); motorLewat.push({ f, m }); } }
    for (const o of motorLewat) { o.m.x += o.m.v * dt; for (const w of o.m.g.userData.roda) w.rotation.z -= o.m.v * dt / o.m.g.userData.r; letakMotor(o.m, dt); duduk(o.f, o.m); T3.gerak(o.f, dt); if (o.m.x > 14) { s.remove(o.m.g); o.f.helm.visible = false; o.f.akar.rotation.set(0, 0, 0); simpan(o.f); o.lepas = 1; } } motorLewat = motorLewat.filter(o => !o.lepas);
  }
  function antarKurir(K, dt) { // berhenti di tepi jalan, melempar paket ke rak, lalu pergi
    const tuju = -1.9; let x = null, bawa = true, lempar = -1; if (K.antar) { const t = K.antar.t; bawa = t < .25; if (t < .95) { x = tuju; lempar = (t - .25) / .65; } else { const u = (t - .95) / 1.65; x = tuju + u * u * 14; } } else if (K.kurir.length) { const u = 1 - Math.min(...K.kurir.map(q => q.t)) / 1.8; if (u > 0) x = -11 + (1 - (1 - u) * (1 - u)) * (tuju + 11); }
    const ada = x !== null; kurir.akar.visible = kurirMotor.visible = ada; paket.visible = ada && (bawa || (lempar > 0 && lempar < 1)); if (!ada) { kurirMotor.position.x = -11; return; } const d = x - kurirMotor.position.x; for (const w of kurirMotor.userData.roda) w.rotation.z -= d / kurirMotor.userData.r; kurirMotor.position.set(x, -.1, 4.75); const m = { x, z: 4.75, ry: 0, miring: 0, g: kurirMotor }; duduk(kurir, m); if (bawa) paket.position.set(x - .78, .98, 4.75); else { const u = jepit(lempar, 0, 1); paket.position.set(x - .78 + (-.14 - x + .78) * u, .98 + Math.sin(u * PI) * 2.1 - u * .2, 4.75 - 8.4 * u); paket.rotation.set(u * 5, u * 3, 0); } if (bawa) paket.rotation.set(0, 0, 0);
  }
  function jalanKucing(dt) { const d = Math.hypot(kc.tx - kc.x, kc.tz - kc.z); if (d < .04) { if ((kc.diam -= dt) <= 0) { const [x, z] = pilih([[5.7, 1.15], [-4.9, 1.7], [-3.9, 1.6], [6.1, 2]]); kc.tx = x; kc.tz = z; kc.diam = acak(8, 18); } } else { const l = Math.min(d, .75 * dt); kc.x += (kc.tx - kc.x) / d * l; kc.z += (kc.tz - kc.z) / d * l; kc.ry = putar(kc.ry, Math.atan2(kc.tx - kc.x, kc.tz - kc.z), Math.min(1, dt * 8)); } const j = d >= .04; kucing.position.set(kc.x, j ? Math.abs(Math.sin(jam * 13)) * .018 : 0, kc.z); kucing.rotation.y = kc.ry; kucing.userData.ekor.rotation.set(Math.sin(jam * 1.7) * .25, 0, Math.sin(jam * 2.3) * .35); }

  // ---------- kamera dan gambar ----------
  const v3 = () => arahkan.v ||= new T.Vector3(); function layar(x, y, z) { const v = v3().set(x, y, z).project(kam); if (v.z > 1) return { x: -9999, y: -9999 }; /* di belakang kamera */ return { x: (v.x + 1) / 2 * (1280 + 2 * G.E) - G.E, y: (1 - v.y) / 2 * 720 }; }
  // Kamera: seluruh bengkel -> dekat etalase saat memilih barang -> dekat motor saat diservis.
  const DEKAT = { pos: [-1.3, 1.86, -1.35], tuju: [-4.5, 1.8, -1.35], fov: 32 }, SERVIS = { pos: SUDUT.pos, tuju: [-1.05, .8, -1.45], fov: 15.5 }, TENANG = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let maju = 0, kerjaDekat = 0; const mulus = u => u * u * (3 - 2 * u), campur = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  function geserKamera(K) { const dt = jepit(G.t - (geserKamera.t ?? G.t), 0, .1); geserKamera.t = G.t; const a = K?.etalase ? 1 : 0, b = !a && K?.aktif?.siap && !K.aktif.pamit ? 1 : 0; if (TENANG) { maju = a; kerjaDekat = b; return; } maju = jepit(maju + (a ? 1 : -1) * dt / .75, 0, 1); kerjaDekat = jepit(kerjaDekat + (b ? dt / .8 : -dt / 1.1), 0, 1); }
  function arahkan(K) { const w = kv.clientWidth || 1280, h = kv.clientHeight || 720, u = jepit(K?.kamera ?? 1, 0, 1), e = 1 - (1 - u) ** 3, a = w / h, l = Math.min(1, a / 1.6); kam.aspect = a; const m = mulus(maju), k = mulus(kerjaDekat), luas = SUDUT.fov + (1 - e) * 5; kam.fov = (luas + (SERVIS.fov - luas) * k) / l * (1 - m) + DEKAT.fov * m; kam.position.set(...campur(SUDUT.pos, DEKAT.pos, m)); kam.lookAt(...campur(campur(SUDUT.tuju, SERVIS.tuju, k), DEKAT.tuju, m)); kam.setViewOffset(w, h, w * (.03 * (1 - m) - .05 * m) * e, 0, w, h); kam.updateProjectionMatrix(); kam.updateMatrixWorld(); }
  // Bengkel yang sama dipakai panggung.js untuk garasi malam: siapa yang menggambar, dia yang meminjam.
  const kain = g => { const t = new T.Texture(g); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t; }; let papan = null; // papan nama = nama buatan pemain
  function bangun(t, f, tujuan, x = 0) {
    const g = G.tanda(); if (g && papan?.image !== g) { papan = kain(g); kunciBangunan = ''; } const kunci = t + JSON.stringify(f); if (kunci !== kunciBangunan) { if (bangunan) { bangunan.removeFromParent(); bangunan.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); } }); /* gambar yang masih dipakai dikirim ulang otomatis */ } bangunan = T3.gedung(t, f, papan); kunciBangunan = kunci; } if (bangunan.parent !== tujuan) tujuan.add(bangunan); bangunan.position.x = x; if (!x && tanahnya.parent !== tujuan) tujuan.add(tanahnya); /* di jalan panjang tanahnya sudah ada */
  }
  function tampil(s, kam) { const w = kv.clientWidth, h = kv.clientHeight; if (w !== lebar || h !== tinggi || r.getPixelRatio() !== rasio) { lebar = w; tinggi = h; r.setPixelRatio(rasio); r.setSize(w, h, false); } if (kam) r.render(s, kam); kv.style.visibility = 'visible'; }
  function gambar(K, S, info) {
    const t = info.tahap, f = S.fasil || {}; bangun(t, f, s);
    const mk = info.laras ? t < 3 ? 'k' : 'm' : ''; if (mk !== mejaKunci) { if (meja) s.remove(meja); meja = mk && T3.kasir(t); if (meja) s.add(meja); mejaKunci = mk; } laras.akar.visible = !!info.laras; lift.visible = !!info.lift; if (info.lift) { const y = Math.max(.02, liftY); lift.userData.alas.position.y = y - .03; lift.userData.kaki.forEach((k, i) => { k.position.y = y / 2; k.rotation.z = (i ? -1 : 1) * Math.asin(jepit(y / 1.5, 0, 1)); }); }
    if (!K) { const dt = jepit(G.t - diGambar, 0, .1); yoga.akar.visible = !!info.yoga; kurir.akar.visible = kurirMotor.visible = paket.visible = false; if (semua.length) { for (const d of semua) buang(d); semua = []; } jalan(kamu, -.95, -.32, dt, 1.6, .55); for (const o of [kamu, yoga, laras]) T3.gerak(o, dt); jalanKucing(dt); } diGambar = G.t;
    const mendung = info.deras || 0, sore = jepit((info.waktu - 13) / 2.2, 0, 1); matahari.intensity = 2.15 * (1 - mendung * .72); langit.intensity = 1.75 * (1 - mendung * .25); matahari.color.setStyle('#fff1dc').lerp(gambar.s ||= new T.Color('#ffb066'), sore * .75); matahari.position.set(6 - sore * 11, 13 - sore * 4, 9); s.background.setStyle('#9ccdf0').lerp(gambar.m ||= new T.Color('#8d9cab'), mendung); s.fog.color.copy(s.background);
    geserKamera(K); arahkan(K); window.ETALASE?.taruh(s, t, layar, maju, S); tampil(s, kam);
  }
  // Perangkat yang berat menggambar (di bawah 22 gambar per detik; mode hemat baterai yang 30 tidak dihitung): bayangan disederhanakan dulu, lalu ketajaman turun bertahap, tidak pernah sampai blur.
  let lalu = 0; function ukurLaju(n) { const d = n - lalu; lalu = n; if (d > 250 || d <= 0) return; lambat = lambat * .97 + (d > 45 ? 1 : 0) * .03; if (lambat > .6) { lambat = 0; const m = window.PANGGUNG?.kini?.m || matahari, batas = Math.min(1.5, devicePixelRatio || 1); if (rasio > 2) rasio = 2; else if (m.shadow.mapSize.x > 512) { m.shadow.mapSize.setScalar(512); m.shadow.map?.dispose(); m.shadow.map = null; } else if (rasio > batas) rasio = Math.max(batas, rasio - .25); } }
  window.SIANG3D = { siap, dandan, get maju() { return maju; }, bangun, tampil, get r() { return r; }, get kv() { return kv; }, get logo() { return logo; }, tiba: q => q.d3?.st === 'dibay' || (q.d3?.st === 'turun' && q.d3.kejar === 'bay'), langkah, gambar, ukurLaju, sembunyi() { if (kv && kv.style.visibility !== 'hidden') kv.style.visibility = 'hidden'; }, get bay() { return layarBay; }, get kamu() { return layarKamu; }, get semua() { return semua; }, get info() { return r?.info.render; }, get kam() { return kam; }, get orangLewat() { return orangLewat; } };
})();
