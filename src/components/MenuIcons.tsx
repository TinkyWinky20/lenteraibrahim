import React from 'react';

export type CustomIconKey =
  | 'susun-kalam'
  | 'quran'
  | 'iqra'
  | 'doa'
  | 'dzikir'
  | 'kuis-hadits'
  | 'ramadhan'
  | 'kiblat'
  | 'umroh'
  | 'sholat'
  | 'jenazah'
  | 'support'
  | 'kisah-nabi'
  | 'kisah-sahabat';

export const MODULE_ICON_PATHS: Record<CustomIconKey, string> = {
  'susun-kalam': '/icons/susun-kalam.webp',
  quran: '/icons/alquran.webp',
  iqra: '/icons/iqra.webp',
  doa: '/icons/doa.webp',
  dzikir: '/icons/dzikir.webp',
  'kuis-hadits': '/icons/hadits.webp',
  ramadhan: '/icons/ramadhan.webp',
  kiblat: '/icons/kiblat.webp',
  umroh: '/icons/umroh.webp',
  sholat: '/icons/sholat.webp',
  jenazah: '/icons/jenazah.webp',
  support: '/icons/support.webp',
  'kisah-nabi': '/icons/kisah-nabi.webp',
  'kisah-sahabat': '/icons/kisah-sahabat.webp',
};

interface IconImgProps {
  className?: string;
  alt?: string;
}

function makeCustomIcon(key: CustomIconKey, defaultAlt: string): React.FC<IconImgProps> {
  const src = MODULE_ICON_PATHS[key];
  const Component: React.FC<IconImgProps> = ({
    className = 'w-12 h-12 rounded-2xl',
    alt = defaultAlt,
  }) => (
    <img
      src={src}
      alt={alt}
      loading="eager"
      draggable={false}
      className={`object-cover scale-[1.04] select-none ${className}`}
    />
  );
  Component.displayName = `Icon(${key})`;
  return Component;
}

export const CustomModuleIcon: React.FC<{
  iconKey: CustomIconKey;
  alt?: string;
  className?: string;
}> = ({ iconKey, alt = '', className = 'w-11 h-11 rounded-xl shadow-xs' }) => (
  <span className={`inline-block overflow-hidden shrink-0 ${className}`}>
    <img
      src={MODULE_ICON_PATHS[iconKey]}
      alt={alt}
      loading="eager"
      draggable={false}
      className="w-full h-full object-cover scale-[1.04] select-none"
    />
  </span>
);

export const SusunKalamIcon = makeCustomIcon('susun-kalam', 'Susun Kalam');
export const QuranIcon = makeCustomIcon('quran', "Al-Qur'an");
export const IqraIcon = makeCustomIcon('iqra', 'Iqra & Tajwid');
export const DoaIcon = makeCustomIcon('doa', 'Doa-Doa');
export const DzikirIcon = makeCustomIcon('dzikir', 'Dzikir & Wirid');
export const HaditsIcon = makeCustomIcon('kuis-hadits', 'Kuis Hadits');
export const RamadhanIcon = makeCustomIcon('ramadhan', 'Ramadhan');
export const KiblatIcon = makeCustomIcon('kiblat', 'Arah Kiblat');
export const UmrohIcon = makeCustomIcon('umroh', 'Panduan Umroh');
export const SholatIcon = makeCustomIcon('sholat', 'Panduan Sholat');
export const JenazahIcon = makeCustomIcon('jenazah', 'Panduan Jenazah');
export const SupportIcon = makeCustomIcon('support', 'Support');
export const KisahNabiIcon = makeCustomIcon('kisah-nabi', 'Kisah Nabi');
export const KisahSahabatIcon = makeCustomIcon('kisah-sahabat', 'Kisah Sahabat');
