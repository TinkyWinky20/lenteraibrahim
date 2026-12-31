import React, { useState } from 'react';
import type { SholatPoseKey } from '../../data/sholatData';

/** Local 3D character assets attached by the user */
const SHOLAT_POSE_ASSETS: Record<Exclude<SholatPoseKey, 'jenazah-laki' | 'jenazah-perempuan'>, string> = {
  takbir: '/assets/aistudio/takbiratulihram_a04241f1.webp',
  berdiri: '/assets/aistudio/bersedekap_3d2ccdf9.webp',
  rukuk: '/assets/aistudio/rukuk_fcb7327c.webp',
  itidal: '/assets/aistudio/itidal_3bfd4038.webp',
  sujud: '/assets/aistudio/sujud_c50835d2.webp',
  duduk: '/assets/aistudio/duduk_928f7765.webp',
  'tasyahud-akhir': '/assets/aistudio/tasyahud_151de18c.webp',
  salam: '/assets/aistudio/salam_1b934520.webp',
  'jenazah-salam': '/assets/aistudio/jenazah3_4e40c792.webp',
};

const JENAZAH_TAKBIR_ASSET = '/assets/aistudio/jenazah1_03ab7e4d.webp';
const JENAZAH_SEDEKAP_ASSET = '/assets/aistudio/jenazah2_9273a5b8.webp';

/** Pastel 2D Prayer Guide Book SVG for "Bacaan & Gerakan Dasar Sholat" card */
export const SholatBookSvg: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="14" fill="#E3EFEA" stroke="#4A3728" strokeWidth="2.2" />
    <path d="M12 20 C20 16, 28 16, 32 21 C36 16, 44 16, 52 20 L52 46 C44 42, 36 42, 32 47 C28 42, 20 42, 12 46 Z" fill="#1F6352" stroke="#4A3728" strokeWidth="2" strokeLinejoin="round" />
    <path d="M15 22 C21 19, 28 19, 32 23 L32 44 C28 40, 21 40, 15 43 Z" fill="#FCF9F2" stroke="#4A3728" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M49 22 C43 19, 36 19, 32 23 L32 44 C36 40, 43 40, 49 43 Z" fill="#F4EFE6" stroke="#4A3728" strokeWidth="1.6" strokeLinejoin="round" />
    <line x1="19" y1="27" x2="28" y2="27" stroke="#93C499" strokeWidth="2" strokeLinecap="round" />
    <line x1="19" y1="32" x2="28" y2="32" stroke="#93C499" strokeWidth="2" strokeLinecap="round" />
    <line x1="19" y1="37" x2="25" y2="37" stroke="#93C499" strokeWidth="2" strokeLinecap="round" />
    <line x1="36" y1="27" x2="45" y2="27" stroke="#D9BF70" strokeWidth="2" strokeLinecap="round" />
    <line x1="36" y1="32" x2="45" y2="32" stroke="#D9BF70" strokeWidth="2" strokeLinecap="round" />
    <path d="M39 42 L39 52 L42.5 49.5 L46 52 L46 42 Z" fill="#EAB308" stroke="#4A3728" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M32 10 L33.2 12.8 L36 14 L33.2 15.2 L32 18 L30.8 15.2 L28 14 L30.8 12.8 Z" fill="#EAB308" />
  </svg>
);

