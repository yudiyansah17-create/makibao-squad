// Etalase kecil di tembok kiri bengkel. Isinya baru keluar setelah diketuk (main.js), jadi layar tetap bersih.
(function () {
  const T = window.THREE; if (!T || !window.T3) return; const PI = Math.PI;
  const X = -4.5, Y = 1.78, Z = -1.35, P = 1.75, H = .92, D = .34; // P panjang di sepanjang tembok
  let kunci = '', g = null, kaca = null, isi = null;
  function buat(t) {
    let s = new T3.Susun(); const q = new T.Group(), rangka = ['#7a4f2c', '#8a5f3a', '#c9ced6', '#e8397f', '#c79a4a'][t - 1], k = (w, x, y, z, a, b, c, m = 'polos') => s.kotak(m, w, X + x, Y + y, Z + z, a, b, c), kayu = t < 3 ? 'kayu' : 'polos';
    k('#fff3d8', .03, 0, 0, .05, H, P); for (const y of [-H / 2, H / 2]) k(rangka, D / 2, y, 0, D + .06, .07, P + .1, kayu); for (const z of [-P / 2, P / 2]) k(rangka, D / 2, 0, z, D + .06, H, .07, kayu); k('#fffbe6', D / 2, H / 2 - .05, 0, D - .08, .02, P - .12, 'nyala');
    s.pasang(q); s = new T3.Susun(); isi = new T.Group(); q.add(isi);
    // barang mungil di dalamnya, hanya terlihat dari jauh; dari dekat diganti barang yang bisa diketuk
    const bawah = -H / 2 + .035, atas = .02; k(rangka, D / 2, 0, 0, D, .04, P, kayu);
    const ban = (z, y) => s.tambah('polos', new T.TorusGeometry(.12, .042, 8, 20), new T.Matrix4().makeRotationY(PI / 2).setPosition(X + .2, Y + y + .165, Z + z), '#2b2b2f');
    [['#ff4f9a', -.72], ['#ff4f9a', -.56], ['#19b3a6', -.38], ['#19b3a6', -.22]].forEach(([w, z]) => { k(w, .18, atas + .11, z, .1, .22, .12); k('#ffffff', .235, atas + .1, z, .01, .09, .09); k('#2c2a35', .18, atas + .245, z, .05, .05, .05); });
    k('#f0b21c', .18, atas + .09, .06, .16, .18, .18); k('#f0b21c', .18, atas + .09, .29, .16, .18, .18); k('#3a3d47', .18, atas + .1, .6, .18, .2, .28); k('#e0313c', .18, atas + .22, .53, .05, .04, .05); k('#4aa3ff', .18, atas + .22, .67, .05, .04, .05);
    ban(-.66, bawah); ban(-.34, bawah); k('#d9dee6', .18, bawah + .09, .02, .15, .18, .15); k('#d9dee6', .18, bawah + .09, .22, .15, .18, .15); k('#e8397f', .18, bawah + .1, .5, .18, .2, .22); k('#ffffff', .275, bawah + .1, .5, .01, .08, .14); k('#12a7d8', .18, bawah + .08, .72, .16, .16, .15);
    s.pasang(isi);
    kaca = new T.Mesh(new T.PlaneGeometry(P - .06, H - .06), new T.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: .16, depthWrite: false })); kaca.rotation.y = PI / 2; kaca.position.set(X + D + .01, Y, Z); q.add(kaca);
    return q;
  }
  // Alat tidak masuk etalase: kompresor dan ember di lantai, alat tangan di bangku besi belakang motor.
  const ALAT = { angin: [-3.95, .55, -1.45, .95, .75], cuci: [-2.9, .36, -2.25, .62], setel: [-.85, .86, -3.02, .62], las: [.08, .86, -3.02, .62], scan: [1, .86, -3.02, .6] };
  let kunciAlat = '', bengkel = null, sinar = {}; const kotakAlat = {}, tenang = matchMedia('(prefers-reduced-motion:reduce)');
  // Tanda alat bisa diketuk: tepi menyala mengikuti bentuk alatnya, tanpa tulisan.
  function buatSinar(gambar, x, y, z, a, b, ry) {
    const N = 384, I = 300, S = (N - I) / 2, k = document.createElement('canvas'), c = k.getContext('2d'), h = document.createElement('canvas'), d = h.getContext('2d'); k.width = k.height = h.width = h.height = N;
    const p = new T.CanvasTexture(k); p.colorSpace = T.SRGBColorSpace;
    const lukis = () => { const g = gambar(); if (!g || g.complete === false) return false; d.drawImage(g, S, S, I, I); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#ffd21f'; d.fillRect(0, 0, N, N);
    c.shadowColor = '#ffb700'; c.shadowBlur = 30; for (let i = 0; i < 16; i++) c.drawImage(h, Math.cos(i * PI / 8) * 15, Math.sin(i * PI / 8) * 15); p.needsUpdate = true; return true; };
    const m = new T.Mesh(new T.PlaneGeometry(a * N / I, b * N / I), new T.MeshBasicMaterial({ map: p, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
    m.position.set(x - Math.sin(ry) * .04, y, z - Math.cos(ry) * .04); m.rotation.y = ry; m.visible = false; m.userData.sinar = true; m.userData.lukis = lukis() ? null : lukis; /* gambarnya masih dimuat: dicoba lagi tiap gambar */ return m;
  }
  function buatAlat(t, ada, besar) {
    const q = new T.Group(), s = new T3.Susun(); if (ada.some(id => ALAT[id][2] < -3)) { s.kotak('polos', '#4d515a', .08, .53, -3.05, 2.5, .05, .4); for (const x of [-1.12, 1.28]) for (const z of [-3.2, -2.9]) s.kotak('polos', '#33363d', x, .29, z, .05, .46, .05); s.kotak('polos', '#e8397f', .08, .53, -2.845, 2.5, .06, .015); s.pasang(q); }
    sinar = {}; for (const id of ada) { if (id === 'angin' && (besar || t > 2)) { const u = besar ? 1.45 : 1.15, g = T3.tekstur(t === 5 ? 'kompresor5' : 'kompresor'); q.add(sinar[id] = buatSinar(() => g.image, -3.95, .06 + u * .42, -1.45, u, u * .85, .75)); continue; /* kompresornya sudah ada di gedung */ } const [x, y, z, u, ry = T3.ARAH] = ALAT[id], k = document.createElement('canvas'); k.width = k.height = 256; G.ikon(k.getContext('2d'), id, 128, 128, 250); const p = new T.CanvasTexture(k); p.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(u, u), new T.MeshBasicMaterial({ map: p, alphaTest: .35, side: T.DoubleSide, color: '#f4eee4' })); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; q.add(m, sinar[id] = buatSinar(() => k, x, y, z, u, u, ry)); }
    return q;
  }
  function taruhAlat(s, t, layar, S) {
    const ada = L.barang(S.level).filter(id => ALAT[id]), besar = !!S.fasil?.kompresor, k = t + ada.join() + besar; if (k !== kunciAlat) { bengkel?.removeFromParent(); bengkel?.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.alphaTest === .35 || o.userData.sinar) { o.material.map.dispose(); o.material.dispose(); } } }); bengkel = buatAlat(t, ada, besar); kunciAlat = k; } if (bengkel.parent !== s) s.add(bengkel); const denyut = tenang.matches ? 1 : .72 + .28 * Math.sin(performance.now() / 260); for (const id in sinar) { const d = sinar[id].userData; if (d.lukis?.()) d.lukis = null; sinar[id].visible = window.ETALASE.nyala.includes(id); sinar[id].material.opacity = denyut; }
    for (const id of ada) { let [x, y, z, u, ry = T3.ARAH] = ALAT[id], v = u; if (id === 'angin' && (besar || t > 2)) { u = besar ? 1.45 : 1.15; v = u * .8; y = .06 + u * .42; } const a = [-1, 1].flatMap(i => [-1, 1].map(j => layar(x + Math.cos(ry) * i * u / 2, y + j * v / 2, z - Math.sin(ry) * i * u / 2))), X = a.map(p => p.x), Y = a.map(p => p.y); kotakAlat[id] = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }
  }
  window.ETALASE = { ALAT, alat: kotakAlat, nyala: [], // nyala: alat yang sedang bisa diketuk
    // dipanggil siang.js tiap gambar; layar = pengubah titik 3D ke titik layar
    taruh(s, t, layar, maju, S) { taruhAlat(s, t, layar, S); if (kunci !== String(t)) { g?.removeFromParent(); g?.traverse(o => o.isMesh && o.geometry.dispose()); g = buat(t); kunci = String(t); } if (g.parent !== s) s.add(g); const a = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([z, y]) => layar(X + D, Y + y * H / 2, Z + z * P / 2)), x = a.map(q => q.x), y = a.map(q => q.y); this.kotak = [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; kaca.visible = isi.visible = maju < .6; this.tiba = maju > .97; },
    kotak: null, tiba: false,
  };
})();
