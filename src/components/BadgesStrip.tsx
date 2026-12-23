import React from 'react';
import { Award, Compass, Crown, Lock, ShieldCheck, Star, Trophy } from 'lucide-react';
import { BADGES } from '../data/levels';
import { BadgeConfig, BadgeId } from '../types/game';

interface BadgesStripProps {
  unlockedBadgeIds: BadgeId[];
  totalBestStars: number;
  maxStars: number;
}

function renderBadgeIcon(icon: BadgeConfig['icon'], unlocked: boolean) {
  const cls = `w-7 h-7 ${unlocked ? 'text-[#134E4A]' : 'text-slate-400'}`;
  switch (icon) {
    case 'star':
      return <Star className={`${cls} ${unlocked ? 'fill-[#FFD54F]' : ''}`} strokeWidth={2.5} />;
    case 'shield':
      return <ShieldCheck className={`${cls} ${unlocked ? 'fill-[#4FC3F7]' : ''}`} strokeWidth={2.5} />;
    case 'compass':
      return <Compass className={`${cls} ${unlocked ? 'fill-[#FF9800]' : ''}`} strokeWidth={2.5} />;
    case 'trophy':
      return <Trophy className={`${cls} ${unlocked ? 'fill-[#FFD54F]' : ''}`} strokeWidth={2.5} />;
    case 'crown':
      return <Crown className={`${cls} ${unlocked ? 'fill-[#FFD54F]' : ''}`} strokeWidth={2.5} />;
    default:
      return <Award className={cls} strokeWidth={2.5} />;
  }
}

export const BadgesStrip: React.FC<BadgesStripProps> = ({
  unlockedBadgeIds,
  totalBestStars,
  maxStars,
}) => {
  return (
    <section
      aria-label="Lencana Penghargaan"
      className="bg-white/95 cartoon-card-lg rounded-[2rem] p-5 md:p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#FFD54F] border-[3px] border-[#134E4A] flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-[#134E4A]" strokeWidth={2.5} />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#134E4A]">
            Lencana Koleksimu
          </h2>
        </div>
        <div className="text-sm md:text-base font-extrabold text-[#134E4A] tabular-nums">
          {unlockedBadgeIds.length} / {BADGES.length} Lencana · {totalBestStars} / {maxStars} Bintang
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {BADGES.map((badge) => {
          const unlocked = unlockedBadgeIds.includes(badge.id);
          return (
            <div
              key={badge.id}
              className={`rounded-2xl p-3.5 border-[3px] transition-transform duration-150 ${
                unlocked
                  ? `${badge.color} border-[#134E4A] shadow-[0_4px_0_rgba(19,78,74,0.2)]`
                  : 'bg-slate-100/90 border-slate-300 border-dashed text-slate-500'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-12 h-12 rounded-2xl border-[2.5px] flex items-center justify-center ${
                    unlocked ? 'bg-white border-[#134E4A]' : 'bg-slate-200 border-slate-300'
                  }`}
                >
                  {unlocked ? (
                    renderBadgeIcon(badge.icon, true)
                  ) : (
                    <Lock className="w-5 h-5 text-slate-400" strokeWidth={2.5} />
                  )}
                </div>
                <span className="text-xs font-extrabold">
                  {unlocked ? 'Terbuka!' : 'Terkunci'}
                </span>
              </div>
              <div
                className={`font-display text-base font-bold leading-tight ${
                  unlocked ? 'text-[#134E4A]' : 'text-slate-600'
                }`}
              >
                {badge.name}
              </div>
              <p
                className={`text-xs font-semibold mt-1 leading-snug ${
                  unlocked ? 'text-[#134E4A]/80' : 'text-slate-500'
                }`}
              >
                {badge.requirement}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};
