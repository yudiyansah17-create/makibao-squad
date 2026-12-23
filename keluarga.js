// Kisah Laras dan rumah. Jalurnya terpisah dari cerita "Motor Bapak", jadi S.bab pemain lama tidak bergeser.
// S.kel = { bab, jeda, akur, rumah, perabot, bersih, obrol, telp, malam, makan, nikah }
// saat: pagi = sebelum bengkel buka, sore = mendatangi tempat, malam = di garasi, bangun = lewat menu Rumah, nikah = pernikahan.
(function (akar) {
  const L = akar.L || require('./logika.js');
  const baru = () => ({ bab: 0, jeda: 0, akur: 50, rumah: 1, perabot: {}, bersih: 0, obrol: 0, telp: 0 });
  const RUMAH = [
    { nama: 'Kontrakan', kata: 'Kecil, rapi, dan bayarnya selalu tepat waktu.' },
    { nama: 'Rumah sendiri', kata: 'Ada halaman, dan tidak ada lagi ibu kos di depan pintu.', harga: 6000, lv: 5 },
    { nama: 'Rumah impian', kata: 'Ruang keluarganya luas. Garasinya muat empat motor.', harga: 32000, lv: 8 },
  ];
  const PERABOT = {
    kipas: { nama: 'Kipas angin', beli: 250 }, meja: { nama: 'Meja makan', beli: 600 }, tanaman: { nama: 'Tanaman', beli: 200 }, lampu: { nama: 'Lampu hias', beli: 450 },
    tv: { nama: 'TV', beli: 1800 }, sofa: { nama: 'Sofa', beli: 2400 }, kulkas: { nama: 'Kulkas', beli: 2800 },
  };
  const AKUR_RESTU = 60, HARI_BERSIH = 3, NIKAH = [2000, 9000], biayaRoda3 = S => Math.round(1500 * L.tumbuh(S.level) / 50) * 50;
  const siapRoda3 = S => S.kel.bersih >= HARI_BERSIH && S.kel.akur >= AKUR_RESTU;
  const LANGKAH = [
    { bab: ['Laras, bagian 1', 'Motor yang Selalu Mogok'], saat: 'pagi', tunggu: 2, syarat: S => S.level >= 3, petunjuk: 'Teruskan bengkelmu sampai level 3. Akan ada pelanggan yang istimewa.', latar: 'bengkel', motor: 'tua', isi: () => [
      ['laras', 'Permisi, Mas. Motor saya mogok. Sudah empat bengkel, semuanya angkat tangan.'],
      ['kamu', 'Coba saya lihat, Mbak. Busi bagus, aki bagus...'],
      ['laras', 'Parah ya, Mas?'],
      ['kamu', 'Parah. Bensinnya habis.'],
      ['laras', '...Empat bengkel nggak ada yang ngecek itu?'],
      ['kamu', 'Saya isikan dulu. Nggak usah bayar.'],
      ['laras', 'Saya Laras. Kalau mogok lagi, saya ke sini saja ya.']] },
    { saat: 'pagi', tunggu: 1, syarat: S => S.level >= 3, petunjuk: 'Laras bilang motornya sering rewel. Tunggu dia mampir lagi.', latar: 'bengkel', motor: 'tua', isi: () => [
      ['laras', 'Mas, spion saya miring.'],
      ['kamu', 'Ini lurus, Mbak.'],
      ['laras', 'Coba dilihat lagi.'],
      ['kamu', 'Dilihat dari mana pun lurus.'],
      ['laras', 'Berarti Mas-nya yang harus lebih lama ngelihatinnya.'],
      ['kamu', 'Besok yang rusak apa lagi, Mbak?'],
      ['laras', 'Belum tahu. Nanti saya pikirkan di jalan. Ini nomor saya, buat jaga-jaga.']] },
    { saat: 'sore', tempat: 'warung', tunggu: 1, syarat: S => S.level >= 4, petunjuk: 'Laras sering mampir ke warung Mbak Rini sore hari. Datangi warungnya.', isi: () => [
      ['p3', 'Nah, datang juga. Itu meja pojok sudah ditungguin dari tadi.'],
      ['laras', 'Kebetulan saja kok, Mbak. Kebetulan ketiga minggu ini.'],
      ['laras', 'Itu apa, Mas? Kok bawa kardus oli?'],
      ['kamu', 'Catatan keuangan bengkel.'],
      ['laras', 'Mas, saya kerja di bagian pembukuan. Lihat ini hati saya sakit.'],
      ['laras', 'Sini, saya rapikan. Bayarannya es teh dua, yang satu buat Mas.'],
      ['p3', 'Es tehnya gratis. Tontonan begini jarang ada.']] },
    { saat: 'malam', tunggu: 1, syarat: S => S.level >= 5 && S.kel.akur >= 50, petunjuk: 'Telepon Laras dari rumah, lalu lanjutkan bengkel sampai level 5.', isi: () => [
      ['laras', 'Pembukuannya sudah rapi. Bulan ini bengkelmu untung, Mas.'],
      ['kamu', 'Laras, ada yang mau saya bilang. Saya bukan orang kaya.'],
      ['laras', 'Saya tahu. Saya yang pegang catatannya.'],
      ['kamu', 'Tapi saya mau kerja yang benar, dan maunya sama kamu.'],
      ['laras', 'Sudah? Saya nunggu kalimat itu dari spion yang miring kemarin.'],
      ['laras', 'Saya mau. Tapi Mas harus ketemu ayah saya dulu. Ayah agak... susah sama anak motor.']] },
    { bab: ['Laras, bagian 2', 'Restu'], saat: 'malam', tunggu: 1, syarat: S => S.level >= 5 && (S.bab || 0) >= 8, petunjuk: 'Cari tahu dulu siapa D di cerita Motor Bapak. Ayah Laras ada hubungannya.', latar: 'rumah2', isi: S => [
      ['laras', 'Yah, ini Mas yang aku ceritakan. Yang punya bengkel.'],
      ['arif', 'Motor tua di depan itu, motormu?'],
      ['kamu', 'Peninggalan Bapak saya, Pak.'],
      ['arif', '...Saya pernah duduk di jok belakangnya. Malam terakhir saya bisa jalan.'],
      ['kamu', 'Bapak ini... Pak Arif? Adiknya Pak Dirman?'],
      ...(S.akhir === 'jalanan' ? [['arif', 'Dan kudengar kamu balapan di jembatan yang sama.']] : []),
      ['arif', 'Saya nggak benci bapakmu. Saya cuma nggak mau Laras tiap malam nunggu orang yang belum tentu pulang.'],
      ['arif', 'Buktikan dulu kamu bukan orang yang seperti itu. Baru kita bicara lagi.'],
      ['laras', 'Maaf ya, Mas. Ayah sebenarnya kangen naik motor. Tapi nggak pernah mau ngaku.']] },
    { saat: 'bangun', tunggu: 1, syarat: siapRoda3, petunjuk: 'Buka menu Rumah malam hari. Pak Arif kangen naik motor, dan kamu punya bengkel.', isi: () => [
      ['kamu', 'Motor matic, dua roda di belakang, rem dan gas dipindah ke tangan semua.'],
      ['p4', 'Bang, ini buat siapa? Pelanggan sultan?'],
      ['kamu', 'Lebih penting dari sultan.'],
      ['p4', 'Pasti calon mertua. Saya kencangkan bautnya dua kali kalau begitu.']] },
    { saat: 'pagi', tunggu: 1, syarat: () => true, petunjuk: 'Motor roda tiganya siap. Besok pagi Pak Arif datang.', latar: 'bengkel', motor: 'roda3', isi: () => [
      ['arif', 'Laras bilang ada yang mau kamu tunjukkan.'],
      ['kamu', 'Rodanya tiga, Pak. Semua tuasnya di tangan. Kursi rodanya bisa ikut di belakang.'],
      ['arif', '...Lima belas tahun orang kasih saya kasihan. Baru kali ini ada yang kasih saya motor.'],
      ['polisi', 'Rif. Helmnya dipakai dulu.'],
      ['arif', 'Bang Dirman? Kamu juga di sini?'],
      ['polisi', 'Saya kawal dari belakang. Pelan-pelan, keliling kampung saja.'],
      ['laras', 'Ayah ketawa, Mas. Saya sudah lupa bunyinya.'],
      ['arif', 'Hei, anak bengkel! Jangan lama-lama melamarnya. Keburu saya balapan lagi.']] },
    { bab: ['Laras, bagian 3', 'Hari Besar'], saat: 'nikah', tunggu: 1, syarat: S => S.level >= 6 && S.uang >= NIKAH[0], petunjuk: 'Siapkan uang Rp 2.000.000 dan capai level 6 untuk pernikahan.', isi: () => [] },
  ];
  // Obrolan: [jawaban, perubahan akur, balasan Laras]
  const TELEPON = [
    ['Mas lagi apa?', ['Mikirin kamu sambil nyuci karburator', 7, 'Karburatornya pasti lebih lama dipikirin.'], ['Lagi ngitung stok busi', 3, 'Romantis sekali, Mas.']],
    ['Aku masak sayur asem, tapi keasinan.', ['Kirim sini, nasinya saya banyakin', 7, 'Besok aku antar. Jangan menyesal ya.'], ['Kok bisa keasinan?', -3, 'Bisa. Mas mau coba masak sendiri?']],
    ['Motorku bunyi lagi. Kayaknya kangen bengkel.', ['Bawa ke sini, pemiliknya saya periksa juga', 7, 'Gombalnya belum lulus uji, tapi boleh.'], ['Itu baut spakbornya kendor', 4, 'Oh. Iya sih, bautnya juga.']],
    ['Hari ini capek banget, dimarahin pembeli.', ['Cerita saja, saya dengarkan', 8, 'Makasih, Mas. Sudah enakan.'], ['Saya juga capek', -2, 'Ya sudah, kita tidur saja.']],
    ['Mas masih suka balapan malam-malam?', ['Saya mau berhenti', 6, 'Aku pegang kata-katamu.'], ['Kadang-kadang', -4, 'Kadang-kadang itu berapa kali seminggu?']],
    ['Kalau bengkelnya sudah besar, Mas maunya apa?', ['Ruang tunggu yang ada sofanya, buat kamu', 7, 'Warnanya pink ya, biar cocok sama topimu.'], ['Tambah lift motor', 3, 'Aku kalah sama lift.']],
  ];
  const NGOBROL = [
    ['Mas pulang bau oli lagi.', ['Mandi dulu, habis itu peluk', 7, 'Mandinya dua kali. Sekali buat olinya.'], ['Ini parfum mahal', 4, 'Mahal dari mana, seliter lima puluh ribu.']],
    ['Uang belanja minggu ini lebih. Buat apa ya?', ['Ditabung buat kita', 7, 'Aku catat di buku, bukan di kardus.'], ['Beli knalpot baru', -3, 'Knalpotmu sudah tiga, Mas.']],
    ['Tadi Pak Haji nanya, kapan kita nambah orang di rumah.', ['Pelan-pelan, yang penting siap', 7, 'Setuju. Kamarnya dirapikan dulu.'], ['Kan ada Yoga', 3, 'Yoga makannya sudah kayak tiga orang.']],
    ['Aku capek, tapi cucian masih numpuk.', ['Saya yang nyuci, kamu duduk', 9, 'Jangan dicampur sama lap bengkel ya.'], ['Besok juga masih ada', -4, 'Iya, dan besok numpuknya dua kali.']],
    ['Ayah tadi keliling kampung tiga putaran.', ['Ban depannya besok saya cek', 7, 'Ayah pura-pura nggak senang, padahal nungguin.'], ['Wah, ngebut nggak?', 4, 'Dua puluh kilometer per jam. Katanya sudah ngebut.']],
    ['Menurut Mas, masakanku gimana?', ['Enak, saya nambah', 7, 'Bohongnya halus. Aku terima.'], ['Garamnya kurang sedikit', 1, 'Garamnya di sana, tangannya di situ.']],
    ['Bengkel makin ramai. Mas nggak lupa istirahat kan?', ['Minggu kita jalan-jalan berdua', 8, 'Aku yang pilih tempatnya. Jangan toko onderdil.'], ['Nanti kalau sudah sepi', -3, 'Bengkelmu nggak pernah sepi, Mas.']],
    ['Mas ingat nggak, dulu motorku kenapa?', ['Bensinnya habis', 6, 'Sebenarnya aku tahu kok. Jangan bilang siapa-siapa.'], ['Spionnya miring', 6, 'Itu alasan yang kedua. Ingatanmu bagus juga.']],
  ];
  // Obrolan sambil duduk di depan minimarket.
  const KENCAN = [
    ['Mas, kalau sudah tua nanti kita masih duduk begini nggak?', ['Masih, kursinya saya bawa sendiri', 8, 'Bawa dua. Punggungku nggak kuat berdiri.'], ['Minimarketnya masih ada nggak ya', 3, 'Yang kutanya bukan minimarketnya, Mas.']],
    ['Kenapa Mas suka banget sama motor?', ['Karena motor yang bawa kamu ke bengkel saya', 8, 'Padahal waktu itu cuma habis bensin.'], ['Suaranya enak', 3, 'Aku juga bisa berisik, lho.']],
    ['Itu kucing dari tadi ngelihatin rotimu.', ['Kasih separuh, dia juga malam mingguan', 7, 'Mas baik ya, kalau lapar juga masih mau berbagi.'], ['Jangan dilihat, nanti minta', -2, 'Kucingnya dengar, Mas.']],
    ['Tadi boncengannya gemetar. Mas grogi?', ['Grogi, yang dibawa mahal', 8, 'Hati-hati, barang pecah belah.'], ['Itu ban belakangnya kurang angin', 3, 'Mekanik. Selalu ada jawabannya.']],
    ['Kalau hujan sekarang, kita gimana?', ['Tunggu di sini, saya nggak buru-buru', 7, 'Aku juga. Semoga hujannya lama.'], ['Terobos saja', -2, 'Helmku nggak ada kacanya, Mas.']],
  ];
  const MAKAN = ['Tempe goreng, sambal, sama cerita soal pelanggan tadi siang.', 'Laras masak soto. Kuahnya habis duluan.', 'Makan malam berdua. TV-nya kalah seru.', 'Sayur asem, kali ini garamnya pas.', 'Nasi goreng sisa kemarin, rasanya malah lebih enak.'];
  const batas = S => S.kel.akur = Math.max(0, Math.min(100, S.kel.akur)), ubah = (S, n) => { S.kel.akur += n; batas(S); };
  const kenal = S => (S.kel?.bab || 0) >= 2, pacar = S => (S.kel?.bab || 0) >= 4, nikah = S => !!S.kel?.nikah, sabar = S => nikah(S) && S.kel.akur >= 70 ? 1.1 : 1;
  // Dipanggil tiap malam selesai. balapan = ikut balapan liar malam itu.
  function tutupMalam(S, balapan) { const k = S.kel; if (balapan) { k.bersih = 0; if (pacar(S)) ubah(S, -12); } else { k.bersih++; if (pacar(S) && k.malam !== S.hari && k.makan !== S.hari) ubah(S, -3); } }
  akar.KELUARGA = { baru, RUMAH, PERABOT, LANGKAH, TELEPON, NGOBROL, KENCAN, MAKAN, AKUR_RESTU, HARI_BERSIH, NIKAH, biayaRoda3, siapRoda3, ubah, kenal, pacar, nikah, sabar, tutupMalam };
  if (typeof module !== 'undefined') module.exports = akar.KELUARGA;
})(typeof window !== 'undefined' ? window : globalThis);
