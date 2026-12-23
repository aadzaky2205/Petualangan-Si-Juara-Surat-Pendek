import React from 'react';

export const KastilLahabSvg: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 400 300"
      className={`w-full h-full object-cover ${className}`}
      role="img"
      aria-label="Ilustrasi kartun Kastil Al-Lahab di langit senja oranye"
    >
      <defs>
        <linearGradient id="lahabSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="48%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#FB923C" />
        </linearGradient>
        <linearGradient id="lahabDune" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="lahabWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="400" height="300" fill="url(#lahabSky)" />

      {/* Warm sunset glow behind castle */}
      <circle cx="200" cy="175" r="95" fill="#FEF08A" opacity="0.55" />

      {/* Clouds */}
      <path
        d="M28 72 H108 C120 72 124 60 114 54 C110 42 92 38 82 46 C76 34 56 36 52 48 C38 46 28 56 28 72 Z"
        fill="#FFFFFF"
        opacity="0.92"
        stroke="#134E4A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M278 62 H356 C366 62 370 52 360 46 C356 36 340 34 332 40 C326 30 308 32 304 42 C292 40 278 48 278 62 Z"
        fill="#FFFFFF"
        opacity="0.9"
        stroke="#134E4A"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Crescent moon & stars */}
      <path
        d="M342 84 A20 20 0 1 0 352 114 A16 16 0 1 1 342 84 Z"
        fill="#FEF08A"
        stroke="#134E4A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M150 38 L153 45 L161 46 L155 51 L157 59 L150 55 L143 59 L145 51 L139 46 L147 45 Z"
        fill="#FEF08A"
        stroke="#134E4A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M250 30 L252.5 36 L259 37 L254 41 L255.5 47 L250 43.5 L244.5 47 L246 41 L241 37 L247.5 36 Z"
        fill="#FEF08A"
        stroke="#134E4A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Far hills */}
      <path
        d="M0 218 Q90 175 180 210 T400 198 L400 300 L0 300 Z"
        fill="#FDBA74"
        stroke="#134E4A"
        strokeWidth="3.5"
      />

      {/* Castle Side Towers */}
      <rect x="92" y="138" width="46" height="96" rx="6" fill="url(#lahabWall)" stroke="#134E4A" strokeWidth="4" />
      <rect x="262" y="138" width="46" height="96" rx="6" fill="url(#lahabWall)" stroke="#134E4A" strokeWidth="4" />

      {/* Tower Roofs */}
      <path d="M84 140 L115 92 L146 140 Z" fill="#EA580C" stroke="#134E4A" strokeWidth="4" strokeLinejoin="round" />
      <path d="M254 140 L285 92 L316 140 Z" fill="#EA580C" stroke="#134E4A" strokeWidth="4" strokeLinejoin="round" />

      {/* Flags on side towers */}
      <line x1="115" y1="92" x2="115" y2="68" stroke="#134E4A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M115 70 L138 77 L115 84 Z" fill="#FACC15" stroke="#134E4A" strokeWidth="3" strokeLinejoin="round" />
      <line x1="285" y1="92" x2="285" y2="68" stroke="#134E4A" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M285 70 L308 77 L285 84 Z" fill="#4ADE80" stroke="#134E4A" strokeWidth="3" strokeLinejoin="round" />

      {/* Main Castle Keep */}
      <rect x="132" y="112" width="136" height="126" rx="8" fill="url(#lahabWall)" stroke="#134E4A" strokeWidth="4" />

      {/* Center Grand Dome */}
      <path d="M158 114 Q200 56 242 114 Z" fill="#F97316" stroke="#134E4A" strokeWidth="4" strokeLinejoin="round" />
      <line x1="200" y1="84" x2="200" y2="60" stroke="#134E4A" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="200" cy="56" r="5" fill="#FACC15" stroke="#134E4A" strokeWidth="3" />

      {/* Castle Battlements */}
      <rect x="132" y="106" width="22" height="16" rx="3" fill="#FFF7ED" stroke="#134E4A" strokeWidth="3.5" />
      <rect x="246" y="106" width="22" height="16" rx="3" fill="#FFF7ED" stroke="#134E4A" strokeWidth="3.5" />

      {/* Glowing Cartoon Windows */}
      <path d="M107 170 A8 8 0 0 1 123 170 V184 H107 Z" fill="#FDE047" stroke="#134E4A" strokeWidth="3" />
      <path d="M277 170 A8 8 0 0 1 293 170 V184 H277 Z" fill="#FDE047" stroke="#134E4A" strokeWidth="3" />
      <path d="M154 146 A9 9 0 0 1 172 146 V162 H154 Z" fill="#FDE047" stroke="#134E4A" strokeWidth="3" />
      <path d="M228 146 A9 9 0 0 1 246 146 V162 H228 Z" fill="#FDE047" stroke="#134E4A" strokeWidth="3" />

      {/* Grand Arched Gate */}
      <path d="M174 236 V196 A26 26 0 0 1 226 196 V236 Z" fill="#9A3412" stroke="#134E4A" strokeWidth="4" />
      <line x1="200" y1="170" x2="200" y2="236" stroke="#134E4A" strokeWidth="3" />
      <circle cx="192" cy="208" r="3" fill="#FACC15" />
      <circle cx="208" cy="208" r="3" fill="#FACC15" />

      {/* Cute warm glowing lanterns by gate */}
      <circle cx="162" cy="200" r="6" fill="#FEF08A" stroke="#134E4A" strokeWidth="2.5" />
      <circle cx="238" cy="200" r="6" fill="#FEF08A" stroke="#134E4A" strokeWidth="2.5" />

      {/* Foreground sandy dune & oasis path */}
      <path
        d="M0 232 Q110 212 200 232 T400 226 L400 300 L0 300 Z"
        fill="url(#lahabDune)"
        stroke="#134E4A"
        strokeWidth="4"
      />
      {/* Friendly cobblestone path leading to castle gate */}
      <path
        d="M178 236 C168 258 142 276 130 300 L264 300 C252 276 232 258 222 236 Z"
        fill="#FEF3C7"
        stroke="#134E4A"
        strokeWidth="3.5"
      />
      <ellipse cx="198" cy="252" rx="14" ry="5" fill="#FDE68A" stroke="#134E4A" strokeWidth="2.5" />
      <ellipse cx="188" cy="272" rx="18" ry="6" fill="#FDE68A" stroke="#134E4A" strokeWidth="2.5" />
      <ellipse cx="204" cy="290" rx="20" ry="6" fill="#FDE68A" stroke="#134E4A" strokeWidth="2.5" />

      {/* Cute green desert palms / bushes */}
      <g transform="translate(36, 178)">
        <path d="M22 66 Q18 36 28 18" stroke="#92400E" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M28 18 Q6 8 2 24 Q18 22 28 18 Z" fill="#4ADE80" stroke="#134E4A" strokeWidth="3" strokeLinejoin="round" />
        <path d="M28 18 Q28 -2 46 6 Q36 16 28 18 Z" fill="#22C55E" stroke="#134E4A" strokeWidth="3" strokeLinejoin="round" />
        <path d="M28 18 Q48 16 54 32 Q36 28 28 18 Z" fill="#4ADE80" stroke="#134E4A" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <circle cx="84" cy="242" r="14" fill="#4ADE80" stroke="#134E4A" strokeWidth="3.5" />
      <circle cx="328" cy="238" r="16" fill="#22C55E" stroke="#134E4A" strokeWidth="3.5" />
      <circle cx="348" cy="244" r="12" fill="#4ADE80" stroke="#134E4A" strokeWidth="3.5" />
    </svg>
  );
};
