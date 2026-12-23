import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import {
  getAyahAudioUrl,
  getFullSurahPlaylist,
  QARI_LIST,
  QariId,
} from '../utils/murattal';

interface MurattalPlayerProps {
  mode: 'full-surah' | 'single-ayat';
  surahNumber: number;
  ayatCount: number;
  ayatNumber?: number;
  surahName: string;
  qari: QariId;
  onChangeQari: (next: QariId) => void;
  title?: string;
}

export const MurattalPlayer: React.FC<MurattalPlayerProps> = ({
  mode,
  surahNumber,
  ayatCount,
  ayatNumber = 1,
  surahName,
  qari,
  onChangeQari,
  title,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playbackRate, setPlaybackRate] = useState<1 | 0.85>(1);
  const autoAdvanceRef = useRef(false);

  const playlist =
    mode === 'full-surah'
      ? getFullSurahPlaylist(qari, surahNumber, ayatCount)
      : [
          {
            label: `Ayat ${ayatNumber}`,
            url: getAyahAudioUrl(qari, surahNumber, ayatNumber),
            ayatNumber,
          },
        ];

  const currentTrack = playlist[Math.min(trackIndex, playlist.length - 1)];
  const activeQari = QARI_LIST.find((q) => q.id === qari) ?? QARI_LIST[0];

  const stopPlayback = () => {
    autoAdvanceRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setIsLoading(false);
  };

  // Reset track & stop when switching surah, ayat, or qari
  useEffect(() => {
    stopPlayback();
    setTrackIndex(0);
    setErrorMsg(null);
  }, [mode, surahNumber, ayatNumber, qari]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, trackIndex]);

  useEffect(() => {
    return () => {
      autoAdvanceRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Auto-play next track in full-surah sequential playlist
  useEffect(() => {
    if (autoAdvanceRef.current && audioRef.current) {
      audioRef.current.src = currentTrack.url;
      audioRef.current.playbackRate = playbackRate;
      setIsLoading(true);
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
          autoAdvanceRef.current = false;
          setErrorMsg('Audio murattal gagal dimuat. Pastikan koneksi internet aktif lalu coba lagi.');
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackIndex]);

  const handleTogglePlay = () => {
    setErrorMsg(null);
    const el = audioRef.current;
    if (!el) return;

    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      autoAdvanceRef.current = false;
      return;
    }

    if (el.src !== currentTrack.url) {
      el.src = currentTrack.url;
    }
    el.playbackRate = playbackRate;
    setIsLoading(true);
    autoAdvanceRef.current = true;
    el.play()
      .then(() => {
        setIsPlaying(true);
        setIsLoading(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsLoading(false);
        autoAdvanceRef.current = false;
        setErrorMsg('Audio murattal belum dapat diputar. Periksa koneksi internetmu lalu tekan Putar lagi.');
      });
  };

  const handleReplay = () => {
    setErrorMsg(null);
    autoAdvanceRef.current = true;
    if (trackIndex !== 0) {
      setTrackIndex(0);
      return;
    }
    const el = audioRef.current;
    if (!el) return;
    el.src = currentTrack.url;
    el.currentTime = 0;
    el.playbackRate = playbackRate;
    setIsLoading(true);
    el.play()
      .then(() => {
        setIsPlaying(true);
        setIsLoading(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsLoading(false);
        autoAdvanceRef.current = false;
        setErrorMsg('Audio murattal belum dapat diputar. Coba beberapa saat lagi.');
      });
  };

  const handleEnded = () => {
    if (mode === 'full-surah' && trackIndex < playlist.length - 1) {
      autoAdvanceRef.current = true;
      setTrackIndex((prev) => prev + 1);
    } else {
      autoAdvanceRef.current = false;
      setIsPlaying(false);
      setTrackIndex(0);
    }
  };

  return (
    <div className="bg-[#E0F2FE] border-[3.5px] border-[#134E4A] rounded-3xl p-4 space-y-3 text-left shadow-[0_5px_0_rgba(19,78,74,0.16)]">
      <audio
        ref={audioRef}
        preload="none"
        onEnded={handleEnded}
        onPause={() => {
          if (!autoAdvanceRef.current) setIsPlaying(false);
        }}
        onError={() => {
          if (isPlaying || isLoading) {
            setIsPlaying(false);
            setIsLoading(false);
            autoAdvanceRef.current = false;
            setErrorMsg('Gagal memuat rekaman murattal. Cek koneksi internet atau ganti pilihan qari.');
          }
        }}
      />

      {/* Top row: Title + Qari info */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-white border-[2.5px] border-[#134E4A] flex items-center justify-center shrink-0">
            <Volume2 className="w-5 h-5 text-[#0284C7]" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display text-base md:text-lg font-bold text-[#134E4A] leading-tight">
              {title ??
                (mode === 'full-surah'
                  ? `Dengarkan Surat ${surahName} Lengkap`
                  : `Murattal Ayat ${ayatNumber}`)}
            </div>
            <div className="text-xs font-extrabold text-[#075985]">
              {activeQari.fullName} · {activeQari.description}
            </div>
          </div>
        </div>

        {/* Speed toggle for kids learning slowly */}
        <button
          type="button"
          onClick={() => setPlaybackRate((r) => (r === 1 ? 0.85 : 1))}
          className="cursor-pointer bg-white border-[2.5px] border-[#134E4A] rounded-xl px-2.5 py-1 text-xs font-extrabold text-[#134E4A] hover:bg-[#FEF3C7] whitespace-nowrap"
          title="Ubah kecepatan bacaan"
        >
          Kecepatan: {playbackRate === 1 ? 'Normal' : 'Pelan'}
        </button>
      </div>

      {/* Qari selector buttons */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Pilih Qari Murattal">
        {QARI_LIST.map((item) => {
          const selected = item.id === qari;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeQari(item.id)}
              className={`cursor-pointer px-3 py-1.5 rounded-xl font-display text-xs md:text-sm font-bold border-[2.5px] whitespace-nowrap transition-all ${
                selected
                  ? 'bg-[#FFD54F] border-[#134E4A] text-[#134E4A] shadow-[0_3px_0_#134E4A]'
                  : 'bg-white/85 border-[#134E4A]/35 text-[#134E4A]/80 hover:bg-white'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Playback controls + track indicator */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`cartoon-btn cursor-pointer inline-flex items-center gap-2 font-display text-base font-bold px-5 py-2.5 rounded-2xl whitespace-nowrap ${
            isPlaying
              ? 'bg-[#66BB6A] hover:bg-[#57AB5B] text-white'
              : 'bg-[#FF9800] hover:bg-[#FFA726] text-white'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-5 h-5 fill-white" strokeWidth={2.5} />
              <span>Jeda</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-white" strokeWidth={2.5} />
              <span>{isLoading ? 'Memuat...' : mode === 'full-surah' ? 'Putar Surat Lengkap' : 'Putar Ayat'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReplay}
          className="cartoon-btn cursor-pointer bg-white hover:bg-[#FEF3C7] text-[#134E4A] font-display text-sm font-bold px-4 py-2.5 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" strokeWidth={2.5} />
          <span>Ulangi</span>
        </button>

        {mode === 'full-surah' && (
          <span className="text-xs md:text-sm font-extrabold text-[#075985] ml-auto tabular-nums">
            {isPlaying ? `Memutar: ${currentTrack.label}` : `${ayatCount} Ayat · Siap Diputar`}
          </span>
        )}
      </div>

      {errorMsg && (
        <p role="status" className="text-xs font-extrabold text-[#9A3412] bg-[#FFEDD5] border-2 border-[#EA580C] rounded-xl px-3 py-1.5">
          {errorMsg}
        </p>
      )}
    </div>
  );
};
