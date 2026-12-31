export type SahabatCategory =
  | 'Khulafaur Rasyidin'
  | 'Dijamin Surga'
  | 'Sahabiyah Mulia'
  | 'Teladan & Panglima';

export interface HaditsTerkait {
  arab: string;
  latin: string;
  arti: string;
  perawi: string;
}

export interface KisahSahabatItem {
  id: number;
  nama: string;
  namaArab: string;
  gelar: string;
  kategori: SahabatCategory;
  asalKabilah: string;
  keistimewaan: string[];
  haditsTerkait: HaditsTerkait;
  hikmah: string[];
  halamanCerita: string[];
}

export const SAHABAT_CATEGORY_META: {
  id: SahabatCategory;
  label: string;
  bg: string;
  border: string;
  text: string;
}[] = [
  {
    id: 'Khulafaur Rasyidin',
    label: 'Khulafaur Rasyidin',
    bg: '#FEF3C7',
    border: '#E5CA6A',
    text: '#92400E',
  },
  {
    id: 'Dijamin Surga',
    label: 'Dijamin Surga',
    bg: '#E3EFEA',
    border: '#93C499',
    text: '#1F6352',
  },
  {
    id: 'Sahabiyah Mulia',
    label: 'Sahabiyah Mulia',
    bg: '#FCE7F3',
    border: '#F9A8D4',
    text: '#9D174D',
  },
  {
    id: 'Teladan & Panglima',
    label: 'Teladan & Panglima',
    bg: '#DBEAFE',
    border: '#93C5FD',
    text: '#1E40AF',
  },
];

