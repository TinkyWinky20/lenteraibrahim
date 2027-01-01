// A child-friendly retelling of the existing Lentera Ibrahim biographies.
// Names, detailed biographies, hadith and existing references remain in kisahSahabatData.ts.
export type StoryChapter = { title: string; text: string };
export type StoryBook = { theme: string; color: string; chapters: StoryChapter[] };
const book = (theme: string, color: string, chapters: [string,string][]): StoryBook => ({
  theme, color, chapters: chapters.map(([title,text]) => ({title,text})),
});
export const SAHABAT_BOOKS: Record<number, StoryBook> = {
  1: book('Sahabat yang selalu setia', '#246b61', [
    ['Hati yang jujur', 'Abu Bakar RA dikenal sebagai orang yang jujur, baik hati, dan suka menolong. Ketika Nabi Muhammad ﷺ mengajak manusia beriman kepada Allah, Abu Bakar menerima ajakan itu dengan yakin. Ia menjadi sahabat yang setia.'],
    ['Percaya kepada Rasulullah', 'Ketika mendengar kabar perjalanan Isra dan Mi’raj, Abu Bakar tetap percaya kepada Rasulullah ﷺ. Karena membenarkan beliau, Abu Bakar dikenal dengan gelar Ash-Shiddiq. Kita juga belajar untuk mencintai kebenaran.'],
    ['Teman dalam perjalanan', 'Dalam perjalanan hijrah, Abu Bakar menemani Rasulullah ﷺ. Mereka berlindung di Gua Tsur. Setelah Rasulullah ﷺ wafat, Abu Bakar menjadi khalifah pertama dan berusaha menjaga persatuan umat Islam.'],
  ]),
  2: book('Berani dan adil', '#b96c38', [
    ['Hati yang berubah', 'Pada mulanya Umar RA menentang dakwah Islam. Ketika mendengar bacaan Al-Qur’an, hatinya tersentuh. Umar kemudian memeluk Islam.'],
    ['Berani membela kebenaran', 'Umar dikenal tegas dalam membedakan yang benar dan yang salah. Ia mendapat gelar Al-Faruq. Keberaniannya membantu kaum muslimin.'],
    ['Pemimpin yang peduli', 'Walaupun menjadi khalifah, Umar hidup sederhana. Ia sangat memperhatikan rakyat yang kesulitan. Dalam kisah yang dikenal tentang dirinya, Umar membawa makanan bagi keluarga yang lapar.'],
  ]),
  3: book('Berbagi air dan kebaikan', '#397b97', [
    ['Sumur untuk semua', 'Utsman RA adalah saudagar yang lembut dan murah hati. Saat kaum muslimin membutuhkan air, ia membeli sumur dan mewakafkannya. Air pun dapat dimanfaatkan oleh masyarakat.'],
    ['Harta untuk menolong', 'Utsman tidak hanya menggunakan hartanya untuk dirinya sendiri. Saat umat membutuhkan bantuan, ia menyumbangkan perbekalan dan harta dengan ikhlas.'],
    ['Menjaga Al-Qur’an', 'Ketika menjadi khalifah, Utsman membantu menjaga bacaan Al-Qur’an. Ia membentuk tim untuk menyalin mushaf standar agar umat dapat membaca Al-Qur’an dengan baik.'],
  ]),
  4: book('Ilmu, amanah dan keberanian', '#756649', [
    ['Belajar sejak kecil', 'Ali RA tumbuh dekat dengan keluarga Rasulullah ﷺ. Ia belajar banyak tentang akhlak dan ilmu. Kelak ia menikah dengan Fatimah RA dan menjadi khalifah keempat.'],
    ['Menjaga amanah', 'Pada masa hijrah, Ali membantu menjaga amanah Rasulullah ﷺ. Ia bertanggung jawab mengembalikan barang titipan kepada pemiliknya. Kita dapat belajar menepati janji dan menjaga titipan.'],
    ['Bijaksana dan sederhana', 'Ali dikenal berani, tetapi ia juga menyukai ilmu dan kesederhanaan. Ia memberikan nasihat tentang adab dan keikhlasan. Keberanian yang baik selalu disertai kebijaksanaan.'],
  ]),
  5: book('Berani melindungi', '#b65344', [
    ['Pemuda dermawan', 'Thalhah RA memeluk Islam ketika masih muda. Ia dikenal sebagai pemuda cerdas dan murah hati. Harta yang dimilikinya digunakan pula untuk membantu orang lain.'],
    ['Melindungi sahabat', 'Saat Perang Uhud, Thalhah berusaha melindungi Rasulullah ﷺ meski dirinya menghadapi bahaya. Keberanian dan kesetiaannya menjadi teladan bagi umat.'],
    ['Suka berbagi', 'Dalam kehidupan sehari-hari, Thalhah juga suka berbagi kepada orang yang membutuhkan. Kita dapat meneladaninya dengan menolong teman dan berbagi makanan.'],
  ]),
  6: book('Setia dan teguh hati', '#416c87', [
    ['Iman sejak muda', 'Zubair RA adalah kerabat Rasulullah ﷺ. Ia mengenal Islam sejak muda. Walaupun menghadapi kesulitan, ia tetap mempertahankan imannya.'],
    ['Kesetiaan seorang sahabat', 'Zubair sangat peduli pada keselamatan Rasulullah ﷺ. Ia dikenal berani dan setia dalam membantu beliau. Kita dapat meneladani kesetiaannya dengan menjaga teman.'],
    ['Pembela yang setia', 'Dalam masa Perang Khandaq, Zubair bersedia membantu tugas penting ketika dibutuhkan. Rasulullah ﷺ memujinya sebagai pembela setia beliau.'],
  ]),
  7: book('Pedagang yang murah hati', '#ae7042', [
    ['Memulai kembali', 'Saat hijrah ke Madinah, Abdurrahman RA meninggalkan hartanya. Seorang saudara Anshar menawarkan bantuan. Abdurrahman berterima kasih dan meminta ditunjukkan jalan menuju pasar.'],
    ['Bekerja dengan jujur', 'Abdurrahman tekun berdagang. Ia berusaha mencari rezeki dengan cara yang baik. Ketekunan dan kejujuran membuatnya mampu membangun kembali kehidupannya.'],
    ['Rezeki untuk kebaikan', 'Walau memiliki banyak harta, Abdurrahman tetap suka bersedekah. Ia menggunakan rezekinya untuk membantu umat. Kita juga dapat berbagi dari apa yang kita miliki.'],
  ]),
  8: book('Teguh dan berbakti', '#42786d', [
    ['Tetap menyayangi ibu', 'Sa’ad RA memeluk Islam ketika masih muda. Meskipun ibunya tidak menyetujui pilihannya, Sa’ad tetap menyayangi dan menghormati ibunya sambil menjaga imannya.'],
    ['Keberanian di Uhud', 'Sa’ad dikenal memiliki keterampilan memanah. Pada Perang Uhud, ia membantu kaum muslimin dan mendapat dukungan Rasulullah ﷺ.'],
    ['Menjaga kebaikan', 'Sa’ad kemudian menjadi seorang pemimpin. Ia dikenal berusaha menjaga makanan dan rezeki yang halal. Kita dapat meneladaninya dengan memilih yang baik dan berdoa kepada Allah.'],
  ]),
  9: book('Iman yang rendah hati', '#997b45', [
    ['Mencari kebenaran', 'Sa’id RA dibesarkan oleh ayah yang mencari agama tauhid. Ketika Islam datang, Sa’id dan istrinya, Fatimah binti Khattab, menerima ajaran Islam.'],
    ['Rumah yang penuh ilmu', 'Dalam kisah masuk Islamnya Umar, rumah Sa’id dan istrinya menjadi tempat bacaan Al-Qur’an terdengar. Bacaan yang indah itu mengingatkan kita untuk mencintai Al-Qur’an.'],
    ['Rendah hati', 'Sa’id termasuk sahabat yang diberi kabar gembira tentang surga. Ia tidak mengejar kemasyhuran. Kita dapat belajar berbuat baik tanpa harus mencari pujian.'],
  ]),
  10: book('Sahabat yang dapat dipercaya', '#4e7b70', [
    ['Hijrah dan kesabaran', 'Abu Ubaidah RA termasuk orang yang awal memeluk Islam. Ia meninggalkan tempat tinggalnya dalam perjalanan hijrah. Ia dikenal rendah hati dan sabar.'],
    ['Amanah yang besar', 'Ketika utusan Najran membutuhkan seorang guru terpercaya, Rasulullah ﷺ memilih Abu Ubaidah. Ia dikenal dengan gelar Aminul Ummah, orang kepercayaan umat ini.'],
    ['Pemimpin sederhana', 'Walaupun mendapat tugas besar sebagai pemimpin, Abu Ubaidah hidup sederhana. Ia mengajarkan bahwa kedudukan bukan alasan untuk hidup berlebihan.'],
  ]),
  11: book('Kasih sayang dan dukungan', '#9c5b73', [
    ['Saudagar yang mulia', 'Khadijah RA adalah wanita yang dihormati dan pandai berdagang. Ia mengenal kejujuran Muhammad ﷺ melalui perniagaan. Mereka kemudian menikah.'],
    ['Menenteramkan hati', 'Saat Rasulullah ﷺ pulang setelah menerima wahyu pertama, Khadijah menenangkan dan mendukung beliau. Ia mengingatkan bahwa Rasulullah selalu jujur dan suka menolong.'],
    ['Saling menguatkan', 'Ketika dakwah Islam menghadapi masa sulit, Khadijah tetap mendukung Rasulullah ﷺ dengan kasih sayang dan hartanya. Kisahnya mengajarkan arti kesetiaan.'],
  ]),
  12: book('Gemar bertanya dan belajar', '#81649b', [
    ['Cinta ilmu', 'Aisyah RA adalah putri Abu Bakar dan istri Rasulullah ﷺ. Ia memiliki rasa ingin tahu yang besar dan senang belajar tentang agama.'],
    ['Menghafal dengan teliti', 'Aisyah memperhatikan banyak ajaran dan kebiasaan baik Rasulullah ﷺ. Ia menjaga riwayat-riwayat tersebut dengan teliti sehingga umat dapat belajar darinya.'],
    ['Guru yang dermawan', 'Setelah Rasulullah ﷺ wafat, banyak orang datang belajar kepada Aisyah. Ia juga dikenal suka bersedekah. Kita dapat meneladaninya dengan belajar dan berbagi ilmu.'],
  ]),
  13: book('Sabar dan penuh kasih', '#b16c61', [
    ['Anak yang penyayang', 'Fatimah RA adalah putri Rasulullah ﷺ yang sangat menyayangi ayahnya. Ia tumbuh dengan melihat keteladanan beliau, bahkan ketika keluarga mereka menghadapi kesulitan.'],
    ['Hidup sederhana', 'Fatimah dan Ali RA menjalani kehidupan yang sederhana setelah menikah. Fatimah membantu mengurus rumah dengan sabar meskipun pekerjaan sehari-hari melelahkan.'],
    ['Dzikir sebelum tidur', 'Rasulullah ﷺ mengajarkan Fatimah membaca Subhanallah 33 kali, Alhamdulillah 33 kali, dan Allahu Akbar 34 kali sebelum tidur. Kita pun dapat membiasakan dzikir ini.'],
  ]),
  14: book('Berani membantu keluarga', '#b48339', [
    ['Bekal perjalanan', 'Asma’ RA adalah putri Abu Bakar. Pada masa hijrah, ia membantu menyiapkan bekal bagi Rasulullah ﷺ dan ayahnya. Ia menunjukkan keberanian dan perhatian kepada keluarga.'],
    ['Dua ikat pinggang', 'Ketika tidak menemukan tali untuk mengikat perbekalan, Asma’ menggunakan bagian ikat pinggangnya. Ia dikenal dengan gelar Dzatun Nithaqain, pemilik dua ikat pinggang.'],
    ['Kebaikan sepanjang hidup', 'Asma’ tetap teguh dan suka bersedekah. Ia mengajarkan kita agar tidak ragu berbagi kebaikan kepada orang yang membutuhkan.'],
  ]),
  15: book('Iman yang tidak goyah', '#347c83', [
    ['Tetap beriman', 'Bilal RA pernah menjadi budak dan menghadapi perlakuan yang sangat berat karena memeluk Islam. Ia tetap meyakini bahwa Allah Maha Esa.'],
    ['Manisnya kebebasan', 'Abu Bakar RA membantu memerdekakan Bilal. Rasulullah ﷺ kemudian memilih Bilal untuk mengumandangkan azan. Bilal dikenal sebagai muazin pertama.'],
    ['Suara persaudaraan', 'Pada Fathu Makkah, Bilal mengumandangkan azan di Ka’bah. Kisahnya mengingatkan kita bahwa manusia harus saling menghormati, tanpa membeda-bedakan warna kulit atau kedudukan.'],
  ]),
  16: book('Perjalanan mencari kebenaran', '#607d4e', [
    ['Perjalanan panjang', 'Salman RA berasal dari Persia. Ia melakukan perjalanan ke berbagai negeri untuk mencari kebenaran dan belajar dari para guru. Perjalanannya membawanya ke Madinah.'],
    ['Menemukan Islam', 'Salman bertemu Rasulullah ﷺ dan menerima Islam. Beliau dan para sahabat membantu Salman memperoleh kebebasan. Salman pun menjadi bagian dari persaudaraan umat.'],
    ['Ide yang bermanfaat', 'Ketika Madinah menghadapi ancaman, Salman mengusulkan pembuatan parit. Sarannya membantu masyarakat melindungi kota. Ilmu dan pengalaman dapat berguna bagi orang lain.'],
  ]),
  17: book('Keberanian dan keikhlasan', '#766d46', [
    ['Memilih jalan Islam', 'Khalid RA dikenal memiliki keterampilan memimpin. Setelah memeluk Islam, ia menggunakan kemampuannya untuk membantu umat.'],
    ['Menjalankan tanggung jawab', 'Pada Perang Mu’tah, Khalid menerima tugas memimpin pasukan dalam keadaan sulit. Ia berusaha menjaga keselamatan pasukan. Rasulullah ﷺ memberinya gelar Saifullah.'],
    ['Tetap ikhlas', 'Ketika tugas kepemimpinannya berubah, Khalid tetap menjalankan tanggung jawabnya. Kisah ini mengajarkan kita bahwa berbuat baik tidak harus menjadi pemimpin.'],
  ]),
  18: book('Mengajar dengan kelembutan', '#b77136', [
    ['Pilihan yang mulia', 'Mush’ab RA tumbuh dalam keluarga berada. Setelah memeluk Islam, kehidupannya berubah menjadi lebih sederhana. Ia tetap memilih menjaga iman.'],
    ['Guru di Madinah', 'Rasulullah ﷺ memilih Mush’ab untuk mengajarkan Islam di Madinah. Dengan sabar dan lembut, ia membacakan Al-Qur’an kepada penduduk.'],
    ['Ketulusan seorang sahabat', 'Mush’ab mengutamakan imannya daripada kemewahan. Ia wafat dalam Perang Uhud. Kita dapat belajar bahwa ketulusan lebih berharga daripada penampilan dan harta.'],
  ]),
  19: book('Mencintai ilmu dan hewan', '#547d95', [
    ['Belajar di Madinah', 'Abu Hurairah RA berasal dari Yaman. Setelah memeluk Islam, ia tinggal dekat Masjid Nabawi dan banyak belajar dari Rasulullah ﷺ.'],
    ['Rajin menghafal', 'Abu Hurairah bersungguh-sungguh mengingat sabda Rasulullah ﷺ. Ia dikenal sebagai salah satu sahabat yang banyak meriwayatkan hadits.'],
    ['Sahabat penyayang', 'Abu Hurairah juga mendoakan ibunya. Julukannya berkaitan dengan anak kucing. Kisahnya mengajak kita mencintai keluarga, menyayangi hewan, dan terus menimba ilmu.'],
  ]),
  20: book('Belajar akhlak yang lembut', '#9d7148', [
    ['Anas kecil', 'Saat masih kecil, Anas RA mulai membantu Rasulullah ﷺ. Ibunya ingin agar Anas mendapat kesempatan belajar dari beliau.'],
    ['Diperlakukan dengan baik', 'Selama sepuluh tahun, Anas merasakan kelembutan akhlak Rasulullah ﷺ. Beliau tidak membentak Anas ketika ia melakukan kekeliruan.'],
    ['Kebaikan yang diteruskan', 'Rasulullah ﷺ mendoakan Anas agar mendapat keberkahan. Ketika dewasa, Anas meneruskan ilmu tentang akhlak yang baik kepada generasi berikutnya.'],
  ]),
};
export const sahabatArt = (id: number, chapter = 0) => `/kisah-sahabat-v1/${String(id).padStart(2,'0')}-${Math.max(0, Math.min(2,chapter))+1}.webp`;
