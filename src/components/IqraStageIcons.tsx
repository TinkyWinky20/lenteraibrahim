import React from 'react';

interface StageIconProps {
  className?: string;
  sizeClass?: string;
}

/**
 * Tahap 1 — Huruf Hijaiyah
 * Pastel mint green 3D tactile container with crisp Arabic "أ ب ت" calligraphy
 * over an open book, outlined in dark brown (#4A3728) with golden sparkles.
 */
export const IqraHijaiyahIcon: React.FC<StageIconProps> = ({
  className = '',
  sizeClass = 'w-14 h-14 rounded-2xl',
}) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-center justify-center shrink-0 bg-[#DDF3E4] border-2 border-b-4 border-[#8DC4A0] border-b-[#6FAD85] shadow-[inset_0_2px_0_rgba(255,255,255,0.75)] select-none ${sizeClass} ${className}`}
  >
    <svg viewBox="0 0 64 64" className="w-[88%] h-[88%]" fill="none">
      {/* Golden sparkles */}
      <path
        d="M12 11l1.4 3.6L17 16l-3.6 1.4L12 21l-1.4-3.6L7 16l3.6-1.4L12 11z"
        fill="#FBBF24"
        stroke="#4A3728"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M52 9l1 2.5L55.5 12.5 53 13.5 52 16l-1-2.5-2.5-1 2.5-1L52 9z"
        fill="#F59E0B"
        stroke="#4A3728"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="28" r="1.6" fill="#F59E0B" />
      <circle cx="56" cy="27" r="1.6" fill="#FBBF24" />

      {/* Open book cover base */}
      <path
        d="M10 47l4.5-9.5H32v14.5H10V47z"
        fill="#C98A54"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M54 47l-4.5-9.5H32v14.5h22V47z"
        fill="#C98A54"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Open cream pages */}
      <path
        d="M13 44.5c5.5-2.4 13-2.4 19 2.2v3.5c-5.5-3.3-13.5-3.3-19-1v-4.7z"
        fill="#FFF9EE"
        stroke="#4A3728"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M51 44.5c-5.5-2.4-13-2.4-19 2.2v3.5c5.5-3.3 13.5-3.3 19-1v-4.7z"
        fill="#FFF9EE"
        stroke="#4A3728"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Center spine shadow */}
      <circle cx="32" cy="51.5" r="2.6" fill="#A96E3C" stroke="#4A3728" strokeWidth="1.8" />

      {/* Stylized vector Arabic letters أ ب ت (RTL: right to left) */}
      {/* أ (Alif + Hamzah) — Coral Red */}
      <rect
        x="43"
        y="18.5"
        width="5"
        height="17.5"
        rx="2.5"
        fill="#EB7052"
        stroke="#4A3728"
        strokeWidth="2.2"
      />
      <path
        d="M47.8 11.2c-2-.4-3.6.7-3.4 2.1.2 1.2 1.8 1.5 3.6 1.5l-4.2 1.9"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* ب (Ba) — Warm Gold */}
      <path
        d="M39.5 28.5c0 5.5-2.6 8.2-7.5 8.2s-7.5-2.7-7.5-8.2"
        stroke="#4A3728"
        strokeWidth="9.2"
        strokeLinecap="round"
      />
      <path
        d="M39.5 28.5c0 5.5-2.6 8.2-7.5 8.2s-7.5-2.7-7.5-8.2"
        stroke="#F5B82E"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <rect
        x="29.6"
        y="39.5"
        width="4.8"
        height="4.8"
        rx="1.2"
        transform="rotate(45 32 41.9)"
        fill="#FBBF24"
        stroke="#4A3728"
        strokeWidth="2"
      />
      {/* ت (Ta) — Emerald Green */}
      <path
        d="M22.2 28.5c0 5.5-2.6 8.2-7.5 8.2s-7.5-2.7-7.5-8.2"
        stroke="#4A3728"
        strokeWidth="9.2"
        strokeLinecap="round"
      />
      <path
        d="M22.2 28.5c0 5.5-2.6 8.2-7.5 8.2s-7.5-2.7-7.5-8.2"
        stroke="#228B6E"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="12.2" cy="24.2" r="2.2" fill="#2A9678" stroke="#4A3728" strokeWidth="1.8" />
      <circle cx="17.6" cy="24.2" r="2.2" fill="#2A9678" stroke="#4A3728" strokeWidth="1.8" />
    </svg>
  </span>
);

