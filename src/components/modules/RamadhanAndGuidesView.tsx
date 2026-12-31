import React, { useEffect, useMemo, useState } from 'react';
import { CustomModuleIcon } from '../MenuIcons';
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flame,
  HandHeart,
  Landmark,
  MoonStar,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import {
  JENAZAH_STAGES,
  SHOLAT_COLLECTION,
  SHOLAT_RUKUN_READINGS,
  TANAH_SUCI_DOAS,
  THAWAF_LAP_DUAS,
  UMROH_STEPS,
  getJenazahPrayerDetails,
} from '../../data/guidesData';
import {
  fetchMonthlyImsakiyah,
  type MonthlyImsakiyahDay,
} from '../../services/prayerApi';
import type { CityInfo, PrayerTimesData, SholatLastState, UserProgress } from '../../types';

// Helper to subtract minutes from HH:MM
function subtractMinutes(timeStr: string, mins: number): string {
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  let total = h * 60 + m - mins;
  if (total < 0) total += 1440;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

// Compute approximate days until next 1 Ramadhan from current Hijri month/day
function computeRamadhanCountdown(hijriMonth: number, hijriDay: number): {
  isRamadhan: boolean;
  daysLeft: number;
  label: string;
} {
  if (hijriMonth === 9) {
    return {
      isRamadhan: true,
      daysLeft: 0,
      label: `Ramadhan Hari ke-${hijriDay}`,
    };
  }
  const monthDiff = hijriMonth < 9 ? 9 - hijriMonth : 12 - hijriMonth + 9;
  const approxDays = Math.max(1, Math.round(monthDiff * 29.53 - hijriDay + 1));
  return {
    isRamadhan: false,
    daysLeft: approxDays,
    label: `±${approxDays} Hari Menuju 1 Ramadhan`,
  };
}

// =====================================================================
// 1. RAMADHAN MODULE
// =====================================================================
interface RamadhanViewProps {
  prayerData: PrayerTimesData;
  city: CityInfo;
  progress: UserProgress;
  onToggleKhatamJuz: (juz: number) => void;
  onChangeKhatamMultiplier: (mult: 1 | 2 | 3) => void;
  onAddQadha: (date: string, note: string) => boolean;
  onToggleQadha: (id: string) => void;
  onDeleteQadha: (id: string) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

type RamadhanSection = 'imsakiyah' | 'khatam' | 'niat' | 'amalan' | 'qadha';

export const RamadhanView: React.FC<RamadhanViewProps> = ({
  prayerData,
  city,
  progress,
  onToggleKhatamJuz,
  onChangeKhatamMultiplier,
  onAddQadha,
  onToggleQadha,
  onDeleteQadha,
  onToast,
  onBack,
}) => {
  const [section, setSection] = useState<RamadhanSection>('imsakiyah');
  const [qadhaDate, setQadhaDate] = useState('');
  const [qadhaNote, setQadhaNote] = useState('');
  const [qadhaError, setQadhaError] = useState<string | null>(null);
  const [monthlyCal, setMonthlyCal] = useState<MonthlyImsakiyahDay[]>([]);
  const [calOpen, setCalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMonthlyImsakiyah(city, progress.settings.method).then((rows) => {
      if (!cancelled) setMonthlyCal(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [city, progress.settings.method]);

  const countdown = computeRamadhanCountdown(prayerData.hijriMonth, prayerData.hijriDay);
  const imsakTime = subtractMinutes(prayerData.Fajr, 10);

  const khatamDone = progress.khatamJuz.length;
  const mult = progress.khatamMultiplier ?? 1;
  const pagesPerDay = 20 * mult;
  const pagesPerSholat = 4 * mult;

  const qadhaDoneCount = progress.qadhaList.filter((q) => q.done).length;
  const qadhaPendingCount = progress.qadhaList.length - qadhaDoneCount;

  const handleSubmitQadha = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qadhaDate) {
      setQadhaError('Pilih tanggal terlebih dahulu.');
      return;
    }
    const isDuplicate = progress.qadhaList.some((q) => q.date === qadhaDate);
    if (isDuplicate) {
      setQadhaError('Tanggal tersebut sudah tercatat dalam daftar qadha Anda.');
      onToast('Tanggal qadha duplikat tidak dapat ditambahkan');
      return;
    }
    const ok = onAddQadha(qadhaDate, qadhaNote.trim() || 'Qadha Puasa Ramadhan');
    if (ok) {
      setQadhaDate('');
      setQadhaNote('');
      setQadhaError(null);
    }
  };

  const featureCards: {
    id: RamadhanSection;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    tint: string;
    accent: string;
  }[] = [
    { id: 'imsakiyah', title: 'Jadwal Imsakiyah', subtitle: `Imsak ${imsakTime} · Buka ${prayerData.Maghrib}`, icon: Clock, tint: '#FEF9C3', accent: '#B45309' },
    { id: 'khatam', title: 'Target Khatam', subtitle: `${khatamDone}/30 Juz selesai`, icon: BookOpen, tint: '#E3EFEA', accent: '#1B5E4B' },
    { id: 'niat', title: 'Niat & Doa Buka', subtitle: 'Sahur, berbuka & qadha', icon: HandHeart, tint: '#EFF6FF', accent: '#1D4ED8' },
    { id: 'amalan', title: 'Lailatul Qadar', subtitle: "I'tikaf, Tarawih & zakat", icon: MoonStar, tint: '#F5F3FF', accent: '#6D28D9' },
    { id: 'qadha', title: 'Jadwal Qadha', subtitle: `${qadhaPendingCount} terjadwal · ${qadhaDoneCount} selesai`, icon: CalendarDays, tint: '#FFF1F2', accent: '#BE123C' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
      </div>

      {/* Emerald Countdown Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1B5E4B] to-[#246D58] text-white p-6 sm:p-8 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#FDE68A] text-xs font-bold">
            <MoonStar className="w-3.5 h-3.5" />
            {prayerData.hijriDay} {prayerData.hijriMonthName} {prayerData.hijriYear} H
          </div>
          <div className="flex items-center gap-3.5 pt-1">
            <CustomModuleIcon iconKey="ramadhan" alt="Ramadhan" className="w-12 h-12 rounded-2xl shadow-md ring-2 ring-white/25" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                Ramadhan &amp; Qadha Puasa
              </h1>
              <p className="text-sm text-white/85">
                Imsakiyah {city.name}, kalkulator khatam, niat puasa, dan pencatat qadha otomatis tanpa wajib login.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-white/12 border border-white/20 px-5 py-4 text-center shrink-0 min-w-[175px]">
          <div className="text-[11px] font-semibold text-[#FDE68A] uppercase tracking-wider">
            {countdown.isRamadhan ? 'Bulan Suci Berlangsung' : 'Hitung Mundur'}
          </div>
          <div className="text-2xl font-extrabold mt-1 tabular-nums">
            {countdown.isRamadhan ? `Hari ${prayerData.hijriDay}` : `±${countdown.daysLeft} Hari`}
          </div>
          <div className="text-[11px] text-white/80 mt-0.5">
            {countdown.isRamadhan ? 'Semoga berkah & diterima' : 'Menuju 1 Ramadhan'}
          </div>
        </div>
      </div>

      {/* 5-Card Grid Desktop / 2-Col Mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {featureCards.map((card) => {
          const Icon = card.icon;
          const active = section === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setSection(card.id)}
              className={`rounded-2xl p-4 border text-left transition-all cursor-pointer flex flex-col gap-2 ${
                active
                  ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white shadow-md -translate-y-0.5'
                  : 'bg-[#FCF9F2] border-[#E6DEC8] text-[#1C2B25] hover:border-[#1B5E4B]/50'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  active ? 'bg-white/15 text-[#FDE047]' : ''
                }`}
                style={!active ? { backgroundColor: card.tint, color: card.accent } : undefined}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-extrabold leading-tight">{card.title}</div>
                <div className={`text-[11px] mt-0.5 ${active ? 'text-white/80' : 'text-[#56655D]'}`}>
                  {card.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Section: Jadwal Imsakiyah */}
      {section === 'imsakiyah' && (
        <section className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#1C2B25]">Jadwal Imsakiyah Hari Ini</h2>
              <p className="text-xs text-[#56655D]">
                Lokasi aktif: <strong>{city.name}, {city.country}</strong> (Imsak dihitung 10 menit sebelum Subuh).
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#FEF9C3] border border-[#FDE047] text-[11px] font-bold text-[#854D0E]">
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Imsak', time: imsakTime, highlight: true },
              { label: 'Subuh', time: prayerData.Fajr },
              { label: 'Dzuhur', time: prayerData.Dhuhr },
              { label: 'Ashar', time: prayerData.Asr },
              { label: 'Maghrib (Buka)', time: prayerData.Maghrib, highlight: true },
              { label: 'Isya', time: prayerData.Isha },
            ].map((slot) => (
              <div
                key={slot.label}
                className={`rounded-2xl p-4 text-center border ${
                  slot.highlight
                    ? 'bg-[#1B5E4B] text-white border-[#1B5E4B]'
                    : 'bg-[#F4EFE6] text-[#1C2B25] border-[#E6DEC8]'
                }`}
              >
                <div className={`text-[11px] font-semibold ${slot.highlight ? 'text-[#FDE68A]' : 'text-[#56655D]'}`}>
                  {slot.label}
                </div>
                <div className="text-xl font-extrabold tabular-nums mt-1">{slot.time}</div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E6DEC8] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#1C2B25]">
                Kalender Imsakiyah Sebulan (AlAdhan calendarByCity)
              </div>
              <button
                type="button"
                onClick={() => setCalOpen((v) => !v)}
                className="px-3.5 py-1.5 rounded-xl bg-[#E3EFEA] hover:bg-[#D2E6DD] text-[#1B5E4B] text-xs font-extrabold cursor-pointer"
              >
                {calOpen ? 'Tutup Tabel Sebulan' : 'Lihat Jadwal Sebulan'}
              </button>
            </div>

            {calOpen && monthlyCal.length > 0 && (
              <div className="overflow-x-auto rounded-2xl border border-[#E6DEC8] max-h-80 overflow-y-auto custom-scroll">
                <table className="w-full text-xs text-left whitespace-nowrap">
                  <thead className="sticky top-0 bg-[#1B5E4B] text-white">
                    <tr>
                      <th className="px-3 py-2.5 font-bold">Tgl</th>
                      <th className="px-3 py-2.5 font-bold">Hijriyah</th>
                      <th className="px-3 py-2.5 font-bold">Imsak</th>
                      <th className="px-3 py-2.5 font-bold">Subuh</th>
                      <th className="px-3 py-2.5 font-bold">Dzuhur</th>
                      <th className="px-3 py-2.5 font-bold">Ashar</th>
                      <th className="px-3 py-2.5 font-bold">Maghrib</th>
                      <th className="px-3 py-2.5 font-bold">Isya</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6DEC8] bg-white">
                    {monthlyCal.map((row) => {
                      const isToday = row.day === new Date().getDate();
                      return (
                        <tr
                          key={row.day}
                          className={isToday ? 'bg-[#FEFCE8] font-extrabold text-[#1B5E4B]' : 'text-[#43524B]'}
                        >
                          <td className="px-3 py-2 tabular-nums">{row.day}</td>
                          <td className="px-3 py-2">{row.hijriLabel}</td>
                          <td className="px-3 py-2 tabular-nums">{row.imsak}</td>
                          <td className="px-3 py-2 tabular-nums">{row.fajr}</td>
                          <td className="px-3 py-2 tabular-nums">{row.dhuhr}</td>
                          <td className="px-3 py-2 tabular-nums">{row.asr}</td>
                          <td className="px-3 py-2 tabular-nums">{row.maghrib}</td>
                          <td className="px-3 py-2 tabular-nums">{row.isha}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section: Target Khatam Al-Qur'an */}
      {section === 'khatam' && (
        <section className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#1C2B25]">Kalkulator &amp; Checklist Khatam 30 Juz</h2>
              <p className="text-xs text-[#56655D]">Pilih target khatam selama 30 hari Ramadhan.</p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-[#EFE9DA]">
              {([1, 2, 3] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeKhatamMultiplier(m)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                    mult === m ? 'bg-[#1B5E4B] text-white shadow-xs' : 'text-[#56655D]'
                  }`}
                >
                  {m}× Khatam
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8] p-3.5">
              <div className="text-[11px] font-medium text-[#1B5E4B]">Target Harian</div>
              <div className="text-xl font-extrabold text-[#1B5E4B] tabular-nums">{pagesPerDay} hlm</div>
            </div>
            <div className="rounded-2xl bg-[#FEF9C3] border border-[#FDE047] p-3.5">
              <div className="text-[11px] font-medium text-[#854D0E]">Tiap Sholat Fardhu</div>
              <div className="text-xl font-extrabold text-[#B45309] tabular-nums">{pagesPerSholat} hlm</div>
            </div>
            <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-3.5">
              <div className="text-[11px] font-medium text-[#56655D]">Progres Juz</div>
              <div className="text-xl font-extrabold text-[#1C2B25] tabular-nums">{khatamDone}/30</div>
            </div>
          </div>

          <div className="h-3 rounded-full bg-[#EFE9DA] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1B5E4B] transition-all duration-300"
              style={{ width: `${(khatamDone / 30) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-10 gap-2">
            {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => {
              const checked = progress.khatamJuz.includes(juz);
              return (
                <button
                  key={juz}
                  type="button"
                  onClick={() => onToggleKhatamJuz(juz)}
                  className={`py-2.5 px-1 rounded-xl border text-xs font-extrabold tabular-nums transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    checked
                      ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white'
                      : 'bg-[#F4EFE6] border-[#E6DEC8] text-[#1C2B25] hover:border-[#1B5E4B]/60'
                  }`}
                >
                  <span>Juz {juz}</span>
                  {checked && <Check className="w-3 h-3 text-[#FDE047]" />}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Section: Niat & Doa Buka Puasa */}
      {section === 'niat' && (
        <section className="space-y-4">
          {[
            {
              title: 'Niat Puasa Ramadhan',
              arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هَٰذِهِ السَّنَةِ لِلَّهِ تَعَالَى',
              latin: 'Nawaitu shauma ghadin ‘an adaa-i fardhi syahri ramadhaana haadzihis-sanati lillaahi ta’aalaa.',
              translation: 'Aku berniat berpuasa esok hari untuk menunaikan kewajiban bulan Ramadhan tahun ini karena Allah Ta’ala.',
            },
            {
              title: 'Doa Berbuka Puasa (Shahih HR. Abu Dawud)',
              arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
              latin: 'Dzahabazh-zhama-u wabtallatil ‘uruuqu wa tsabatal ajru in syaa-allaah.',
              translation: 'Telah hilang rasa haus, urat-urat telah basah, dan insyaAllah pahala telah ditetapkan.',
            },
            {
              title: 'Niat Qadha Puasa Ramadhan',
              arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ قَضَاءِ فَرْضِ شَهْرِ رَمَضَانَ لِلَّهِ تَعَالَى',
              latin: 'Nawaitu shauma ghadin ‘an qadhaa-i fardhi syahri ramadhaana lillaahi ta’aalaa.',
              translation: 'Aku berniat berpuasa esok hari untuk mengganti (qadha) kewajiban puasa bulan Ramadhan karena Allah Ta’ala.',
            },
          ].map((item) => (
            <article key={item.title} className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#1C2B25]">{item.title}</h3>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`${item.title}\n${item.arabic}\n${item.latin}\n"${item.translation}"`).catch(() => {});
                    onToast(`${item.title} disalin`);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE9DA] hover:bg-[#E6DEC8] text-[11px] font-bold text-[#1C2B25] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin
                </button>
              </div>
              <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
                {item.arabic}
              </p>
              <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">{item.latin}</p>
              <p className="text-xs sm:text-sm text-[#43524B]">&ldquo;{item.translation}&rdquo;</p>
            </article>
          ))}
        </section>
      )}

      {/* Section: Amalan & Lailatul Qadar */}
      {section === 'amalan' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#6D28D9]">
              <Sparkles className="w-5 h-5" />
              <h2 className="text-base font-extrabold text-[#1C2B25]">Doa Malam Lailatul Qadar</h2>
            </div>
            <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
              اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي
            </p>
            <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">
              Allaahumma innaka ‘afuwwun tuhibbul ‘afwa fa’fu ‘annii.
            </p>
            <p className="text-xs sm:text-sm text-[#43524B]">
              &ldquo;Ya Allah, sesungguhnya Engkau Maha Pemaaf dan menyukai pemaafan, maka maafkanlah aku.&rdquo; (HR. Tirmidzi)
            </p>
          </div>

          {[
            {
              title: 'Sholat Tarawih & Witir',
              icon: MoonStar,
              desc: 'Menghidupkan malam Ramadhan secara berjamaah atau sendiri dengan tenang dan tuma’ninah, ditutup dengan sholat Witir.',
            },
            {
              title: "I'tikaf 10 Malam Terakhir",
              icon: Landmark,
              desc: 'Berdiam diri di masjid dengan niat ibadah pada 10 hari terakhir Ramadhan untuk meraih malam Lailatul Qadar yang lebih baik dari seribu bulan.',
            },
            {
              title: 'Zakat Fitrah',
              icon: HandHeart,
              desc: 'Wajib ditunaikan setiap muslim sebesar 1 sha’ (~2,5–2,7 kg beras atau senilai uang) paling lambat sebelum sholat Idul Fitri.',
            },
            {
              title: 'Sedekah & Memberi Buka Puasa',
              icon: Flame,
              desc: 'Memberi makan orang berpuasa berbuah pahala serupa tanpa mengurangi pahala orang yang berpuasa sedikit pun (HR. Tirmidzi).',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#E3EFEA] text-[#1B5E4B] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-extrabold text-[#1C2B25]">{item.title}</h3>
                </div>
                <p className="text-xs text-[#56655D] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </section>
      )}

      {/* Section: Catat & Jadwalkan Qadha Puasa */}
      {section === 'qadha' && (
        <section className="space-y-4">
          <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#1C2B25]">Catat &amp; Jadwalkan Qadha Puasa</h2>
                <p className="text-xs text-[#56655D]">Terbuka langsung tanpa wajib login dan tersimpan di perangkat.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#FEF9C3] border border-[#FDE047] text-xs font-extrabold text-[#854D0E] tabular-nums">
                  {qadhaPendingCount} Terjadwal
                </span>
                <span className="px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-extrabold text-[#1B5E4B] tabular-nums">
                  {qadhaDoneCount} Selesai
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmitQadha} className="grid grid-cols-1 sm:grid-cols-[180px_1fr_auto] gap-3">
              <input
                type="date"
                value={qadhaDate}
                onChange={(e) => {
                  setQadhaDate(e.target.value);
                  setQadhaError(null);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
              />
              <input
                type="text"
                value={qadhaNote}
                onChange={(e) => setQadhaNote(e.target.value)}
                placeholder="Catatan (misal: Ganti puasa hari ke-4)"
                className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm focus:outline-none focus:ring-2 focus:ring-[#1B5E4B]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            </form>

            {qadhaError && (
              <div className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700">
                {qadhaError}
              </div>
            )}

            {progress.qadhaList.length === 0 ? (
              <div className="rounded-2xl bg-[#F4EFE6] border border-dashed border-[#D6CCB3] p-8 text-center text-xs text-[#56655D]">
                Belum ada jadwal qadha puasa. Tambahkan tanggal di atas untuk mulai mencatat.
              </div>
            ) : (
              <div className="space-y-2.5">
                {progress.qadhaList.map((q) => (
                  <div
                    key={q.id}
                    className={`rounded-2xl p-4 border flex items-center justify-between gap-3 transition-colors ${
                      q.done ? 'bg-[#ECFDF5] border-[#A7F3D0]' : 'bg-[#F4EFE6] border-[#E6DEC8]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleQadha(q.id)}
                      className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                    >
                      <span
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                          q.done
                            ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white'
                            : 'bg-white border-[#C9BEA2]'
                        }`}
                      >
                        {q.done && <Check className="w-4 h-4" />}
                      </span>
                      <div>
                        <div className={`text-sm font-extrabold ${q.done ? 'line-through text-[#1B5E4B]' : 'text-[#1C2B25]'}`}>
                          {new Date(`${q.date}T00:00:00`).toLocaleDateString('id-ID', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="text-xs text-[#56655D]">{q.note}</div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          q.done
                            ? 'bg-[#1B5E4B] text-white'
                            : 'bg-[#FEF9C3] text-[#854D0E]'
                        }`}
                      >
                        {q.done ? 'Selesai' : 'Terjadwal'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteQadha(q.id)}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                        aria-label="Hapus jadwal qadha"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Niat Qadha card */}
          <div className="rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8] p-5 space-y-2">
            <div className="text-xs font-extrabold text-[#1B5E4B] uppercase tracking-wider">
              Pengingat Niat Qadha Puasa
            </div>
            <p className="font-arabic text-right text-xl sm:text-2xl text-[#1C2B25] leading-[2]">
              نَوَيْتُ صَوْمَ غَدٍ عَنْ قَضَاءِ فَرْضِ شَهْرِ رَمَضَانَ لِلَّهِ تَعَالَى
            </p>
            <p className="text-xs italic text-[#1B5E4B]">
              Nawaitu shauma ghadin ‘an qadhaa-i fardhi syahri ramadhaana lillaahi ta’aalaa.
            </p>
          </div>
        </section>
      )}
    </div>
  );
};

// =====================================================================
// 2. PANDUAN SHOLAT (WAJIB, SUNNAH, INSIDENTAL + MANDATORY GENDER FLOW)
// =====================================================================
interface SholatGuideViewProps {
  progress: UserProgress;
  onUpdateSholatState: (patch: Partial<SholatLastState>) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const SholatGuideView: React.FC<SholatGuideViewProps> = ({
  progress,
  onUpdateSholatState,
  onToast,
  onBack,
}) => {
  const sholatState = progress.sholatLastState;
  const tab = sholatState.tab ?? 'wajib';
  const selectedId = sholatState.selectedId ?? null;
  const jenazahGender = sholatState.jenazahGender ?? null;

  const list = useMemo(
    () => SHOLAT_COLLECTION.filter((item) => item.group === tab),
    [tab]
  );

  const selectedEntry = useMemo(
    () => SHOLAT_COLLECTION.find((item) => item.id === selectedId) ?? null,
    [selectedId]
  );

  // MANDATORY GENDER SELECTION FLOW for Sholat Jenazah & Sholat Ghaib
  if (selectedEntry?.isJenazahFlow && !jenazahGender) {
    const isGhaib = Boolean(selectedEntry.isGhaib);
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => onUpdateSholatState({ selectedId: null, jenazahGender: null })}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Sholat Insidental
        </button>

        <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-10 text-center space-y-6 shadow-sm">
          <div className="space-y-1.5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#E3EFEA] text-[#1B5E4B] text-[11px] font-extrabold">
              Langkah Wajib · Penyesuaian Dhamir &amp; Posisi Imam
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C2B25] tracking-tight">
              Pilih Jenis Jenazah ({isGhaib ? 'Sholat Ghaib' : 'Sholat Jenazah'})
            </h1>
            <p className="text-sm text-[#56655D] max-w-lg mx-auto">
              Bacaan niat, posisi berdiri imam, serta kata ganti (dhamir <em>-hu / -haa</em>) pada takbir ke-3 dan ke-4 akan disesuaikan otomatis.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <button
              type="button"
              onClick={() => onUpdateSholatState({ jenazahGender: 'laki' })}
              className="group rounded-3xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border-2 border-[#93C5FD] p-7 text-center transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer space-y-3"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white border border-[#93C5FD] flex items-center justify-center text-[#1D4ED8] shadow-xs group-hover:scale-105 transition-transform">
                <User className="w-8 h-8" />
              </div>
              <div>
                <div className="text-lg font-extrabold text-[#1E3A8A]">Jenazah Laki-laki</div>
                <div className="text-xs font-semibold text-[#1D4ED8]/85 mt-1">
                  Imam sejajar kepala · Dhamir &ldquo;-hu&rdquo;
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onUpdateSholatState({ jenazahGender: 'perempuan' })}
              className="group rounded-3xl bg-[#FDF2F8] hover:bg-[#FCE7F3] border-2 border-[#F9A8D4] p-7 text-center transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer space-y-3"
            >
              <div className="w-16 h-16 mx-auto rounded-2xl bg-white border border-[#F9A8D4] flex items-center justify-center text-[#BE185D] shadow-xs group-hover:scale-105 transition-transform">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <div className="text-lg font-extrabold text-[#831843]">Jenazah Perempuan</div>
                <div className="text-xs font-semibold text-[#BE185D]/85 mt-1">
                  Imam sejajar pinggang · Dhamir &ldquo;-haa&rdquo;
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // DETAIL VIEW FOR SHOLAT JENAZAH / GHAIB (AFTER GENDER CHOSEN)
  if (selectedEntry?.isJenazahFlow && jenazahGender) {
    const isGhaib = Boolean(selectedEntry.isGhaib);
    const details = getJenazahPrayerDetails(jenazahGender, isGhaib);

    const takbirs = [
      { num: 1, title: 'Takbir Pertama — Membaca Al-Fatihah', arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ · الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', latin: 'Membaca Surah Al-Fatihah secara lengkap dengan tenang (sirr).', meaning: 'Dilakukan setelah takbiratul ihram dan niat.' },
      { num: 2, title: 'Takbir Kedua — Membaca Shalawat', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ', latin: 'Allaahumma shalli ‘alaa Muhammad wa ‘alaa aali Muhammad...', meaning: 'Shalawat Ibrahimiyah seperti pada tasyahud akhir.' },
      { num: 3, title: `Takbir Ketiga — Doa Jenazah (${jenazahGender === 'laki' ? 'Dhamir -hu' : 'Dhamir -haa'})`, arabic: details.takbir3Arabic, latin: details.takbir3Latin, meaning: `Ya Allah, ampunilah ${jenazahGender === 'laki' ? 'dia (laki-laki)' : 'dia (perempuan)'}, rahmatilah, sejahterakanlah, dan maafkanlah.` },
      { num: 4, title: `Takbir Keempat — Doa Penutup (${jenazahGender === 'laki' ? 'Dhamir -hu' : 'Dhamir -haa'})`, arabic: details.takbir4Arabic, latin: details.takbir4Latin, meaning: `Ya Allah, janganlah Engkau halangi pahalanya bagi kami, janganlah beri fitnah sepeninggalnya, dan ampunilah kami serta ${jenazahGender === 'laki' ? 'dia (laki-laki)' : 'dia (perempuan)'}.` },
    ];

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onUpdateSholatState({ jenazahGender: null })}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Ganti Jenis Jenazah
          </button>
          <button
            type="button"
            onClick={() => onUpdateSholatState({ selectedId: null, jenazahGender: null })}
            className="text-xs font-bold text-[#56655D] hover:text-[#1C2B25] cursor-pointer"
          >
            Daftar Sholat
          </button>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-[#1B5E4B] to-[#246D58] text-white p-6 space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-[#FDE68A] text-[11px] font-bold">
            {jenazahGender === 'laki' ? 'Laki-laki (-hu)' : 'Perempuan (-haa)'} · 4 Takbir Tanpa Ruku&apos;/Sujud
          </div>
          <h1 className="text-2xl font-extrabold">{details.title}</h1>
          <p className="text-xs sm:text-sm text-white/90 font-semibold">{details.imamPos}</p>
        </div>

        {/* Niat Card */}
        <article className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#1B5E4B]">Niat</h2>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`${details.title}\n${details.niatArabic}\n${details.niatLatin}`).catch(() => {});
                onToast('Niat sholat disalin');
              }}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#EFE9DA] text-[11px] font-bold text-[#1C2B25] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" /> Salin
            </button>
          </div>
          <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
            {details.niatArabic}
          </p>
          <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">{details.niatLatin}</p>
        </article>

        {/* 4 Takbir Cards */}
        <div className="space-y-3.5">
          {takbirs.map((t) => (
            <article key={t.num} className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#1B5E4B] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  {t.num}
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-[#1C2B25]">{t.title}</h3>
              </div>
              <p className="font-arabic text-right text-2xl text-[#1C2B25] leading-[2.2]">{t.arabic}</p>
              <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">{t.latin}</p>
              <p className="text-xs text-[#56655D] leading-relaxed">{t.meaning}</p>
            </article>
          ))}

          <article className="rounded-2xl bg-[#E3EFEA] border border-[#B7D7C8] p-5 space-y-1">
            <h3 className="text-sm font-extrabold text-[#1B5E4B]">Salam Penutup</h3>
            <p className="font-arabic text-right text-xl text-[#1C2B25]">السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ</p>
            <p className="text-xs text-[#43524B]">Menoleh ke kanan lalu ke kiri mengucapkan salam.</p>
          </article>
        </div>
      </div>
    );
  }

  // DETAIL VIEW FOR REGULAR WAJIB / SUNNAH / INSIDENTAL
  if (selectedEntry) {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <button
          type="button"
          onClick={() => onUpdateSholatState({ selectedId: null, jenazahGender: null })}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Sholat
        </button>

        <article className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#E3EFEA] text-[#1B5E4B] text-[11px] font-extrabold">
                {selectedEntry.rakaat}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FEF9C3] text-[#854D0E] text-[11px] font-bold">
                {selectedEntry.time}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#1C2B25] pt-1">{selectedEntry.name}</h1>
            <p className="text-sm text-[#56655D] leading-relaxed">{selectedEntry.summary}</p>
          </div>

          {selectedEntry.niatArabic && (
            <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-5 space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#1B5E4B]">
                Bacaan Niat
              </div>
              <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
                {selectedEntry.niatArabic}
              </p>
              <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">{selectedEntry.niatLatin}</p>
              <p className="text-xs sm:text-sm text-[#43524B]">&ldquo;{selectedEntry.niatTranslation}&rdquo;</p>
            </div>
          )}
        </article>

        <div className="space-y-3">
          <h2 className="text-base font-extrabold text-[#1C2B25]">
            Ringkasan Rukun &amp; Bacaan (Takbiratul Ihram – Salam)
          </h2>
          {SHOLAT_RUKUN_READINGS.map((rk) => (
            <div key={rk.id} className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-[#1B5E4B] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  {rk.step}
                </span>
                <div>
                  <h3 className="text-sm font-extrabold text-[#1C2B25]">{rk.title}</h3>
                  <p className="text-xs text-[#56655D]">{rk.summary}</p>
                </div>
              </div>
              {rk.arabic && (
                <p className="font-arabic text-right text-xl sm:text-2xl text-[#1C2B25] leading-[2.1]">
                  {rk.arabic}
                </p>
              )}
              {rk.latin && <p className="text-xs italic font-medium text-[#1B5E4B]">{rk.latin}</p>}
              {rk.translation && <p className="text-xs text-[#43524B]">&ldquo;{rk.translation}&rdquo;</p>}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
        <div className="flex items-center gap-3 mt-1">
          <CustomModuleIcon iconKey="sholat" alt="Panduan Sholat" className="w-11 h-11 rounded-2xl shadow-xs" />
          <div>
            <h1 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight leading-tight">Panduan Sholat</h1>
            <p className="text-sm text-[#56655D]">
              Tata cara sholat Wajib, Sunnah, dan Insidental termasuk alur khusus Sholat Jenazah &amp; Ghaib.
            </p>
          </div>
        </div>
      </div>

      {/* 3 Tabs */}
      <div className="inline-flex p-1.5 rounded-2xl bg-[#EFE9DA] gap-1">
        {[
          { id: 'wajib' as const, label: 'Sholat Wajib (5)' },
          { id: 'sunnah' as const, label: 'Sholat Sunnah (8)' },
          { id: 'insidental' as const, label: 'Sholat Insidental (4)' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onUpdateSholatState({ tab: t.id, selectedId: null, jenazahGender: null })}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
              tab === t.id ? 'bg-[#1B5E4B] text-white shadow-xs' : 'text-[#43524B] hover:bg-white/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              onUpdateSholatState({
                tab: item.group,
                selectedId: item.id,
                jenazahGender: null,
              })
            }
            className="text-left rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] hover:border-[#1B5E4B] p-5 flex flex-col gap-2.5 transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  item.isJenazahFlow
                    ? 'bg-[#FEF9C3] text-[#854D0E] border border-[#FDE047]'
                    : 'bg-[#E3EFEA] text-[#1B5E4B]'
                }`}
              >
                {item.rakaat}
              </span>
              {item.isJenazahFlow && (
                <span className="text-[10px] font-extrabold text-[#1B5E4B]">Pilih L/P →</span>
              )}
            </div>
            <h2 className="text-base font-extrabold text-[#1C2B25]">{item.name}</h2>
            <p className="text-[11px] font-semibold text-[#1B5E4B]">{item.time}</p>
            <p className="text-xs text-[#56655D] leading-relaxed flex-1">{item.summary}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

// =====================================================================
// 3. PANDUAN JENAZAH (4 SEQUENTIAL STAGES + CTA TO SHOLAT JENAZAH)
// =====================================================================
interface JenazahGuideViewProps {
  activeStage: number;
  checkedIds: string[];
  onSetActiveStage: (stage: number) => void;
  onToggleCheck: (id: string) => void;
  onPracticeJenazah: () => void;
  onBack: () => void;
}

export const JenazahGuideView: React.FC<JenazahGuideViewProps> = ({
  activeStage,
  checkedIds,
  onSetActiveStage,
  onToggleCheck,
  onPracticeJenazah,
  onBack,
}) => {
  const safeStage = JENAZAH_STAGES.find((s) => s.stage === activeStage) ?? JENAZAH_STAGES[0];
  const doneCount = JENAZAH_STAGES.filter((s) => checkedIds.includes(s.id)).length;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
        <div className="flex items-center gap-3 mt-1">
          <CustomModuleIcon iconKey="jenazah" alt="Panduan Jenazah" className="w-11 h-11 rounded-2xl shadow-xs" />
          <div>
            <h1 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight leading-tight">
              Panduan Pengurusan Jenazah
            </h1>
            <p className="text-sm text-[#56655D]">
              4 tahapan fardhu kifayah berurutan: Memandikan, Mengkafani, Menyolatkan, dan Menguburkan.
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-4 space-y-2">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <span className="text-[#1C2B25]">Progres Pemahaman Tahapan</span>
          <span className="text-[#1B5E4B] tabular-nums">{doneCount} / 4 Tahap</span>
        </div>
        <div className="h-2.5 rounded-full bg-[#EFE9DA] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#1B5E4B] transition-all duration-300"
            style={{ width: `${(doneCount / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* 4 Sequential Stage Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {JENAZAH_STAGES.map((st) => {
          const isCurrent = st.stage === safeStage.stage;
          const isDone = checkedIds.includes(st.id);
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onSetActiveStage(st.stage)}
              className={`rounded-2xl p-4 border text-left transition-all cursor-pointer space-y-2 ${
                isCurrent
                  ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white shadow-md'
                  : isDone
                  ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#1C2B25]'
                  : 'bg-[#FCF9F2] border-[#E6DEC8] text-[#1C2B25] hover:border-[#1B5E4B]/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${
                    isCurrent
                      ? 'bg-[#EAB308] text-[#1C2B25]'
                      : isDone
                      ? 'bg-[#1B5E4B] text-white'
                      : 'bg-[#EFE9DA] text-[#1C2B25]'
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4" /> : st.stage}
                </span>
                <span className={`text-[10px] font-bold ${isCurrent ? 'text-[#FDE68A]' : 'text-[#56655D]'}`}>
                  Tahap {st.stage}
                </span>
              </div>
              <div className="text-sm font-extrabold leading-snug">{st.title}</div>
            </button>
          );
        })}
      </div>

      {/* Active Stage Content */}
      <article className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold text-[#1B5E4B] uppercase tracking-wider">
              Tahap {safeStage.stage} dari 4
            </div>
            <h2 className="text-2xl font-extrabold text-[#1C2B25] mt-0.5">{safeStage.title}</h2>
            <p className="text-sm text-[#56655D] mt-1 leading-relaxed">{safeStage.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => onToggleCheck(safeStage.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
              checkedIds.includes(safeStage.id)
                ? 'bg-[#1B5E4B] text-white border-[#1B5E4B]'
                : 'bg-[#F4EFE6] text-[#1C2B25] border-[#E6DEC8] hover:border-[#1B5E4B]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {checkedIds.includes(safeStage.id) ? 'Sudah Dipahami' : 'Tandai Selesai'}
          </button>
        </div>

        <ul className="space-y-2.5">
          {safeStage.details.map((line, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-[#43524B] leading-relaxed">
              <span className="w-5 h-5 rounded-full bg-[#E3EFEA] text-[#1B5E4B] text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>

        {safeStage.niatMale && safeStage.niatFemale && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] p-4 space-y-2">
              <div className="text-xs font-extrabold text-[#1D4ED8]">Niat Memandikan (Laki-laki)</div>
              <p className="font-arabic text-right text-xl text-[#1C2B25] leading-[2]">
                {safeStage.niatMale.arabic}
              </p>
              <p className="text-xs italic text-[#1E3A8A]">{safeStage.niatMale.latin}</p>
            </div>
            <div className="rounded-2xl bg-[#FDF2F8] border border-[#FBCFE8] p-4 space-y-2">
              <div className="text-xs font-extrabold text-[#BE185D]">Niat Memandikan (Perempuan)</div>
              <p className="font-arabic text-right text-xl text-[#1C2B25] leading-[2]">
                {safeStage.niatFemale.arabic}
              </p>
              <p className="text-xs italic text-[#831843]">{safeStage.niatFemale.latin}</p>
            </div>
          </div>
        )}

        {safeStage.showPracticeBtn && (
          <div className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-extrabold text-[#1B5E4B]">Siap Mempraktikkan?</div>
              <p className="text-xs text-[#43524B]">
                Pilih jenis jenazah (Laki-laki / Perempuan) untuk bacaan 4 takbir lengkap.
              </p>
            </div>
            <button
              type="button"
              onClick={onPracticeJenazah}
              className="px-5 py-3 rounded-xl bg-[#1B5E4B] hover:bg-[#154A3B] text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer shrink-0"
            >
              Praktikkan Sholat Jenazah Sekarang
            </button>
          </div>
        )}

        {safeStage.doa && (
          <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-5 space-y-2">
            <div className="text-xs font-extrabold text-[#1B5E4B]">{safeStage.doa.title}</div>
            <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.1]">
              {safeStage.doa.arabic}
            </p>
            <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">{safeStage.doa.latin}</p>
            <p className="text-xs text-[#43524B]">&ldquo;{safeStage.doa.translation}&rdquo;</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-[#E6DEC8]">
          <button
            type="button"
            disabled={safeStage.stage <= 1}
            onClick={() => onSetActiveStage(Math.max(1, safeStage.stage - 1))}
            className="px-4 py-2 rounded-xl bg-[#EFE9DA] text-[#1C2B25] text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            ← Tahap Sebelumnya
          </button>
          <button
            type="button"
            disabled={safeStage.stage >= 4}
            onClick={() => onSetActiveStage(Math.min(4, safeStage.stage + 1))}
            className="px-4 py-2 rounded-xl bg-[#1B5E4B] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
          >
            Tahap Selanjutnya →
          </button>
        </div>
      </article>
    </div>
  );
};

// =====================================================================
// 4. PANDUAN UMROH (LIVE MAKKAH/MADINAH TIMES + THAWAF/SA'I 1-7 + DOAS)
// =====================================================================
interface HaramainTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

const FALLBACK_MAKKAH: HaramainTimes = { Fajr: '05:24', Dhuhr: '12:28', Asr: '15:48', Maghrib: '18:16', Isha: '19:46' };
const FALLBACK_MADINAH: HaramainTimes = { Fajr: '05:29', Dhuhr: '12:29', Asr: '15:46', Maghrib: '18:12', Isha: '19:42' };

interface UmrohGuideViewProps {
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  onToast: (msg: string) => void;
  onBack: () => void;
}

export const UmrohGuideView: React.FC<UmrohGuideViewProps> = ({
  checkedIds,
  onToggleCheck,
  onToast,
  onBack,
}) => {
  const [section, setSection] = useState<'manasik' | 'counter' | 'doa'>('manasik');
  const [counterMode, setCounterMode] = useState<'thawaf' | 'sai'>('thawaf');
  const [lap, setLap] = useState(0);
  const [makkahTimes, setMakkahTimes] = useState<HaramainTimes>(FALLBACK_MAKKAH);
  const [madinahTimes, setMadinahTimes] = useState<HaramainTimes>(FALLBACK_MADINAH);

  // Fetch real-time Umm Al-Qura prayer times for Makkah & Madinah
  useEffect(() => {
    let cancelled = false;
    const loadCity = async (cityName: string, setter: (t: HaramainTimes) => void) => {
      try {
        const res = await fetch(
          `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(cityName)}&country=Saudi%20Arabia&method=4`
        );
        if (!res.ok) return;
        const json = await res.json();
        const timings = json?.data?.timings;
        if (!cancelled && timings) {
          setter({
            Fajr: String(timings.Fajr).slice(0, 5),
            Dhuhr: String(timings.Dhuhr).slice(0, 5),
            Asr: String(timings.Asr).slice(0, 5),
            Maghrib: String(timings.Maghrib).slice(0, 5),
            Isha: String(timings.Isha).slice(0, 5),
          });
        }
      } catch {
        // Use fallback times silently
      }
    };
    loadCity('Makkah', setMakkahTimes);
    loadCity('Madinah', setMadinahTimes);
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLapTap = () => {
    try {
      navigator.vibrate?.(25);
    } catch {
      // ignore
    }
    if (lap >= 7) return;
    const next = lap + 1;
    setLap(next);
    if (next === 7) {
      onToast(
        counterMode === 'thawaf'
          ? 'Alhamdulillah, 7 putaran Thawaf selesai!'
          : "Alhamdulillah, 7 lintasan Sa'i selesai!"
      );
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B5E4B] hover:underline mb-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </button>
      </div>

      {/* Emerald Banner with Real-Time Makkah & Madinah Prayer Times */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1B5E4B] to-[#246D58] text-white p-6 sm:p-7 space-y-5 shadow-md">
        <div className="flex items-center gap-3.5">
          <CustomModuleIcon iconKey="umroh" alt="Panduan Umroh" className="w-12 h-12 rounded-2xl shadow-md ring-2 ring-white/25" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">Panduan Umroh</h1>
            <p className="text-sm text-white/85 mt-0.5">
              Jadwal sholat langsung Tanah Suci (Umm Al-Qura), urutan manasik, penghitung Thawaf/Sa&apos;i, dan doa pilihan.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {[
            { label: 'Makkah Al-Mukarramah', times: makkahTimes },
            { label: 'Madinah Al-Munawwarah', times: madinahTimes },
          ].map((hub) => (
            <div key={hub.label} className="rounded-2xl bg-white/12 border border-white/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-extrabold text-[#FDE68A]">
                <span className="inline-flex items-center gap-1.5">
                  <Landmark className="w-4 h-4" /> {hub.label}
                </span>
                <span className="text-[10px] text-white/75">AST (UTC+3)</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {[
                  ['Subuh', hub.times.Fajr],
                  ['Dzuhur', hub.times.Dhuhr],
                  ['Ashar', hub.times.Asr],
                  ['Maghrib', hub.times.Maghrib],
                  ['Isya', hub.times.Isha],
                ].map(([name, time]) => (
                  <div key={name} className="rounded-xl bg-black/15 py-2 px-1">
                    <div className="text-[10px] text-white/75">{name}</div>
                    <div className="text-xs font-extrabold tabular-nums mt-0.5">{time}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Interactive Section Tabs */}
      <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-[#EFE9DA] gap-1">
        {[
          { id: 'manasik' as const, label: 'Urutan Manasik (5)' },
          { id: 'counter' as const, label: "Penghitung Thawaf & Sa'i" },
          { id: 'doa' as const, label: 'Doa Tanah Suci' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
              section === t.id ? 'bg-[#1B5E4B] text-white shadow-xs' : 'text-[#43524B] hover:bg-white/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Section 1: Urutan Manasik */}
      {section === 'manasik' && (
        <div className="space-y-3.5">
          {UMROH_STEPS.map((st) => {
            const checked = checkedIds.includes(st.id);
            return (
              <article
                key={st.id}
                className={`rounded-3xl border p-6 space-y-3 transition-colors ${
                  checked ? 'bg-[#ECFDF5] border-[#A7F3D0]' : 'bg-[#FCF9F2] border-[#E6DEC8]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        checked ? 'bg-[#1B5E4B] text-white' : 'bg-[#EFE9DA] text-[#1C2B25]'
                      }`}
                    >
                      {checked ? <Check className="w-4 h-4" /> : st.step}
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold text-[#1C2B25]">{st.title}</h3>
                      <p className="text-xs text-[#56655D] mt-0.5 leading-relaxed">{st.summary}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleCheck(st.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold border shrink-0 cursor-pointer ${
                      checked
                        ? 'bg-[#1B5E4B] text-white border-[#1B5E4B]'
                        : 'bg-[#F4EFE6] text-[#1C2B25] border-[#E6DEC8]'
                    }`}
                  >
                    {checked ? 'Selesai' : 'Tandai'}
                  </button>
                </div>

                {st.arabic && (
                  <p className="font-arabic text-right text-2xl text-[#1C2B25] leading-[2.1]">
                    {st.arabic}
                  </p>
                )}
                {st.latin && <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">{st.latin}</p>}
                {st.translation && <p className="text-xs text-[#43524B]">&ldquo;{st.translation}&rdquo;</p>}
              </article>
            );
          })}
        </div>
      )}

      {/* Section 2: Interactive 1-7 Thawaf & Sa'i Counter */}
      {section === 'counter' && (
        <div className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 sm:p-8 space-y-6 text-center">
          <div className="inline-flex p-1 rounded-xl bg-[#EFE9DA]">
            <button
              type="button"
              onClick={() => {
                setCounterMode('thawaf');
                setLap(0);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                counterMode === 'thawaf' ? 'bg-[#1B5E4B] text-white' : 'text-[#56655D]'
              }`}
            >
              Thawaf (Ka&apos;bah)
            </button>
            <button
              type="button"
              onClick={() => {
                setCounterMode('sai');
                setLap(0);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-extrabold cursor-pointer ${
                counterMode === 'sai' ? 'bg-[#1B5E4B] text-white' : 'text-[#56655D]'
              }`}
            >
              Sa&apos;i (Shafa–Marwah)
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 max-w-md mx-auto">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  try {
                    navigator.vibrate?.(25);
                  } catch {
                    // ignore
                  }
                  setLap(n);
                }}
                className={`h-12 rounded-2xl text-sm font-extrabold border tabular-nums transition-all cursor-pointer ${
                  n <= lap
                    ? 'bg-[#1B5E4B] border-[#1B5E4B] text-white shadow-sm'
                    : 'bg-[#F4EFE6] border-[#E6DEC8] text-[#56655D]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={lap >= 7}
            onClick={handleLapTap}
            className="mx-auto w-44 h-44 rounded-full bg-gradient-to-b from-[#246D58] to-[#1B5E4B] active:scale-95 disabled:opacity-75 transition-transform shadow-xl border-4 border-[#FCF9F2] text-white flex flex-col items-center justify-center cursor-pointer"
          >
            <span className="text-4xl font-extrabold tabular-nums">{lap}/7</span>
            <span className="text-xs font-bold text-[#FDE68A] mt-1">
              {lap >= 7 ? 'Selesai!' : counterMode === 'thawaf' ? 'Ketuk Putaran' : 'Ketuk Lintasan'}
            </span>
          </button>

          <div className="max-w-lg mx-auto rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] p-4 text-sm text-[#1C2B25] leading-relaxed">
            {lap === 0
              ? counterMode === 'thawaf'
                ? 'Mulai dari sejajar Hajar Aswad dengan ucapan: Bismillaahi wallaahu akbar.'
                : 'Mulai dari Bukit Shafa menghadap Ka’bah menuju Bukit Marwah.'
              : THAWAF_LAP_DUAS[Math.min(lap - 1, THAWAF_LAP_DUAS.length - 1)]}
          </div>

          <button
            type="button"
            onClick={() => setLap(0)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#EFE9DA] hover:bg-[#E6DEC8] text-xs font-bold text-[#1C2B25] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Ulangi dari 0
          </button>
        </div>
      )}

      {/* Section 3: Doa Tanah Suci */}
      {section === 'doa' && (
        <div className="space-y-4">
          {TANAH_SUCI_DOAS.map((d) => (
            <article key={d.title} className="rounded-3xl bg-[#FCF9F2] border border-[#E6DEC8] p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#1C2B25]">{d.title}</h3>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`${d.title}\n${d.arabic}\n${d.latin}\n"${d.translation}"`).catch(() => {});
                    onToast(`${d.title} disalin`);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE9DA] hover:bg-[#E6DEC8] text-[11px] font-bold text-[#1C2B25] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Salin
                </button>
              </div>
              <p className="font-arabic text-right text-2xl sm:text-3xl text-[#1C2B25] leading-[2.2]">
                {d.arabic}
              </p>
              <p className="text-xs sm:text-sm italic font-medium text-[#1B5E4B]">{d.latin}</p>
              <p className="text-xs sm:text-sm text-[#43524B]">&ldquo;{d.translation}&rdquo;</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
