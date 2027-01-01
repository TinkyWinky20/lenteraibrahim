import { useUiText } from '../services/UiLanguageContext';
import React, { useEffect, useRef } from 'react';
import { Star, Heart, RotateCcw, ArrowRight, Sparkles } from 'lucide-react';
import type { ResultPopupState } from '../types';

interface ResultPopup3DProps {
  state: ResultPopupState;
  soundEnabled?: boolean;
  confettiEnabled?: boolean;
  onClose: () => void;
}

function playCelebrationChime(isSuccess: boolean) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = isSuccess ? [523.25, 659.25, 783.99, 1046.5] : [330, 261.63];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isSuccess ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.11);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.11 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.11 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.11);
      osc.stop(ctx.currentTime + i * 0.11 + 0.38);
    });
  } catch {
    // Web Audio might be blocked before user gesture
  }
}

export const ResultPopup3D: React.FC<ResultPopup3DProps> = ({
  state,
  soundEnabled = true,
  confettiEnabled = true,
  onClose,
}) => {
  const uiText = useUiText();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isOutOfHearts = state.heartsLeft <= 0;
  const stars = isOutOfHearts ? 0 : state.accuracy >= 90 ? 3 : state.accuracy >= 70 ? 2 : 1;

  useEffect(() => {
    if (!state.open) return;
    if (soundEnabled) playCelebrationChime(!isOutOfHearts);

    if (isOutOfHearts || !confettiEnabled || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#EAB308', '#1B5E4B', '#34D399', '#FDE047', '#FB923C', '#FFFFFF'];
    const particles = Array.from({ length: 75 }).map(() => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * 260,
      y: canvas.height / 2 - 40,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 10 - 3,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12,
      life: 1,
    }));

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive++;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rotation += p.vRot;
        p.life -= 0.014;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (alive > 0) rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [state.open, isOutOfHearts, soundEnabled, confettiEnabled]);

  if (!state.open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D211B]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      {!isOutOfHearts && confettiEnabled && (
        <canvas
          ref={canvasRef}
          className="pointer-events-none fixed inset-0 z-50"
          aria-hidden="true"
        />
      )}

      <div className="relative z-50 w-full max-w-md rounded-3xl border-2 border-[#E6D3A7] glossy-3d-panel p-6 sm:p-7 text-center animate-popup-spring">
        {/* Top glowing emblem / stars */}
        {isOutOfHearts ? (
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-b from-rose-100 to-rose-200 border-2 border-rose-300 shadow-inner">
            <Heart className="w-10 h-10 text-rose-500 stroke-[2.2]" />
          </div>
        ) : (
          <div className="flex items-end justify-center gap-3 -mt-12 mb-4">
            {[1, 2, 3].map((idx) => {
              const earned = idx <= stars;
              const isCenter = idx === 2;
              return (
                <div
                  key={idx}
                  style={{ animationDelay: `${idx * 120}ms` }}
                  className={`animate-star-pop flex items-center justify-center rounded-full border-2 shadow-lg ${
                    isCenter ? 'w-16 h-16 -translate-y-2' : 'w-12 h-12'
                  } ${
                    earned
                      ? 'bg-gradient-to-b from-[#FEF08A] via-[#EAB308] to-[#B45309] border-[#FFFBEB]'
                      : 'bg-[#E5DEC9] border-[#FCF9F2]'
                  }`}
                >
                  <Star
                    className={`${isCenter ? 'w-9 h-9' : 'w-6 h-6'} ${
                      earned ? 'text-white fill-white drop-shadow' : 'text-[#A89F8A] fill-[#CFC6B0]'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        )}

        <h3 className="text-2xl font-extrabold text-[#1C2B25] tracking-tight">
          {uiText(isOutOfHearts ? 'Kesempatan Habis' : state.title)}
        </h3>
        <p className="mt-1.5 text-sm text-[#56655D] leading-relaxed">
          {isOutOfHearts
            ? '3 hati telah habis. Jangan menyerah, mari ulangi dengan tenang dan fokus.'
            : state.subtitle}
        </p>

        {/* Stats strip */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-[#F4EFE6] border border-[#E6DEC8] py-3 px-2">
            <div className="text-[11px] font-medium text-[#56655D]">{uiText("Akurasi")}</div>
            <div className="mt-0.5 text-lg font-extrabold text-[#1B5E4B] tabular-nums">
              {Math.round(state.accuracy)}%
            </div>
          </div>
          <div className="rounded-2xl bg-[#FEF9C3] border border-[#FDE047] py-3 px-2">
            <div className="text-[11px] font-medium text-[#854D0E]">Hadiah</div>
            <div className="mt-0.5 text-lg font-extrabold text-[#B45309] tabular-nums flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4" />+{isOutOfHearts ? 0 : state.xpEarned} XP
            </div>
          </div>
          <div className="rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] py-3 px-2">
            <div className="text-[11px] font-medium text-[#9F1239]">Sisa Hati</div>
            <div className="mt-0.5 text-lg font-extrabold text-rose-600 tabular-nums">
              {state.heartsLeft}/{state.maxHearts ?? 3}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2.5">
          {isOutOfHearts ? (
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  state.onPrimary?.();
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-[#1C2B25] glossy-3d-btn-gold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />{uiText("Coba Lagi")}</button>
              <button
                type="button"
                onClick={() => {
                  state.onSecondary?.();
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold text-[#56655D] bg-[#EFE9DA] hover:bg-[#E6DEC8] transition-colors cursor-pointer"
              >
                Kembali
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  state.onPrimary?.();
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold text-white glossy-3d-btn-green cursor-pointer"
              >
                {uiText(state.primaryLabel ?? 'Lanjutkan')}
                <ArrowRight className="w-4 h-4" />
              </button>
              {(state.secondaryLabel || state.tertiaryLabel) && (
                <div className="flex flex-col sm:flex-row gap-2.5">
                  {state.secondaryLabel && (
                    <button
                      type="button"
                      onClick={() => {
                        state.onSecondary?.();
                        onClose();
                      }}
                      className="flex-1 inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-xs font-bold text-[#1C2B25] bg-[#EFE9DA] hover:bg-[#E6DEC8] transition-colors cursor-pointer"
                    >
                      {state.secondaryLabel}
                    </button>
                  )}
                  {state.tertiaryLabel && (
                    <button
                      type="button"
                      onClick={() => {
                        state.onTertiary?.();
                        onClose();
                      }}
                      className="flex-1 inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-xs font-bold text-[#56655D] bg-[#F4EFE6] border border-[#E6DEC8] hover:bg-[#EFE9DA] transition-colors cursor-pointer"
                    >
                      {state.tertiaryLabel}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
