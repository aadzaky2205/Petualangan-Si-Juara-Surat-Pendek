import React from 'react';

export const SceneryBackground: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
      aria-hidden="true"
    >
      {/* Bright joyful sky gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#4FC3F7] via-[#81D4FA] to-[#E1F5FE]" />

      {/* Warm glowing crescent moon & stars */}
      <div className="absolute top-6 right-8 md:right-16 w-20 h-20 md:w-28 md:h-28 animate-float">
        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-md">
          <path
            d="M78 18 A42 42 0 1 0 100 78 A34 34 0 1 1 78 18 Z"
            fill="#FFD54F"
            stroke="#134E4A"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="56" cy="54" r="3.5" fill="#134E4A" opacity="0.25" />
        </svg>
      </div>

      {/* Twinkling stars */}
      <svg
        viewBox="0 0 40 40"
        className="absolute top-14 left-[12%] w-6 h-6 animate-twinkle"
      >
        <path
          d="M20 3 L24.5 14.5 L37 15.5 L27.5 23.5 L30.5 36 L20 29 L9.5 36 L12.5 23.5 L3 15.5 L15.5 14.5 Z"
          fill="#FFD54F"
          stroke="#134E4A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        viewBox="0 0 40 40"
        className="absolute top-28 right-[28%] w-5 h-5 animate-twinkle"
        style={{ animationDelay: '0.8s' }}
      >
        <path
          d="M20 3 L24.5 14.5 L37 15.5 L27.5 23.5 L30.5 36 L20 29 L9.5 36 L12.5 23.5 L3 15.5 L15.5 14.5 Z"
          fill="#FFF59D"
          stroke="#134E4A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        viewBox="0 0 40 40"
        className="absolute top-40 left-[30%] w-4 h-4 animate-twinkle hidden sm:block"
        style={{ animationDelay: '1.4s' }}
      >
        <path
          d="M20 3 L24.5 14.5 L37 15.5 L27.5 23.5 L30.5 36 L20 29 L9.5 36 L12.5 23.5 L3 15.5 L15.5 14.5 Z"
          fill="#FFD54F"
          stroke="#134E4A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* Fluffy cartoon clouds */}
      <svg
        viewBox="0 0 180 70"
        className="absolute top-10 -left-6 w-40 md:w-56 opacity-95 animate-cloud-slow"
      >
        <path
          d="M32 58 H144 C160 58 168 44 156 34 C150 28 142 29 138 30 C134 14 114 8 100 18 C92 6 66 8 58 24 C44 20 28 28 28 42 C18 44 18 58 32 58 Z"
          fill="#FFFFFF"
          stroke="#134E4A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        viewBox="0 0 180 70"
        className="absolute top-32 -right-4 w-36 md:w-52 opacity-90 animate-cloud-fast"
      >
        <path
          d="M32 58 H144 C160 58 168 44 156 34 C150 28 142 29 138 30 C134 14 114 8 100 18 C92 6 66 8 58 24 C44 20 28 28 28 42 C18 44 18 58 32 58 Z"
          fill="#FFFFFF"
          stroke="#134E4A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>

      {/* Bottom rolling green hills with cute distant mosque & trees */}
      <div className="absolute bottom-0 inset-x-0 h-40 md:h-52">
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          {/* Back hill */}
          <path
            d="M0 130 Q260 50 560 110 T1120 90 T1440 120 L1440 220 L0 220 Z"
            fill="#81C784"
            stroke="#134E4A"
            strokeWidth="4"
          />
          {/* Cute distant mosque silhouette on right hill */}
          <g transform="translate(1150, 42)">
            <rect x="20" y="34" width="56" height="44" rx="4" fill="#FFFFFF" stroke="#134E4A" strokeWidth="3.5" />
            <path d="M22 36 Q48 -4 74 36 Z" fill="#66BB6A" stroke="#134E4A" strokeWidth="3.5" />
            <path d="M48 12 L48 2" stroke="#134E4A" strokeWidth="3" strokeLinecap="round" />
            <circle cx="48" cy="1" r="3" fill="#FFD54F" stroke="#134E4A" strokeWidth="2" />
            <rect x="40" y="54" width="16" height="24" rx="8" fill="#4FC3F7" stroke="#134E4A" strokeWidth="3" />
            {/* Minaret */}
            <rect x="82" y="18" width="14" height="58" rx="3" fill="#FFFFFF" stroke="#134E4A" strokeWidth="3.5" />
            <path d="M80 18 Q89 2 98 18 Z" fill="#FFD54F" stroke="#134E4A" strokeWidth="3" />
          </g>
          {/* Tiny trees on left hill */}
          <g transform="translate(120, 62)">
            <rect x="18" y="28" width="8" height="22" rx="3" fill="#8D6E63" stroke="#134E4A" strokeWidth="3" />
            <circle cx="22" cy="20" r="18" fill="#4CAF50" stroke="#134E4A" strokeWidth="3.5" />
          </g>
          <g transform="translate(170, 74)">
            <rect x="14" y="22" width="7" height="18" rx="2" fill="#8D6E63" stroke="#134E4A" strokeWidth="3" />
            <circle cx="17.5" cy="15" r="14" fill="#66BB6A" stroke="#134E4A" strokeWidth="3.5" />
          </g>
          {/* Front bright mint hill */}
          <path
            d="M0 155 Q340 110 720 158 T1440 142 L1440 220 L0 220 Z"
            fill="#66BB6A"
            stroke="#134E4A"
            strokeWidth="4"
          />
        </svg>
      </div>
    </div>
  );
};
