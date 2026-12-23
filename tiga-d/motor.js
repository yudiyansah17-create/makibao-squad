// Motor 3D menghadap +X. Bentuknya dijiplak panel demi panel dari gambar 2D (servis1-4), dan gambar itu juga yang menjadi kulitnya.
(function () {
  const T = THREE, { Rakit, M, bola, GARIS } = T3, PI = Math.PI, LOGAM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .35 }), KARET = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
  // s = piksel per meter, ax/ay = titik nol di gambar, roda = [x belakang, x depan, y, jari-jari]. Panel: [setengah lebar, geser z, titik...]
  const PETA = {
    matic: { s: 352, ax: 335, ay: 429, roda: [117, 554, 343, .24], panel: [
      [.125, 0, 62, 130, 75, 127, 130, 146, 200, 149, 310, 164, 343, 183, 351, 214, 340, 222, 250, 217, 180, 187, 120, 162],
      [.13, 0, 48, 150, 82, 153, 180, 185, 250, 217, 292, 232, 243, 242, 312, 301, 268, 292, 200, 262, 110, 210, 58, 184],
      [.135, 0, 180, 186, 250, 216, 340, 220, 336, 250, 346, 318, 312, 376, 296, 334, 312, 300, 243, 242, 292, 232],
      [.1, 0, 162, 248, 230, 262, 296, 334, 304, 377, 230, 374, 188, 352, 162, 312],
      [.17, 0, 306, 377, 344, 318, 430, 336, 462, 322, 462, 368, 440, 379, 312, 380],
      [.05, .15, 64, 298, 112, 291, 196, 330, 192, 358, 120, 356, 70, 322],
      [.15, 0, 440, 114, 422, 138, 428, 180, 440, 200, 408, 330, 444, 346, 463, 326, 474, 262, 500, 180, 480, 124],
      [.135, 0, 460, 110, 500, 130, 550, 185, 555, 212, 500, 247, 472, 276, 438, 256, 490, 185, 436, 122],
      [.055, 0, 470, 272, 502, 234, 530, 217, 580, 225, 621, 258, 562, 256, 505, 262],
      [.09, 0, 420, 66, 470, 76, 480, 100, 442, 116, 410, 136, 391, 108, 395, 86],
      [.04, 0, 0, 300, 62, 206, 96, 214, 62, 228, 12, 303], [.025, 0, 148, 232, 164, 232, 160, 258, 146, 258]], garpu: [500, 246, 554, 343] },
    bebek: { s: 334, ax: 338, ay: 411, roda: [132, 545, 314, .285], panel: [
      [.12, 0, 52, 120, 70, 118, 130, 134, 200, 131, 300, 147, 320, 170, 315, 187, 230, 186, 130, 166, 60, 141],
      [.115, 0, 35, 137, 85, 140, 210, 185, 300, 233, 346, 246, 392, 212, 440, 165, 470, 150, 482, 180, 450, 260, 430, 347, 374, 334, 330, 268, 250, 237, 130, 192, 58, 170],
      [.1, 0, 205, 184, 312, 187, 304, 215, 336, 238, 300, 233], [.095, 0, 196, 224, 250, 236, 330, 268, 372, 330, 346, 300, 270, 296, 230, 250],
      [.115, 0, 262, 292, 340, 284, 364, 312, 356, 352, 290, 355, 264, 330],
      [.04, .15, 64, 294, 110, 289, 244, 330, 244, 347, 110, 332, 66, 318],
      [.14, 0, 430, 108, 470, 114, 512, 172, 486, 186, 440, 347, 396, 262, 440, 165, 414, 128],
      [.07, 0, 392, 92, 412, 60, 432, 60, 432, 110, 440, 160, 392, 212, 410, 130],
      [.1, 0, 418, 72, 428, 44, 466, 62, 472, 100, 440, 106, 410, 98],
      [.06, 0, 482, 184, 530, 182, 607, 222, 532, 217, 508, 247, 480, 242],
      [.09, 0, 150, 220, 172, 224, 154, 304, 134, 304], [.035, 0, 0, 275, 34, 208, 82, 194, 62, 216, 12, 277]], garpu: [488, 236, 545, 314] },
  };
  const TEKSTUR = {}; function kulit(n) { if (TEKSTUR[n]) return TEKSTUR[n]; const t = new T.Texture(G.img['servis' + n]); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return TEKSTUR[n] = new T.MeshStandardMaterial({ map: t, roughness: .42, metalness: .05 }); }
  const pipa = (p, r, n = 14) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), n, r, 8);
  function roda(r, matic, depan) {
    const g = new T.Group(), k = new Rakit(), l = new Rakit(), t = matic ? .05 : .042, d = r - t * 1.85; k.tambah(new T.TorusGeometry(r - t * .8, t, 12, 36), '#2b2b30'); k.tambah(new T.TorusGeometry(d, .013, 8, 34), '#3c3d44'); for (let i = 0; i < 5; i++) { const a = i * PI * .4; for (const s of matic ? [-.13, .13] : [0]) k.tambah(new T.BoxGeometry(d - .02, matic ? .018 : .03, .034), '#3c3d44', M(Math.cos(a + s * .6) * d / 2, Math.sin(a + s * .6) * d / 2, 0, 0, 0, a + s)); } l.tambah(new T.CylinderGeometry(.034, .034, .11, 14), '#767a84', M(0, 0, 0, PI / 2)); if (depan) l.tambah(new T.RingGeometry(.045, .095, 26), '#b9bdc6', M(0, 0, .056)).tambah(new T.RingGeometry(.045, .095, 26), '#b9bdc6', M(0, 0, -.056, PI));
    for (const [a, m] of [[k, KARET], [l, LOGAM]]) { const h = new T.Mesh(a.jadi(), m); h.castShadow = true; g.add(h); } return g;
  }
  function motor({ foto = 1, kurir } = {}) {
    const mt = foto < 3, P = PETA[mt ? 'matic' : 'bebek'], X = x => (x - P.ax) / P.s, Y = y => (P.ay - y) / P.s, W = 640, H = G.img['servis' + foto].height * 640 / G.img['servis' + foto].width, g = new T.Group(), pos = [], nor = [], uv = [];
    for (const [w, z, ...t] of P.panel) {
      const s = new T.Shape(), b = Math.min(.03, w * .55); for (let i = 0; i < t.length; i += 2) i ? s.lineTo(X(t[i]), Y(t[i + 1])) : s.moveTo(X(t[0]), Y(t[1])); let e;
      e = new T.ExtrudeGeometry(s, { depth: (w - b) * 2, bevelEnabled: true, bevelSize: b * .75, bevelOffset: -b * .75, bevelThickness: b, bevelSegments: 3 }); e.translate(0, 0, z - w + b); const p = e.attributes.position, n = e.attributes.normal;
      for (let i = 0; i < p.count; i++) { const nx = n.getX(i), ny = n.getY(i), l = Math.hypot(nx, ny), m = Math.min(1, l * 1.6) * 13; pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(nx, ny, n.getZ(i)); uv.push((p.getX(i) * P.s + P.ax - (l > .05 ? nx / l * m : 0)) / W, 1 - (P.ay - p.getY(i) * P.s + (l > .05 ? ny / l * m : 0)) / H); }
    }
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); e.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); e.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const badan = new T.Mesh(e, kulit(foto)); badan.castShadow = badan.receiveShadow = true; g.add(badan);
    const k = new Rakit(), h = new Rakit(), [xb, xd, yr, r] = P.roda, [ga, gb, gc, gd] = P.garpu, sx = mt ? .2 : .19, sy = mt ? .96 : .975; for (const s of [-1, 1]) { h.tambah(pipa([[X(ga), Y(gb), s * .07], [X(gc), Y(gd), s * .07]], .019, 4), '#4a4c55'); k.tambah(pipa([[X(mt ? 432 : 420), sy, s * .05], [sx + .02, sy + .03, s * .2], [sx - .04, sy + .01, s * .34]], .014), '#26262b'); k.tambah(new T.CylinderGeometry(.021, .021, .12, 10), '#1b1b1f', M(sx - .03, sy + .015, s * .31, PI / 2)); h.tambah(pipa([[sx + .02, sy + .03, s * .19], [sx + .03, sy + .13, s * .22], [sx, sy + .2, s * .25]], .007), '#26262b'); k.tambah(bola(12, 9), '#2d2e35', M(sx - .005, sy + .235, s * .26, 0, 0, 0, .017, .04, .056)); h.tambah(new T.CircleGeometry(1, 16), '#cfe0ea', M(sx - .023, sy + .235, s * .26, 0, -PI / 2, 0, .046, .032, 1)); k.tambah(new T.CylinderGeometry(.013, .013, .12, 8), '#1b1b1f', M(mt ? -.2 : -.08, .27, s * .17, PI / 2)); h.tambah(pipa([[X(xb), Y(yr), s * .07], [mt ? -.3 : -.2, .33, s * .08]], .018, 4), '#3a3b43'); }
    h.tambah(pipa([[-.1, .27, -.08], [-.16, .12, -.16], [-.18, .015, -.21]], .012), '#4a4c55'); k.tambah(new T.BoxGeometry(.012, .1, .17), '#f0efe8', M(X(20), Y(262), 0, 0, 0, -.55)); if (kurir) { k.tambah(new T.BoxGeometry(.44, .4, .46), '#ff7a1a', M(-.62, 1.02, 0)); k.tambah(new T.BoxGeometry(.445, .06, .465), '#ffffff', M(-.62, 1.04, 0)); }
    for (const [a, m] of [[h, LOGAM], [k, KARET]]) { const q = new T.Mesh(a.jadi(), m); q.castShadow = q.receiveShadow = true; g.add(q); } g.add(new T.Mesh(T3.tebal(e, .009), GARIS)); const rb = roda(r, mt, 0), rd = roda(r, mt, 1); rb.position.set(X(xb), r, 0); rd.position.set(X(xd), r, 0); g.add(rb, rd); g.userData = { r }; return g;
  }
  const cetak = {}; T3.motor = o => { const k = JSON.stringify(o), c = cetak[k] ||= motor(o), g = c.clone(); g.userData = { ...c.userData, roda: g.children.slice(-2) }; return g; }; // bentuk yang sama dibuat sekali saja
})();
