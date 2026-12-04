import React from 'react';

interface Particle {
  id: number;
  top: string;
  left: string;
  size: number;
  color: string;
  duration: string;
  delay: string;
}

const EDGE_PARTICLES: Particle[] = [
  { id: 1, top: '9%', left: '6%', size: 3.5, color: '#C58B45', duration: '7s', delay: '0s' },
  { id: 2, top: '12%', left: '89%', size: 3, color: '#D4A35E', duration: '8s', delay: '1s' },
  { id: 3, top: '22%', left: '93%', size: 3.5, color: '#9EB4CE', duration: '9.5s', delay: '2s' },
  { id: 4, top: '38%', left: '4%', size: 3, color: '#C58B45', duration: '8.5s', delay: '2.5s' },
  { id: 5, top: '62%', left: '92%', size: 3.5, color: '#D4A35E', duration: '9s', delay: '1.5s' },
  { id: 6, top: '76%', left: '6%', size: 3, color: '#9EB4CE', duration: '8s', delay: '3s' },
  { id: 7, top: '86%', left: '88%', size: 3.5, color: '#C58B45', duration: '9s', delay: '0.5s' },
  { id: 8, top: '90%', left: '12%', size: 2.5, color: '#A7BDD6', duration: '7.5s', delay: '1.8s' },
];

export const PremiumWhiteBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#FFFFFF] select-none"
      style={{ contain: 'strict' }}
    >
      {/* Edge-anchored translucent silver-blue flowing waves & gold trails (no expensive SVG filter blur) */}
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
            <stop offset="55%" stopColor="#E7EEF6" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="silverWaveRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#CEDBE9" stopOpacity="0.42" />
            <stop offset="50%" stopColor="#E5ECF5" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="silverWaveBottom" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4DFEC" stopOpacity="0.4" />
            <stop offset="55%" stopColor="#E9EFF7" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="goldTrailA" x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C58B45" stopOpacity="0" />
            <stop offset="40%" stopColor="#D6A665" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#C58B45" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#E6C999" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="goldTrailB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E6C999" stopOpacity="0" />
            <stop offset="40%" stopColor="#C58B45" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#D6A665" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#C58B45" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="bg-wave-slow-1">
          <path
            d="M-120,-40 C120,60 220,210 420,240 C580,265 680,140 840,95 C640,-20 260,-90 -120,-40 Z"
            fill="url(#silverWaveTop)"
          />
        </g>

        <g className="bg-wave-slow-2">
          <path
            d="M1540,-30 C1340,80 1240,240 1070,295 C940,335 890,430 960,520 C1140,460 1380,320 1540,180 Z"
            fill="url(#silverWaveRight)"
          />
        </g>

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
      </svg>

      {/* Pure white center protection radial mask */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 64% 68% at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.68) 48%, rgba(255,255,255,0) 85%)',
        }}
      />

      {/* Lightweight twinkling edge particles */}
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
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
};
