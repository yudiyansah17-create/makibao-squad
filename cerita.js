// Naskah cerita "Motor Bapak". Langkahnya berurutan; S.bab = nomor langkah berikutnya.
// saat: kapan dimainkan. pagi = sebelum bengkel buka, malam = di garasi, sore = mendatangi tempat, kerja = selesai kerja di tempat itu, juara = menang kontes, pilih = percabangan akhir.
// isi: [siapa, kalimat, foto] ; foto 'sobek' / 'utuh' menampilkan foto Bapak, '' menutupnya. gabung = anggota squad baru.
(function (akar) {
  const TOKOH = { kamu: 'Kamu', p1: 'Dimas', p3: 'Mbak Rini', p4: 'Yoga', polisi: 'Pak Dirman', rival: 'Bos Reno', laras: 'Laras', arif: 'Pak Arif' };
  const SQUAD = {
    rini: { orang: 'p3', nama: 'Mbak Rini', guna: 'Kopi gratis: pelanggan 15% lebih sabar' },
    yoga: { orang: 'p4', nama: 'Yoga', guna: 'Bantu di bengkel: motor 30% lebih cepat beres' },
    dimas: { orang: 'p1', nama: 'Dimas', guna: 'Harga teman: ongkir kurir 30% lebih murah' },
    reno: { orang: 'rival', nama: 'Reno', guna: 'Bawa pelanggan kaya: ongkos naik 10%' },
    laras: { orang: 'laras', nama: 'Laras', guna: 'Jaga kasir: ongkos naik 5%, dua pelanggan sehari batal pergi' },
  };
  const LANGKAH = [
    { bab: ['Bab 1', 'Motor Bapak'], saat: 'malam', syarat: S => S.hari >= 2, petunjuk: 'Ada yang aneh dengan jok motor tua itu.', isi: [
      ['kamu', 'Jok motor Bapak ini dari dulu susah dibuka. Paksa sedikit...'],
      ['kamu', 'Lho, ada foto!', 'sobek'],
      ['kamu', 'Ini Bapak, masih kurus. Rambutnya masih banyak.'],
      ['kamu', 'Yang di sebelahnya siapa? Kok wajahnya disobek?'],
      ['kamu', 'Di belakangnya ada tulisan: "Makibao Squad, jangan pernah berhenti."'],
      ['kamu', 'Padahal Bapak berhenti. Dan nggak pernah mau cerita kenapa.', '']] },
    { saat: 'sore', tempat: 'warung', syarat: S => S.hari >= 3, petunjuk: 'Mbak Rini mengenali motor Bapak. Datangi warungnya.', isi: [
      ['p3', 'Motor merah di bengkelmu itu... masih hidup?'],
      ['kamu', 'Mbak kenal motor Bapak?'],
      ['p3', 'Siapa yang nggak kenal. Dulu tiap malam parkir di depan warung ibu saya.'],
      ['kamu', 'Sama siapa, Mbak? Di fotonya ada orang lain.'],
      ['p3', 'Panjang ceritanya, dan warung lagi ramai. Bantu dulu, layani empat pembeli sampai puas.']] },
    { saat: 'kerja', tempat: 'warung', target: 4, satuan: 'pembeli', petunjuk: 'Jaga warung dan puaskan 4 pembeli.', gabung: 'rini', isi: [
      ['p3', 'Kerjamu rapi. Persis bapakmu.'],
      ['p3', 'Dulu mereka bertiga: bapakmu, temannya, dan adik temannya yang paling bontot. Namanya Makibao Squad.'],
      ['kamu', 'Saya kasih nama bengkel cuma nyontek stiker di tangkinya, Mbak.'],
      ['p3', 'Nah, sekarang kamu tahu itu bukan sekadar stiker.'],
      ['p3', 'Mulai besok saya kirim kopi buat pelangganmu, biar betah nunggu. Anggap saya ikut squad.']] },
    { bab: ['Bab 2', 'Huruf di Rangka'], saat: 'sore', tempat: 'cuci', syarat: S => S.piala >= 1, petunjuk: 'Yoga menunggu di tempat cuci motor.', isi: [
      ['p4', 'Bang, selamat juaranya! Saya nonton sampai lupa matiin keran.'],
      ['p4', 'Saya pengin belajar mesin. Bosan nyuci motor orang terus.'],
      ['kamu', 'Mekanik itu harus telaten. Buktikan dulu.'],
      ['p4', 'Kita cuci bareng, Bang. Tiga motor sampai kinclong!']] },
    { saat: 'kerja', tempat: 'cuci', target: 3, satuan: 'motor', petunjuk: 'Cuci 3 motor sampai kinclong bersama Yoga.', gabung: 'yoga', isi: [
      ['p4', 'Beres semua! Jari saya sampai keriput.'],
      ['kamu', 'Besok masuk bengkel. Bawa baju ganti, yang putih nggak akan selamat.'],
      ['p4', 'Siap! Eh, Bang, tadi waktu nyuci motor Abang saya nemu ukiran di rangkanya. Huruf B sama D.'],
      ['kamu', 'B itu Bapak. Terus D... siapa?']] },
    { bab: ['Bab 3', 'Paket yang Tersesat'], saat: 'sore', tempat: 'kurir', syarat: S => S.piala >= 2, petunjuk: 'Dimas menemukan paket tua untukmu di ekspedisi.', isi: [
      ['p1', 'Bang! Saya beres-beres gudang, ketemu paket lima belas tahun lalu. Alamatnya bengkel Abang.'],
      ['kamu', 'Lima belas tahun? Itu paket atau fosil?'],
      ['p1', 'Kata bos baru boleh diambil kalau kiriman hari ini jalan. Tujuh alamat, Bang. Bantu saya ya.']] },
    { saat: 'kerja', tempat: 'kurir', target: 7, satuan: 'paket', petunjuk: 'Antar 7 paket untuk Dimas.', gabung: 'dimas', isi: [
      ['p1', 'Mantap! Nih, paket fosilnya. Sudah sah milik Abang.'],
      ['kamu', 'Isinya surat. "Maaf, ini salah saya. Adik saya tidak akan bisa naik motor lagi. Jangan cari saya. D."'],
      ['kamu', 'Jadi D itu temannya Bapak. Yang wajahnya disobek.'],
      ['p1', 'Waduh, suratnya telat lima belas tahun. Saya malu mewakili ekspedisi.'],
      ['p1', 'Mulai sekarang kiriman bengkel Abang saya dahulukan. Harga teman!']] },
    { saat: 'pagi', syarat: S => S.piala >= 2 && !S.tahan, petunjuk: 'Siapa sebenarnya D? Jawabannya mungkin datang sendiri ke bengkel.', motor: true, isi: [
      ['polisi', 'Pagi. Aki saya soak lagi, tolong dicek.'],
      ['polisi', '...Itu motor siapa?'],
      ['kamu', 'Motor Bapak saya, Pak. Kenapa?'],
      ['polisi', 'Huruf D di rangkanya itu. Saya sendiri yang mengukir.'],
      ['kamu', 'Jadi yang wajahnya disobek ini... Pak Dirman?', 'sobek'],
      ['polisi', 'Saya juga yang menyobeknya.'],
      ['polisi', 'Malam itu kami balapan. Adik saya, Arif, ikut di belakang. Jatuh di jembatan. Kakinya tidak pernah pulih.', ''],
      ['polisi', 'Bapakmu berhenti total. Saya jadi polisi, supaya tidak ada Arif yang lain.'],
      ['polisi', 'Makanya kalau ada balapan liar, saya yang paling cepat datang.']] },
    { bab: ['Bab 4', 'Malam Sebelum Nasional'], saat: 'pilih', syarat: S => S.piala >= 3 && S.hari % 5 === 4 && !S.tahan, petunjuk: 'Bersiap untuk Kontes Nasional. Malam sebelumnya, Reno akan datang.',
      isi: [
        ['rival', 'Besok nasional. Tapi orang masih bilang Makibao cuma jago pajangan.'],
        ['rival', 'Malam ini, di jembatan. Satu balapan. Yang menang raja jalanan.'],
        ['kamu', 'Jembatan itu... tempat Arif jatuh.']],
      ulang: [
        ['rival', 'Tangan saya sudah sembuh. Besok nasional lagi, dan jembatannya masih di sana.'],
        ['kamu', 'Jembatan itu lagi...']],
      tolak: [
        ['kamu', 'Nggak, Ren. Di jembatan itu ada orang yang berhenti berjalan gara-gara balapan begini.'],
        ['rival', '...Pak Arif? Tetangga saya yang pakai kursi roda itu?'],
        ['rival', 'Dia nggak pernah mau cerita. Saya kira cuma kecelakaan biasa.'],
        ['rival', 'Ya sudah. Besok kita adu di panggung. Yang benar.']],
      terima: [
        ['rival', 'Aduh... tangan saya. Kayaknya patah.'],
        ['polisi', 'Jembatan yang sama. Jam yang sama.'],
        ['polisi', 'Saya kira kamu berbeda dari kami dulu.'],
        ['kamu', 'Fotonya tetap sobek. Dan sekarang saya mengerti kenapa.', 'sobek']] },
    { saat: 'juara', petunjuk: 'Menangkan Kontes Nasional, di panggung yang benar.', gabung: 'reno', isi: [
      ['polisi', 'Sejak malam itu saya tidak pernah datang ke kontes lagi. Hari ini saya datang.'],
      ['polisi', 'Ini. Lima belas tahun saya simpan di dompet.', 'utuh'],
      ['kamu', 'Potongan fotonya... pas, Pak.'],
      ['polisi', 'Bapakmu pasti bangga. Bukan karena pialanya, tapi karena kamu berani bilang tidak.'],
      ['rival', 'Ehem. Squad-nya masih buka lowongan? Saya bisa bawa pelanggan kaya.', ''],
      ['kamu', 'Syaratnya satu. Balapannya di sirkuit.'],
      ['polisi', 'Nah, itu baru saya yang jaga garis finisnya.']] },
  ];
  akar.CERITA = { TOKOH, SQUAD, LANGKAH };
  if (typeof module !== 'undefined') module.exports = akar.CERITA;
})(typeof window !== 'undefined' ? window : globalThis);