/**
 * Tahap 2 — Iqra Jilid 1–6
 * Pastel cream-yellow 3D tactile container with crisp open Iqra book,
 * volume tabs, lined pages with mini Arabic strokes, and wooden pencil.
 */
export const IqraJilidIcon: React.FC<StageIconProps> = ({
  className = '',
  sizeClass = 'w-14 h-14 rounded-2xl',
}) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-center justify-center shrink-0 bg-[#FEF3C7] border-2 border-b-4 border-[#DFBE62] border-b-[#C8A13E] shadow-[inset_0_2px_0_rgba(255,255,255,0.8)] select-none ${sizeClass} ${className}`}
  >
    <svg viewBox="0 0 64 64" className="w-[88%] h-[88%]" fill="none">
      {/* Sparkle top right */}
      <path
        d="M54 9l1.2 3L58 13.2l-2.8 1.2L54 17.5l-1.2-3.1L50 13.2l2.8-1.2L54 9z"
        fill="#FBBF24"
        stroke="#4A3728"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Colored volume tabs along top right of book */}
      <rect x="33" y="13.5" width="5" height="6" rx="1.2" fill="#F28B6B" stroke="#4A3728" strokeWidth="1.8" />
      <rect x="38" y="12.5" width="5" height="7" rx="1.2" fill="#FBBF24" stroke="#4A3728" strokeWidth="1.8" />
      <rect x="43" y="13.5" width="5" height="6" rx="1.2" fill="#63B88C" stroke="#4A3728" strokeWidth="1.8" />
      <rect x="48" y="15" width="4.5" height="6" rx="1.2" fill="#7DA8E0" stroke="#4A3728" strokeWidth="1.8" />

      {/* Book cover base */}
      <rect
        x="8"
        y="20"
        width="46"
        height="30"
        rx="4"
        fill="#D68E4E"
        stroke="#4A3728"
        strokeWidth="2.2"
      />

      {/* Left page */}
      <path
        d="M11 17.5c6.5-1.6 15-.8 20 2.5v26c-5-2.8-13.5-3.4-20-2V17.5z"
        fill="#FFFDF5"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Right page */}
      <path
        d="M51 17.5c-6.5-1.6-15-.8-20 2.5v26c5-2.8 13.5-3.4 20-2V17.5z"
        fill="#FFF9EB"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Spine cap */}
      <path
        d="M28.5 47.5h5a2.5 2.5 0 0 1-5 0z"
        fill="#B67137"
        stroke="#4A3728"
        strokeWidth="2"
      />

      {/* Left page ruling + mini Arabic glyphs */}
      <line x1="15" y1="24" x2="26.5" y2="25" stroke="#DFCFAF" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="15" y1="31" x2="26.5" y2="32" stroke="#DFCFAF" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="15" y1="38" x2="26.5" y2="39" stroke="#DFCFAF" strokeWidth="1.8" strokeLinecap="round" />
      {/* Mini Arabic Alif & Ta strokes */}
      <path d="M21 22.5v6.5" stroke="#E07B39" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M17.5 34.5c0 2.2 1.8 3.2 4 3.2s3.8-1 3.8-3.2" stroke="#E07B39" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="20" cy="33" r="1.1" fill="#4A3728" />
      <circle cx="23" cy="33" r="1.1" fill="#4A3728" />

      {/* Right page ruling + mini Arabic Ba */}
      <line x1="35.5" y1="25" x2="46.5" y2="24" stroke="#DFCFAF" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="35.5" y1="32" x2="46.5" y2="31" stroke="#DFCFAF" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="35.5" y1="39" x2="46.5" y2="38" stroke="#DFCFAF" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M41.5 21.5v6.5" stroke="#1F6352" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M37 33.5c0 2.2 1.8 3.2 4 3.2s3.8-1 3.8-3.2" stroke="#1F6352" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="41" cy="39.5" r="1.2" fill="#4A3728" />

      {/* Yellow Pencil angled at bottom right */}
      <g transform="rotate(34 48 42)">
        <rect x="44.5" y="25" width="7.2" height="21" rx="1.6" fill="#F6C445" stroke="#4A3728" strokeWidth="2" />
        <rect x="44.5" y="22.5" width="7.2" height="4.2" rx="1" fill="#F29479" stroke="#4A3728" strokeWidth="1.8" />
        <line x1="44.5" y1="27.5" x2="51.7" y2="27.5" stroke="#D1D5DB" strokeWidth="2.5" />
        <path d="M44.5 46h7.2l-3.6 6.2L44.5 46z" fill="#FCE5C0" stroke="#4A3728" strokeWidth="2" strokeLinejoin="round" />
        <path d="M46.9 50h2.4L48.1 52.2 46.9 50z" fill="#4A3728" />
      </g>
    </svg>
  </span>
);

