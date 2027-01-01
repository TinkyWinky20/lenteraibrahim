// Original illustrations; each chapter has an independent scene.
// Cover artwork is reused for the one chapter it represents, not for other chapters.
const coverChapter: Record<number, number> = {
  1:1, 2:0, 3:3, 4:0, 5:0, 6:0, 7:0, 8:1, 9:1, 10:0,
  11:0, 12:2, 13:0, 14:2, 15:0, 16:2, 17:1, 18:1, 19:0, 20:2,
  21:1, 22:1, 23:0, 24:0, 25:3,
};
const special: Record<string, number> = { '6:1':26, '6:2':27, '14:0':28, '25:0':29, '11:2':30 };
export const prophetCover = (id: number) => `/kisah-nabi/buku-${String(id).padStart(2,'0')}.webp`;
export const prophetChapter = (id: number, index: number) => {
  if (index < 0 || coverChapter[id] === index) return prophetCover(id);
  const old = special[`${id}:${index}`];
  return old ? prophetCover(old) : `/kisah-nabi/bab-${String(id).padStart(2,'0')}-${String(index+1).padStart(2,'0')}.webp`;
};
const titles = [
  ['Awal kehidupan manusia','Ujian di taman surga','Memulai kehidupan di bumi'],
  ['Mencintai ilmu','Keterampilan dan dakwah','Keteguhan dalam kebenaran'],
  ['Seruan tauhid','Membangun bahtera','Datangnya banjir','Bahtera berlabuh'],
  ['Kaum ‘Ad dan kemakmuran','Seruan untuk bersyukur','Angin yang menjadi peringatan'],
  ['Negeri kaum Tsamud','Mukjizat unta betina','Akibat mengingkari peringatan'],
  ['Merenungi ciptaan Allah','Api yang tidak membakar','Meninggikan fondasi Ka’bah','Ujian ketaatan dan kurban'],
  ['Dakwah di negeri Sodom','Kesabaran menghadapi penolakan','Meninggalkan negeri Sodom'],
  ['Ujian di lembah Makkah','Mata air Zamzam','Bakti dalam ujian'],
  ['Kabar gembira kelahiran','Meneruskan dakwah tauhid','Lahirnya generasi penerus'],
  ['Kasih sayang seorang ayah','Kesabaran yang indah','Pertemuan kembali keluarga'],
  ['Mimpi dan sumur','Menjaga kehormatan','Menafsirkan mimpi','Memaafkan saudara'],
  ['Kelapangan dan kedermawanan','Ujian yang berat','Doa dan kesembuhan'],
  ['Perdagangan kaum Madyan','Seruan untuk berlaku jujur','Akibat menolak nasihat'],
  ['Peti di Sungai Nil','Dakwah kepada Fir’aun','Laut yang terbelah','Bukit Thur dan Taurat'],
  ['Mendampingi Nabi Musa','Perjalanan Bani Israil','Menjaga amanah'],
  ['Janji seorang pemimpin','Disiplin dan kesabaran','Negeri yang damai'],
  ['Keberanian menghadapi Jalut','Kerajaan dan Kitab Zabur','Sederhana dalam kelapangan'],
  ['Kerajaan dan rasa syukur','Pelajaran dari semut','Dakwah kepada Ratu Balqis'],
  ['Dakwah di Ba’labak','Keteguhan dalam penolakan','Hujan setelah kekeringan'],
  ['Belajar dari Nabi Ilyas','Meneruskan amanah dakwah','Kebaikan yang berkelanjutan'],
  ['Seruan di Ninawa','Ujian di tengah samudra','Doa dan pertolongan Allah'],
  ['Merawat Maryam','Doa penuh harapan','Kabar gembira Nabi Yahya'],
  ['Hikmah sejak kecil','Menyeru kepada taubat','Keberanian menjaga kebenaran'],
  ['Kelahiran Nabi Isa','Mukjizat dan dakwah','Kabar tentang nabi penutup','Pertolongan Allah'],
  ['Makkah dan wahyu pertama','Kesabaran dalam dakwah','Hijrah ke Madinah','Fathu Makkah dan pesan terakhir'],
];
export const prophetChapterTitle = (id: number, index: number) => titles[id-1]?.[index] ?? `Bagian ${index+1}`;