export const KISAH_20_SAHABAT: KisahSahabatItem[] = [
  // ---------- KHULAFAUR RASYIDIN (4) ----------
  {
    id: 1,
    nama: 'Abu Bakar Ash-Shiddiq RA',
    namaArab: 'أَبُو بَكْرٍ الصِّدِّيقُ',
    gelar: 'Ash-Shiddiq — Khalifah Pertama & Sahabat Gua Tsur',
    kategori: 'Khulafaur Rasyidin',
    asalKabilah: 'Quraisy (Bani Taim) · Sahabat Karib Rasulullah SAW',
    keistimewaan: [
      'Laki-laki dewasa pertama yang beriman kepada Rasulullah SAW tanpa ragu sedikit pun.',
      'Mendampingi Rasulullah SAW berhijrah dan berlindung di Gua Tsur saat dikejar kaum Quraisy.',
      'Menginfakkan hampir seluruh hartanya untuk dakwah serta membebaskan para budak seperti Bilal bin Rabah.',
    ],
    haditsTerkait: {
      arab: 'لَوْ كُنْتُ مُتَّخِذًا خَلِيلًا غَيْرَ رَبِّي لَاتَّخَذْتُ أَبَا بَكْرٍ خَلِيلًا',
      latin: 'Lau kuntu muttakhidzan khaliilan ghaira rabbii lattakhadztu Abaa Bakrin khaliilaa.',
      arti: 'Seandainya aku boleh mengambil kekasih (khalil) selain Tuhanku, niscaya aku akan menjadikan Abu Bakar sebagai kekasihku.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Keyakinan yang tulus membuat kita membenarkan kebenaran tanpa menunggu bukti duniawi.',
      'Persahabatan sejati selalu hadir menemani dalam suka maupun ujian terberat.',
      'Kedermawanan yang ikhlas akan mengabadikan amal meski harta telah habis dibelanjakan.',
    ],
    halamanCerita: [
      'Abu Bakar Ash-Shiddiq RA memiliki nama asli Abdullah bin Abi Quhafah. Sejak masa jahiliyah beliau sudah dikenal jujur, bijaksana, dermawan, dan tidak pernah menyembah berhala. Ketika Rasulullah SAW menyampaikan wahyu pertama, Abu Bakar langsung beriman tanpa ragu sedikit pun.',
      'Gelar "Ash-Shiddiq" (yang sangat membenarkan) melekat padanya setelah peristiwa Isra’ dan Mi’raj. Ketika banyak orang mencemooh berita perjalanan satu malam dari Makkah ke Baitul Maqdis, Abu Bakar dengan tenang berkata: "Jika memang Muhammad yang mengatakannya, maka itu pasti benar!"',
      'Pengorbanan terbesarnya tampak saat hijrah ke Madinah. Beliau menemani Nabi bersembunyi di Gua Tsur meski kakinya digigit hewan berbisa demi menjaga ketenangan Rasulullah SAW yang tertidur di pangkuannya. Setelah Rasulullah wafat, beliau terpilih sebagai Khalifah Pertama dan berhasil menjaga persatuan umat serta memprakarsai pengumpulan lembaran Al-Qur’an.',
    ],
  },
  {
    id: 2,
    nama: 'Umar bin Khattab RA',
    namaArab: 'عُمَرُ بْنُ الْخَطَّابِ',
    gelar: 'Al-Faruq — Pemisah Kebenaran & Kebatilan',
    kategori: 'Khulafaur Rasyidin',
    asalKabilah: 'Quraisy (Bani Adi) · Khalifah Kedua',
    keistimewaan: [
      'Masuk Islamnya menjadi penguat barisan dakwah sehingga kaum muslimin berani sholat terang-terangan di Ka’bah.',
      'Memimpin dengan keadilan luar biasa, meronda malam hari demi memastikan tiada rakyat yang kelaparan.',
      'Menetapkan kalender Hijriyah dan memperluas wilayah dakwah Islam hingga Persia, Syam, dan Mesir.',
    ],
    haditsTerkait: {
      arab: 'إِنَّ اللَّهَ جَعَلَ الْحَقَّ عَلَى لِسَانِ عُمَرَ وَقَلْبِهِ',
      latin: 'Innallaaha ja‘alal haqqa ‘alaa lisaani ‘Umara wa qalbih.',
      arti: 'Sesungguhnya Allah telah menjadikan kebenaran pada lisan dan hati Umar.',
      perawi: 'HR. Tirmidzi & Ahmad',
    },
    hikmah: [
      'Ketegasan yang dibalut kasih sayang melahirkan keadilan yang menenteramkan umat.',
      'Pemimpin sejati justru paling takut jika ada rakyatnya yang hidup menderita.',
      'Hidayah Allah mampu mengubah penentang paling keras menjadi pembela Islam paling kokoh.',
    ],
    halamanCerita: [
      'Umar bin Khattab RA awalnya merupakan sosok yang sangat disegani dan keras menentang dakwah Islam. Namun suatu hari hatinya luluh ketika mendengar lantunan Surah Thaha dari rumah adiknya, Fatimah binti Khattab. Seketika beliau berjalan mantap menuju Rumah Arqam untuk bersyahadat di hadapan Rasulullah SAW.',
      'Sejak hari itu, kaum muslimin yang sebelumnya beribadah sembunyi-sembunyi berani keluar dan sholat berjamaah di sekitar Ka’bah. Beliau digelari "Al-Faruq" karena ketegasannya membedakan yang hak dan yang batil.',
      'Ketika menjabat Khalifah Kedua, Umar tetap hidup sangat sederhana dengan pakaian bertambal. Setiap malam beliau berjalan menyusuri pinggiran Madinah memeriksa kondisi rakyatnya; pernah suatu malam beliau sendiri memikul sekarung gandum dan memasakkannya untuk sebuah keluarga miskin yang kelaparan.',
    ],
  },
  {
    id: 3,
    nama: 'Utsman bin Affan RA',
    namaArab: 'عُثْمَانُ بْنُ عَفَّانَ',
    gelar: 'Dzun Nurain — Pemilik Dua Cahaya & Sumur Raumah',
    kategori: 'Khulafaur Rasyidin',
    asalKabilah: 'Quraisy (Bani Umayyah) · Khalifah Ketiga',
    keistimewaan: [
      'Menikahi dua putri Rasulullah SAW (Ruqayyah lalu Ummu Kultsum) sehingga digelari Dzun Nurain.',
      'Membeli Sumur Raumah seharga ribuan dirham lalu mewakafkannya gratis bagi seluruh warga Madinah.',
      'Membukukan Al-Qur’an dalam Mushaf Utsmani yang menyatukan bacaan umat Islam di seluruh dunia.',
    ],
    haditsTerkait: {
      arab: 'أَلَا أَسْتَحِي مِنْ رَجُلٍ تَسْتَحِي مِنْهُ الْمَلَائِكَةُ',
      latin: 'Alaa astahii min rajulin tastahii minhul malaa’ikah.',
      arti: 'Tidakkah aku merasa malu terhadap seorang laki-laki yang para malaikat saja merasa malu kepadanya?',
      perawi: 'HR. Muslim',
    },
    hikmah: [
      'Kekayaan adalah titipan untuk menolong sesama melalui sedekah dan wakaf abadi.',
      'Rasa malu berbuat dosa adalah perhiasan akhlak paling indah seorang mukmin.',
      'Kesabaran dan menjaga persatuan umat lebih utama daripada mempertahankan kekuasaan pribadi.',
    ],
    halamanCerita: [
      'Utsman bin Affan RA dikenal sebagai saudagar besar yang sangat lembut, pemalu, dan dermawan. Ketika kaum muslimin kesulitan air minum setibanya di Madinah karena satu-satunya sumur jernih dikuasai dan dijual mahal, Utsman segera membelinya dan menyerahkannya sebagai wakaf abadi bagi umat.',
      'Menjelang Perang Tabuk (Pasukan Kesulitan), Utsman menyumbangkan ratusan unta lengkap dengan muatannya dan ribuan dinar emas. Rasulullah SAW begitu gembira hingga bersabda bahwa tiada lagi yang membahayakan Utsman setelah apa yang ia lakukan hari itu.',
      'Pada masa kekhalifahannya, wilayah Islam telah meluas lintas benua. Demi menjaga kemurnian Al-Qur’an agar tidak timbul perselisihan logat, Utsman membentuk tim penulis yang dipimpin Zaid bin Tsabit untuk menyalin Mushaf standar—jasa terbesar yang manfaatnya terus kita rasakan hingga hari ini.',
    ],
  },
  {
    id: 4,
    nama: 'Ali bin Abi Thalib RA',
    namaArab: 'عَلِيُّ بْنُ أَبِي طَالِبٍ',
    gelar: 'Babu Madinatil Ilmi — Gerbang Ilmu & Ksatria Islam',
    kategori: 'Khulafaur Rasyidin',
    asalKabilah: 'Quraisy (Bani Hasyim) · Sepupu & Menantu Nabi',
    keistimewaan: [
      'Golongan anak-anak pertama yang masuk Islam dan tumbuh langsung dalam asuhan Rasulullah SAW.',
      'Berani menggantikan tidur di tempat tidur Nabi pada malam hijrah yang penuh ancaman pembunuhan.',
      'Terkenal dengan kedalaman ilmu fiqih, hikmah, kefasihan sastra, dan keberanian luar biasa di medan perang.',
    ],
    haditsTerkait: {
      arab: 'أَنْتَ مِنِّي بِمَنْزِلَةِ هَارُونَ مِنْ مُوسَىٰ إِلَّا أَنَّهُ لَا نَبِيَّ بَعْدِي',
      latin: 'Anta minnii bimanzilati Haaruuna min Muusaa illaa annahu laa nabiyya ba‘dii.',
      arti: 'Kedudukanmu di sisiku seperti kedudukan Harun di sisi Musa, hanya saja tidak ada nabi sesudahku.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Keberanian di jalan kebenaran dan kecintaan pada ilmu adalah dua sayap kemuliaan.',
      'Menjaga amanah dan menepati janji bahkan dalam situasi paling genting.',
      'Hidup zuhud dan sederhana menjadikan hati merdeka dari ketergantungan dunia.',
    ],
    halamanCerita: [
      'Ali bin Abi Thalib RA adalah sepupu sekaligus menantu Rasulullah SAW setelah menikahi Fatimah Az-Zahra RA. Beliau dibesarkan langsung di rumah Nabi sejak kecil sehingga menyerap keteladanan akhlak dan kedalaman ilmu wahyu secara utuh.',
      'Pada malam hijrah ke Madinah ketika para pemuda Quraisy mengepung rumah Nabi untuk membunuhnya, Ali dengan tenang bersedia tidur di ranjang Rasulullah SAW menggunakan selimut beliau. Ia pun mengemban tugas mengembalikan seluruh barang titipan penduduk Makkah sebelum menyusul hijrah.',
      'Dalam medan perjuangan seperti Perang Badar, Uhud, dan Khaibar, keberanian Ali tak tertandingi. Meski demikian, saat menjabat Khalifah Keempat, beliau tetap hidup sederhana dan banyak menyampaikan nasihat kebijaksanaan tentang ilmu, adab, serta keikhlasan.',
    ],
  },

  // ---------- DIJAMIN SURGA (6) ----------
  {
    id: 5,
    nama: 'Thalhah bin Ubaidillah RA',
    namaArab: 'طَلْحَةُ بْنُ عُبَيْدِ اللَّهِ',
    gelar: 'Perisai Hidup Rasulullah di Perang Uhud',
    kategori: 'Dijamin Surga',
    asalKabilah: 'Quraisy (Bani Taim) · Termasuk 10 Sahabat Dijamin Surga',
    keistimewaan: [
      'Menjadikan tubuh dan tangannya sebagai perisai melindungi Nabi SAW dari hujanan panah di Uhud.',
      'Mendapat puluhan luka di tubuhnya dan jari tangannya lumpuh demi keselamatan Rasulullah SAW.',
      'Digelari Thalhah Al-Khair (yang dermawan) karena tak pernah menolak orang yang meminta bantuan.',
    ],
    haditsTerkait: {
      arab: 'مَنْ سَرَّهُ أَنْ يَنْظُرَ إِلَى شَهِيدٍ يَمْشِي عَلَى وَجْهِ الْأَرْضِ فَلْيَنْظُرْ إِلَى طَلْحَةَ بْنِ عُبَيْدِ اللَّهِ',
      latin: 'Man sarrahu an yanzhura ilaa syahiidin yamsyii ‘alaa wajhil ardhi falyanzhur ilaa Thalhata bin ‘Ubaidillaah.',
      arti: 'Barang siapa senang melihat seorang syahid berjalan di muka bumi, hendaklah ia melihat Thalhah bin Ubaidillah.',
      perawi: 'HR. Tirmidzi & Ibnu Majah',
    },
    hikmah: [
      'Pengorbanan sejati diukur dari kesediaan melindungi kebenaran saat semua orang gentar.',
      'Kedermawanan yang ikhlas menjadikan harta terus mengalirkan keberkahan.',
      'Kesetiaan kepada Rasulullah SAW diwujudkan dengan amal nyata, bukan sekadar ucapan.',
    ],
    halamanCerita: [
      'Thalhah bin Ubaidillah RA masuk Islam di usia sangat muda melalui ajakan Abu Bakar Ash-Shiddiq RA. Ia adalah seorang pemuda cerdas, kaya raya, dan sangat dermawan.',
      'Momen kepahlawanannya yang paling harum terjadi saat Perang Uhud. Ketika barisan kaum muslimin sempat tercerai-berai dan musuh mengarahkan serangan langsung ke Rasulullah SAW, Thalhah segera melompat menjadi perisai hidup. Ia menahan panah dan sabetan pedang hingga lebih dari tujuh puluh luka memenuhi tubuhnya.',
      'Melihat pengorbanan itu, Rasulullah SAW menyebut bahwa siapa pun yang ingin melihat seorang syahid berjalan di atas bumi maka lihatlah Thalhah. Di masa damai, seluruh keuntungan perdagangannya ia bagikan kepada fakir miskin hingga istrinya kagum akan ketulusannya.',
    ],
  },
  {
    id: 6,
    nama: 'Zubair bin Awwam RA',
    namaArab: 'الزُّبَيْرُ بْنُ الْعَوَّامِ',
    gelar: 'Hawari Rasulullah — Pembela Setia Nabi SAW',
    kategori: 'Dijamin Surga',
    asalKabilah: 'Quraisy (Bani Asad) · Keponakan Khadijah RA',
    keistimewaan: [
      'Sahabat pertama yang menghunuskan pedang membela Islam di Makkah saat berusia belia.',
      'Diberi gelar Hawari (pembela setia) oleh Rasulullah SAW pada Perang Khandaq.',
      'Menjadi salah satu dari 10 sahabat yang dijamin masuk surga semasa hidupnya.',
    ],
    haditsTerkait: {
      arab: 'إِنَّ لِكُلِّ نَبِيٍّ حَوَارِيًّا وَحَوَارِيَّ الزُّبَيْرُ',
      latin: 'Inna likulli nabiyyin hawaariyyan wa hawaariyyaz-Zubair.',
      arti: 'Sesungguhnya setiap nabi memiliki pembela setia (hawari), dan pembela setiaku adalah Zubair.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Keberanian membela kebenaran tidak menunggu usia tua.',
      'Menjaga kepercayaan dan kesiapsiagaan ketika umat membutuhkan pertolongan.',
      'Didikan ibu yang tegas dan beriman (Shafiyah RA) melahirkan pahlawan tangguh.',
    ],
    halamanCerita: [
      'Zubair bin Awwam RA adalah putra Shafiyah binti Abdul Muthalib (bibi Rasulullah SAW) dan keponakan Ummul Mukminin Khadijah RA. Ia memeluk Islam pada usia sekitar 15–16 tahun dan rela menghadapi penyiksaan pamannya tanpa pernah goyah.',
      'Ketika tersiar kabar bohong bahwa Nabi SAW ditawan di Makkah, Zubair menjadi orang pertama yang berlari menghunus pedang untuk membela beliau—membuat Rasulullah SAW tersenyum terharu dan mendoakan kebaikan baginya.',
      'Saat Perang Khandaq ketika tidak ada yang berani menyelidiki posisi Bani Quraizhah di malam dingin, Zubair mengajukan diri berkali-kali. Rasulullah SAW pun memujinya sebagai Hawari (pembela setia) beliau.',
    ],
  },
  {
    id: 7,
    nama: 'Abdurrahman bin Auf RA',
    namaArab: 'عَبْدُ الرَّحْمَٰنِ بْنُ عَوْفٍ',
    gelar: 'Saudagar Dermawan Ahli Surga',
    kategori: 'Dijamin Surga',
    asalKabilah: 'Quraisy (Bani Zuhrah) · Termasuk As-Sabiqunal Awwalun',
    keistimewaan: [
      'Memulai usaha dari nol saat hijrah ke Madinah dengan kalimat legendaris: "Tunjukkan aku jalan ke pasar."',
      'Menginfakkan ratusan unta bermuatan penuh pangan, pakaian, dan emas untuk umat.',
      'Menjadi salah satu sahabat paling sukses sekaligus paling takut hartanya melalaikan akhirat.',
    ],
    haditsTerkait: {
      arab: 'عَبْدُ الرَّحْمَٰنِ بْنُ عَوْفٍ فِي الْجَنَّةِ',
      latin: '‘Abdurrahmaan bin ‘Aufin fil jannah.',
      arti: 'Abdurrahman bin Auf berada di surga.',
      perawi: 'HR. Tirmidzi & Ahmad',
    },
    hikmah: [
      'Kemandirian dan etos kerja keras jauh lebih mulia daripada bergantung pada belas kasihan.',
      'Semakin banyak harta yang dimiliki, semakin besar pula peluang sedekah dan amal jariyah.',
      'Kejujuran dalam berniaga mendatangkan keberkahan yang tak disangka-sangka.',
    ],
    halamanCerita: [
      'Saat hijrah ke Madinah, Abdurrahman bin Auf RA meninggalkan seluruh kekayaannya di Makkah. Ketika saudara Anshar-nya, Sa’ad bin Ar-Rabi’, menawarkan separuh harta dan tanahnya, Abdurrahman berterima kasih dengan halus lalu berkata: "Doakan saja aku, dan tunjukkan kepadaku di mana letak pasar."',
      'Dengan ketekunan, kejujuran, dan kecerdasan berdagang, hartanya kembali melimpah dalam waktu singkat. Ia tak pernah menjual barang cacat dan tidak menimbun kebutuhan pokok.',
      'Hartanya tidak pernah disimpan di hati. Suatu hari seluruh kafilah dagang berisi 700 unta yang penuh bahan makanan dari Syam ia sedekahkan seluruhnya kepada warga Madinah saat mendengar bahwa kekayaan dapat memperlambat langkah di surga.',
    ],
  },
  {
    id: 8,
    nama: "Sa'ad bin Abi Waqqash RA",
    namaArab: 'سَعْدُ بْنُ أَبِي وَقَّاصٍ',
    gelar: 'Pemanah Pertama di Jalan Allah',
    kategori: 'Dijamin Surga',
    asalKabilah: 'Quraisy (Bani Zuhrah) · Paman Nabi dari Pihak Ibu',
    keistimewaan: [
      'Sahabat pertama yang melepaskan anak panah membela agama Allah dalam sejarah Islam.',
      'Doanya sangat mustajab berkat doa khusus Rasulullah SAW untuk dirinya.',
      'Memimpin kemenangan gemilang pasukan Islam dalam Pertempuran Al-Qadisiyah.',
    ],
    haditsTerkait: {
      arab: 'ارْمِ فِدَاكَ أَبِي وَأُمِّي',
      latin: 'Irmi fidaaka abii wa ummii.',
      arti: 'Panahlah (wahai Sa’ad), ayah dan ibuku menjadi tebusanmu!',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Berbakti kepada orang tua tetap wajib dijaga meski berbeda keyakinan.',
      'Menjaga kehalalan makanan menjadi kunci utama dikabulkannya doa.',
      'Keahlian yang diasah dengan disiplin dapat menjadi sarana besar membela kebaikan.',
    ],
    halamanCerita: [
      'Sa’ad bin Abi Waqqash RA memeluk Islam di usia 17 tahun. Ketika ibunya mengancam mogok makan agar ia kembali menyembah berhala, Sa’ad tetap bersikap sangat lemah lembut merawat ibunya namun tegas menyatakan: "Meski ibu punya seratus nyawa dan keluar satu per satu, aku takkan meninggalkan agama ini."',
      'Pada Perang Uhud, Rasulullah SAW sendiri yang menyodorkan anak panah sambil bersabda dengan kalimat mulia yang tidak pernah diberikan kepada sahabat lain sebelumnya: "Panahlah, ayah dan ibuku menjadi tebusanmu."',
      'Kelak, beliau menjadi panglima pembebasan negeri Persia dalam Perang Al-Qadisiyah dan dikenal sebagai sosok yang doanya hampir selalu dikabulkan Allah karena sangat menjaga makanan halal.',
    ],
  },
  {
    id: 9,
    nama: "Sa'id bin Zaid RA",
    namaArab: 'سَعِيدُ بْنُ زَيْدٍ',
    gelar: 'Pencari Kebenaran Sebelum Islam',
    kategori: 'Dijamin Surga',
    asalKabilah: 'Quraisy (Bani Adi) · Ipar Umar bin Khattab RA',
    keistimewaan: [
      'Putra Zaid bin Amr bin Nufail yang sejak sebelum Islam telah menolak menyembah berhala.',
      'Rumahnya menjadi pintu masuk hidayah bagi Umar bin Khattab RA.',
      'Turut berjuang bersama Rasulullah SAW di hampir seluruh peperangan besar dan doanya mustajab.',
    ],
    haditsTerkait: {
      arab: 'سَعِيدُ بْنُ زَيْدٍ فِي الْجَنَّةِ',
      latin: 'Sa‘iid bin Zaidin fil jannah.',
      arti: 'Sa’id bin Zaid berada di surga.',
      perawi: 'HR. Tirmidzi & Ahmad',
    },
    hikmah: [
      'Mencari kebenaran dengan hati yang bersih akan menuntun seseorang kepada hidayah.',
      'Menjaga adab dan menjauhi mengambil hak orang lain menghindarkan dari doa orang terzalimi.',
      'Keluarga yang kompak dalam keimanan menjadi benteng dakwah yang luar biasa.',
    ],
    halamanCerita: [
      'Sa’id bin Zaid RA dibesarkan oleh ayah yang berhati lurus, Zaid bin Amr, yang senantiasa mencari agama tauhid Nabi Ibrahim AS di tengah masyarakat penyembah berhala. Maka ketika Islam datang, Sa’id dan istrinya, Fatimah binti Khattab, langsung beriman dengan penuh keyakinan.',
      'Di rumah mereka pulalah Umar bin Khattab RA mendengar bacaan Al-Qur’an yang mengubah hidupnya menjadi pembela Islam paling gagah.',
      'Meski dikenal sebagai pahlawan besar dan termasuk 10 sahabat yang dijamin surga, Sa’id hidup sangat rendah hati dan menjauhi perebutan jabatan hingga akhir hayatnya.',
    ],
  },
  {
    id: 10,
    nama: 'Abu Ubaidah bin Al-Jarrah RA',
    namaArab: 'أَبُو عُبَيْدَةَ بْنُ الْجَرَّاحِ',
    gelar: 'Aminul Ummah — Kepercayaan Umat Islam',
    kategori: 'Dijamin Surga',
    asalKabilah: 'Quraisy (Bani Al-Harits) · Panglima Wilayah Syam',
    keistimewaan: [
      'Mendapat gelar resmi Aminul Ummah (orang paling terpercaya umat ini) dari Nabi SAW.',
      'Mencabut dua mata rantai besi dari pipi Nabi SAW saat Perang Uhud hingga dua giginya tanggal.',
      'Tetap hidup zuhud tanpa perabot mewah meski memimpin wilayah luas di negeri Syam.',
    ],
    haditsTerkait: {
      arab: 'إِنَّ لِكُلِّ أُمَّةٍ أَمِينًا وَأَمِينُ هَٰذِهِ الْأُمَّةِ أَبُو عُبَيْدَةَ بْنُ الْجَرَّاحِ',
      latin: 'Inna likulli ummatin amiinan wa amiinu haadzihil ummati Abuu ‘Ubaidata ibnul Jarraah.',
      arti: 'Sesungguhnya setiap umat memiliki orang yang sangat terpercaya, dan orang kepercayaan umat ini adalah Abu Ubaidah bin Al-Jarrah.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Amanah dan kejujuran adalah kualitas kepemimpinan paling mahal di mata Allah dan manusia.',
      'Jabatan tinggi tidak boleh mengubah kesederhanaan hidup seorang muslim.',
      'Rela bekerja di balik layar tanpa menonjolkan diri mencerminkan keikhlasan hati.',
    ],
    halamanCerita: [
      'Abu Ubaidah bin Al-Jarrah RA termasuk rombongan awal yang masuk Islam dan berhijrah dua kali (ke Habasyah lalu ke Madinah). Perawakannya ramping, wajahnya ramah, dan sifatnya sangat rendah hati.',
      'Ketika utusan Najran meminta seorang guru yang paling jujur dan terpercaya untuk mengajarkan Islam, Rasulullah SAW menggandeng tangan Abu Ubaidah dan memujinya sebagai "Aminul Ummah" (orang kepercayaan umat ini).',
      'Saat menjadi gubernur sekaligus panglima besar di Syam, Khalifah Umar bin Khattab RA terharu menangis melihat isi rumah Abu Ubaidah hanya berisi sebuah pedang, perisai, dan pelana kuda—semua karena kesederhanaan dan amanahnya yang luar biasa.',
    ],
  },

  // ---------- SAHABIYAH MULIA (4) ----------
  {
    id: 11,
    nama: 'Khadijah binti Khuwailid RA',
    namaArab: 'خَدِيجَةُ بِنْتُ خُوَيْلِدٍ',
    gelar: 'Ummul Mukminin Pertama & Penopang Dakwah',
    kategori: 'Sahabiyah Mulia',
    asalKabilah: 'Quraisy (Bani Asad) · Istri Tercinta Rasulullah SAW',
    keistimewaan: [
      'Manusia pertama di muka bumi yang beriman kepada kenabian Muhammad SAW.',
      'Menenangkan hati Nabi saat wahyu pertama turun di Gua Hira dengan kata-kata penuh kebijaksanaan.',
      'Mendapat salam langsung dari Allah SWT dan Malaikat Jibril serta dijanjikan rumah di surga.',
    ],
    haditsTerkait: {
      arab: 'خَيْرُ نِسَائِهَا مَرْيَمُ ابْنَةُ عِمْرَانَ وَخَيْرُ نِسَائِهَا خَدِيجَةُ',
      latin: 'Khairu nisaa’ihaa Maryamubnatu ‘Imraana wa khairu nisaa’ihaa Khadiijah.',
      arti: 'Sebaik-baik wanita di zamannya adalah Maryam binti Imran, dan sebaik-baik wanita di umat ini adalah Khadijah.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Pasangan hidup yang cerdas dan menenangkan adalah kekuatan terbesar dalam perjuangan.',
      'Kebaikan akhlak dan kepedulian sosial menjadi alasan Allah takkan pernah menghinakan hamba-Nya.',
      'Pengorbanan harta dan jiwa di masa sulit dakwah memiliki nilai pahala tak terhingga.',
    ],
    halamanCerita: [
      'Khadijah binti Khuwailid RA dikenal sebagai saudagar mulia yang sangat dihormati hingga digelari Ath-Thahirah (wanita suci). Terpikat oleh kejujuran Muhammad bin Abdullah saat mengelola perniagaannya, beliau menikahinya dalam pernikahan yang penuh cinta dan kesetiaan.',
      'Ketika Rasulullah SAW pulang menggigil setelah menerima wahyu pertama dari Jibril di Gua Hira, Khadijah menyelimuti dan menenangkan beliau dengan kalimat agung: "Bergembiralah, demi Allah Dia takkan pernah menghinakanmu. Engkau selalu menyambung silaturahmi, berkata jujur, dan menolong orang yang lemah."',
      'Selama masa boikot berat di Makkah, Khadijah menyerahkan seluruh kekayaannya untuk menopang dakwah hingga wafat di sisi Nabi pada Tahun Kesedihan. Kasih sayang Rasulullah SAW kepada Khadijah tak pernah pudar sepanjang hayatnya.',
    ],
  },
  {
    id: 12,
    nama: 'Aisyah binti Abu Bakar RA',
    namaArab: 'عَائِشَةُ بِنْتُ أَبِي بَكْرٍ',
    gelar: 'Perawi Ribuan Hadits & Guru Para Sahabat',
    kategori: 'Sahabiyah Mulia',
    asalKabilah: 'Quraisy (Bani Taim) · Ummul Mukminin',
    keistimewaan: [
      'Menghafal dan meriwayatkan lebih dari 2.210 hadits shahih yang menjadi rujukan utama umat Islam.',
      'Menjadi tempat bertanya para sahabat senior dalam persoalan fiqih, tafsir, sastra, dan pengobatan.',
      'Dikenal sebagai Ash-Shiddiqah binti Ash-Shiddiq yang sangat cerdas dan dermawan.',
    ],
    haditsTerkait: {
      arab: 'فَضْلُ عَائِشَةَ عَلَى النِّسَاءِ كَفَضْلِ الثَّرِيدِ عَلَى سَائِرِ الطَّعَامِ',
      latin: 'Fadhlu ‘Aa’isyata ‘alan-nisaa’i kafadhlits-tsariidi ‘alaa saa’irith-tha‘aam.',
      arti: 'Keutamaan Aisyah atas para wanita lain seperti keutamaan makanan tsarid atas makanan lainnya.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Perempuan dalam Islam sangat dimuliakan untuk menuntut dan mengajarkan ilmu pengetahuan.',
      'Kecerdasan intelektual yang dipadukan dengan rasa malu dan takwa melahirkan teladan umat.',
      'Mencatat dan menghafal sunnah Nabi adalah amal jariyah lintas generasi.',
    ],
    halamanCerita: [
      'Aisyah RA tumbuh di rumah yang sangat dekat dengan ilmu dan wahyu sebagai putri Abu Bakar Ash-Shiddiq RA sekaligus istri Rasulullah SAW. Ia memiliki daya ingat yang luar biasa tajam dan rasa ingin tahu tinggi terhadap setiap hukum agama.',
      'Sebagian besar ajaran tentang kehidupan rumah tangga Nabi, ibadah malam, serta detail akhlak harian Rasulullah SAW dapat kita pelajari hari ini berkat ketelitian Aisyah RA dalam menjaga riwayat.',
      'Sepeninggal Rasulullah SAW, rumah beliau menjadi madrasah besar tempat para sahabat dan tabi’in menimba ilmu. Beliau juga sangat dermawan; pernah dalam sehari beliau menyedekahkan seluruh uang ribuan dirham hingga lupa menyisakan makanan untuk berbuka puasa sendiri.',
    ],
  },
  {
    id: 13,
    nama: 'Fatimah Az-Zahra RA',
    namaArab: 'فَاطِمَةُ الزَّهْرَاءُ',
    gelar: 'Pemimpin Wanita Ahli Surga',
    kategori: 'Sahabiyah Mulia',
    asalKabilah: 'Quraisy (Bani Hasyim) · Putri Bungsu Rasulullah SAW',
    keistimewaan: [
      'Dijuluki Ummu Abiha (ibu bagi ayahnya) karena ketulusannya merawat Nabi SAW sejak kecil.',
      'Diberi kabar gembira sebagai pemimpin para wanita penghuni surga.',
      'Ibunda dari Hasan dan Husain RA, dua cucu kesayangan Rasulullah SAW.',
    ],
    haditsTerkait: {
      arab: 'فَاطِمَةُ سَيِّدَةُ نِسَاءِ أَهْلِ الْجَنَّةِ',
      latin: 'Faathimatu sayyidatu nisaa’i ahlil jannah.',
      arti: 'Fatimah adalah pemimpin para wanita penghuni surga.',
      perawi: 'HR. Bukhari',
    },
    hikmah: [
      'Kesabaran dan kerja keras di rumah tangga bernilai ibadah tinggi di sisi Allah.',
      'Dzikir tasbih sebelum tidur (33× Subhanallah, 33× Alhamdulillah, 34× Allahu Akbar) adalah kekuatan jiwa.',
      'Kedudukan mulia di akhirat diraih lewat kesederhanaan, rasa malu, dan bakti kepada orang tua.',
    ],
    halamanCerita: [
      'Fatimah Az-Zahra RA adalah putri bungsu Rasulullah SAW yang paling mirip dengan ayahnya dalam tutur kata, cara berjalan, dan keluhuran budi. Sejak kecil beliau menyaksikan dan turut membersihkan kotoran yang dilemparkan kaum kafir Quraisy ke tubuh ayahnya di depan Ka’bah.',
      'Setelah menikah dengan Ali bin Abi Thalib RA, keduanya hidup sangat bersahaja. Fatimah sendiri yang menggiling gandum, menimba air, dan mengurus rumah hingga kedua tangannya kasar.',
      'Ketika beliau mengadu kelelahan kepada ayahnya, Rasulullah SAW menghadiahkan amalan yang jauh lebih baik dari seorang pembantu: membaca Subhanallah 33×, Alhamdulillah 33×, dan Allahu Akbar 34× setiap hendak tidur. Amalan mulia ini pun dikenal sebagai Dzikir Fatimah.',
    ],
  },
  {
    id: 14,
    nama: "Asma' binti Abu Bakar RA",
    namaArab: 'أَسْمَاءُ بِنْتُ أَبِي بَكْرٍ',
    gelar: 'Dzatun Nithaqain — Pemilik Dua Ikat Pinggang',
    kategori: 'Sahabiyah Mulia',
    asalKabilah: 'Quraisy (Bani Taim) · Kakak Aisyah RA',
    keistimewaan: [
      'Mengantarkan bekal makanan secara diam-diam ke Gua Tsur saat Rasulullah & Abu Bakar berhijrah.',
      'Membelah ikat pinggangnya menjadi dua untuk mengikat bekal Nabi sehingga dijuluki Dzatun Nithaqain.',
      'Berusia panjang (±100 tahun) dengan ketajaman iman, keberanian, dan sifat dermawan.',
    ],
    haditsTerkait: {
      arab: 'أَنْفِقِي وَلَا تُحْصِي فَيُحْصِيَ اللَّهُ عَلَيْكِ',
      latin: 'Anfiqii wa laa tuhshii fayuhshiyallaahu ‘alaiki.',
      arti: 'Berinfaklah dan jangan menghitung-hitungnya, nanti Allah akan menghitung-hitung pula pemberian-Nya kepadamu.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Kecerdikan dan keberanian seorang muslimah menjadi penopang suksesnya misi besar dakwah.',
      'Jangan takut miskin karena bersedekah; Allah mengganti dengan karunia berlimpah.',
      'Teguh mendidik anak menjadi pribadi pemberani dan berprinsip.',
    ],
    halamanCerita: [
      'Asma’ binti Abu Bakar RA adalah putri sulung Abu Bakar Ash-Shiddiq RA sekaligus istri Zubair bin Awwam RA. Pada peristiwa hijrah, meski sedang mengandung tua, beliau dengan penuh keberanian mendaki bukit terjal mengantarkan makanan untuk Rasulullah SAW dan ayahnya di Gua Tsur.',
      'Ketika hendak mengikat tempat bekal dan minuman namun tidak menemukan tali, ia merobek ikat pinggang kainnya menjadi dua bagian—satu untuk mengikat perbekalan dan satu lagi untuk ikat pinggangnya. Rasulullah SAW pun mendoakannya agar Allah menggantinya dengan dua ikat pinggang di surga.',
      'Keteguhan dan keberaniannya terus menyala hingga usia senja. Pesan Rasulullah SAW agar ia tidak takut menghitung sedekah menjadikannya sosok yang selalu membagikan apa pun yang ia miliki kepada yang membutuhkan.',
    ],
  },

  // ---------- TELADAN & PANGLIMA (6) ----------
  {
    id: 15,
    nama: 'Bilal bin Rabah RA',
    namaArab: 'بِلَالُ بْنُ رَبَاحٍ',
    gelar: 'Muadzin Pertama & Simbol Keteguhan Iman',
    kategori: 'Teladan & Panglima',
    asalKabilah: 'Habasyah (Ethiopia) · Sahabat Dekat Nabi SAW',
    keistimewaan: [
      'Bertahan teguh mengucap "Ahad, Ahad" meski disiksa batu panas di tengah padang pasir Makkah.',
      'Dipilih Rasulullah SAW menjadi muadzin pertama Islam dan mengumandangkan adzan di atas Ka’bah saat Fathu Makkah.',
      'Suara terompahnya telah didengar Rasulullah SAW berada di surga.',
    ],
    haditsTerkait: {
      arab: 'إِنِّي سَمِعْتُ دَفَّ نَعْلَيْكَ بَيْنَ يَدَيَّ فِي الْجَنَّةِ',
      latin: 'Innii sami‘tu daffa na‘laika baina yadayya fil jannah.',
      arti: 'Sungguh aku mendengar suara gesekan sandalmu di hadapanku di dalam surga.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Kemuliaan manusia di sisi Allah hanya diukur dari takwa, bukan warna kulit atau status sosial.',
      'Menjaga wudhu dan sholat sunnah wudhu menjadi jalan mulia menuju surga.',
      'Lisan yang ikhlas berdzikir mampu menahan pedihnya ujian dunia.',
    ],
    halamanCerita: [
      'Bilal bin Rabah RA adalah seorang budak berkulit hitam dari Habasyah yang dimiliki Umayyah bin Khalaf. Ketika ia memeluk Islam, majikannya menyeretnya ke tengah terik matahari padang pasir, menindih dadanya dengan batu besar, dan memaksanya kembali kepada berhala. Namun dari bibir keringnya hanya terucap mantap: "Ahad... Ahad..." (Allah Maha Esa).',
      'Abu Bakar Ash-Shiddiq RA kemudian menebus dan memerdekakannya semata karena Allah. Saat Masjid Nabawi selesai dibangun di Madinah, Rasulullah SAW memilih Bilal sebagai muadzin pertama berkat suara merdu dan keikhlasannya yang menyentuh hati.',
      'Puncak kemuliaannya tampak saat Fathu Makkah: Bilal naik ke atas atap Ka’bah untuk mengumandangkan adzan. Suaranya menjadi simbol abadi bahwa Islam menghapus segala bentuk penindasan dan rasialisme.',
    ],
  },
  {
    id: 16,
    nama: 'Salman Al-Farisi RA',
    namaArab: 'سَلْمَانُ الْفَارِسِيُّ',
    gelar: 'Pencari Kebenaran & Penggagas Parit Khandaq',
    kategori: 'Teladan & Panglima',
    asalKabilah: 'Persia (Isfahan, Iran) · Ahlul Bait Kehormatan',
    keistimewaan: [
      'Mengembara puluhan tahun melewati Persia, Syam, hingga Madinah demi mencari kebenaran sejati.',
      'Menggagas strategi penggalian parit raksasa (Khandaq) yang menyelamatkan Madinah.',
      'Dihormati Rasulullah SAW dengan sabda: "Salman bagian dari kami (Ahlul Bait)."',
    ],
    haditsTerkait: {
      arab: 'سَلْمَانُ مِنَّا أَهْلَ الْبَيْتِ',
      latin: 'Salmaanu minnaa ahlal bait.',
      arti: 'Salman adalah bagian dari kami, Ahlul Bait.',
      perawi: 'HR. Al-Hakim & Ath-Thabrani',
    },
    hikmah: [
      'Kerinduan tulus terhadap kebenaran akan dituntun Allah melewati perjalanan sejauh apa pun.',
      'Ilmu dan gagasan kreatif sangat berharga untuk memecahkan masalah besar umat.',
      'Kesederhanaan menjaga kemuliaan hati bahkan ketika memegang jabatan tinggi.',
    ],
    halamanCerita: [
      'Salman Al-Farisi RA berasal dari keluarga bangsawan Persia yang awalnya menyembah api. Hatinya yang gelisah mencari Tuhan yang hak membuatnya meninggalkan kemewahan, berguru kepada para rahib shalih dari satu negeri ke negeri lain, hingga akhirnya dijual sebagai budak menuju Yatsrib (Madinah).',
      'Saat bertemu Rasulullah SAW, Salman menguji tiga tanda kenabian yang diajarkan gurunya dan seketika bersyahadat penuh haru. Rasulullah SAW beserta para sahabat turut membantu memerdekakannya.',
      'Pada Perang Ahzab (Khandaq) ketika sepuluh ribu pasukan musuh mengepung Madinah, Salman mengusulkan strategi pertahanan khas Persia: menggali parit besar mengelilingi sisi utara kota. Taktik cerdas ini berhasil menggagalkan serangan musuh tanpa pertempuran terbuka.',
    ],
  },
  {
    id: 17,
    nama: 'Khalid bin Walid RA',
    namaArab: 'خَالِدُ بْنُ الْوَلِيدِ',
    gelar: 'Saifullah Al-Maslul — Pedang Allah yang Terhunus',
    kategori: 'Teladan & Panglima',
    asalKabilah: 'Quraisy (Bani Makhzum) · Panglima Agung Islam',
    keistimewaan: [
      'Tak pernah terkalahkan dalam lebih dari 100 pertempuran sepanjang kariernya.',
      'Menyelamatkan pasukan muslim dari kepungan pada Perang Mu’tah dengan taktik jenius.',
      'Patuh melepaskan jabatan panglima tertinggi demi ketaatan kepada Khalifah Umar RA.',
    ],
    haditsTerkait: {
      arab: 'حَتَّى أَخَذَ الرَّايَةَ سَيْفٌ مِنْ سُيُوفِ اللَّهِ حَتَّى فَتَحَ اللَّهُ عَلَيْهِمْ',
      latin: 'Hattaa akhadzar-raayata saifun min suyuufillaahi hatta fatahaallaahu ‘alaihim.',
      arti: 'Hingga panji perang itu diambil oleh salah satu pedang dari pedang-pedang Allah (Khalid), lalu Allah memberikan kemenangan kepada mereka.',
      perawi: 'HR. Bukhari',
    },
    hikmah: [
      'Berjuanglah demi ridha Allah semata, bukan demi pangkat, jabatan, atau pujian pemimpin.',
      'Kecerdasan strategi yang disertai tawakal mampu mengatasi lawan jauh lebih besar.',
      'Keikhlasan sejati teruji ketika kita tetap berjuang meski tidak lagi di posisi terdepan.',
    ],
    halamanCerita: [
      'Khalid bin Walid RA dikenal sebagai pakar strategi militer paling jenius di Jazirah Arab. Setelah mendapat hidayah dan masuk Islam bersama Amr bin Ash RA, beliau langsung menyerahkan seluruh keahliannya demi membela agama Allah.',
      'Pada Perang Mu’tah ketika tiga panglima Islam gugur dan pasukan muslim dikepung ratusan ribu tentara lawan, Khalid mengambil alih bendera, mengubah formasi pasukan secara cerdik, dan menarik mundur kaum muslimin dengan selamat. Sejak hari itu Rasulullah SAW memberinya gelar "Saifullah" (Pedang Allah).',
      'Saat Khalifah Umar bin Khattab RA memindahkannya dari posisi panglima tertinggi agar umat tidak bergantung pada sosok manusia semata, Khalid tetap bertempur dengan semangat sama sebagai prajurit biasa dan berkata: "Aku berjuang karena Tuhannya Umar, bukan karena Umar."',
    ],
  },
  {
    id: 18,
    nama: "Mush'ab bin Umair RA",
    namaArab: 'مُصْعَبُ بْنُ عُمَيْرٍ',
    gelar: 'Duta Islam Pertama di Madinah',
    kategori: 'Teladan & Panglima',
    asalKabilah: 'Quraisy (Bani Abdud Dar) · Pemuda Bangsawan Makkah',
    keistimewaan: [
      'Rela melepaskan seluruh kemewahan sebagai pemuda paling tampan dan harum di Makkah demi iman.',
      'Berhasil mengislamkan hampir seluruh tokoh besar Yatsrib (Madinah) sebelum Nabi hijrah.',
      'Gugur sebagai syahid pemegang panji Islam pada Perang Uhud.',
    ],
    haditsTerkait: {
      arab: 'مَا رَأَيْتُ بِمَكَّةَ أَحْسَنَ لِمَّةً وَلَا أَرَقَّ حُلَّةً وَلَا أَنْعَمَ نِعْمَةً مِنْ مُصْعَبِ بْنِ عُمَيْرٍ',
      latin: 'Maa ra’aitu bi-Makkata ahsana limmatan wa laa araqqa hullatan wa laa an‘ama ni‘matan min Mush‘ab bin ‘Umair.',
      arti: 'Aku belum pernah melihat seorang pun di Makkah yang lebih indah rambutnya, lebih halus pakaiannya, dan lebih mewah hidupnya daripada Mush’ab bin Umair.',
      perawi: 'HR. Al-Hakim & Ibnu Sa’ad',
    },
    hikmah: [
      'Kemewahan dunia takkan pernah sebanding dengan manisnya iman di dalam hati.',
      'Dakwah dengan kelembutan, kesabaran, dan logika santun mampu membuka hati paling keras.',
      'Pemuda berilmu dan berakhlak mulia adalah ujung tombak kebangkitan peradaban.',
    ],
    halamanCerita: [
      'Sebelum mengenal Islam, Mush’ab bin Umair RA adalah pemuda idola Makkah—hidup serba mewah, berpakaian sutra pilihan, dan selalu tercium harum parfumnya dari kejauhan. Namun setelah memeluk Islam, keluarganya memutus seluruh fasilitas hidupnya.',
      'Karena kecerdasan, kefasihan, dan kelembutan akhlaknya, Rasulullah SAW memilih Mush’ab sebagai duta Islam pertama ke Yatsrib (Madinah) pasca Baiat Aqabah Pertama. Dengan sangat sabar ia membacakan Al-Qur’an kepada penduduk hingga tokoh-tokoh besar seperti Sa’ad bin Mu’adz dan Usaid bin Hudhair masuk Islam.',
      'Pada Perang Uhud, Mush’ab gugur dengan mulia mempertahankan panji Islam meski kedua tangannya terputus. Saat hendak dikafani, hanya tersisa satu lembar kain pendek yang tidak cukup menutupi kepala sekaligus kakinya—bukti nyata pengorbanan seorang bangsawan demi surga Allah.',
    ],
  },
  {
    id: 19,
    nama: 'Abu Hurairah RA',
    namaArab: 'أَبُو هُرَيْرَةَ',
    gelar: 'Sahabat Paling Banyak Menghafal Hadits',
    kategori: 'Teladan & Panglima',
    asalKabilah: 'Kabilah Daus (Yaman) · Penghuni Ash-Shuffah',
    keistimewaan: [
      'Meriwayatkan lebih dari 5.374 hadits shahih meski hanya bersama Nabi selama sekitar 3 tahun.',
      'Memperoleh berkah hafalan kuat setelah didoakan langsung oleh Rasulullah SAW.',
      'Sangat menyayangi binatang (terutama anak kucing) dan sangat berbakti kepada ibunya.',
    ],
    haditsTerkait: {
      arab: 'ابْسُطْ رِدَاءَكَ... فَضَمَمْتُهُ إِلَى صَدْرِي فَمَا نَسِيتُ شَيْئًا بَعْدُ',
      latin: 'Ubsuth ridaa’aka... fadhamamtuhu ilaa shadrii famaa nasiitu syai’an ba‘du.',
      arti: 'Bentangkanlah selendangmu... lalu aku merengkuhnya ke dadaku, dan sejak itu aku tidak pernah melupakan satu pun (hadits) sesudahnya.',
      perawi: 'HR. Bukhari',
    },
    hikmah: [
      'Fokus penuh dan mengorbankan kenyamanan sejenak dapat menghasilkan karya ilmu luar biasa.',
      'Mendoakan hidayah bagi orang tua disertai bakti yang tulus mendatangkan pertolongan Allah.',
      'Kasih sayang kepada makhluk kecil seperti kucing mencerminkan kelembutan hati seorang mukmin.',
    ],
    halamanCerita: [
      'Abu Hurairah RA (Abdurrahman bin Shakhr) berasal dari kabilah Daus di Yaman dan memeluk Islam pada tahun ke-7 Hijriyah. Karena cintanya yang besar kepada ilmu, ia memilih tinggal di serambi Masjid Nabawi (Ash-Shuffah) dan selalu mengikuti langkah Rasulullah SAW ke mana pun pergi.',
      'Sementara sahabat lain sibuk berdagang atau berkebun, Abu Hurairah rela menahan lapar demi mencatat dan menghafal setiap sabda Nabi. Suatu hari beliau mengeluhkan kelemahan hafalannya; Rasulullah SAW memintanya membentangkan selendang lalu merengkuhnya ke dada. Sejak saat itu ingatannya menjadi sangat tajam.',
      'Kisahnya juga mengharukan karena ia terus memintakan doa Nabi hingga ibunya akhirnya mendapat hidayah Islam. Gelar "Abu Hurairah" (bapak anak kucing) diberikan karena kebiasaannya menyayangi dan merawat seekor anak kucing kecil di lengan bajunya.',
    ],
  },
  {
    id: 20,
    nama: 'Anas bin Malik RA',
    namaArab: 'أَنَسُ بْنُ مَالِكٍ',
    gelar: 'Pelayan Setia Rasulullah Selama 10 Tahun',
    kategori: 'Teladan & Panglima',
    asalKabilah: 'Anshar (Bani Najjar, Madinah)',
    keistimewaan: [
      'Mendampingi dan melayani Rasulullah SAW sejak usia 10 tahun hingga Nabi wafat (10 tahun penuh).',
      'Meriwayatkan lebih dari 2.286 hadits tentang adab, ibadah, dan akhlak lembut Nabi SAW.',
      'Mendapat doa khusus Nabi berupa umur panjang, harta dan keturunan berkah, serta ampunan.',
    ],
    haditsTerkait: {
      arab: 'خَدَمْتُ النَّبِيَّ ﷺ عَشْرَ سِنِينَ فَمَا قَالَ لِي أُفٍّ وَلَا لِمَ صَنَعْتَ وَلَا أَلَّا صَنَعْتَ',
      latin: 'Khadamtun-Nabiyya ﷺ ‘asyra siniina famaa qaala lii uffin wa laa lima shana‘ta wa laa allaa shana‘ta.',
      arti: 'Aku melayani Nabi ﷺ selama sepuluh tahun; beliau tidak pernah sekali pun berkata “ah” kepadaku, tidak pula menegur “mengapa kamu lakukan ini?” atau “mengapa tidak kamu lakukan itu?”.',
      perawi: 'HR. Bukhari & Muslim',
    },
    hikmah: [
      'Kelembutan dalam mendidik anak dan pembantu melahirkan kecintaan serta kesetiaan abadi.',
      'Menjaga rahasia dan amanah di lingkungan rumah tangga adalah tanda kedewasaan.',
      'Doa tulus seorang ibu dan guru yang mulia membawa keberkahan sepanjang hayat.',
    ],
    halamanCerita: [
      'Ketika Rasulullah SAW tiba di Madinah saat hijrah, ibunda Anas bin Malik (Ummu Sulaim RA) menggandeng putranya yang berusia 10 tahun menghadap Nabi sebagai bentuk hadiah pengabdian: "Wahai Rasulullah, ini Anasku kecil, jadikanlah ia pelayanmu."',
      'Selama 10 tahun penuh tinggal bersama Rasulullah SAW, Anas merasakan betapa agungnya akhlak beliau. Tidak pernah sekali pun ia dibentak, dicela, atau disalahkan ketika melakukan kekeliruan sebagai anak-anak.',
      'Rasulullah SAW mendoakan keberkahan harta, keturunan, dan usia panjang bagi Anas. Berkat doa itu, beliau hidup hingga lebih dari seratus tahun sambil terus mengajarkan hadits-hadits kelembutan dan akhlak Nabi kepada generasi tabi’in di Basrah.',
    ],
  },
];
