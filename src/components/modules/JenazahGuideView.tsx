import { useUiText } from '../../services/UiLanguageContext';
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Copy,
  User,
  Users,
} from 'lucide-react';

export interface JenazahGuideViewProps {
  activeStage?: number;
  onSetActiveStage?: (stage: number) => void;
  onPracticeJenazah: () => void;
  onPracticeGhaib?: () => void;
  onToast?: (msg: string) => void;
  onBack: () => void;
}

interface StageMeta {
  id: 1 | 2 | 3 | 4;
  label: string;
  rangeLabel: string;
  firstStep: number; // 1..7
  image: string;
  imageAlt: string;
  pillText: string;
}

const STAGES: StageMeta[] = [
  {
    id: 1,
    label: 'Memandikan',
    rangeLabel: 'Langkah 1–2',
    firstStep: 1,
    image: '/assets/aistudio/image_a2ce38e2.webp',
    imageAlt: 'Ilustrasi Tahap 1: Memandikan Jenazah',
    pillText: 'Tahap 1 • Memandikan Jenazah',
  },
  {
    id: 2,
    label: 'Mengkafani',
    rangeLabel: 'Langkah 3–4',
    firstStep: 3,
    image: '/assets/aistudio/image_d00b2548.webp',
    imageAlt: 'Ilustrasi Tahap 2: Mengkafani Jenazah',
    pillText: 'Tahap 2 • Mengkafani Jenazah',
  },
  {
    id: 3,
    label: 'Menyolatkan',
    rangeLabel: 'Langkah 5',
    firstStep: 5,
    image: '/assets/aistudio/image_dc8fb68a.webp',
    imageAlt: 'Ilustrasi Tahap 3: Menyolatkan Jenazah',
    pillText: 'Tahap 3 • Menyolatkan Jenazah',
  },
  {
    id: 4,
    label: 'Menguburkan',
    rangeLabel: 'Langkah 6–7',
    firstStep: 6,
    image: '/assets/aistudio/image_bc80ad3b.webp',
    imageAlt: 'Ilustrasi Tahap 4: Menguburkan Jenazah',
    pillText: 'Tahap 4 • Menguburkan Jenazah',
  },
];

interface StepDef {
  step: number; // 1..7
  stage: 1 | 2 | 3 | 4;
  title: string;
  intro: string;
  points: string[];
  rujukan?: string;
}

