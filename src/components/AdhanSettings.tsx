import { Bell, FileAudio, Play, Square, RefreshCw } from 'lucide-react';
import { ADHAN_PRAYERS } from '../services/adhanSchedule';
import type { AndroidAdhanController } from '../hooks/useAndroidAdhan';
import type { AdhanMode } from '../services/androidAdhan';
import type { CityInfo } from '../types';

export function AdhanSettings({ controller: c, city }: { controller: AndroidAdhanController; city: CityInfo }) {
  if (!c.native) return null;
  const s = c.state;
  const fmt = (at: number) => at ? new Intl.DateTimeFormat('id-ID', { timeZone: city.timezone, dateStyle: 'medium', timeStyle: 'short' }).format(at) : '';
  const btn = 'rounded-xl border border-[#D9D0BC] bg-white px-3 py-2.5 text-xs font-bold text-[#1B5E4B] disabled:opacity-50';
  return <section className="rounded-2xl bg-[#FCF9F2] border border-[#E6DEC8] p-4 sm:p-5 space-y-4">
    <div className="flex items-center gap-2"><Bell size={18} className="text-[#1B5E4B]"/><h2 className="text-sm font-extrabold text-[#1C2B25]">Azan Otomatis</h2></div>
    {!s ? <p role="status" className="text-xs text-[#56655D]">{c.error || 'Memuat pengaturan azan…'}</p> : <>
      <label className="flex items-center justify-between gap-3 cursor-pointer">
        <span><span className="block text-sm font-bold">Pengingat waktu sholat</span><span className="block text-xs text-[#56655D]">Berbunyi meski layar terkunci, jika izin tersedia.</span></span>
        <input type="checkbox" aria-label="Aktifkan azan otomatis" className="w-5 h-5 accent-[#1B5E4B] shrink-0" checked={s.enabled} disabled={c.busy} onChange={e => void c.configure(e.target.checked, s.prayers, s.mode)}/>
      </label>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {ADHAN_PRAYERS.map(prayer => <label key={prayer} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E6DEC8] bg-white text-xs font-semibold cursor-pointer">
          <input type="checkbox" className="w-4 h-4 accent-[#1B5E4B]" disabled={c.busy} checked={s.prayers.includes(prayer)} onChange={e => void c.configure(s.enabled, e.target.checked ? [...s.prayers, prayer] : s.prayers.filter(p => p !== prayer), s.mode)}/>{prayer}
        </label>)}
      </div>
      <div className="pt-3 border-t border-[#E6DEC8] space-y-2">
        <label className="block text-xs font-bold" htmlFor="adhan-mode">Jenis pengingat</label>
        <select id="adhan-mode" value={s.mode} disabled={c.busy} onChange={e => void c.configure(s.enabled, s.prayers, e.target.value as AdhanMode)} className="w-full px-3 py-2.5 rounded-xl bg-white border border-[#E6DEC8] text-sm">
          <option value="full">Azan lengkap</option><option value="short">Azan pendek (25 detik)</option><option value="notification">Notifikasi saja</option>
        </select>
        <div className="flex items-center gap-2 min-w-0"><FileAudio size={16} className="text-[#1B5E4B] shrink-0"/><p className="text-xs text-[#56655D] break-all">{s.audioName || 'Belum ada audio azan. Pilih MP3 untuk memutar azan.'}</p></div>
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={c.busy} type="button" onClick={c.chooseAudio}>{s.audioName ? 'Ganti MP3 azan' : 'Pilih MP3 azan'}</button>
          {s.audioName && <><button className={btn} disabled={c.busy} type="button" onClick={c.preview}><Play size={13} className="inline mr-1"/>Uji suara</button><button className={btn} disabled={c.busy} type="button" onClick={c.stop}><Square size={12} className="inline mr-1"/>Hentikan</button><button className={btn} disabled={c.busy} type="button" onClick={c.removeAudio}>Hapus audio</button></>}
        </div>
      </div>
      {s.enabled && <div className="space-y-2 rounded-xl p-3 bg-[#E9F2EB] text-xs text-[#1C2B25]" role="status">
        {!s.exactAllowed && <><p>Izin alarm tepat waktu belum aktif.</p><button className={btn} type="button" disabled={c.busy} onClick={c.requestExactAlarm}>Izinkan alarm</button></>}
        {!s.notificationsAllowed && <><p>Izinkan notifikasi agar pengingat dan tombol berhenti dapat muncul.</p><button className={btn} type="button" disabled={c.busy} onClick={c.requestNotifications}>Izinkan notifikasi</button></>}
        {!s.prayers.length ? <p>Pilih setidaknya satu waktu sholat.</p> : s.mode !== 'notification' && !s.audioName ? <p>Impor audio MP3 sebelum mengaktifkan azan suara.</p> : city.id === 'unconfirmed' ? <p>Pilih kota atau aktifkan lokasi perangkat terlebih dahulu.</p> : c.syncing ? <p>Memperbarui jadwal berdasarkan lokasi…</p> : s.nextAt ? <><p className="font-bold">Berikutnya: {s.nextPrayer} · {fmt(s.nextAt)}</p><p>Jadwal offline tersedia hingga {fmt(s.availableUntil)} · {city.name}</p></> : <p>Belum ada alarm aktif. Periksa izin, audio, dan jadwal lokasi.</p>}
        {s.timezoneChanged && <p>Zona waktu perangkat berubah. Buka Beranda dan perbarui GPS.</p>}
        {s.exactAllowed && s.notificationsAllowed && (s.mode === 'notification' || s.audioName) && <div className="flex flex-wrap gap-2 items-center">
          <button type="button" className={btn} onClick={c.testAlarm} disabled={c.busy}>Uji alarm 1 menit</button>
          {s.testAt > Date.now() && <><span>Uji dijadwalkan. Kunci layar sekarang.</span><button type="button" className={btn} onClick={c.stop} disabled={c.busy}>Batalkan uji</button></>}
        </div>}
        <button type="button" className={btn} onClick={c.refresh} disabled={c.syncing || c.busy}><RefreshCw size={12} className="inline mr-1"/>Perbarui jadwal</button>
      </div>}
      <p className="text-[11px] leading-relaxed text-[#56655D]">Jadwal mengikuti lokasi terakhir dan metode sholat. Buka aplikasi saat bepergian atau mengganti lokasi. Jangan paksa berhenti aplikasi; alarm mengikuti volume dan mode perangkat.</p>
      {c.error && <p role="alert" className="text-xs text-[#8A4720]">{c.error}</p>}
    </>}
  </section>;
}
