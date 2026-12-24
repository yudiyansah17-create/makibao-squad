// Ngobrol dengan warga saat papasan sore hari. Isinya mengikuti keadaan: motormu, juri kontes, gosip lawan, masalah yang sedang jalan, hasil rakitan.
// Topik: [id, siapa (null = warga mana saja), syarat, baris(S, w), pilihan]. pilihan = [teks, balasan, akibat].
(function (akar) {
  const L = akar.L || require('./logika.js'), WARGA = ['p2', 'p5', 'p6', 'p7', 'p8'], m = S => S.motor, mas = S => S.mas || {}, nama = n => S => { S.nama = L.jepit(S.nama + n, 0, 100); }, jauh = S => L.total(L.nilai(S.motor)) >= 250, karya = S => S.rakit?.karya?.[0];
  const juri = S => L.KRITERIA[S.kontes.selera].toLowerCase(), tahu = S => { S.tahu = true; }, pesan = S => { if (S.rakit) S.rakit.jeda = S.hari; else S.rakit = { jeda: S.hari, ke: Math.random() * 10 | 0, karya: [] }; };
  const TOPIK = [
    // motormu
    ['kusam', null, S => m(S).cat === 'kusam', (S, w) => [[w, 'Motormu warnanya antik ya. Itu dicat atau dijemur?'], ['kamu', 'Dua-duanya, bergantian.']]],
    ['neon', null, S => m(S).kolong !== 'std', (S, w) => [[w, 'Semalam aspal depan rumah saya nyala. Saya kira UFO.'], ['kamu', 'Itu saya, pulang beli nasi goreng.'], [w, 'Oh. Lebih cepat dari UFO sih.']]],
    ['knalpot', ['p2', 'p5', 'p7'], S => m(S).knalpot !== 'std', (S, w) => [[w, 'Knalpotmu itu, tiap lewat ayam saya ikut berkokok.'], ['kamu', 'Berarti nadanya sudah pas.']], [['Janji lewat pelan-pelan', [['@', 'Nah, gitu dong. Ayam saya juga butuh tidur.']], nama(1)], ['Ayamnya bakat, itu', [['@', 'Sudah tiga kali audisi. Belum lolos.']]]]],
    ['ceper', null, S => m(S).shock === 'ceper', (S, w) => [[w, 'Motormu rendah sekali. Kalau ada semut lewat bagaimana?'], ['kamu', 'Semutnya saya kasih jalan duluan.']]],
    ['emas', ['p6', 'p8', 'p7'], S => ['emas', 'pemas'].includes(m(S).velg), (S, w) => [[w, 'Itu velgnya emas beneran?'], ['kamu', 'Kalau emas beneran, saya nggak buka bengkel.'], [w, 'Kalau emas beneran, saya sudah bawa kunci roda.']]],
    ['batik', null, S => m(S).stiker === 'kawung', (S, w) => [[w, 'Motormu pakai batik. Mau kondangan?'], ['kamu', 'Jaga-jaga. Siapa tahu diundang.']]],
    ['cakep', null, jauh, (S, w) => [[w, 'Kemarin saya berdiri sepuluh menit lihat motormu.'], ['kamu', 'Suka ya?'], [w, 'Itu juga. Tapi sebenarnya saya nunggu angkot.']], [['Mau saya fotokan?', [['@', 'Boleh! Saya kirim ke grup keluarga, biar mereka tahu saya sukses.']], nama(1)], ['Angkotnya datang?', [['@', 'Datang. Sopirnya ikut lihat motormu juga.']]]]],
    // juri dan kontes
    ['juri', ['p5', 'p7', 'p8', 'p2'], S => !S.tahu && S.hari > 3, (S, w) => [[w, 'Saya duduk sebelah juri kontes waktu potong rambut.'], [w, 'Dia cerita terus soal motor. Tukang cukurnya sampai salah potong.']], [['Dia sukanya apa?', S => [['@', `${L.KRITERIA[S.kontes.selera]}! Dia bilang begitu tiga kali.`], ['kamu', 'Potongannya jadi bagaimana?'], ['@', 'Sekarang dia pakai topi.']], tahu], ['Kasihan tukang cukurnya', [['@', 'Dia sekarang pindah jadi tukang kebun.']]]]],
    ['jurilagi', null, S => S.tahu, (S, w) => [[w, `Katanya juri kontes suka ${juri(S)}. Benar nggak?`], ['kamu', 'Dengar dari siapa?'], [w, 'Dari yang dengar dari kamu.']]],
    ['piala', null, S => S.piala > 0, (S, w) => [[w, `Pialamu sudah ${S.piala}. Dipakai buat apa?`], ['kamu', 'Dipajang.'], [w, 'Kalau saya buat wadah kerupuk. Pas soalnya.']]],
    // gosip
    ['reno', WARGA, S => !S.tim?.reno, (S, w) => [[w, 'Bos Reno tadi pagi memoles motornya sambil ngomong sendiri.'], ['kamu', 'Ngomong apa?'], [w, '"Kamu lebih ganteng dari dia." Saya nggak tahu "dia" itu siapa.'], ['kamu', 'Saya tahu.']]],
    ['reno2', WARGA, S => S.menangBalap > 0, (S, w) => [[w, 'Sejak kamu menang, Reno latihan tiap malam.'], ['kamu', 'Latihan balapan?'], [w, 'Latihan alasan. Kemarin alasannya angin.']]],
    ['mira', ['p5', 'p7'], () => true, (S, w) => [[w, 'Mira Jarum itu penjahit apa pembalap?'], ['kamu', 'Dua-duanya.'], [w, 'Pantas. Celana saya selesai dalam empat detik.']]],
    ['lilis', ['p5', 'p2', 'p8'], S => S.level >= 5, (S, w) => [[w, 'Tante Lilis menyalip saya tadi. Belanjaannya nggak goyang sedikit pun.'], ['kamu', 'Telurnya?'], [w, 'Utuh. Malah kelihatannya santai.']]],
    // masalah yang sedang jalan
    ['harga', WARGA, S => !!mas(S).harga, (S, w) => [[w, `Bengkel ${mas(S).harga.siapa} lagi murah. Tetangga saya ke sana.`], ['kamu', 'Kok nggak ikut ke sana?'], [w, 'Antreannya panjang. Tetangga saya dari kemarin belum pulang.']], [['Di sini nggak pakai antre', [['@', 'Besok saya mampir. Saya bilangin yang lain juga.']], nama(2)], ['Titip salam buat tetangganya', [['@', 'Kalau dia pulang, saya sampaikan.']]]]],
    ['yoga', null, S => !!mas(S).yogaCerita, (S, w) => [[w, 'Saya lihat Yoga di bengkel terminal. Pakai seragam, rapi.'], ['kamu', 'Dia servis apa?'], [w, 'Servis tamu. Bawa nampan.']]],
    ['dendam', null, S => !!mas(S).dendam, (S, w) => [[w, 'Fotomu yang kalah itu... sudutnya bagus lho.'], ['kamu', 'Terima kasih?'], [w, 'Cahayanya juga dapat. Sayang isinya kamu.']], [['Lihat saja nanti malam', [['@', 'Saya bawa kursi. Yang dua dudukan.']], nama(1)], ['Minta satu, buat di rumah', [['@', 'Saya punya tiga. Ukuran dompet.']]]]],
    ['laras', ['p5', 'p7'], S => !!mas(S).laras, (S, w) => [[w, 'Laras tadi belanja. Beli cabai dua kilo, mukanya datar.'], ['kamu', 'Dua kilo?'], [w, 'Saran saya, jangan makan malam di rumah dulu.']]],
    // rakitan
    ['karya', null, S => !!karya(S), (S, w) => [[w, 'Motor yang kamu rakit kemarin lewat depan rumah saya. Lima kali.'], ['kamu', 'Pemiliknya senang berarti.'], [w, 'Senang. Bensinnya yang nggak.']]],
    ['rakit', ['p5', 'p6', 'p7', 'p8', 'p2'], S => S.level >= 2 && !S.rakit?.akt && !S.rakit?.kontes && S.hari % L.ATUR.kontesTiap !== 0, (S, w) => [[w, 'Ada kenalan saya mau motornya dirakit. Orangnya bawel, tapi bayar.'], ['kamu', 'Bawelnya seberapa?'], [w, 'Dia pernah mengembalikan air putih. Kurang putih katanya.']], [['Suruh datang malam ini', [['@', 'Siap. Siapkan sabarnya dari sekarang.']], pesan], ['Jangan dulu, saya capek', [['@', 'Bijak. Saya bilang bengkelnya kebanjiran.']]]]],
    // orang tertentu
    ['haji', ['p2'], () => true, () => [['p2', 'Bapakmu dulu pernah benerin motor saya pakai karet gelang.'], ['kamu', 'Awet?'], ['p2', 'Dua belas tahun. Motornya sudah saya jual, karetnya masih saya simpan.']], [['Boleh saya lihat karetnya?', [['p2', 'Boleh. Hari Jumat. Selain Jumat dia istirahat.']]], ['Bapak nggak pernah cerita', [['p2', 'Memang begitu orangnya. Yang hebat-hebat malah diam.']], nama(1)]]],
    ['haji2', ['p2'], () => true, () => [['p2', 'Kunci motor saya hilang lagi.'], ['kamu', 'Yang di tangan Bapak itu apa?'], ['p2', 'Ini kunci yang ketemu waktu nyari kunci yang kemarin.']]],
    ['tini', ['p5'], () => true, () => [['p5', 'Dapat arisan bulan ini saya mau beli ban.'], ['kamu', 'Bulan lalu juga bilang begitu, Bu.'], ['p5', 'Bulan lalu dapatnya panci.']]],
    ['kevin', ['p6'], () => true, () => [['p6', 'Bang, videoku di bengkel Abang sudah ditonton empat puluh kali!'], ['kamu', 'Wah, ramai.'], ['p6', 'Tiga puluh delapannya aku. Tapi dua orang itu setia, Bang.']], [['Saya tonton juga nanti', [['p6', 'Jadi tiga puluh... eh, empat puluh satu!']], nama(1)], ['Dua orang itu siapa?', [['p6', 'Mama. Sama mama pakai HP papa.']]]]],
    ['sari', ['p7'], () => true, () => [['p7', 'Tadi motor saya mogok, terus saya marahin. Eh, nyala.'], ['kamu', 'Dimarahin bagaimana?'], ['p7', 'Saya bilang mau saya tukar kulkas.']]],
    ['made', ['p8'], () => true, () => [['p8', 'Saya jalan kaki sekarang. Dokter yang suruh.'], ['kamu', 'Bagus, Pak. Setiap hari?'], ['p8', 'Dari parkiran ke warung. Dua kali.']]],
    // polisi dan Reno
    ['polisi1', ['polisi'], S => S.waspada >= 25, () => [['polisi', 'Semalam ada laporan suara motor kencang. Kamu dengar?'], ['kamu', 'Dengar, Pak. Kencang sekali.'], ['polisi', 'Kamu dengarnya dari mana?']], [['Dari atas motor, Pak. Maaf', [['polisi', '...Jujur juga kamu. Sekali ini saya anggap angin.']], S => { S.waspada = Math.max(0, S.waspada - 8); }], ['Dari kamar, sambil tidur', [['polisi', 'Tidurmu pakai helm ya? Rambutmu masih penyok.']], S => { S.waspada = Math.min(100, S.waspada + 4); }]]],
    ['polisi2', ['polisi'], S => S.waspada < 25, () => [['polisi', 'Sore. Sepi ya hari ini.'], ['kamu', 'Alhamdulillah aman, Pak.'], ['polisi', 'Saya sampai menilang kucing. Parkirnya di tengah jalan.']]],
    ['polisi3', ['polisi'], () => true, () => [['polisi', 'Motor dinas saya bunyinya aneh. Dibawa ke bengkelmu, boleh?'], ['kamu', 'Boleh, Pak. Bunyinya bagaimana?'], ['polisi', 'Wiu wiu wiu.'], ['kamu', 'Itu memang tugasnya, Pak.']]],
    ['rival1', ['rival'], S => !S.tim?.reno, () => [['rival', 'Jalan kaki? Motormu akhirnya menyerah?'], ['kamu', 'Lagi istirahat. Capek nyalip kamu.']], [['Balapan jalan kaki, yuk', [['rival', 'Ogah. Sepatu saya cuma buat difoto.']], nama(1)], ['Rambutmu bagus hari ini', [['rival', '...Makasih. Eh, jangan baik-baik begitu. Saya bingung.']]]]],
    ['rival2', ['rival'], S => !!S.tim?.reno, () => [['rival', 'Saya sekarang bagian dari squad. Tapi jangan bilang siapa-siapa.'], ['kamu', 'Kamu pakai kausnya.'], ['rival', 'Ini penyamaran.']]],
    ['rival3', ['rival'], () => true, S => [['rival', 'Tadi ada yang manggil saya "temannya anak {bengkel}".'], ['kamu', 'Terus?'], ['rival', 'Saya nengok. Itu bagian yang bikin saya kesal.']]],
  ];
  const cari = id => TOPIK.find(t => t[0] === id);
  // Yang bersyarat (sedang terjadi) lebih menarik daripada obrolan umum, jadi peluangnya lebih besar.
  const HANGAT = ['harga', 'yoga', 'dendam', 'laras', 'juri', 'rakit', 'karya'];
  function pilih(S, w, rnd = Math.random) {
    const u = akar.UTANG?.temu(S, w); if (u) return u; const lalu = S.obrol ||= [], a = TOPIK.filter(t => (t[1] || WARGA).includes(w) && t[2](S)); let b = a.filter(t => !lalu.includes(t[0])); if (!b.length) { b = [...a].sort((x, y) => lalu.indexOf(y[0]) - lalu.indexOf(x[0])).slice(0, 1); }
    const c = b.flatMap(t => HANGAT.includes(t[0]) ? [t, t, t] : [t]), t = c[rnd() * c.length | 0]; if (!t) return null; S.obrol = [t[0], ...lalu.filter(x => x !== t[0])].slice(0, 14); return t;
  }
  const isi = (b, S, w) => (typeof b === 'function' ? b(S, w) : b).map(([o, t]) => [o === '@' ? w : o, t]);
  akar.NGOBROL = { TOPIK, WARGA, cari, pilih, isi }; if (typeof module !== 'undefined') module.exports = akar.NGOBROL;
})(typeof window !== 'undefined' ? window : globalThis);