const STEPS: StepDef[] = [
  {
    step: 1,
    stage: 1,
    title: 'Persiapan & Syarat Memandikan',
    intro:
      'Sebelum mulai memandikan jenazah, pastikan tempat tertutup, peralatan lengkap, dan aurat jenazah selalu terjaga dengan penuh penghormatan.',
    points: [
      'Orang yang memandikan harus sejenis (laki-laki untuk jenazah laki-laki, perempuan untuk jenazah perempuan) atau mahram/pasangannya, serta amanah dalam menjaga rahasia kondisi jenazah.',
      'Siapkan air bersih secukupnya, sabun atau perasan daun bidara, air campuran kapur barus (untuk bilasan akhir), kain panjang penutup aurat, handuk, dan sarung tangan.',
      'Letakkan jenazah di tempat yang lebih tinggi (dipan/meja mandi) agar aliran air tidak menggenang dan memercik kembali ke badan jenazah.',
    ],
    rujukan: 'HR. Bukhari no. 1253 & Muslim no. 939',
  },
  {
    step: 2,
    stage: 1,
    title: 'Niat & Tata Cara Memandikan Jenazah',
    intro:
      'Pilih jenis jenazah untuk menyesuaikan lafaz niat memandikan, lalu basuh tubuh jenazah dengan lembut, bersih, dan tetap tertutup kain.',
    points: [
      'Bersihkan terlebih dahulu kotoran dari perut (dengan menekan perlahan) serta bagian qubul dan dubur menggunakan sarung tangan di balik kain penutup aurat.',
      'Wudhukan jenazah sebagaimana wudhu sholat dengan lembut, dimulai dari wajah, kedua lengan hingga siku, mengusap kepala, hingga kedua kaki.',
      'Guyurkan air sabun atau air daun bidara secara merata dimulai dari sisi kanan terlebih dahulu, lalu sisi kiri, dalam bilangan ganjil (3× atau 5× bila perlu).',
      'Akhiri dengan siraman air yang dicampur sedikit kapur barus, lalu keringkan tubuh jenazah dengan handuk bersih dan kering tanpa membuka aurat.',
    ],
    rujukan: 'HR. Bukhari no. 1254 & Muslim no. 939',
  },
  {
    step: 3,
    stage: 2,
    title: 'Menyiapkan Kain Kafan Putih',
    intro:
      'Gunakan kain kafan berwarna putih yang bersih, suci, tidak tipis menerawang, serta cukup panjang untuk menutup seluruh tubuh jenazah.',
    points: [
      'Untuk jenazah laki-laki: disunnahkan 3 lapis kain putih berukuran sama (tanpa gamis dan tanpa surban) yang ditumpuk sejajar.',
      'Untuk jenazah perempuan: disunnahkan 5 lapis kain, yakni kain bawah (sarung), kerudung kepala, baju kurung, serta 2 lembar kain pembungkus luar.',
      'Bentangkan 5 atau 7 utas tali pengikat kain kafan di bagian bawah lapisan kain (ujung kepala, bahu/dada, pinggang, lutut, dan ujung kaki) serta siapkan kapas dan wewangian non-alkohol.',
    ],
    rujukan: 'HR. Bukhari no. 1264 & Muslim no. 941',
  },
  {
    step: 4,
    stage: 2,
    title: 'Tata Cara Mengkafani & Mengikat',
    intro:
      'Baringkan jenazah dengan lembut di atas hamparan kain kafan yang telah disiapkan, lalu bungkus rapi dari lapisan dalam hingga luar.',
    points: [
      'Taburkan wewangian (kapur barus/minyak wangi) pada lipatan kain dan letakkan kapas pada anggota tubuh tertentu (wajah, persendian, dan anggota sujud).',
      'Tutupkan lembar kain kafan satu per satu mulai dari sisi kiri ke kanan, lalu sisi kanan ke kiri (khusus perempuan kenakan sarung, baju kurung, dan kerudung terlebih dahulu).',
      'Rapatkan seluruh lapisan pembungkus luar dari kepala hingga ujung kaki agar tidak ada bagian tubuh yang tersingkap.',
      'Ikat tali-tali pengikat secukupnya dengan simpul hidup di sebelah kiri tubuh jenazah agar mudah dilepas kembali ketika jenazah diletakkan di liang lahat.',
    ],
    rujukan: 'HR. Abu Dawud no. 3157 & Tirmidzi',
  },
  {
    step: 5,
    stage: 3,
    title: 'Tata Cara & Posisi Sholat Jenazah',
    intro:
      'Sholat jenazah hukumnya fardhu kifayah dan dilaksanakan dengan posisi berdiri penuh dalam 4 kali takbir tanpa rukuk, i’tidal, sujud, maupun duduk tasyahud.',
    points: [
      'Posisi imam: berdiri sejajar dengan bagian kepala jika jenazah laki-laki, dan sejajar dengan bagian tengah tubuh (pinggang) jika jenazah perempuan.',
      'Takbir ke-1: berniat dan membaca Surah Al-Fatihah secara lengkap dengan suara lirih (sirr).',
      'Takbir ke-2: membaca Shalawat Ibrahimiyah seperti pada tasyahud akhir sholat wajib.',
      'Takbir ke-3: membaca doa khusus memohon ampunan jenazah (-hu untuk laki-laki, -haa untuk perempuan), dilanjutkan Takbir ke-4 (doa penutup) dan Salam ke kanan serta ke kiri.',
    ],
    rujukan: 'HR. Bukhari no. 1331 & Muslim no. 951',
  },
  {
    step: 6,
    stage: 4,
    title: 'Memasukkan ke Liang Lahat & Doa',
    intro:
      'Antarkan jenazah dengan tenang, lalu turunkan ke liang lahat secara perlahan oleh para mahram atau orang terdekat dengan penuh kehati-hatian.',
    points: [
      'Masukkan jenazah dari arah kaki kubur sambil membaca doa meletakkan jenazah di bawah ini.',
      'Baringkan jenazah miring ke sisi kanan dengan wajah dan tubuh menghadap kiblat; ganjal punggung dan kepala dengan kepalan tanah agar posisi tidak terlentang.',
      'Lepaskan seluruh ikatan simpul tali kain kafan (terutama di bagian kepala, dada, dan kaki), lalu singkapkan sedikit kain di bagian pipi agar menyentuh tanah (sesuai anjuran sebagian ulama).',
    ],
    rujukan: 'HR. Abu Dawud no. 3213 & Tirmidzi no. 1046',
  },
  {
    step: 7,
    stage: 4,
    title: 'Menutup Kubur, Mendoakan & Adab Takziah',
    intro:
      'Sempurnakan pemakaman dengan menutup liang lahat secara rapi, mendoakan keteguhan jenazah, serta menghibur keluarga yang ditinggalkan.',
    points: [
      'Tutup rongga liang lahat menggunakan papan kayu atau batu pipih (lempengan) agar tanah tidak langsung menimpa tubuh jenazah.',
      'Timbun liang kubur dengan tanah secara perlahan hingga rata dan sedikit ditinggikan sekitar satu jengkal sebagai penanda makam (tambahkan batu nisan sederhana di kepala/kaki).',
      'Setelah selesai menguburkan, berhentilah sejenak di sisi makam untuk memohonkan ampunan dan keteguhan bagi jenazah saat ditanya malaikat.',
      'Lakukan adab takziah: ucapkan bela sungkawa, bantu kebutuhan keluarga yang berduka (seperti menyiapkan makanan), serta hindari meratap secara berlebihan.',
    ],
    rujukan: 'HR. Abu Dawud no. 3221 & Muslim no. 918',
  },
];

