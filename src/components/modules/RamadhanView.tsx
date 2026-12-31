import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  ChevronDown,
  Copy,
  Flame,
  Loader2,
  Minus,
  MoonStar,
  Plus,
  Share2,
  Trash2,
} from 'lucide-react';
import { BRAND_LOGO_PATH } from '../../data/constants';
import { generateImsakiyahPosterCanvas } from '../../services/imsakiyahPoster';
import { fetchMonthlyImsakiyah } from '../../services/prayerApi';
import type { CityInfo, PrayerTimesData, UserProgress } from '../../types';

type RamadhanPage = 'hub' | 'qadha' | 'imsakiyah' | 'khatam' | 'zakat' | 'panduan';
type GuideTab = 'puasa' | 'tarawih' | 'sepuluh-malam';

export interface RamadhanViewProps {
  prayerData: PrayerTimesData;
  city: CityInfo;
  progress: UserProgress;
  onToggleKhatamJuz: (juz: number) => void;
  onChangeKhatamMultiplier: (mult: 1 | 2 | 3) => void;
  onUpdateKhatamPages: (pages: number) => void;
  onUpdateRamadhanTracker: (
    updater: (prev: NonNullable<UserProgress['ramadhanTracker']>) => NonNullable<UserProgress['ramadhanTracker']>
  ) => void;
  onAddQadha: (date: string, note: string) => boolean;
  onToggleQadha: (id: string) => void;
  onDeleteQadha: (id: string) => void;
  onOpenQuran: () => void;
  onOpenDoa: () => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

const RAMADHAN_START_1448 = new Date('2027-02-08T00:00:00+07:00');
const TOTAL_QURAN_PAGES = 604;

const DEFAULT_CHECKLIST_ITEMS: { id: string; label: string }[] = [
  { id: 'puasa-wajib', label: 'Puasa Wajib' },
  { id: 'sahur', label: 'Makan Sahur' },
  { id: 'tarawih', label: 'Sholat Tarawih' },
  { id: 'witir', label: 'Sholat Witir' },
  { id: 'tilawah', label: "Tilawah Al-Qur'an" },
  { id: 'sedekah', label: 'Sedekah Harian' },
];

const RAMADHAN_MENU_CARDS: {
  id: Exclude<RamadhanPage, 'hub'>;
  title: string;
  iconSrc: string;
  fallbackDesc: string;
}[] = [
  {
    id: 'qadha',
    title: 'Qadha Puasa',
    iconSrc: '/assets/aistudio/image_69bb6926.webp',
    fallbackDesc: 'Catat jadwal & tandai selesai',
  },
  {
    id: 'imsakiyah',
    title: 'Imsakiyah 30 Hari',
    iconSrc: '/assets/aistudio/image_e9860bac.webp',
    fallbackDesc: 'Tabel lengkap 1–30 Ramadhan',
  },
  {
    id: 'khatam',
    title: 'Target Khatam',
    iconSrc: '/assets/aistudio/image_0056a9ac.webp',
    fallbackDesc: '0/604 halaman (0%)',
  },
  {
    id: 'zakat',
    title: 'Kalkulator Zakat',
    iconSrc: '/assets/aistudio/image_34514105.webp',
    fallbackDesc: 'Zakat Fitrah, Mal & 8 Asnaf',
  },
  {
    id: 'panduan',
    title: 'Panduan & 10 Malam',
    iconSrc: '/assets/aistudio/image_a9987364.webp',
    fallbackDesc: 'Puasa, Tarawih & Lailatul Qadar',
  },
];

const EIGHT_ASNAF: { num: number; name: string; desc: string }[] = [
  { num: 1, name: 'Fakir', desc: 'Tidak memiliki harta dan penghasilan untuk kebutuhan pokok harian.' },
  { num: 2, name: 'Miskin', desc: 'Memiliki pekerjaan/harta namun belum mencukupi kebutuhan dasar.' },
  { num: 3, name: 'Amil', desc: 'Petugas yang dipercaya mengumpulkan, mengelola, dan menyalurkan zakat.' },
  { num: 4, name: 'Muallaf', desc: 'Orang yang baru memeluk Islam dan perlu dikuatkan hatinya.' },
  { num: 5, name: 'Riqab', desc: 'Upaya memerdekakan hamba sahaya atau membebaskan belenggu perbudakan.' },
  { num: 6, name: 'Gharimin', desc: 'Orang yang terlilit utang untuk kebutuhan mendesak dan halal.' },
  { num: 7, name: 'Fi Sabilillah', desc: 'Pejuang di jalan Allah dalam dakwah, pendidikan, dan kebaikan umat.' },
  { num: 8, name: 'Ibnu Sabil', desc: 'Musafir yang kehabisan bekal dalam perjalanan ketaatan.' },
];

interface GuideAccordionItem {
  id: string;
  title: string;
  summary: string;
  points: string[];
  arabic?: string;
  latin?: string;
  translation?: string;
}

const GUIDE_DATA: Record<GuideTab, GuideAccordionItem[]> = {
  puasa: [
    {
      id: 'syarat-rukun',
      title: 'Syarat & Rukun Puasa + Niat',
      summary: 'Syarat wajib, rukun utama, serta lafaz niat puasa Ramadhan.',
      points: [
        'Syarat wajib: Beragama Islam, baligh, berakal sehat, dan mampu berpuasa.',
        'Rukun puasa: (1) Niat di malam hari sebelum terbit fajar, (2) Menahan diri dari segala pembatal puasa sejak fajar hingga maghrib.',
        'Bagi yang lupa berniat di malam hari untuk puasa fardhu, sebagian ulama menganjurkan berniat untuk sebulan penuh di awal Ramadhan sebagai langkah kehati-hatian.',
      ],
      arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَٰذِهِ السَّنَةِ لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma ghadin ‘an adaa-i fardhi syahri ramadhaana haadzihis-sanati lillaahi ta’aalaa.',
      translation: 'Aku berniat berpuasa esok hari untuk menunaikan kewajiban bulan Ramadhan tahun ini karena Allah Ta’ala.',
    },
    {
      id: 'pembatal',
      title: 'Yang Membatalkan & Tidak Membatalkan',
      summary: 'Hal-hal yang membatalkan puasa vs perkara yang tetap sah.',
      points: [
        'Membatalkan: Makan/minum dengan sengaja, muntah dengan sengaja, berhubungan suami istri di siang hari, haid atau nifas, serta keluar mani dengan sengaja.',
        'Tidak membatalkan: Makan/minum karena benar-benar lupa, berkumur dan menghirup air wudhu tanpa berlebihan, menelan ludah sendiri, mandi/keramas, suntik non-nutrisi, dan bersiwak/sikat gigi dengan hati-hati.',
      ],
    },
    {
      id: 'keringanan',
      title: 'Keringanan, Qadha & Fidyah',
      summary: 'Aturan rukhsah bagi musafir, sakit, lansia, dan ibu hamil/menyusui.',
      points: [
        'Wajib Qadha saja: Orang sakit yang masih diharapkan sembuh, musafir dalam perjalanan jauh, serta perempuan haid atau nifas.',
        'Wajib Fidyah saja: Lansia yang sudah tidak mampu berpuasa dan penderita sakit menahun (memberi makan 1 orang miskin per hari yang ditinggalkan).',
        'Ibu hamil/menyusui: Boleh berbuka jika khawatir terhadap diri sendiri atau bayi, kemudian mengganti dengan qadha (dan/atau fidyah sesuai mazhab yang diikuti).',
      ],
    },
    {
      id: 'sunnah-faq',
      title: 'Sunnah Puasa & FAQ Singkat',
      summary: 'Amalan sunnah untuk menyempurnakan pahala puasa Ramadhan.',
      points: [
        'Mengakhirkan waktu sahur mendekati imsak karena di dalamnya terdapat keberkahan.',
        'Menyegerakan berbuka begitu masuk waktu Maghrib (diawali kurma atau air putih).',
        'Menjaga lisan dari ghibah, amarah, dan perbuatan sia-sia.',
        'FAQ — Apakah tidur seharian membatalkan puasa? Tidak batal, namun mengurangi kesempatan meraih pahala ibadah Ramadhan.',
      ],
    },
  ],
  tarawih: [
    {
      id: 'tata-cara',
      title: 'Tata Cara Sholat Tarawih & Witir',
      summary: 'Urutan pelaksanaan sholat malam Ramadhan secara berjamaah maupun sendiri.',
      points: [
        'Waktu pelaksanaan: Setelah sholat Isya hingga menjelang terbit fajar (Subuh).',
        'Dikerjakan 2 rakaat salam (paling utama menurut mayoritas ulama), boleh berjamaah di masjid atau munfarid di rumah.',
        'Ditutup dengan sholat Witir berjumlah ganjil (1 atau 3 rakaat).',
      ],
    },
    {
      id: 'bilangan-niat',
      title: 'Bilangan Rakaat & Niat',
      summary: 'Pilihan 8+3 atau 20+3 rakaat beserta lafaz niat Tarawih.',
      points: [
        'Keduanya memiliki dasar kuat dalam khazanah Ahlussunnah: 8 rakaat + 3 witir (11 rakaat) maupun 20 rakaat + 3 witir (23 rakaat).',
        'Yang terpenting adalah kekhusyukan, tuma’ninah dalam gerakan, serta konsistensi menjalankannya setiap malam Ramadhan.',
      ],
      arabic: 'أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ لِلَّهِ تَعَالَى',
      latin: 'Ushallii sunnatat-taraawiihi rak‘ataini lillaahi ta’aalaa.',
      translation: 'Aku berniat sholat sunnah Tarawih dua rakaat karena Allah Ta’ala.',
    },
    {
      id: 'doa-kamilin',
      title: 'Doa Kamilin Setelah Tarawih',
      summary: 'Doa penutup penuh harap setelah selesai rangkaian sholat Tarawih.',
      points: [
        'Dibaca secara khusyuk setelah selesai seluruh rakaat sholat Tarawih sebelum mendirikan sholat Witir.',
        'Berisi permohonan kesempurnaan iman, penjagaan sholat, ampunan dosa, dan ketetapan hati dalam ketaatan.',
      ],
      arabic: 'اللَّهُمَّ اجْعَلْنَا بِالْإِيمَانِ كَامِلِينَ، وَلِلْفَرَائِضِ مُؤَدِّينَ، وَلِلصَّلَاةِ حَافِظِينَ، وَلِلزَّكَاةِ فَاعِلِينَ، وَلِمَا عِنْدَكَ طَالِبِينَ، وَلِعَفْوِكَ رَاجِينَ',
      latin: 'Allaahummaj‘alnaa bil-iimaani kaamiliin, wa lil-faraa-idhi mu-addiin, wa lish-shalaati haafizhiin, wa liz-zakaati faa‘iliin, wa limaa ‘indaka thaalibiin, wa li‘afwika raajiin.',
      translation: 'Ya Allah, jadikanlah kami orang-orang yang sempurna imannya, menunaikan kewajiban, menjaga sholat, menunaikan zakat, mencari apa yang di sisi-Mu, dan berharap ampunan-Mu.',
    },
  ],
  'sepuluh-malam': [
    {
      id: 'keutamaan-lq',
      title: 'Keutamaan Lailatul Qadar',
      summary: 'Malam yang lebih baik daripada seribu bulan pada 10 malam terakhir.',
      points: [
        'Dicari pada malam-malam ganjil di 10 malam terakhir Ramadhan (malam ke-21, 23, 25, 27, dan 29).',
        'Amal ibadah pada malam tersebut bernilai lebih baik dari seribu bulan (±83 tahun lebih).',
        'Rasulullah SAW mengencangkan ikat pinggang, menghidupkan malamnya, dan membangunkan keluarganya untuk beribadah.',
      ],
    },
    {
      id: 'doa-lq',
      title: "Doa Khusus Lailatul Qadar (Allahumma innaka 'afuwwun...)",
      summary: 'Doa utama yang diajarkan Rasulullah SAW kepada Sayyidah Aisyah RA.',
      points: [
        'Perbanyak membaca doa ini sepanjang malam ganjil maupun setiap malam di 10 hari terakhir Ramadhan.',
        'Dapat dibaca di dalam sujud, setelah sholat malam, maupun saat berdzikir dengan tenang.',
      ],
      arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
      latin: 'Allaahumma innaka ‘afuwwun tuhibbul ‘afwa fa‘fu ‘annii.',
      translation: 'Ya Allah, sesungguhnya Engkau Maha Pemaaf lagi menyukai pemaafan, maka maafkanlah aku.',
    },
    {
      id: 'itikaf',
      title: "Panduan I'tikaf & Amalan 10 Malam Terakhir",
      summary: 'Checklist ringkas meraih keberkahan puncak Ramadhan.',
      points: [
        "I'tikaf: Berdiam diri di masjid dengan niat mendekatkan diri kepada Allah, baik sehari penuh maupun beberapa jam di malam hari.",
        'Perbanyak tilawah Al-Qur’an, sholat tahajud, taubat & istighfar, serta sedekah rutin setiap malam (agar pasti bertepatan dengan Lailatul Qadar).',
      ],
      arabic: 'نَوَيْتُ أَنْ أَعْتَكِفَ فِي هَٰذَا الْمَسْجِدِ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu an a‘takifa fii haadzal masjidi sunnatan lillaahi ta’aalaa.',
      translation: "Aku berniat i'tikaf di masjid ini sebagai amalan sunnah karena Allah Ta'ala.",
    },
  ],
};

function addMinutesStr(timeStr: string, mins: number): string {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
  let total = (h * 60 + m + mins) % 1440;
  if (total < 0) total += 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

function formatRupiah(n: number): string {
  return `Rp ${Math.max(0, Math.round(n)).toLocaleString('id-ID')}`;
}

function formatDateId(date: Date): string {
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

interface Imsakiyah30Row {
  hari: number;
  tanggal: string;
  imsak: string;
  subuh: string;
  dzuhur: string;
  ashar: string;
  buka: string;
  isya: string;
}

function buildFallback30Days(base: PrayerTimesData): Imsakiyah30Row[] {
  const rows: Imsakiyah30Row[] = [];
  for (let i = 0; i < 30; i++) {
    const dt = new Date(2027, 1, 8 + i);
    const drift = Math.round(Math.sin((i / 30) * Math.PI) * 3);
    const subuh = addMinutesStr(base.Fajr, 2 - Math.floor(i / 10));
    const imsak = addMinutesStr(subuh, -10);
    rows.push({
      hari: i + 1,
      tanggal: formatDateId(dt),
      imsak,
      subuh,
      dzuhur: addMinutesStr(base.Dhuhr, 2 + drift),
      ashar: addMinutesStr(base.Asr, 2 - drift),
      buka: addMinutesStr(base.Maghrib, 2 + Math.floor(i / 12)),
      isya: addMinutesStr(base.Isha, 2 + Math.floor(i / 10)),
    });
  }
  return rows;
}

function computeCountdown(now: Date): { days: number; hours: number; minutes: number } {
  const diffMs = Math.max(0, RAMADHAN_START_1448.getTime() - now.getTime());
  const totalMins = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const minutes = totalMins % 60;
  return { days, hours, minutes };
}

function copyToClipboard(text: string): void {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
}

export const RamadhanView: React.FC<RamadhanViewProps> = ({
  prayerData,
  city,
  progress,
  onToggleKhatamJuz,
  onChangeKhatamMultiplier,
  onUpdateKhatamPages,
  onUpdateRamadhanTracker,
  onAddQadha,
  onToggleQadha,
  onDeleteQadha,
  onOpenQuran,
  onOpenDoa,
  onToast,
  onBack,
}) => {
  const [page, setPage] = useState<RamadhanPage>('hub');
  const [now, setNow] = useState(() => new Date());

  // Checklist input (Hub)
  const [newChecklistLabel, setNewChecklistLabel] = useState('');

  // Qadha inputs
  const [qadhaDate, setQadhaDate] = useState('');
  const [qadhaNote, setQadhaNote] = useState('');
  const [qadhaError, setQadhaError] = useState<string | null>(null);

  // Imsakiyah 30 Hari state
  const [imsakiyahRows, setImsakiyahRows] = useState<Imsakiyah30Row[]>(() =>
    buildFallback30Days(prayerData)
  );
  const [imsakiyahLoading, setImsakiyahLoading] = useState(false);
  const [exportingAction, setExportingAction] = useState<'download' | 'share' | null>(null);

  // Zakat state
  const [zakatJiwa, setZakatJiwa] = useState(1);
  const [zakatMode, setZakatMode] = useState<'uang' | 'beras'>('uang');
  const [zakatNominalPerJiwa, setZakatNominalPerJiwa] = useState(45000);
  const [hargaEmas, setHargaEmas] = useState(1450000);
  const [tabungan, setTabungan] = useState(0);
  const [emasGram, setEmasGram] = useState(0);
  const [penghasilanBulan, setPenghasilanBulan] = useState(0);

  // Panduan Accordion state
  const [guideTab, setGuideTab] = useState<GuideTab>('puasa');
  const [openAccordionId, setOpenAccordionId] = useState<string>('syarat-rukun');

  // Update countdown every 30s
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Fetch Imsakiyah 30 Hari Ramadhan 1448 H (Feb 8 – Mar 9, 2027) when opened
  useEffect(() => {
    if (page !== 'imsakiyah') return;
    let cancelled = false;
    setImsakiyahLoading(true);

    Promise.all([
      fetchMonthlyImsakiyah(city, 'kemenag', 2, 2027),
      fetchMonthlyImsakiyah(city, 'kemenag', 3, 2027),
    ])
      .then(([febRows, marRows]) => {
        if (cancelled) return;
        const combined: Imsakiyah30Row[] = [];
        const febSlice = febRows.filter((r) => r.day >= 8 && r.day <= 28);
        const marSlice = marRows.filter((r) => r.day >= 1 && r.day <= 9);

        const pushRow = (r: (typeof febRows)[number], dayIdx: number) => {
          const dt = new Date(2027, 1, 8 + dayIdx);
          // Apply +2m Kemenag RI ihtiyat safety margin cleanly
          const subuh = addMinutesStr(r.fajr, 2);
          const imsak = addMinutesStr(subuh, -10);
          combined.push({
            hari: dayIdx + 1,
            tanggal: formatDateId(dt),
            imsak,
            subuh,
            dzuhur: addMinutesStr(r.dhuhr, 2),
            ashar: addMinutesStr(r.asr, 2),
            buka: addMinutesStr(r.maghrib, 2),
            isya: addMinutesStr(r.isha, 2),
          });
        };

        febSlice.forEach((r, idx) => pushRow(r, idx));
        marSlice.forEach((r, idx) => pushRow(r, febSlice.length + idx));

        if (combined.length >= 29) {
          setImsakiyahRows(combined.slice(0, 30));
        } else {
          setImsakiyahRows(buildFallback30Days(prayerData));
        }
        setImsakiyahLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setImsakiyahRows(buildFallback30Days(prayerData));
          setImsakiyahLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [page, city, prayerData]);

  const tracker = progress.ramadhanTracker ?? {
    activeDay: 1,
    completedByDay: {},
    customItems: [],
    khatamPages: 0,
  };
  const activeDay = Math.min(30, Math.max(1, tracker.activeDay || 1));
  const allChecklistItems = useMemo(
    () => [...DEFAULT_CHECKLIST_ITEMS, ...(tracker.customItems ?? [])],
    [tracker.customItems]
  );
  const completedToday = tracker.completedByDay[activeDay] ?? [];
  const completedTodayCount = allChecklistItems.filter((item) =>
    completedToday.includes(item.id)
  ).length;

  // Overall 30-day progress & streak
  const trackerStats = useMemo(() => {
    const totalChecks = allChecklistItems.length * 30;
    let totalDone = 0;
    let completedDays = 0;
    let currentStreak = 0;
    let runningStreak = 0;
    for (let d = 1; d <= 30; d++) {
      const doneList = tracker.completedByDay[d] ?? [];
      const doneCount = allChecklistItems.filter((it) => doneList.includes(it.id)).length;
      totalDone += doneCount;
      if (doneCount === allChecklistItems.length && allChecklistItems.length > 0) {
        completedDays++;
        runningStreak++;
        currentStreak = Math.max(currentStreak, runningStreak);
      } else {
        runningStreak = 0;
      }
    }
    const pct = totalChecks > 0 ? Math.round((totalDone / totalChecks) * 100) : 0;
    return { pct, streak: currentStreak, completedDays };
  }, [allChecklistItems, tracker.completedByDay]);

  const countdown = computeCountdown(now);

  // Khatam metrics
  const mult = progress.khatamMultiplier ?? 1;
  const totalTargetPages = TOTAL_QURAN_PAGES * mult;
  const khatamPages =
    typeof tracker.khatamPages === 'number'
      ? Math.max(0, Math.min(totalTargetPages, tracker.khatamPages))
      : Math.round((progress.khatamJuz.length / 30) * TOTAL_QURAN_PAGES);
  const khatamPct = Math.min(100, Math.round((khatamPages / totalTargetPages) * 100));
  const dailyTargetPages = Math.ceil(totalTargetPages / 30);
  const perSholatPages = Math.max(1, Math.round(dailyTargetPages / 5));
  const remainingPages = Math.max(0, totalTargetPages - khatamPages);

  // Zakat calculations
  const zakatFitrahUang = zakatJiwa * Math.max(0, zakatNominalPerJiwa);
  const zakatFitrahBeras = zakatJiwa * 2.5;
  const nisabMal = Math.max(0, hargaEmas) * 85;
  const totalHartaMal =
    Math.max(0, tabungan) +
    Math.max(0, emasGram) * Math.max(0, hargaEmas) +
    Math.max(0, penghasilanBulan) * 12;
  const isWajibMal = nisabMal > 0 && totalHartaMal >= nisabMal;
  const nominalZakatMal = isWajibMal ? totalHartaMal * 0.025 : 0;

  const qadhaDoneCount = progress.qadhaList.filter((q) => q.done).length;
  const qadhaPendingCount = progress.qadhaList.length - qadhaDoneCount;

  const navigateSub = (next: RamadhanPage) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleChecklistItem = (itemId: string) => {
    onUpdateRamadhanTracker((prev) => {
      const current = prev.completedByDay[activeDay] ?? [];
      const exists = current.includes(itemId);
      const next = exists ? current.filter((id) => id !== itemId) : [...current, itemId];
      return {
        ...prev,
        completedByDay: { ...prev.completedByDay, [activeDay]: next },
      };
    });
  };

  const handleAddCustomChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newChecklistLabel.trim();
    if (!label) return;
    const id = `custom-${Date.now()}`;
    onUpdateRamadhanTracker((prev) => ({
      ...prev,
      customItems: [...(prev.customItems ?? []), { id, label }],
    }));
    setNewChecklistLabel('');
    onToast(`Amalan "${label}" ditambahkan`);
  };

  const handleDeleteCustomChecklist = (id: string) => {
    onUpdateRamadhanTracker((prev) => {
      const nextByDay: Record<number, string[]> = {};
      for (const [k, list] of Object.entries(prev.completedByDay)) {
        nextByDay[Number(k)] = list.filter((x) => x !== id);
      }
      return {
        ...prev,
        customItems: (prev.customItems ?? []).filter((it) => it.id !== id),
        completedByDay: nextByDay,
      };
    });
  };

  const handleSubmitQadha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qadhaDate) {
      setQadhaError('Pilih tanggal terlebih dahulu.');
      return;
    }
    if (progress.qadhaList.some((q) => q.date === qadhaDate)) {
      setQadhaError('Tanggal tersebut sudah tercatat dalam daftar qadha Anda.');
      onToast('Tanggal qadha sudah ada');
      return;
    }
    const ok = onAddQadha(qadhaDate, qadhaNote.trim() || 'Qadha Puasa Ramadhan');
    if (ok) {
      setQadhaDate('');
      setQadhaNote('');
      setQadhaError(null);
    }
  };

  const handleToggleJuzSynced = (juz: number) => {
    const already = progress.khatamJuz.includes(juz);
    onToggleKhatamJuz(juz);
    const nextJuzCount = already
      ? Math.max(0, progress.khatamJuz.length - 1)
      : Math.min(30, progress.khatamJuz.length + 1);
    onUpdateKhatamPages(Math.round((nextJuzCount / 30) * TOTAL_QURAN_PAGES));
  };

  // ---------------- SUB-PAGE 1: QADHA PUASA ----------------
  if (page === 'qadha') {
    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => navigateSub('hub')}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Ramadhan
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-4">
            <form
              onSubmit={handleSubmitQadha}
              className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3.5"
            >
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/image_69bb6926.webp"
                  alt="Qadha Puasa"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl border-2 border-[#A7DFC0] object-cover"
                />
                <div>
                  <h2 className="text-base font-extrabold text-[#1C2B25]">Jadwalkan Qadha Puasa</h2>
                  <p className="text-xs text-[#56655D]">Pilih tanggal pengganti puasa yang belum ditunaikan.</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="date"
                  value={qadhaDate}
                  onChange={(e) => {
                    setQadhaDate(e.target.value);
                    setQadhaError(null);
                  }}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-semibold text-[#1C2B25] focus:outline-none focus:border-[#1F6352]"
                />
                <button
                  type="submit"
                  className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" /> Simpan
                </button>
              </div>

              <input
                type="text"
                value={qadhaNote}
                onChange={(e) => setQadhaNote(e.target.value)}
                placeholder="Catatan singkat (opsional, misal: hari ke-4)"
                className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs text-[#1C2B25] placeholder:text-[#8A948D] focus:outline-none focus:border-[#1F6352]"
              />

              {qadhaError && (
                <p className="text-xs font-bold text-rose-600">{qadhaError}</p>
              )}
            </form>

            <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#1C2B25] tabular-nums">
                Daftar Qadha ({progress.qadhaList.length})
              </h3>

              {progress.qadhaList.length === 0 ? (
                <div className="rounded-xl bg-[#F4EFE6] border border-dashed border-[#D6CCB3] p-6 text-center text-xs text-[#56655D]">
                  Belum ada jadwal qadha tercatat. Tambahkan tanggal di formulir atas.
                </div>
              ) : (
                <div className="space-y-2">
                  {progress.qadhaList.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border-2 px-3.5 py-2.5 flex items-center justify-between gap-2.5 transition-colors ${
                        item.done
                          ? 'bg-[#E6F4EC] border-[#B7D7C8]'
                          : 'bg-white border-[#E2D8C3]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleQadha(item.id)}
                        className="flex items-center gap-2.5 flex-1 text-left cursor-pointer min-w-0"
                      >
                        <span
                          className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                            item.done
                              ? 'bg-[#1F6352] border-[#1F6352] text-white'
                              : 'bg-white border-[#C8BEA8]'
                          }`}
                        >
                          {item.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <div className="min-w-0">
                          <div
                            className={`text-xs font-extrabold tabular-nums ${
                              item.done ? 'line-through text-[#1F6352]' : 'text-[#1C2B25]'
                            }`}
                          >
                            {new Date(`${item.date}T00:00:00`).toLocaleDateString('id-ID', {
                              weekday: 'short',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </div>
                          <div className="text-[11px] text-[#56655D] truncate">{item.note}</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteQadha(item.id)}
                        aria-label="Hapus jadwal qadha"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#1C2B25]">Ringkasan Qadha Puasa</h3>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] p-3">
                  <div className="text-[11px] font-medium text-[#56655D]">Total Daftar</div>
                  <div className="text-xl font-extrabold text-[#1C2B25] tabular-nums mt-0.5">
                    {progress.qadhaList.length}
                  </div>
                </div>
                <div className="rounded-xl bg-[#E6F4EC] border border-[#B7D7C8] p-3">
                  <div className="text-[11px] font-medium text-[#1F6352]">Selesai</div>
                  <div className="text-xl font-extrabold text-[#1F6352] tabular-nums mt-0.5">
                    {qadhaDoneCount}
                  </div>
                </div>
                <div className="rounded-xl bg-[#FEF9E7] border border-[#F3D999] p-3">
                  <div className="text-[11px] font-medium text-[#B45309]">Belum Selesai</div>
                  <div className="text-xl font-extrabold text-[#B45309] tabular-nums mt-0.5">
                    {qadhaPendingCount}
                  </div>
                </div>
              </div>
            </div>

            <article className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#1C2B25]">Niat Puasa Qadha Ramadhan</h3>
                <button
                  type="button"
                  onClick={() => {
                    copyToClipboard(
                      'Niat Puasa Qadha Ramadhan\nنَوَيْتُ صَوْمَ غَدٍ عَنْ قَضَاءِ فَرْضِ شَهْرِ رَمَضَانَ لِلَّهِ تَعَالَى\nNawaitu shauma ghadin ‘an qadhaa-i fardhi syahri ramadhaana lillaahi ta’aalaa.\n"Aku berniat berpuasa esok hari untuk mengganti kewajiban puasa bulan Ramadhan karena Allah Ta’ala."'
                    );
                    onToast('Niat qadha disalin');
                  }}
                  className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin
                </button>
              </div>
              <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-xl p-4 text-right font-arabic text-2xl leading-[2.2] text-[#1C2B25]">
                نَوَيْتُ صَوْمَ غَدٍ عَنْ قَضَاءِ فَرْضِ شَهْرِ رَمَضَانَ لِلَّهِ تَعَالَى
              </div>
              <p className="text-xs italic font-semibold text-[#1F6352]">
                Nawaitu shauma ghadin &lsquo;an qadhaa-i fardhi syahri ramadhaana lillaahi ta&lsquo;aalaa.
              </p>
              <p className="text-xs text-[#43524B] leading-relaxed">
                &ldquo;Aku berniat berpuasa esok hari untuk mengganti (qadha) kewajiban puasa bulan Ramadhan karena Allah Ta&lsquo;ala.&rdquo;
              </p>
            </article>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- SUB-PAGE 2: JADWAL IMSAKIYAH 30 HARI ----------------
  if (page === 'imsakiyah') {
    const safeCitySlug = city.name.trim().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') || 'Kota';
    const fileName = `Jadwal-Imsakiyah-1448H-${safeCitySlug}.png`;

    const tzLabel =
      city.country === 'Malaysia'
        ? 'MYT / Waktu Setempat'
        : city.timezone?.includes('Makassar')
        ? 'WITA / Waktu Setempat'
        : city.timezone?.includes('Jayapura')
        ? 'WIT / Waktu Setempat'
        : 'WIB / Waktu Setempat';

    const buildPosterCanvas = async (): Promise<HTMLCanvasElement> => {
      return generateImsakiyahPosterCanvas(city.name, imsakiyahRows, tzLabel);
    };

    const triggerDownload = (canvas: HTMLCanvasElement) => {
      const link = document.createElement('a');
      link.download = fileName;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    const handleSavePoster = async () => {
      if (exportingAction) return;
      setExportingAction('download');
      try {
        const canvas = await buildPosterCanvas();
        triggerDownload(canvas);
        onToast(`Gambar tersimpan: ${fileName}`);
      } catch {
        onToast('Gagal menyiapkan gambar. Silakan coba lagi.');
      } finally {
        setExportingAction(null);
      }
    };

    const handleSharePoster = async () => {
      if (exportingAction) return;
      setExportingAction('share');
      try {
        const canvas = await buildPosterCanvas();
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob((b) => resolve(b), 'image/png')
        );
        if (blob && typeof File !== 'undefined') {
          const file = new File([blob], fileName, { type: 'image/png' });
          const nav = navigator as Navigator & {
            canShare?: (data?: ShareData) => boolean;
          };
          if (nav.share && (!nav.canShare || nav.canShare({ files: [file] }))) {
            try {
              await nav.share({
                title: `Jadwal Imsakiyah 1448 H — ${city.name}`,
                text: `Jadwal Imsakiyah 30 Hari Ramadhan 1448 H untuk ${city.name} dari Aplikasi Lentera Ibrahim.`,
                files: [file],
              });
              onToast('Jadwal berhasil dibagikan');
              return;
            } catch (err) {
              // If user cancelled share sheet, don't force download
              if ((err as DOMException)?.name === 'AbortError') return;
            }
          }
        }
        // Desktop / unsupported browser fallback: download PNG
        triggerDownload(canvas);
        onToast(`Gambar diunduh untuk dibagikan: ${fileName}`);
      } catch {
        onToast('Gagal menyiapkan gambar. Silakan coba lagi.');
      } finally {
        setExportingAction(null);
      }
    };

    return (
      <div className="space-y-3">
        {/* Baris Tombol Aksi */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
          <button
            type="button"
            onClick={() => navigateSub('hub')}
            className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Ramadhan
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSavePoster}
              disabled={exportingAction !== null || (imsakiyahLoading && imsakiyahRows.length === 0)}
              className="btn-3d-gold px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {exportingAction === 'download' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyiapkan Gambar...
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5" /> Simpan Gambar (PNG)
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSharePoster}
              disabled={exportingAction !== null || (imsakiyahLoading && imsakiyahRows.length === 0)}
              className="btn-3d-cream px-3.5 py-2 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {exportingAction === 'share' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyiapkan Gambar...
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" /> Bagikan
                </>
              )}
            </button>
          </div>
        </div>

        {/* Poster Kartu Jadwal Imsakiyah (Tampilan Web) */}
        <div
          className="bg-[#FCF9F2] border-2 rounded-3xl overflow-hidden shadow-md"
          style={{ borderColor: 'rgba(31, 99, 82, 0.30)' }}
        >
          {/* Header Poster Hijau Zamrud */}
          <div
            className="px-6 py-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{
              background: 'linear-gradient(90deg, #1F6352 0%, #257360 50%, #1F6352 100%)',
            }}
          >
            <div className="flex flex-col sm:flex-row items-center gap-3.5 text-center sm:text-left">
              <div className="bg-[#FCF9F2] px-3 py-1.5 rounded-2xl shadow-sm shrink-0 flex items-center justify-center">
                <img
                  src={BRAND_LOGO_PATH}
                  alt="Lentera Ibrahim"
                  className="h-11 w-auto object-contain"
                />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight leading-snug">
                  Jadwal Imsakiyah 30 Hari ({city.name})
                </h2>
                <p className="text-xs font-semibold mt-0.5" style={{ color: '#FDE68A' }}>
                  Ramadhan 1448 H • Perkiraan 8 Februari – 9 Maret 2027
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center sm:items-end gap-1 shrink-0">
              <span
                className="px-3.5 py-1 rounded-full text-xs font-extrabold whitespace-nowrap border"
                style={{
                  backgroundColor: 'rgba(253, 230, 138, 0.18)',
                  borderColor: 'rgba(253, 230, 138, 0.55)',
                  color: '#FDE68A',
                }}
              >
                Kemenag RI (+2m)
              </span>
              <span className="text-[11px] font-medium" style={{ color: 'rgba(255,255,255,0.85)' }}>
                {tzLabel}
              </span>
            </div>
          </div>

          {/* Tabel 30 Hari Rapi (horizontal scroll + min-w-[640px] di layar HP) */}
          <div className="overflow-x-auto custom-scroll">
            <table className="w-full min-w-[640px] text-xs text-left whitespace-nowrap">
              <thead
                className="border-b-2 border-[#E2D8C3]"
                style={{ backgroundColor: '#EFE8D8', color: '#1C2B25' }}
              >
                <tr>
                  <th className="px-4 py-3 font-extrabold text-center">HARI</th>
                  <th className="px-4 py-3 font-extrabold">TANGGAL</th>
                  <th className="px-4 py-3 font-extrabold text-[#1F6352] text-center">IMSAK</th>
                  <th className="px-4 py-3 font-extrabold text-center">SUBUH</th>
                  <th className="px-4 py-3 font-extrabold text-center">DZUHUR</th>
                  <th className="px-4 py-3 font-extrabold text-center">ASHAR</th>
                  <th className="px-4 py-3 font-extrabold text-center" style={{ color: '#D97706' }}>
                    BUKA
                  </th>
                  <th className="px-4 py-3 font-extrabold text-center">ISYA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DEC8]">
                {imsakiyahLoading && imsakiyahRows.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-[#56655D]">
                      Memuat jadwal Imsakiyah...
                    </td>
                  </tr>
                ) : (
                  imsakiyahRows.map((row, idx) => (
                    <tr
                      key={row.hari}
                      style={{
                        backgroundColor: idx % 2 === 0 ? '#FCF9F2' : '#F5EFE2',
                      }}
                    >
                      <td className="px-4 py-2.5 text-center font-extrabold text-[#1F6352] tabular-nums">
                        {row.hari}
                      </td>
                      <td className="px-4 py-2.5 text-[#374151] font-medium">{row.tanggal}</td>
                      <td className="px-4 py-2.5 text-center font-extrabold text-[#14532D] tabular-nums">
                        {row.imsak}
                      </td>
                      <td className="px-4 py-2.5 text-center tabular-nums text-[#1C2B25]">
                        {row.subuh}
                      </td>
                      <td className="px-4 py-2.5 text-center tabular-nums text-[#1C2B25]">
                        {row.dzuhur}
                      </td>
                      <td className="px-4 py-2.5 text-center tabular-nums text-[#1C2B25]">
                        {row.ashar}
                      </td>
                      <td
                        className="px-4 py-2.5 text-center font-extrabold tabular-nums"
                        style={{ color: '#D97706' }}
                      >
                        {row.buka}
                      </td>
                      <td className="px-4 py-2.5 text-center tabular-nums text-[#1C2B25]">
                        {row.isya}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Watermark Poster */}
          <div className="bg-[#F4EFE6] border-t border-[#E2D8C3] px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px] text-[#1F6352] font-semibold">
            <span>Sumber: Aplikasi Lentera Ibrahim • Jadwal Sholat &amp; Imsakiyah</span>
            <span>Semoga Ramadhan 1448 H Penuh Berkah</span>
          </div>
        </div>
      </div>
    );
  }

  // ---------------- SUB-PAGE 3: TARGET KHATAM AL-QUR'AN ----------------
  if (page === 'khatam') {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigateSub('hub')}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Ramadhan
        </button>

        {/* Card 1: Overview & Multipliers */}
        <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1C2B25]">
                Target Khatam Al-Qur&lsquo;an
              </h2>
              <p className="text-xs text-[#56655D]">
                Atur target khatam 30 hari Ramadhan &amp; pantau capaian halamanmu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex p-1 rounded-xl bg-[#EFE9DA] border border-[#E2D8C3]">
                {([1, 2, 3] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChangeKhatamMultiplier(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                      mult === m ? 'bg-[#1F6352] text-white' : 'text-[#56655D] hover:text-[#1C2B25]'
                    }`}
                  >
                    {m}x Khatam
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onOpenQuran}
                className="btn-3d-gold px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" /> Baca Qur&lsquo;an
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-extrabold tabular-nums">
              <span className="text-[#1F6352]">{khatamPct}% Tercapai</span>
              <span className="text-[#56655D]">
                {khatamPages}/{totalTargetPages} hal
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-[#E6DEC8] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#1F6352] to-[#34D399] transition-all duration-300"
                style={{ width: `${khatamPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-[#E6F4EC] border border-[#B7D7C8] p-3.5">
              <div className="text-[11px] font-medium text-[#1F6352]">Target Harian</div>
              <div className="text-lg font-extrabold text-[#1F6352] tabular-nums mt-0.5">
                {dailyTargetPages} hal / hari
              </div>
            </div>
            <div className="rounded-2xl bg-[#FEF9E7] border border-[#F3D999] p-3.5">
              <div className="text-[11px] font-medium text-[#B45309]">Per Waktu Sholat</div>
              <div className="text-lg font-extrabold text-[#B45309] tabular-nums mt-0.5">
                ±{perSholatPages} hal / sholat
              </div>
            </div>
            <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-3.5">
              <div className="text-[11px] font-medium text-[#56655D]">Sisa Bacaan</div>
              <div className="text-lg font-extrabold text-[#1C2B25] tabular-nums mt-0.5">
                {remainingPages} halaman
              </div>
            </div>
          </div>
        </section>

        {/* Card 2: Grid 30 Juz & Quick Page Controls */}
        <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#1C2B25]">
              Tandai Juz yang Sudah Dibaca
            </h3>
            <span className="text-xs font-extrabold text-[#1F6352] tabular-nums">
              {progress.khatamJuz.length}/30 Juz selesai
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-10 gap-2">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => {
              const checked = progress.khatamJuz.includes(juz);
              return (
                <button
                  key={juz}
                  type="button"
                  onClick={() => handleToggleJuzSynced(juz)}
                  className={`py-2.5 px-1 rounded-xl border-2 border-b-4 text-[11px] font-extrabold tabular-nums transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 active:translate-y-[2px] active:border-b-2 ${
                    checked
                      ? 'bg-[#1F6352] border-[#164A3D] text-white'
                      : 'bg-white border-[#E2D8C3] text-[#1C2B25] hover:border-[#1F6352]'
                  }`}
                >
                  <span>JUZ {juz}</span>
                  {checked && <Check className="w-3 h-3 text-[#FDE68A]" />}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E6DEC8] flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-[#56655D]">Catat Halaman:</span>
            {[1, 2, 4, 10].map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => onUpdateKhatamPages(Math.min(totalTargetPages, khatamPages + inc))}
                className="btn-3d-cream px-3 py-1.5 text-xs cursor-pointer tabular-nums"
              >
                +{inc} Hal
              </button>
            ))}

            <div className="flex items-center gap-1.5 ml-auto">
              <label htmlFor="khatam-page-input" className="text-xs font-bold text-[#56655D]">
                Hal:
              </label>
              <input
                id="khatam-page-input"
                type="number"
                min={0}
                max={totalTargetPages}
                value={khatamPages}
                onChange={(e) => {
                  const val = Math.floor(Number(e.target.value));
                  onUpdateKhatamPages(
                    Number.isFinite(val) ? Math.max(0, Math.min(totalTargetPages, val)) : 0
                  );
                }}
                className="w-20 px-2.5 py-1.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-extrabold text-[#1C2B25] tabular-nums focus:outline-none focus:border-[#1F6352]"
              />
            </div>
          </div>
        </section>

        {/* Card 3: Doa Khatam Al-Qur'an */}
        <article className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-[#1C2B25]">Doa Khatam Al-Qur&lsquo;an</h3>
            <button
              type="button"
              onClick={() => {
                copyToClipboard(
                  "Doa Khatam Al-Qur'an\nاللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً\nAllaahummarhamnii bil-qur-aan waj‘alhu lii imaaman wa nuuran wa hudan wa rahmah.\n\"Ya Allah, rahmatilah aku dengan Al-Qur'an dan jadikanlah ia bagiku sebagai imam, cahaya, petunjuk, dan rahmat.\""
                );
                onToast("Doa Khatam Al-Qur'an disalin");
              }}
              className="btn-3d-cream px-2.5 py-1.5 text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Salin
            </button>
          </div>
          <div className="bg-[#F7F2E7] border border-[#E6DEC8] rounded-xl p-4 text-right font-arabic text-2xl leading-[2.3] text-[#1C2B25]">
            اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً
          </div>
          <p className="text-xs italic font-semibold text-[#1F6352]">
            Allaahummarhamnii bil-qur-aan waj&lsquo;alhu lii imaaman wa nuuran wa hudan wa rahmah.
          </p>
          <p className="text-xs text-[#43524B] leading-relaxed">
            &ldquo;Ya Allah, rahmatilah aku dengan Al-Qur&lsquo;an dan jadikanlah ia bagiku sebagai imam, cahaya, petunjuk, dan rahmat.&rdquo;
          </p>
        </article>
      </div>
    );
  }

  // ---------------- SUB-PAGE 4: KALKULATOR ZAKAT ----------------
  if (page === 'zakat') {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigateSub('hub')}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Ramadhan
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {/* Zakat Fitrah */}
          <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/image_34514105.webp"
                  alt="Zakat Fitrah"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-xl border-2 border-[#F0BC8E] object-cover"
                />
                <div>
                  <h2 className="text-base font-extrabold text-[#1C2B25]">Kalkulator Zakat Fitrah</h2>
                  <p className="text-xs text-[#56655D]">Standar 2,5 kg beras atau setara uang per jiwa.</p>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white border-2 border-[#E2D8C3] rounded-xl px-3.5 py-2.5">
                <span className="text-xs font-extrabold text-[#1C2B25]">Jumlah Jiwa</span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setZakatJiwa((j) => Math.max(1, j - 1))}
                    className="btn-3d-cream w-8 h-8 flex items-center justify-center cursor-pointer"
                    aria-label="Kurangi jumlah jiwa"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-extrabold text-[#1F6352] tabular-nums">
                    {zakatJiwa}
                  </span>
                  <button
                    type="button"
                    onClick={() => setZakatJiwa((j) => j + 1)}
                    className="btn-3d-green w-8 h-8 flex items-center justify-center cursor-pointer"
                    aria-label="Tambah jumlah jiwa"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFE9DA] border border-[#E2D8C3]">
                <button
                  type="button"
                  onClick={() => setZakatMode('uang')}
                  className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    zakatMode === 'uang' ? 'bg-[#1F6352] text-white' : 'text-[#56655D]'
                  }`}
                >
                  Nominal Uang
                </button>
                <button
                  type="button"
                  onClick={() => setZakatMode('beras')}
                  className={`py-2 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    zakatMode === 'beras' ? 'bg-[#1F6352] text-white' : 'text-[#56655D]'
                  }`}
                >
                  Beras (2,5 kg/jiwa)
                </button>
              </div>

              {zakatMode === 'uang' && (
                <div className="space-y-1">
                  <label htmlFor="nominal-jiwa" className="text-xs font-bold text-[#43524B]">
                    Nominal per Jiwa (Rp)
                  </label>
                  <input
                    id="nominal-jiwa"
                    type="number"
                    min={0}
                    step={1000}
                    value={zakatNominalPerJiwa}
                    onChange={(e) => setZakatNominalPerJiwa(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-sm font-extrabold text-[#1C2B25] tabular-nums focus:outline-none focus:border-[#1F6352]"
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#1F6352] to-[#267561] text-white p-4 text-center">
              <div className="text-[11px] font-bold text-[#FDE68A] uppercase tracking-wider">
                Total Zakat Fitrah ({zakatJiwa} Jiwa)
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
                {zakatMode === 'uang'
                  ? formatRupiah(zakatFitrahUang)
                  : `${zakatFitrahBeras.toLocaleString('id-ID')} kg beras`}
              </div>
            </div>
          </section>

          {/* Zakat Mal */}
          <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div>
                <h2 className="text-base font-extrabold text-[#1C2B25]">Kalkulator Zakat Mal 2,5%</h2>
                <p className="text-xs text-[#56655D] tabular-nums">
                  Nisab tahunan: 85 gram emas ({formatRupiah(nisabMal)})
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label htmlFor="harga-emas" className="text-[11px] font-bold text-[#43524B]">
                    Harga Emas/gram (Rp)
                  </label>
                  <input
                    id="harga-emas"
                    type="number"
                    min={0}
                    value={hargaEmas}
                    onChange={(e) => setHargaEmas(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-bold tabular-nums focus:outline-none focus:border-[#1F6352]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="emas-gram" className="text-[11px] font-bold text-[#43524B]">
                    Emas Dimiliki (gram)
                  </label>
                  <input
                    id="emas-gram"
                    type="number"
                    min={0}
                    step={0.5}
                    value={emasGram}
                    onChange={(e) => setEmasGram(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-bold tabular-nums focus:outline-none focus:border-[#1F6352]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="tabungan" className="text-[11px] font-bold text-[#43524B]">
                    Tabungan / Deposito (Rp)
                  </label>
                  <input
                    id="tabungan"
                    type="number"
                    min={0}
                    value={tabungan}
                    onChange={(e) => setTabungan(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-bold tabular-nums focus:outline-none focus:border-[#1F6352]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="penghasilan" className="text-[11px] font-bold text-[#43524B]">
                    Penghasilan / bln (Rp)
                  </label>
                  <input
                    id="penghasilan"
                    type="number"
                    min={0}
                    value={penghasilanBulan}
                    onChange={(e) => setPenghasilanBulan(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-bold tabular-nums focus:outline-none focus:border-[#1F6352]"
                  />
                </div>
              </div>
            </div>

            <div
              className={`rounded-2xl border-2 p-4 space-y-1 ${
                isWajibMal
                  ? 'bg-[#E6F4EC] border-[#1F6352] text-[#14532D]'
                  : 'bg-[#F4EFE6] border-[#E2D8C3] text-[#43524B]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                <span>{isWajibMal ? 'Status: Wajib Zakat Mal' : 'Status: Belum Mencapai Nisab'}</span>
                <span className="tabular-nums">Total: {formatRupiah(totalHartaMal)}</span>
              </div>
              <div className="text-2xl font-extrabold tabular-nums">
                {formatRupiah(nominalZakatMal)}
              </div>
              <p className="text-[11px] opacity-80">
                {isWajibMal
                  ? '2,5% dari total harta yang telah mencapai nisab & haul 1 tahun.'
                  : 'Tambahkan simpanan untuk melihat simulasi zakat mal 2,5%.'}
              </p>
            </div>
          </section>
        </div>

        {/* 8 Asnaf */}
        <section className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 space-y-3.5">
          <h3 className="text-sm sm:text-base font-extrabold text-[#1C2B25]">
            8 Golongan Penerima Zakat (Asnaf)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {EIGHT_ASNAF.map((item) => (
              <div
                key={item.num}
                className="rounded-xl bg-white border-2 border-[#E2D8C3] p-3.5 space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#E6F2EC] border border-[#B7D7C8] text-[#1F6352] text-xs font-extrabold flex items-center justify-center tabular-nums">
                    {item.num}
                  </span>
                  <h4 className="text-xs font-extrabold text-[#1C2B25]">{item.name}</h4>
                </div>
                <p className="text-[11px] text-[#56655D] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ---------------- SUB-PAGE 5: PANDUAN & 10 MALAM ----------------
  if (page === 'panduan') {
    const items = GUIDE_DATA[guideTab];
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => navigateSub('hub')}
          className="btn-3d-cream px-3.5 py-2 text-xs inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Ramadhan
        </button>

        {/* Tabs + Doa Ramadhan Shortcut */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex p-1 rounded-2xl bg-[#E8E0CF] border border-[#D8CEB9]">
            {(
              [
                { id: 'puasa', label: 'Puasa' },
                { id: 'tarawih', label: 'Tarawih' },
                { id: 'sepuluh-malam', label: '10 Malam' },
              ] as { id: GuideTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setGuideTab(tab.id);
                  setOpenAccordionId(GUIDE_DATA[tab.id][0].id);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                  guideTab === tab.id
                    ? 'bg-[#1F6352] text-white shadow-xs'
                    : 'text-[#43524B] hover:text-[#1C2B25]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenDoa}
            className="btn-3d-gold px-4 py-2 text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            Doa-Doa Ramadhan <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Accordions */}
        <div className="space-y-3">
          {items.map((acc) => {
            const isOpen = openAccordionId === acc.id;
            return (
              <div
                key={acc.id}
                className="bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenAccordionId(isOpen ? '' : acc.id)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F7F2E7] transition-colors"
                >
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#1C2B25]">
                      {acc.title}
                    </h3>
                    <p className="text-xs text-[#56655D] mt-0.5">{acc.summary}</p>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-[#1F6352] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-[#E6DEC8] space-y-3.5">
                    <ul className="space-y-2 text-xs sm:text-sm text-[#43524B] leading-relaxed">
                      {acc.points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1F6352] mt-2 shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    {acc.arabic && (
                      <div className="rounded-xl bg-[#F7F2E7] border border-[#E6DEC8] p-4 space-y-2">
                        <p className="font-arabic text-right text-2xl leading-[2.2] text-[#1C2B25]">
                          {acc.arabic}
                        </p>
                        {acc.latin && (
                          <p className="text-xs italic font-semibold text-[#1F6352]">{acc.latin}</p>
                        )}
                        {acc.translation && (
                          <p className="text-xs text-[#43524B] leading-relaxed">
                            &ldquo;{acc.translation}&rdquo;
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- HALAMAN UTAMA RAMADHAN (HUB) ----------------
  return (
    <div className="space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6352] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
      </div>

      {/* Banner Countdown Hijau Zamrud */}
      <section className="bg-gradient-to-br from-[#1F6352] to-[#267561] text-white rounded-2xl p-6 text-center space-y-3 border-2 border-[#164A3D] border-b-4 shadow-sm">
        <div className="flex flex-col items-center gap-1">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FDE68A]/20 border border-[#FDE68A]/45 text-[#FDE68A] text-xs font-extrabold">
            <MoonStar className="w-3.5 h-3.5" /> Menuju Ramadhan 1448 H
          </span>
          <span className="text-[11px] font-medium text-white/80">
            Hari ini: {prayerData.hijriDay} {prayerData.hijriMonthName} {prayerData.hijriYear} H (Kemenag RI)
          </span>
        </div>

        {/* 3 Glass Countdown Boxes */}
        <div className="flex justify-center gap-3 pt-1">
          {[
            { val: countdown.days, label: 'HARI' },
            { val: countdown.hours, label: 'JAM' },
            { val: countdown.minutes, label: 'MENIT' },
          ].map((box) => (
            <div
              key={box.label}
              className="w-20 sm:w-24 rounded-2xl bg-white/12 border border-white/25 backdrop-blur-xs py-3 px-2"
            >
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums leading-none">
                {String(box.val).padStart(2, '0')}
              </div>
              <div className="text-[10px] font-bold tracking-wider text-[#FDE68A] mt-1.5">
                {box.label}
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-0.5 pt-1">
          <p className="text-xs sm:text-sm font-bold text-[#FDE68A]">
            Perkiraan 1 Ramadhan 1448 H: 8 Februari 2027
          </p>
          <p className="text-[11px] text-white/80 max-w-xl mx-auto">
            Fitur Ramadhan dibuka lebih awal untuk persiapan &amp; pratinjau jadwal sebelum memasuki bulan puasa.
          </p>
        </div>
      </section>

      {/* Grid 5 Kartu Menu Ramadhan */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 my-4">
        {RAMADHAN_MENU_CARDS.map((card) => {
          const desc =
            card.id === 'khatam'
              ? `${khatamPages}/${TOTAL_QURAN_PAGES} halaman (${Math.min(100, Math.round((khatamPages / TOTAL_QURAN_PAGES) * 100))}%)`
              : card.fallbackDesc;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => navigateSub(card.id)}
              className="card-3d-tactile p-4 text-center flex flex-col items-center justify-between gap-2.5 h-full"
            >
              <img
                src={card.iconSrc}
                alt={card.title}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-2xl border-2 border-[#E2D8C3] border-b-4 object-cover shadow-xs"
              />
              <div>
                <h2 className="text-xs sm:text-sm font-extrabold text-[#1C2B25] leading-snug">
                  {card.title}
                </h2>
                <p className="text-[11px] text-[#56655D] mt-0.5 leading-snug tabular-nums">
                  {desc}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Panel Bawah 2 Kolom */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Stats + Kalender 30 Hari */}
        <div className="lg:col-span-5 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[#E6F4EC] border border-[#B7D7C8] py-2.5 px-2">
              <div className="text-[10px] font-bold text-[#1F6352]">Progres</div>
              <div className="text-base font-extrabold text-[#1F6352] tabular-nums">
                {trackerStats.pct}%
              </div>
            </div>
            <div className="rounded-xl bg-[#FFEDD5] border border-[#FDBA74] py-2.5 px-2">
              <div className="text-[10px] font-bold text-[#C2410C] inline-flex items-center justify-center gap-0.5">
                <Flame className="w-3 h-3" /> Streak
              </div>
              <div className="text-base font-extrabold text-[#C2410C] tabular-nums">
                {trackerStats.streak} Hari
              </div>
            </div>
            <div className="rounded-xl bg-[#F4EFE6] border border-[#E6DEC8] py-2.5 px-2">
              <div className="text-[10px] font-bold text-[#56655D]">Hari Aktif</div>
              <div className="text-base font-extrabold text-[#1C2B25] tabular-nums">
                {activeDay}/30
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#1C2B25] inline-flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4 text-[#1F6352]" />
                Kalender 30 Hari Ramadhan
              </h3>
              <span className="text-[10px] font-bold text-[#1F6352] tabular-nums">
                {trackerStats.completedDays} tuntas
              </span>
            </div>

            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => {
                const isActive = day === activeDay;
                const doneArr = tracker.completedByDay[day] ?? [];
                const doneCount = allChecklistItems.filter((it) => doneArr.includes(it.id)).length;
                const isAllDone = allChecklistItems.length > 0 && doneCount === allChecklistItems.length;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() =>
                      onUpdateRamadhanTracker((prev) => ({ ...prev, activeDay: day }))
                    }
                    className={`relative h-10 rounded-xl border-2 text-xs font-extrabold tabular-nums transition-all cursor-pointer flex items-center justify-center ${
                      isActive
                        ? 'bg-[#1F6352] border-[#164A3D] text-white shadow-xs'
                        : isAllDone
                        ? 'bg-[#E6F4EC] border-[#52A877] text-[#14532D]'
                        : 'bg-white border-[#E2D8C3] text-[#1C2B25] hover:border-[#1F6352]'
                    }`}
                  >
                    {day}
                    {isAllDone && (
                      <span
                        className={`w-2 h-2 rounded-full absolute top-1 right-1 ${
                          isActive ? 'bg-[#FDE68A]' : 'bg-[#1F6352]'
                        }`}
                        aria-label="Checklist selesai"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Checklist Amalan Harian */}
        <div className="lg:col-span-7 bg-[#FCF9F2] border-2 border-[#E2D8C3] border-b-4 rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C2B25]">
                Amalan Hari ke-{activeDay} Ramadhan
              </h3>
              <span className="px-2.5 py-1 rounded-full bg-[#E6F4EC] border border-[#B7D7C8] text-[#1F6352] text-xs font-extrabold tabular-nums">
                {completedTodayCount}/{allChecklistItems.length} selesai
              </span>
            </div>

            <div className="space-y-2">
              {allChecklistItems.map((item) => {
                const checked = completedToday.includes(item.id);
                const isCustom = item.id.startsWith('custom-');
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border-2 px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                      checked
                        ? 'bg-[#E6F4EC] border-[#52A877]'
                        : 'bg-white border-[#E2D8C3] hover:border-[#1F6352]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleChecklistItem(item.id)}
                      className="flex items-center gap-3 flex-1 text-left cursor-pointer min-w-0"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-[#1F6352] border-[#1F6352] text-white'
                            : 'bg-white border-[#C8BEA8]'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-bold truncate ${
                          checked ? 'line-through text-[#1F6352]' : 'text-[#1C2B25]'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>

                    {isCustom && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomChecklist(item.id)}
                        aria-label={`Hapus ${item.label}`}
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-500 hover:bg-rose-50 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleAddCustomChecklist} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#E6DEC8]">
            <input
              type="text"
              value={newChecklistLabel}
              onChange={(e) => setNewChecklistLabel(e.target.value)}
              placeholder="Tambah checklist sendiri (misal: Sholat Dhuha)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#E2D8C3] text-xs font-medium text-[#1C2B25] placeholder:text-[#8A948D] focus:outline-none focus:border-[#1F6352]"
            />
            <button
              type="submit"
              className="btn-3d-green px-4 py-2.5 text-xs inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Tambah
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
