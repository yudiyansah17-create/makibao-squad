// Permainan kecil. Tiap fungsi mengembalikan { langkah(dt), gambar(c), tekan(p), lepas(), hasil } ; hasil terisi = selesai.
(function () {
  const { PINK, BIRU, HITAM, bulat, kotak, garis, jalur, tulis } = G, rnd = Math.random, TAU = Math.PI * 2;
  // ---------- suara ----------
  let au, derau, mesinO, mesinG;
  const S = {
    buka() { if (au) return au.resume(); try { au = new AudioContext(); derau = au.createBuffer(1, au.sampleRate, au.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; } catch { } },
    nada(a, b, l, v, tipe = 'triangle', tunda = 0) { if (!au) return; const t = au.currentTime + tunda, o = au.createOscillator(), g = au.createGain(); o.type = tipe; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + l); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + l); o.connect(g).connect(au.destination); o.start(t); o.stop(t + l); },
    desis(l, v, f) { if (!au) return; const t = au.currentTime, b = au.createBufferSource(), q = au.createBiquadFilter(), g = au.createGain(); b.buffer = derau; b.loop = true; q.type = 'bandpass'; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + l); b.connect(q).connect(g).connect(au.destination); b.start(t); b.stop(t + l); },
    klik() { this.nada(900, 500, .06, .15); }, baik() { [523, 659, 784].forEach((f, i) => this.nada(f, f, .16, .18, 'triangle', i * .08)); }, buruk() { this.nada(220, 90, .3, .25, 'sawtooth'); }, sorak() { this.desis(1.6, .35, 1200); this.baik(); },
    sirene() { for (let i = 0; i < 4; i++) this.nada(i % 2 ? 620 : 880, i % 2 ? 600 : 860, .3, .13, 'square', i * .3); },
    mesin(r) { if (!au) return; if (!mesinO) { mesinO = au.createOscillator(); mesinG = au.createGain(); const q = au.createBiquadFilter(); q.frequency.value = 900; mesinO.type = 'sawtooth'; mesinG.gain.value = 0; mesinO.connect(q).connect(mesinG).connect(au.destination); mesinO.start(); } mesinG.gain.setTargetAtTime(r > 0 ? .09 : 0, au.currentTime, .05); if (r > 0) mesinO.frequency.setTargetAtTime(45 + 190 * r, au.currentTime, .03); },
  };
  // Balap lurus: lepas kopling saat hijau, pindah gigi di zona hijau.
  function balap(tenaga, lawan, m, mr) {
    const a = L.pembalap(tenaga), b = L.pembalap(lawan.tenaga), J = lawan.jarak || L.JARAK, wl = lawan.warna || '#e2452f', nama = lawan.nama || 'lawan', hijau = 2.4 + rnd() * 1.4, reaksi = lawan.reaksi ? lawan.reaksi + rnd() * .1 : .28 + rnd() * .2; let t = -hijau, info = '', it = 0, tuju = .9, curi = 0, akhir = 0, puncak = 0;
    b.d = lawan.depan || 0; const o = { pas: 0,
      tekan() { if (akhir) return; if (!a.jalan) { if (t < 0) { info = 'KECEPETAN!'; it = 1; curi = .7; S.buruk(); } else if (t >= curi) { a.jalan = true; info = t - curi < .35 ? 'START BAGUS!' : 'JALAN!'; it = .8; if (t - curi < .35) a.v += 1; S.desis(.4, .3, 1800); } return; } const r = L.oper(a); if (r) { info = { pas: 'PAS!', cepat: 'KECEPETAN', telat: 'TELAT' }[r]; it = .6; if (r === 'pas') o.pas++; r === 'pas' ? S.nada(700, 1100, .1, .2) : S.buruk(); } },
      lepas() { },
      langkah(dt) { const s0 = t; t += dt; it -= dt; if (s0 < 0 && t >= 0) S.nada(1200, 1200, .3, .2, 'square'); if (t > reaksi) b.jalan = true; if (b.g < 4 && L.rpm(b) >= Math.min(tuju, .995)) { L.oper(b); tuju = .9 + (rnd() - .5) * 2 * lawan.meleset; } L.gerak(a, dt); L.gerak(b, dt); puncak = Math.max(puncak, a.v); S.mesin(a.jalan ? L.rpm(a) : .25 + Math.sin(t * 9) * .08); if (!akhir && (a.d >= J || b.d >= J || t > 45)) { akhir = t; o.menang = a.d >= b.d; info = o.menang ? 'MENANG!' : 'KALAH!'; it = 9; } if (akhir && t > akhir + 1.3) { S.mesin(0); o.hasil = 1; } },
      gambar(c) {
        const px = a.d * 40, tiga = PANGGUNG.on(c), mata = tiga && window.POV?.bisa(); if (mata) POV.balap(c, { a, b, J, m, mr, wl, id: lawan.muka, t, jeda: a.jeda, akhir });
        else if (tiga) {
          // Balapan 3D: jalan melaju sesuai jarak sebenarnya; selisih antar motor dirapatkan supaya lawan tetap terlihat.
          const P = PANGGUNG, x = a.d, di = d => x + (d - x) * .55, laju = Math.min(1, a.v / 30), g = v => v > 4 ? Math.sin(t * 60) * .005 : 0; P.pilih('kota'); P.arah({ yaw: .4 - laju * .12, pitch: .19, jarak: 11.4 + laju * 1.6, fov: 27 + laju * 5, tuju: [x + 2 + laju, 1.45, 6.6] });
          const bx = di(b.d), awal = q => q.jalan && q.d < 9 ? Math.sin(Math.min(1, q.d / 9) * Math.PI) : 0; if (Math.abs(bx - x) < 16) P.taruhMotor('lawan', mr, bx, -.1, 5.7, 0, { skala: 1.15, joki: wl, id: lawan.muka || 'rival', putar: b.d / .3, naik: g(b.v) + awal(b) * .05, angkat: awal(b) * .1 }); P.taruhMotor('aku', m, x, -.1, 8.7, 0, { skala: 1.2, joki: PINK, putar: a.d / .3, naik: g(a.v) + awal(a) * .07, angkat: awal(a) * .14 }); P.benda('sorot', 'sorot', x + 2.8, -.08, 8.7); if (di(J) - x < 26) P.benda('garis', 'garis', di(J) + .9, -.1, 7.8);
          if (bx - x > 5.4 || bx - x < -7.5) tulis(c, bx > x ? `${nama} di depan »` : `« ${nama} di belakang`, bx > x ? 1255 + G.E : 25 - G.E, 440, 28, '#ffb0a5', { rata: bx > x ? 'right' : 'left', tepi: HITAM });
        } else {
        G.latar(c, 'kota', px * .12); c.fillStyle = '#ffffff30'; for (let i = -4; i < 11; i++) c.fillRect(i * 200 - (px % 200), 508, 110, 7);
        for (let i = -3; i < 7; i++) { const x = i * 380 - ((px * .8) % 380) + 80; garis(c, [[x, 392], [x, 150], [x + 46, 140]], 6, '#4a4658'); bulat(c, x + 50, 142, 14, 6, '#ffe7b0'); jalur(c, `M${x + 40},145 L${x + 60},145 L${x + 130},390 L${x - 30},390 Z`, '#ffe7b012'); }
        const gx = d => 430 + (d - a.d) * 40, f = gx(J) + 130; if (f < 1300 + G.E) for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#fff' : '#17161c'; c.fillRect(f + j * 15, 400 + i * 14, 15, 14); }
        const gt = v => v > 4 ? Math.sin(t * 60) : 0, bx = gx(b.d); if (bx > -220 - G.E && bx < 1500 + G.E) G.motor(c, mr, bx, 478 + gt(b.v), .72, { joki: wl, putar: b.d * 1.6 }); else tulis(c, bx > 0 ? `${nama} di depan »` : `« ${nama} di belakang`, bx > 0 ? 1255 + G.E : 25 - G.E, 440, 28, '#ffb0a5', { rata: bx > 0 ? 'right' : 'left' });
        G.motor(c, m, 430, 612 + gt(a.v), .95, { joki: PINK, putar: a.d * 1.3, miring: a.jalan && t < 1.6 ? -.05 : 0 });
        }
        if (a.v > 14 && !mata) for (let i = 0; i < 12; i++) { const y = 160 + (i * 97 % 400), x = 1280 + G.E - ((px * 1.7 + i * 211) % (1500 + 2 * G.E)); garis(c, [[x, y], [x + 60 + a.v * 2, y]], 2, '#ffffff3a'); }
        kotak(c, 240, 18, 800, 44, 10, HITAM); for (const [p, w, y] of [[b, wl, 33], [a, PINK, 48]]) { kotak(c, 260, y - 3, 760, 6, 3, '#3a3744'); bulat(c, 260 + 760 * Math.min(1, p.d / J), y, 9, 9, w); }
        if (!a.jalan || t < 1) { kotak(c, 555, 80, 170, 66, 14, HITAM); const n = t < -1.2 ? 0 : t < 0 ? 1 : 2; ['#ff3b4e', '#ffb800', '#4be07a'].forEach((w, i) => bulat(c, 590 + i * 50, 113, 19, 19, i === n ? w : '#34323e')); }
        const r = Math.min(1.05, a.jalan ? L.rpm(a) : .25 + Math.sin(t * 9) * .08), sd = q => Math.PI * (.85 + 1.3 * q), cx = 860, cy = 590; if (mata) { c.save(); c.translate(1172 + G.E * .75 - 860 * .8, 418 - 590 * .8); c.scale(.8, .8); } bulat(c, cx, cy, 112, 112, HITAM); c.lineCap = 'butt'; const busur = (p, q, w) => { c.lineWidth = 18; c.strokeStyle = w; c.beginPath(); c.arc(cx, cy, 92, sd(p), sd(q)); c.stroke(); }; busur(0, L.ZONA[0], '#3a3744'); busur(L.ZONA[0], L.ZONA[1], '#4be07a'); busur(L.ZONA[1], 1.06, '#ff3b4e'); garis(c, [[cx, cy], [cx + Math.cos(sd(r)) * 86, cy + Math.sin(sd(r)) * 86]], 7, '#fff'); bulat(c, cx, cy, 13, 13, PINK); tulis(c, 'GIGI ' + (a.g + 1), cx, cy + 58, 30, '#fff'); tulis(c, Math.round(a.v * 3.6) + ' km/j', cx, cy + 86, 22, '#bbb8c6', { tebal: 600 }); if (mata) c.restore();
        const siap = a.jalan && r >= L.ZONA[0] && r <= L.ZONA[1] && a.g < 4, tombol = !a.jalan ? 'LEPAS KOPLING' : a.g < 4 ? 'PINDAH GIGI' : 'GAS POL!'; kotak(c, 995, 525, 262, 140, 18, siap || (!a.jalan && t >= 0) ? '#1fae55' : PINK); tulis(c, tombol, 1126, 609, 44, '#fff', { miring: 1 });
        if (lawan.pas) tulis(c, `Oper PAS ${o.pas}/${lawan.pas}`, 640, 176, 34, o.pas >= lawan.pas ? '#4be07a' : '#fff', { tepi: HITAM });
        if (it > 0) tulis(c, info, 640, 250, akhir ? 110 : 70, info === 'PAS!' || o.menang || /BAGUS/.test(info) ? '#4be07a' : '#fff', { miring: 1, tepi: HITAM });
      }
    }; return o;
  }

  // Kabur: tiap persimpangan ada tiga gang, klik yang kosong sebelum waktunya habis.
  function kabur() {
    const RINTANG = ['Gerobak bakso', 'Portal ditutup', 'Ada polisi', 'Jemuran'], X = [290, 640, 990]; let ke = 0, t = 0, kena = 0, info = '', it = 0, isi, aman; const batas = () => 2.6 - ke * .28;
    const acak = () => { const b = aman; do aman = rnd() * 3 | 0; while (aman === b && rnd() < .6); isi = X.map((_, i) => i === aman ? -1 : rnd() * 4 | 0); t = 0; }; acak();
    const lanjut = ok => { if (!ok) { kena++; S.desis(.3, .6, 500); info = 'NABRAK!'; } else { S.klik(); info = 'LOLOS!'; } it = .5; ke++; if (kena >= 2) { o.lolos = false; o.hasil = 1; } else if (ke >= 6) { o.lolos = true; o.hasil = 1; } else acak(); if (o.hasil) S.mesin(0); };
    const o = {
      tekan(p) { if (p.y > 180 && p.y < 620) lanjut(X.findIndex(x => Math.abs(x - p.x) < 165) === aman); },
      langkah(dt) { const s0 = Math.floor(jam / 1.2); jam += dt; if (Math.floor(jam / 1.2) !== s0) S.sirene(); S.mesin(.6 + Math.sin(jam * 5) * .1); t += dt; it -= dt; if (t > batas()) lanjut(false); },
      gambar(c) {
        const E = G.E, LB = 1280 + 2 * E; c.fillStyle = '#17131f'; c.fillRect(-E, 0, LB, 720); const s = Math.sin(jam * 14) > 0;
        const tiga = PANGGUNG.on(c); if (tiga) { // tiga jendela ke gang yang sama, rintangannya berbeda
          const P = PANGGUNG; P.pilih('gang'); P.arah({ ...T3.TEMPAT.gang.kam, jarak: 8.4 - t * 1.1 }); P.jendela(X.map((x, i) => ({ x: x - 160, y: 180, w: 320, h: 430, no: i }))); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (const x of X) { c.beginPath(); c.roundRect(x - 160, 180, 320, 430, 14); c.fill(); } c.restore();
          isi.forEach((a, i) => { if (a < 0) return; if (a === 2) { P.taruhOrang('k' + i, 'polisi', 0, 0, 1.2, 0, { mode: 'lambai', skala: 1.1 }).jendela = i; bulat(c, X[i], 330, 80, 50, s ? '#ff203840' : '#2060ff40'); } else P.benda('k' + i, ['gerobak', 'portal', '', 'jemuran'][a], 0, 0, 1, { skala: 1.2 }).jendela = i; tulis(c, RINTANG[a], X[i], 598, 26, '#fff', { tebal: 600, tepi: HITAM }); });
        } else X.forEach((x, i) => {
          c.save(); c.beginPath(); c.roundRect(x - 160, 180, 320, 430, 14); c.clip(); const g = c.createLinearGradient(0, 180, 0, 610); g.addColorStop(0, '#100d22'); g.addColorStop(1, '#3d3560'); c.fillStyle = g; c.fillRect(x - 160, 180, 320, 430);
          if (G.img.gang) { const f = G.img.gang, z = Math.max(320 / f.width, 430 / f.height); c.save(); c.translate(x, 610); if (i === 1) c.scale(-1, 1); c.drawImage(f, -f.width * z / 2, -f.height * z, f.width * z, f.height * z); c.restore(); }
          else { jalur(c, `M${x - 160},180 L${x - 60},290 L${x - 60},440 L${x - 160},610 Z`, ['#8a4a5f', '#3f6c8a', '#6a4a7d'][i]); jalur(c, `M${x + 160},180 L${x + 60},290 L${x + 60},440 L${x + 160},610 Z`, ['#4f7a63', '#8a4a5f', '#3f6c8a'][i]); jalur(c, `M${x - 60},440 L${x + 60},440 L${x + 160},610 L${x - 160},610 Z`, '#34313f'); for (const k of [-1, 1]) jalur(c, `M${x + k * 128},300 L${x + k * 92},322 L${x + k * 92},385 L${x + k * 128},400 Z`, '#ffd98a'); }
          c.translate(x, 470); c.scale(1.75, 1.75); const a = isi[i]; if (a >= 0) bulat(c, 0, 36, 60, 9, '#00000060');
          const foto = G.img[['gerobak', 'portal', '', 'jemuran'][a]];
          if (foto) { const z = Math.min(150 / foto.width, 130 / foto.height); c.drawImage(foto, -foto.width * z / 2, 38 - foto.height * z, foto.width * z, foto.height * z); }
          if (!foto && a === 0) { kotak(c, -48, -26, 96, 52, 6, '#c8642c'); kotak(c, -52, -66, 104, 18, 5, PINK); garis(c, [[-44, -50], [-44, -26]], 5, '#ddd'); garis(c, [[44, -50], [44, -26]], 5, '#ddd'); kotak(c, -34, -48, 68, 22, 3, '#ffffff50'); bulat(c, -30, 28, 12, 12, '#17161c'); bulat(c, 30, 28, 12, 12, '#17161c'); tulis(c, 'BAKSO', 0, 9, 27, '#fff'); }
          if (!foto && a === 1) { kotak(c, -68, -14, 136, 20, 3, '#fff'); c.fillStyle = '#ff3b4e'; for (let q = 0; q < 4; q++) c.fillRect(-62 + q * 34, -14, 17, 20); kotak(c, -62, 4, 10, 32, 2, '#ddd'); kotak(c, 52, 4, 10, 32, 2, '#ddd'); }
          if (a === 2) { bulat(c, 0, -60, 40, 26, s ? '#ff203866' : '#2060ff66'); G.orang(c, 'polisi', 0, 36, 135); }
          if (!foto && a === 3) { garis(c, [[-58, 34], [-58, -58], [58, -58], [58, 34]], 6, '#a9805a'); ['#fff', BIRU, '#ffb800'].forEach((w, q) => { kotak(c, -48 + q * 33, -58, 28, 56, 3, w); }); }
          c.restore(); if (a >= 0) tulis(c, RINTANG[a], x, 598, 26, '#fff', { tebal: 600, tepi: HITAM });
        });
        c.fillStyle = s ? '#ff203826' : '#2060ff26'; c.fillRect(-E, 0, LB, 720); kotak(c, -E, 0, LB, 104, 0, HITAM); c.fillStyle = PINK; c.fillRect(-E, 100, LB * Math.max(0, 1 - t / batas()), 9); tulis(c, 'KABUR!', 40, 72, 60, '#fff', { miring: 1, rata: 'left' }); tulis(c, 'Klik gang yang kosong', 640, 66, 36, BIRU, { tebal: 600 }); tulis(c, `${ke}/6`, 1240, 70, 52, '#fff', { rata: 'right' });
        tulis(c, kena ? 'Sekali lagi nabrak, tertangkap!' : 'Boleh nabrak satu kali', 640, 676, 32, kena ? '#ff6a7a' : '#fff', { tebal: 600 }); if (it > 0) tulis(c, info, 640, 160, 54, info === 'LOLOS!' ? '#4be07a' : '#ff6a7a', { miring: 1, tepi: HITAM });
      }
    }; let jam = 0; return o;
  }
  window.MINI = { balap, kabur, S };
})();