const NIAT_MEMANDIKAN = {
  laki: {
    arab: 'نَوَيْتُ الْغُسْلَ أَدَاءً عَنْ هَٰذَا الْمَيِّتِ لِلَّهِ تَعَالَى',
    latin: 'Nawaitul ghusla adaa-an ‘an haadzal mayyiti lillaahi ta‘aalaa.',
    arti: 'Aku berniat memandikan jenazah laki-laki ini karena Allah Ta‘ala.',
  },
  perempuan: {
    arab: 'نَوَيْتُ الْغُسْلَ أَدَاءً عَنْ هَٰذِهِ الْمَيِّتَةِ لِلَّهِ تَعَالَى',
    latin: 'Nawaitul ghusla adaa-an ‘an haadzihil mayyitati lillaahi ta‘aalaa.',
    arti: 'Aku berniat memandikan jenazah perempuan ini karena Allah Ta‘ala.',
  },
};

const DOA_LIANG_LAHAT = {
  arab: 'بِسْمِ اللَّهِ وَعَلَى مِلَّةِ رَسُولِ اللَّهِ',
  latin: "Bismillahi wa 'ala millati Rasulillah",
  arti: 'Dengan nama Allah dan di atas agama (ajaran) Rasulullah.',
  rujukan: 'HR. Abu Dawud no. 3213 & Tirmidzi no. 1046',
};