/** Fallback vector illustration rendered only if an image asset fails to load */
const FallbackPoseSvg: React.FC<{ pose: SholatPoseKey; label?: string }> = ({ pose, label }) => {
  const skin = '#F2C9A5';
  const robe = '#1F6352';
  const robeDark = '#164A3D';
  const outline = '#4A3728';
  const cap = '#FCF9F2';

  const renderShape = () => {
    switch (pose) {
      case 'takbir':
        return (
          <g stroke={outline} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M101 104 L101 124 M119 104 L119 124" strokeWidth="7" stroke={robeDark} />
            <ellipse cx="103" cy="126" rx="7" ry="3.2" fill={skin} strokeWidth="1.8" />
            <ellipse cx="121" cy="126" rx="7" ry="3.2" fill={skin} strokeWidth="1.8" />
            <path d="M96 58 L124 58 L128 106 L92 106 Z" fill={robe} />
            <path d="M96 63 L79 56 L82 40" fill="none" stroke={robe} strokeWidth="8.5" />
            <path d="M124 63 L141 56 L138 40" fill="none" stroke={robe} strokeWidth="8.5" />
            <circle cx="82" cy="36" r="5" fill={skin} strokeWidth="1.8" />
            <circle cx="138" cy="36" r="5" fill={skin} strokeWidth="1.8" />
            <circle cx="110" cy="41" r="13" fill={skin} />
            <path d="M98 37 Q110 23 122 37 Z" fill={cap} />
          </g>
        );
      case 'rukuk':
        return (
          <g stroke={outline} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M84 74 L84 124" stroke={robeDark} strokeWidth="11" />
            <ellipse cx="89" cy="126" rx="9" ry="3.5" fill={skin} strokeWidth="1.8" />
            <path d="M78 66 L132 66 L132 82 L78 82 Z" fill={robe} />
            <path d="M122 76 L92 102" stroke={robeDark} strokeWidth="7.5" fill="none" />
            <circle cx="90" cy="103" r="4.8" fill={skin} strokeWidth="1.8" />
            <circle cx="144" cy="75" r="12" fill={skin} />
            <path d="M138 64 Q154 62 154 78 Z" fill={cap} />
          </g>
        );
      case 'sujud':
        return (
          <g stroke={outline} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M62 124 L62 110" stroke={skin} strokeWidth="6" />
            <path d="M64 121 L98 121" stroke={robeDark} strokeWidth="11" />
            <path d="M92 116 Q100 68 142 106 L132 118 Q106 96 98 121 Z" fill={robe} />
            <path d="M126 104 L148 121" stroke={robeDark} strokeWidth="7" fill="none" />
            <ellipse cx="151" cy="123" rx="7" ry="3.2" fill={skin} strokeWidth="1.8" />
            <circle cx="158" cy="112" r="11" fill={skin} />
            <path d="M148 106 Q160 95 167 109 Z" fill={cap} />
          </g>
        );
      default:
        return (
          <g stroke={outline} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M101 104 L101 124 M119 104 L119 124" strokeWidth="7" stroke={robeDark} />
            <ellipse cx="103" cy="126" rx="7" ry="3.2" fill={skin} strokeWidth="1.8" />
            <ellipse cx="121" cy="126" rx="7" ry="3.2" fill={skin} strokeWidth="1.8" />
            <path d="M95 58 L125 58 L128 106 L92 106 Z" fill={robe} />
            <ellipse cx="110" cy="77" rx="10" ry="4.5" fill={skin} strokeWidth="1.8" />
            <circle cx="110" cy="41" r="13" fill={skin} />
            <path d="M98 37 Q110 23 122 37 Z" fill={cap} />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 220 148" className="w-full max-w-[260px] h-auto" role="img" aria-label={label || `Ilustrasi gerakan ${pose}`}>
      <path d="M40 132 L40 62 A70 50 0 0 1 180 62 L180 132 Z" fill="#E3EFEA" opacity="0.65" />
      <rect x="44" y="126" width="132" height="7" rx="3.5" fill="#1F6352" />
      <rect x="52" y="128" width="116" height="3" rx="1.5" fill="#EAB308" opacity="0.85" />
      {renderShape()}
    </svg>
  );
};

/** 3D character prayer pose illustration with smart fallback and side-by-side Jenazah mode */
export const SholatPoseIllustration: React.FC<{
  pose: SholatPoseKey;
  label?: string;
  stepBadge?: string;
}> = ({ pose, label, stepBadge }) => {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const markFailed = (src: string) => {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  // Side-by-side special 3D pose display for Sholat Jenazah & Ghaib (Takbir 1..4)
  if (pose === 'jenazah-laki' || pose === 'jenazah-perempuan') {
    const isMale = pose === 'jenazah-laki';
    const takbirFailed = failedSrcs[JENAZAH_TAKBIR_ASSET];
    const sedekapFailed = failedSrcs[JENAZAH_SEDEKAP_ASSET];

    return (
      <div className="relative rounded-2xl bg-[#F4EFE6] border-2 border-[#E2D8C3] p-4 sm:p-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          {stepBadge ? (
            <span className="px-3 py-1 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] text-[11px] font-extrabold text-[#1C2B25] tabular-nums shadow-2xs">
              {stepBadge}
            </span>
          ) : (
            <span />
          )}
          <span className="px-3 py-1 rounded-full bg-[#E3EFEA] border border-[#BDD7CA] text-[11px] font-extrabold text-[#1F6352]">
            {isMale ? 'Imam sejajar kepala (Laki-laki)' : 'Imam sejajar pinggang (Perempuan)'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end justify-items-center max-w-2xl mx-auto">
          <div className="flex flex-col items-center gap-2 w-full">
            <div className="rounded-2xl overflow-hidden flex items-center justify-center w-full">
              {!takbirFailed ? (
                <img
                  src={JENAZAH_TAKBIR_ASSET}
                  alt="Sholat Jenazah — Angkat Tangan (Takbir)"
                  onError={() => markFailed(JENAZAH_TAKBIR_ASSET)}
                  className="w-auto h-48 md:h-56 mx-auto object-contain drop-shadow-sm"
                  draggable={false}
                />
              ) : (
                <FallbackPoseSvg pose="takbir" label="Angkat Tangan (Takbir)" />
              )}
            </div>
            <span className="px-3.5 py-1 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] text-[11px] font-extrabold text-[#1C2B25] shadow-2xs">
              1. Angkat Tangan (Takbir)
            </span>
          </div>

          <div className="flex flex-col items-center gap-2 w-full">
            <div className="rounded-2xl overflow-hidden flex items-center justify-center w-full">
              {!sedekapFailed ? (
                <img
                  src={JENAZAH_SEDEKAP_ASSET}
                  alt="Sholat Jenazah — Bersedekap & Baca"
                  onError={() => markFailed(JENAZAH_SEDEKAP_ASSET)}
                  className="w-auto h-48 md:h-56 mx-auto object-contain drop-shadow-sm"
                  draggable={false}
                />
              ) : (
                <FallbackPoseSvg pose="berdiri" label="Bersedekap & Baca" />
              )}
            </div>
            <span className="px-3.5 py-1 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] text-[11px] font-extrabold text-[#1C2B25] shadow-2xs">
              2. Bersedekap &amp; Baca
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Single 3D pose display (standard sholat + jenazah-salam)
  const assetPath = SHOLAT_POSE_ASSETS[pose];
  const isFailed = failedSrcs[assetPath];

  return (
    <div className="relative rounded-2xl bg-[#F4EFE6] border-2 border-[#E2D8C3] p-4 flex flex-col items-center justify-center overflow-hidden min-h-[212px] md:min-h-[244px]">
      {stepBadge && (
        <span className="self-start mb-2 px-3 py-1 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] text-[11px] font-extrabold text-[#1C2B25] tabular-nums shadow-2xs">
          {stepBadge}
        </span>
      )}

      <div className="rounded-2xl overflow-hidden flex items-center justify-center w-full">
        {!isFailed ? (
          <img
            src={assetPath}
            alt={label || `Ilustrasi gerakan ${pose}`}
            onError={() => markFailed(assetPath)}
            className="w-auto h-48 md:h-56 mx-auto object-contain drop-shadow-sm"
            draggable={false}
          />
        ) : (
          <FallbackPoseSvg pose={pose} label={label} />
        )}
      </div>

      {pose === 'jenazah-salam' && (
        <span className="mt-2 px-3.5 py-1 rounded-full bg-[#FCF9F2] border border-[#DFD5C0] text-[11px] font-extrabold text-[#1C2B25] shadow-2xs">
          Salam Berdiri (Kanan &amp; Kiri)
        </span>
      )}
    </div>
  );
};