/**
 * Tahap 3 — Ilmu Tajwid
 * Pastel peach-orange 3D tactile container with open Mushaf Al-Qur'an
 * on a wooden rehal stand and a hanging bookmark ribbon.
 */
export const IqraTajwidIcon: React.FC<StageIconProps> = ({
  className = '',
  sizeClass = 'w-14 h-14 rounded-2xl',
}) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-center justify-center shrink-0 bg-[#FFEDD5] border-2 border-b-4 border-[#DFB07D] border-b-[#C68D53] shadow-[inset_0_2px_0_rgba(255,255,255,0.8)] select-none ${sizeClass} ${className}`}
  >
    <svg viewBox="0 0 64 64" className="w-[88%] h-[88%]" fill="none">
      {/* 8-point golden star above Mushaf */}
      <g transform="translate(32 11.5)">
        <rect
          x="-4.5"
          y="-4.5"
          width="9"
          height="9"
          rx="1"
          fill="#FBBF24"
          stroke="#4A3728"
          strokeWidth="1.6"
        />
        <rect
          x="-4.5"
          y="-4.5"
          width="9"
          height="9"
          rx="1"
          transform="rotate(45)"
          fill="#FBBF24"
          stroke="#4A3728"
          strokeWidth="1.6"
        />
        <circle r="2.2" fill="#FFF7DC" />
      </g>
      <circle cx="21" cy="12" r="1.5" fill="#F59E0B" />
      <circle cx="43" cy="12" r="1.5" fill="#F59E0B" />

      {/* Wooden Rehal X-stand */}
      <path
        d="M15 41l27 14.5-3.2 3L12 44.5 15 41z"
        fill="#BA7A42"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M49 41L22 55.5l3.2 3L52 44.5 49 41z"
        fill="#D18E52"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M11 36.5h42l-4 7H15l-4-7z"
        fill="#C98346"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Open Mushaf Pages */}
      <path
        d="M10.5 23.5c6.5-3 15-2.6 21.5 1.8V41c-6.5-3.8-15-4-21.5-1.2V23.5z"
        fill="#FFFDF6"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M53.5 23.5c-6.5-3-15-2.6-21.5 1.8V41c6.5-3.8 15-4 21.5-1.2V23.5z"
        fill="#FFF8EB"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Color-coded Tajwid reading lines on Left page */}
      <line x1="15" y1="26.5" x2="22" y2="27" stroke="#4A3728" strokeWidth="1.9" strokeLinecap="round" />
      <line x1="24" y1="27.2" x2="27.5" y2="27.6" stroke="#1F6352" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="15" y1="30.8" x2="19.5" y2="31.1" stroke="#E06247" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="21.5" y1="31.3" x2="27.5" y2="31.8" stroke="#4A3728" strokeWidth="1.9" strokeLinecap="round" />
      <line x1="15" y1="35" x2="27.5" y2="35.8" stroke="#2D7BB6" strokeWidth="1.9" strokeLinecap="round" />

      {/* Color-coded Tajwid reading lines on Right page */}
      <line x1="36.5" y1="27.6" x2="41.5" y2="27.1" stroke="#E06247" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="43.5" y1="26.9" x2="49" y2="26.5" stroke="#4A3728" strokeWidth="1.9" strokeLinecap="round" />
      <line x1="36.5" y1="31.8" x2="49" y2="30.8" stroke="#4A3728" strokeWidth="1.9" strokeLinecap="round" />
      <line x1="36.5" y1="35.8" x2="42.5" y2="35.3" stroke="#1F6352" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="44.5" y1="35.1" x2="49" y2="34.8" stroke="#4A3728" strokeWidth="1.9" strokeLinecap="round" />

      {/* Hanging Bookmark Ribbon */}
      <path
        d="M29.6 38h4.8v12l-2.4-2-2.4 2V38z"
        fill="#1F6352"
        stroke="#4A3728"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line x1="32" y1="25.2" x2="32" y2="40" stroke="#1F6352" strokeWidth="2.4" />
    </svg>
  </span>
);

