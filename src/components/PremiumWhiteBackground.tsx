import React from 'react';

interface Particle {
  id: number;
  top: string;
  left: string;
  size: number;
  color: string;
  glow: string;
  duration: string;
  delay: string;
}

const EDGE_PARTICLES: Particle[] = [
  { id: 1, top: '8%', left: '6%', size: 3.5, color: '#C58B45', glow: 'rgba(197, 139, 69, 0.45)', duration: '7s', delay: '0s' },
  { id: 2, top: '14%', left: '14%', size: 2.5, color: '#9EB4CE', glow: 'rgba(158, 180, 206, 0.45)', duration: '9s', delay: '1.5s' },
  { id: 3, top: '11%', left: '88%', size: 3, color: '#D4A35E', glow: 'rgba(212, 163, 94, 0.45)', duration: '8s', delay: '0.8s' },
  { id: 4, top: '20%', left: '93%', size: 4, color: '#A7BDD6', glow: 'rgba(167, 189, 214, 0.4)', duration: '10s', delay: '2.2s' },
  { id: 5, top: '34%', left: '4%', size: 3, color: '#C58B45', glow: 'rgba(197, 139, 69, 0.4)', duration: '8.5s', delay: '3s' },
  { id: 6, top: '42%', left: '95%', size: 2.5, color: '#C58B45', glow: 'rgba(197, 139, 69, 0.45)', duration: '7.5s', delay: '1.2s' },
  { id: 7, top: '56%', left: '7%', size: 4, color: '#9EB4CE', glow: 'rgba(158, 180, 206, 0.4)', duration: '11s', delay: '0.4s' },
  { id: 8, top: '63%', left: '91%', size: 3.5, color: '#D4A35E', glow: 'rgba(212, 163, 94, 0.45)', duration: '9.5s', delay: '2.8s' },
  { id: 9, top: '76%', left: '5%', size: 2.5, color: '#D4A35E', glow: 'rgba(212, 163, 94, 0.4)', duration: '8s', delay: '4s' },
  { id: 10, top: '82%', left: '13%', size: 3, color: '#A7BDD6', glow: 'rgba(167, 189, 214, 0.4)', duration: '10.5s', delay: '1.8s' },
  { id: 11, top: '85%', left: '87%', size: 4, color: '#C58B45', glow: 'rgba(197, 139, 69, 0.45)', duration: '9s', delay: '0.6s' },
  { id: 12, top: '91%', left: '94%', size: 2.5, color: '#9EB4CE', glow: 'rgba(158, 180, 206, 0.45)', duration: '7.5s', delay: '3.4s' },
  { id: 13, top: '26%', left: '9%', size: 2, color: '#C58B45', glow: 'rgba(197, 139, 69, 0.4)', duration: '6.5s', delay: '2.5s' },
  { id: 14, top: '71%', left: '94%', size: 2.5, color: '#A7BDD6', glow: 'rgba(167, 189, 214, 0.45)', duration: '8.5s', delay: '1.1s' },
];

export const PremiumWhiteBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#FFFFFF] select-none"
    >
      {/* Edge-anchored translucent silver-blue flowing waves */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="silverWaveTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D6E1EE" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#E7EEF6" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="silverWaveRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#CEDBE9" stopOpacity="0.42" />
            <stop offset="50%" stopColor="#E5ECF5" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="silverWaveBottom" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4DFEC" stopOpacity="0.4" />
            <stop offset="55%" stopColor="#E9EFF7" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="goldTrailA" x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C58B45" stopOpacity="0" />
            <stop offset="35%" stopColor="#D6A665" stopOpacity="0.45" />
            <stop offset="65%" stopColor="#C58B45" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E6C999" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="goldTrailB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E6C999" stopOpacity="0" />
            <stop offset="40%" stopColor="#C58B45" stopOpacity="0.48" />
            <stop offset="70%" stopColor="#D6A665" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#C58B45" stopOpacity="0" />
          </linearGradient>

          <filter id="softGoldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Top-left flowing silver-blue wave */}
        <g className="bg-wave-slow-1">
          <path
            d="M-120,-40 C120,60 220,210 420,240 C580,265 680,140 840,95 C640,-20 260,-90 -120,-40 Z"
            fill="url(#silverWaveTop)"
          />
          <path
            d="M-80,110 C95,180 185,295 340,320 C460,340 540,260 660,235 C490,155 180,65 -80,110 Z"
            fill="url(#silverWaveTop)"
            opacity="0.65"
          />
        </g>

        {/* Top-right & mid-right flowing silver-blue wave */}
        <g className="bg-wave-slow-2">
          <path
            d="M1540,-30 C1340,80 1240,240 1070,295 C940,335 890,430 960,520 C1140,460 1380,320 1540,180 Z"
            fill="url(#silverWaveRight)"
          />
          <path
            d="M1520,210 C1360,290 1280,415 1130,460 C1040,488 1010,565 1080,625 C1240,565 1420,450 1520,350 Z"
            fill="url(#silverWaveRight)"
            opacity="0.6"
          />
        </g>

        {/* Bottom-left & bottom-right flowing silver-blue waves */}
        <g className="bg-wave-slow-3">
          <path
            d="M-100,640 C70,600 190,690 340,735 C480,775 590,715 730,770 C540,880 200,960 -100,920 Z"
            fill="url(#silverWaveBottom)"
          />
          <path
            d="M1540,680 C1340,640 1200,720 1040,770 C900,815 800,765 690,830 C890,920 1260,960 1540,910 Z"
            fill="url(#silverWaveBottom)"
            opacity="0.7"
          />
        </g>

        {/* Thin, elegant gold light trails near outer edges */}
        <g filter="url(#softGoldGlow)">
          <path
            d="M-40,185 C110,145 215,245 365,220 C475,202 535,125 650,95"
            stroke="url(#goldTrailA)"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="bg-gold-trail-1"
          />
          <path
            d="M1480,140 C1320,175 1235,295 1095,330 C995,355 955,445 1015,525"
            stroke="url(#goldTrailB)"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="bg-gold-trail-2"
          />
          <path
            d="M-30,725 C125,685 235,765 390,750 C505,740 595,675 710,705"
            stroke="url(#goldTrailA)"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="bg-gold-trail-2"
          />
          <path
            d="M1480,760 C1330,725 1210,795 1060,785 C955,778 880,715 785,740"
            stroke="url(#goldTrailB)"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="bg-gold-trail-1"
          />
        </g>
      </svg>

      {/* Pure white center protection radial mask so central text/portrait remain uncluttered */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 64% 68% at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.68) 48%, rgba(255,255,255,0) 85%)',
        }}
      />

      {/* Subtle twinkling gold & silver-blue particles along edges */}
      {EDGE_PARTICLES.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full bg-particle-twinkle"
          style={{
            top: p.top,
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            boxShadow: `0 0 ${p.size * 2.5}px ${p.glow}`,
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};
