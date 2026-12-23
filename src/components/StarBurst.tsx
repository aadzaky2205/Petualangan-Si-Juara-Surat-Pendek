import React from 'react';

interface StarBurstProps {
  active: boolean;
  seed: number;
}

const BURST_PARTICLES = [
  { tx: '-110px', ty: '-95px', color: '#FFD54F', size: 28, delay: '0ms' },
  { tx: '105px', ty: '-90px', color: '#FF9800', size: 26, delay: '30ms' },
  { tx: '-135px', ty: '-15px', color: '#66BB6A', size: 22, delay: '40ms' },
  { tx: '135px', ty: '-10px', color: '#4FC3F7', size: 24, delay: '20ms' },
  { tx: '-60px', ty: '-130px', color: '#FFF59D', size: 24, delay: '10ms' },
  { tx: '60px', ty: '-125px', color: '#FFD54F', size: 28, delay: '50ms' },
  { tx: '-85px', ty: '55px', color: '#FF9800', size: 20, delay: '40ms' },
  { tx: '88px', ty: '55px', color: '#66BB6A', size: 22, delay: '35ms' },
  { tx: '0px', ty: '-145px', color: '#FFD54F', size: 32, delay: '0ms' },
];

export const StarBurst: React.FC<StarBurstProps> = ({ active, seed }) => {
  if (!active) return null;

  return (
    <div
      key={seed}
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      <div className="relative w-1 h-1">
        {BURST_PARTICLES.map((p, idx) => (
          <svg
            key={idx}
            viewBox="0 0 40 40"
            width={p.size}
            height={p.size}
            className="absolute left-0 top-0 animate-star-fly"
            style={
              {
                '--tx': p.tx,
                '--ty': p.ty,
                animationDelay: p.delay,
              } as React.CSSProperties
            }
          >
            <path
              d="M20 3 L24.8 14.5 L37.2 15.5 L27.6 23.6 L30.6 36 L20 29 L9.4 36 L12.4 23.6 L2.8 15.5 L15.2 14.5 Z"
              fill={p.color}
              stroke="#134E4A"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
          </svg>
        ))}
      </div>
    </div>
  );
};