/**
 * Tahap 4 — Kuis Iqra & Tajwid
 * Pastel gold 3D tactile container with crisp golden trophy cup,
 * center star emblem, ribbons, and twinkling sparkles.
 */
export const IqraKuisIcon: React.FC<StageIconProps> = ({
  className = '',
  sizeClass = 'w-14 h-14 rounded-2xl',
}) => (
  <span
    aria-hidden="true"
    className={`inline-flex items-center justify-center shrink-0 bg-[#FDE68A] border-2 border-b-4 border-[#D9AF42] border-b-[#BA8E25] shadow-[inset_0_2px_0_rgba(255,255,255,0.8)] select-none ${sizeClass} ${className}`}
  >
    <svg viewBox="0 0 64 64" className="w-[88%] h-[88%]" fill="none">
      {/* Side sparkles */}
      <path
        d="M11 13l1.3 3.2L15.5 17.5l-3.2 1.3L11 22l-1.3-3.2L6.5 17.5l3.2-1.3L11 13z"
        fill="#FFF7DC"
        stroke="#4A3728"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M53 12l1.2 3L57 16.2l-2.8 1.2L53 20.5l-1.2-3.1L49 16.2l2.8-1.2L53 12z"
        fill="#FFF7DC"
        stroke="#4A3728"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="54" cy="40" r="1.8" fill="#EB7052" />
      <circle cx="10" cy="42" r="1.8" fill="#F59E0B" />

      {/* Left & Right Handles */}
      <path
        d="M19 20h-4.5c-2.5 0-4 2-3.5 4.8.8 4.8 4.2 8 9 8.5"
        stroke="#4A3728"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M19 20h-4.5c-2.5 0-4 2-3.5 4.8.8 4.8 4.2 8 9 8.5"
        stroke="#F5B82E"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M45 20h4.5c2.5 0 4 2 3.5 4.8-.8 4.8-4.2 8-9 8.5"
        stroke="#4A3728"
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M45 20h4.5c2.5 0 4 2 3.5 4.8-.8 4.8-4.2 8-9 8.5"
        stroke="#F5B82E"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Trophy Cup Stem & Pedestal */}
      <rect
        x="27.5"
        y="39"
        width="9"
        height="8.5"
        fill="#E5A220"
        stroke="#4A3728"
        strokeWidth="2.2"
      />
      <rect
        x="21.5"
        y="46.5"
        width="21"
        height="5"
        rx="2"
        fill="#F6C445"
        stroke="#4A3728"
        strokeWidth="2.2"
      />
      <rect
        x="18.5"
        y="50.8"
        width="27"
        height="5.2"
        rx="2.4"
        fill="#D9941E"
        stroke="#4A3728"
        strokeWidth="2.2"
      />

      {/* Main Trophy Cup Bowl */}
      <path
        d="M18 16h28v10.5c0 8.5-6.2 14.2-14 14.2s-14-5.7-14-14.2V16z"
        fill="#F9C93E"
        stroke="#4A3728"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Top Rim */}
      <rect
        x="16.5"
        y="12.5"
        width="31"
        height="4.8"
        rx="2.4"
        fill="#FFE280"
        stroke="#4A3728"
        strokeWidth="2.2"
      />
      {/* Glossy highlight stripe */}
      <path
        d="M22.5 21.5v5.2c0 2.8 1.2 5.4 3 7"
        stroke="#FFF8DC"
        strokeWidth="2.8"
        strokeLinecap="round"
      />

      {/* Ribbon tails behind star */}
      <path d="M32 30l4.5 6.5-3.2.4-1.3-1.8" fill="#EB7052" stroke="#4A3728" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 30l-4.5 6.5 3.2.4 1.3-1.8" fill="#2A9678" stroke="#4A3728" strokeWidth="1.6" strokeLinejoin="round" />

      {/* Center Star */}
      <path
        d="M32 21.2l2 4.1 4.5.6-3.2 3.2.8 4.5L32 31.4l-4.1 2.2.8-4.5-3.2-3.2 4.5-.6 2-4.1z"
        fill="#FFF5C4"
        stroke="#4A3728"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);
