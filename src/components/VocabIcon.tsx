import React from 'react';
import {
  Clock,
  Coins,
  Crown,
  Flame,
  Frown,
  Gift,
  HandHeart,
  Handshake,
  HeartHandshake,
  Hourglass,
  Landmark,
  Link2,
  MessageCircleWarning,
  Moon,
  Shield,
  Sparkles,
  Sunrise,
  Trees,
  Users,
} from 'lucide-react';
import { VocabVisualKey } from '../types/game';

interface VocabIconProps {
  visual: VocabVisualKey;
  size?: 'sm' | 'md' | 'lg';
}

export const VocabIcon: React.FC<VocabIconProps> = ({ visual, size = 'md' }) => {
  const iconCls =
    size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-7 h-7' : 'w-10 h-10';
  const common = { className: `${iconCls} text-[#134E4A]`, strokeWidth: 2.3 };

  switch (visual) {
    case 'one':
      return (
        <span
          className={`font-display font-bold text-[#134E4A] leading-none ${
            size === 'lg' ? 'text-6xl' : size === 'sm' ? 'text-3xl' : 'text-5xl'
          }`}
        >
          ١
        </span>
      );
    case 'hands-pray':
      return <HandHeart {...common} />;
    case 'star-shine':
      return <Sparkles {...common} />;
    case 'shield-protect':
      return <Shield {...common} />;
    case 'sunrise':
      return <Sunrise {...common} />;
    case 'moon-night':
      return <Moon {...common} />;
    case 'knot':
      return <Link2 {...common} />;
    case 'sad-heart':
      return <Frown {...common} />;
    case 'people':
      return <Users {...common} />;
    case 'crown':
      return <Crown {...common} />;
    case 'heart-whisper':
      return <MessageCircleWarning {...common} />;
    case 'mosque':
      return <Landmark {...common} />;
    case 'gift':
      return <Gift {...common} />;
    case 'pray':
      return <HandHeart {...common} />;
    case 'sheep':
      return (
        <svg viewBox="0 0 64 64" className={iconCls} aria-hidden="true">
          <circle cx="24" cy="30" r="11" fill="#FFFFFF" stroke="#134E4A" strokeWidth="3.5" />
          <circle cx="36" cy="27" r="12" fill="#FFFFFF" stroke="#134E4A" strokeWidth="3.5" />
          <circle cx="44" cy="34" r="9" fill="#FFFFFF" stroke="#134E4A" strokeWidth="3.5" />
          <circle cx="24" cy="37" r="9" fill="#FFFFFF" stroke="#134E4A" strokeWidth="3.5" />
          <ellipse cx="18" cy="34" rx="7" ry="6" fill="#FDE68A" stroke="#134E4A" strokeWidth="3" />
          <circle cx="16" cy="33" r="1.5" fill="#134E4A" />
          <rect x="24" y="44" width="4" height="10" rx="2" fill="#134E4A" />
          <rect x="38" y="44" width="4" height="10" rx="2" fill="#134E4A" />
        </svg>
      );
    case 'hourglass':
      return <Hourglass {...common} />;
    case 'smile-good':
      return <HeartHandshake {...common} />;
    case 'handshake':
      return <Handshake {...common} />;
    case 'clock':
      return <Clock {...common} />;
    case 'flame':
      return <Flame {...common} />;
    case 'coins':
      return <Coins {...common} />;
    case 'wood':
      return <Trees {...common} />;
    case 'rope':
      return <Link2 {...common} />;
    default:
      return <Sparkles {...common} />;
  }
};