export const JenazahGuideView: React.FC<JenazahGuideViewProps> = ({
  activeStage = 1,
  onSetActiveStage,
  onPracticeJenazah,
  onPracticeGhaib,
  onToast,
  onBack,
}) => {
  const uiText = useUiText();
  const [currentStep, setCurrentStep] = useState<number>(() => {
    const matchedStage = STAGES.find((s) => s.id === activeStage);
    return matchedStage ? matchedStage.firstStep : 1;
  });
  const [mandiGender, setMandiGender] = useState<'laki' | 'perempuan'>('laki');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const stepDef = useMemo(
    () => STEPS.find((s) => s.step === currentStep) ?? STEPS[0],
    [currentStep]
  );

  const stageMeta = useMemo(
    () => STAGES.find((st) => st.id === stepDef.stage) ?? STAGES[0],
    [stepDef.stage]
  );

  const goToStep = (stepNum: number) => {
    const clamped = Math.min(7, Math.max(1, stepNum));
    setCurrentStep(clamped);
    const nextStage = STEPS.find((s) => s.step === clamped)?.stage ?? 1;
    onSetActiveStage?.(nextStage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopy = async (text: string, key: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedKey(key);
    onToast?.(msg);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1800);
  };

  const handleFinish = () => {
    onToast?.('Panduan pengurusan jenazah selesai dibaca.');
    goToStep(1);
  };

  const niatMandi = NIAT_MEMANDIKAN[mandiGender];

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Header Navigasi Atas */}
      <div className="jenazah-heading flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <button
          type="button"
          onClick={onBack}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali
        </button>

        <h1 className="text-lg sm:text-xl font-extrabold text-[#1F2937] text-center flex-1 min-w-0">
          Panduan Pengurusan Jenazah
        </h1>

        <span className="px-3.5 py-1.5 rounded-full bg-[#E3EFEA] border border-[#BDD7CA] text-xs font-extrabold text-[#1F6352] tabular-nums whitespace-nowrap shrink-0">
          Langkah {currentStep} / 7
        </span>
      </div>

      {/* Kartu Tab Tahap & Progress Bar 7 Segmen */}
      <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-4 mb-4 space-y-3">
        {/* Progress Bar 7 Segmen Horizontal */}
        <div
          className="grid grid-cols-7 gap-1.5"
          role="tablist"
          aria-label="Urutan 7 langkah pengurusan jenazah"
        >
          {STEPS.map((s) => {
            const isCompletedOrActive = s.step <= currentStep;
            const isCurrent = s.step === currentStep;
            return (
              <button
                key={s.step}
                type="button"
                onClick={() => goToStep(s.step)}
                title={`Langkah ${s.step}: ${s.title}`}
                aria-label={`Langkah ${s.step}: ${s.title}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-[#1F6352] ring-2 ring-[#1F6352]/25'
                    : isCompletedOrActive
                    ? 'bg-[#1F6352]'
                    : 'bg-[#E6DEC8] hover:bg-[#CFC4AE]'
                }`}
              />
            );
          })}
        </div>

        {/* Grid 4 Tombol Tahap */}
        <div className="jenazah-stage-grid grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {STAGES.map((st) => {
            const active = st.id === stepDef.stage;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => goToStep(st.firstStep)}
                className={`rounded-xl px-3 py-2.5 text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1F6352] border-2 border-[#164A3D] border-b-4 text-white shadow-xs'
                    : 'btn-3d-cream'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 tabular-nums ${
                    active
                      ? 'bg-white text-[#1F6352]'
                      : 'bg-[#F4EFE6] border border-[#DFD5C0] text-[#1F6352]'
                  }`}
                >
                  {st.id}
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="text-xs sm:text-sm font-extrabold truncate">{uiText(st.label)}</div>
                  <div
                    className={`text-[10px] font-semibold mt-0.5 ${
                      active ? 'text-white/80' : 'text-[#6E675C]'
                    }`}
                  >
                    {st.rangeLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Kartu Konten Utama 2 Kolom */}
      <article className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-3xl p-5 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
          {/* Kolom Kiri: Gambar Ilustrasi Tahap */}
          <div className="lg:col-span-5">
            <div className="bg-[#F4EFE6] border border-[#E6DEC8] rounded-2xl p-4 flex flex-col items-center justify-center min-h-[280px] h-full gap-3">
              <img
                src={stageMeta.image}
                alt={stageMeta.imageAlt}
                className="w-full max-h-72 object-contain rounded-xl"
                draggable={false}
              />
              <span className="px-3 py-1 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] text-[11px] font-extrabold text-[#1F6352]">
                {stageMeta.pillText}
              </span>
            </div>
          </div>

          {/* Kolom Kanan: Penjelasan, Bacaan & Navigasi */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {/* Pill Tahap */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-[#E3EFEA] border border-[#BDD7CA] text-[11px] font-extrabold text-[#1F6352]">
                  {stageMeta.pillText}
                </span>
                {stepDef.rujukan && (
                  <span className="text-[11px] font-bold text-[#6E675C]">{stepDef.rujukan}</span>
                )}
              </div>

              {/* Judul & Pengantar */}
              <div className="space-y-1.5">
                <h2 className="text-xl font-extrabold text-[#1F2937] leading-snug">
                  {uiText(stepDef.title)}
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5B53] leading-relaxed">{stepDef.intro}</p>
              </div>

              {/* Toggle Niat Memandikan Khusus Langkah 2 */}
              {currentStep === 2 && (
                <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-[#EAE1CF]">
                      <button
                        type="button"
                        onClick={() => setMandiGender('laki')}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          mandiGender === 'laki'
                            ? 'bg-[#1F6352] text-white shadow-2xs'
                            : 'text-[#4B5B53] hover:text-[#1C2B25]'
                        }`}
                      >
                        <User className="w-3.5 h-3.5" /> Jenazah Laki-laki
                      </button>
                      <button
                        type="button"
                        onClick={() => setMandiGender('perempuan')}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          mandiGender === 'perempuan'
                            ? 'bg-[#1F6352] text-white shadow-2xs'
                            : 'text-[#4B5B53] hover:text-[#1C2B25]'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" /> Jenazah Perempuan
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `Niat Memandikan Jenazah ${mandiGender === 'laki' ? 'Laki-laki' : 'Perempuan'}\n${niatMandi.arab}\n${niatMandi.latin}\n"${niatMandi.arti}"`,
                          'niat-mandi',
                          'Niat memandikan jenazah disalin'
                        )
                      }
                      className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'niat-mandi' ? (
                        <Check className="w-3.5 h-3.5 text-[#1F6352]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Salin
                    </button>
                  </div>

                  <p className="font-arabic text-right text-2xl sm:text-[26px] text-[#1C2B25] leading-[2.1]">
                    {niatMandi.arab}
                  </p>
                  <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                    {niatMandi.latin}
                  </p>
                  <p className="text-xs text-[#374151] leading-relaxed">
                    &ldquo;{niatMandi.arti}&rdquo;
                  </p>
                </div>
              )}

              {/* Daftar Poin Bernomor */}
              <ul className="space-y-2.5">
                {stepDef.points.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-[#1F2937] leading-relaxed">
                    <span className="w-6 h-6 rounded-full bg-[#E3EFEA] border border-[#BDD7CA] text-[#1F6352] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {/* 2 Tombol Pintasan Khusus Langkah 5 (Sholat Jenazah & Sholat Ghaib) */}
              {currentStep === 5 && (
                <div className="rounded-2xl bg-[#EBF3EF] border border-[#BDD7CA] p-4 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1F6352]">
                    <BookOpen className="w-4 h-4" />{uiText("Langsung Praktikkan Bacaan & Gerakan Sholat:")}</div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={onPracticeJenazah}
                      className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >{uiText("Buka Praktik Sholat Jenazah ")}<ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    {onPracticeGhaib && (
                      <button
                        type="button"
                        onClick={onPracticeGhaib}
                        className="btn-3d-cream px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >{uiText("Lihat Sholat Ghaib")}</button>
                    )}
                  </div>
                </div>
              )}

              {/* Kotak Doa Liang Lahat Khusus Langkah 6 */}
              {currentStep === 6 && (
                <div className="rounded-2xl bg-[#F4EFE6] border border-[#DFD5C0] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1F6352]">
                      Doa Meletakkan Jenazah di Liang Lahat
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `Doa Meletakkan Jenazah di Liang Lahat\n${DOA_LIANG_LAHAT.arab}\n${DOA_LIANG_LAHAT.latin}\n"${DOA_LIANG_LAHAT.arti}"\n(${DOA_LIANG_LAHAT.rujukan})`,
                          'doa-lahat',
                          'Doa liang lahat disalin'
                        )
                      }
                      className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'doa-lahat' ? (
                        <Check className="w-3.5 h-3.5 text-[#1F6352]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Salin
                    </button>
                  </div>

                  <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.1]">
                    {DOA_LIANG_LAHAT.arab}
                  </p>
                  <p className="text-xs sm:text-sm italic font-semibold text-[#1F6352]">
                    {DOA_LIANG_LAHAT.latin}
                  </p>
                  <p className="text-xs text-[#374151] leading-relaxed">
                    &ldquo;{DOA_LIANG_LAHAT.arti}&rdquo;
                  </p>
                  <p className="text-[11px] font-bold text-[#6E675C]">
                    Rujukan: {DOA_LIANG_LAHAT.rujukan}
                  </p>
                </div>
              )}
            </div>

            {/* Tombol Navigasi Bawah */}
            <div className="pt-4 border-t border-[#E6DEC8] flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentStep === 1}
                onClick={() => goToStep(currentStep - 1)}
                className="btn-3d-cream px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Sebelumnya
              </button>

              {currentStep < 7 ? (
                <button
                  type="button"
                  onClick={() => goToStep(currentStep + 1)}
                  className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >{uiText("Lanjut ")}<ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Selesai Panduan
                </button>
              )}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};
