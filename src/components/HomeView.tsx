import React, { useState } from 'react';
import { BookOpen, Headphones, Mic, Play, Sparkles, Star } from 'lucide-react';
import { GUIDE_MASCOT_IMAGE } from '../data/levels';

interface HomeViewProps {
  onStart: () => void;
  onOpenLearn: () => void;
  onOpenIstima: () => void;
  onOpenKalam: () => void;
  totalBestStars: number;
  maxStars: number;
  completedCount: number;
  learnedCount: number;
  istimaCount: number;
  kalamCount: number;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onStart,
  onOpenLearn,
  onOpenIstima,
  onOpenKalam,
  totalBestStars,
  maxStars,
  completedCount,
  learnedCount,
  istimaCount,
  kalamCount,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const hasAnyProgress =
    totalBestStars > 0 ||
    completedCount > 0 ||
    learnedCount > 0 ||
    istimaCount > 0 ||
    kalamCount > 0;

  return (
    <main className="min-h-[calc(100vh-76px)] flex flex-col items-center justify-center px-4 py-6 md:py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
        {/* Left: Title + Greeting Bubble + Playful Actions */}
        <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left order-2 lg:order-1 animate-pop-in">
          {/* Playful greeting speech bubble */}
          <div className="relative bg-white cartoon-card rounded-3xl px-5 py-3.5 mb-5 max-w-lg">
            <p className="font-display text-lg md:text-xl font-semibold text-[#134E4A] leading-snug">
              Assalamu&apos;alaikum! Ayo kita bermain sambil belajar arti surat pendek!
            </p>
            <div
              className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-white border-r-[3px] border-t-[3px] border-[#134E4A] rotate-45"
              aria-hidden="true"
            />
            <div
              className="lg:hidden absolute left-1/2 -top-3 -translate-x-1/2 w-5 h-5 bg-white border-l-[3px] border-t-[3px] border-[#134E4A] rotate-45"
              aria-hidden="true"
            />
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-[#FFD54F] title-stroke tracking-tight leading-[1.08] mb-5 text-balance animate-title-bounce">
            PETUALANGAN
            <br />
            <span className="text-white">SI JUARA</span>{' '}
            <span className="text-[#A5F3FC]">SURAT PENDEK</span>
          </h1>

          {/* Returning player compact progress summary */}
          {hasAnyProgress && (
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-1 text-sm md:text-base font-extrabold text-[#134E4A] bg-white/85 rounded-2xl px-4 py-2 border-2 border-[#134E4A]/30 mb-5 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Star className="w-4 h-4 text-[#F59E0B] fill-[#FFD54F]" strokeWidth={2.5} />
                {totalBestStars}/{maxStars}
              </span>
              <span aria-hidden="true">·</span>
              <span>{learnedCount}/6 Belajar</span>
              <span aria-hidden="true">·</span>
              <span>{istimaCount}/6 Istima&apos;</span>
              <span aria-hidden="true">·</span>
              <span>{kalamCount}/6 Kalam</span>
              <span aria-hidden="true">·</span>
              <span>{completedCount}/6 Level</span>
            </div>
          )}

          {/* Primary Buttons: Belajar Dulu & Mulai Petualangan */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onOpenLearn}
              className="cartoon-btn cursor-pointer inline-flex items-center justify-center gap-2.5 bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-xl md:text-2xl font-bold px-7 py-4 rounded-[2rem] tracking-wide whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD54F]"
            >
              <BookOpen className="w-6 h-6 md:w-7 md:h-7" strokeWidth={2.5} />
              <span>YUK, BELAJAR DULU!</span>
            </button>

            <button
              type="button"
              onClick={onStart}
              className="cartoon-btn cursor-pointer inline-flex items-center justify-center gap-2.5 bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-xl md:text-2xl font-bold px-7 py-4 rounded-[2rem] tracking-wide whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD54F]"
            >
              <Play className="w-6 h-6 md:w-7 md:h-7 fill-white" strokeWidth={2.5} />
              <span>MULAI PETUALANGAN</span>
            </button>
          </div>

          {/* Direct skill practice shortcuts: Istima' & Kalam */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mt-4">
            <button
              type="button"
              onClick={onOpenIstima}
              className="cartoon-btn cursor-pointer inline-flex items-center gap-2 bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-base font-bold px-5 py-2.5 rounded-2xl whitespace-nowrap"
            >
              <Headphones className="w-5 h-5" strokeWidth={2.5} />
              <span>AYO MENYIMAK! 🎧</span>
            </button>
            <button
              type="button"
              onClick={onOpenKalam}
              className="cartoon-btn cursor-pointer inline-flex items-center gap-2 bg-[#FFD54F] hover:bg-[#FFCA28] text-[#134E4A] font-display text-base font-bold px-5 py-2.5 rounded-2xl whitespace-nowrap"
            >
              <Mic className="w-5 h-5" strokeWidth={2.5} />
              <span>AYO BERBICARA! 🎤</span>
            </button>
          </div>

          <p className="mt-6 text-sm md:text-base font-extrabold text-[#134E4A]/90 bg-white/65 rounded-xl px-3.5 py-1">
            Dikembangkan oleh: <span className="text-[#0F766E]">Dzaky Firmansyah</span>
          </p>
        </div>

        {/* Right: Cheerful Muslim Kid Cartoon Guide */}
        <div className="lg:col-span-5 flex flex-col items-center order-1 lg:order-2">
          <div className="relative w-56 h-56 sm:w-68 sm:h-68 md:w-80 md:h-80 rounded-[2.5rem] bg-[#B3E5FC] border-[5px] border-[#134E4A] shadow-[0_12px_0_rgba(19,78,74,0.22)] overflow-hidden animate-float">
            {!imgFailed ? (
              <img
                src={GUIDE_MASCOT_IMAGE}
                alt="Karakter anak Muslim pemandu permainan yang ramah dan tersenyum"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#B3E5FC] to-[#DCFCE7] p-6 text-center">
                <Sparkles className="w-16 h-16 text-[#F59E0B] mb-2" />
                <span className="font-display text-xl font-bold text-[#134E4A]">
                  Pemandu Cilik
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
