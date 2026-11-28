import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export type ShiningVariant =
  | 'amber'
  | 'royal'
  | 'emerald'
  | 'crimson'
  | 'indigo'
  | 'teal'
  | 'violet'
  | 'nav'
  | 'footer';

const GRADIENT_PALETTES: Record<ShiningVariant, string> = {
  amber:
    'linear-gradient(90deg, #D97706 0%, #EA580C 22%, #DB2777 45%, #7C3AED 68%, #2563EB 84%, #D97706 100%)',
  royal:
    'linear-gradient(90deg, #17243A 0%, #1D4ED8 25%, #C58B45 50%, #7C3AED 75%, #17243A 100%)',
  emerald:
    'linear-gradient(90deg, #047857 0%, #0D9488 25%, #2563EB 52%, #D97706 76%, #047857 100%)',
  crimson:
    'linear-gradient(90deg, #BE123C 0%, #EA580C 25%, #C026D3 52%, #4338CA 78%, #BE123C 100%)',
  indigo:
    'linear-gradient(90deg, #3730A3 0%, #0284C7 26%, #7C3AED 52%, #D97706 78%, #3730A3 100%)',
  teal:
    'linear-gradient(90deg, #0F766E 0%, #2563EB 26%, #DB2777 54%, #D97706 78%, #0F766E 100%)',
  violet:
    'linear-gradient(90deg, #6D28D9 0%, #C026D3 26%, #EA580C 54%, #2563EB 78%, #6D28D9 100%)',
  nav:
    'linear-gradient(90deg, #17243A 0%, #1E40AF 28%, #B45309 52%, #0F766E 76%, #17243A 100%)',
  footer:
    'linear-gradient(90deg, #FBBF24 0%, #FB923C 25%, #F472B6 50%, #38BDF8 76%, #FBBF24 100%)',
};

interface Props {
  children: React.ReactNode;
  variant?: ShiningVariant;
  className?: string;
  duration?: number;
}

export const ShiningText: React.FC<Props> = ({
  children,
  variant = 'royal',
  className = '',
  duration = 7,
}) => {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !textRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(textRef.current, {
        backgroundPosition: '200% 50%',
        duration,
        ease: 'none',
        repeat: -1,
      });
    }, textRef);

    return () => ctx.revert();
  }, [duration]);

  return (
    <span
      ref={textRef}
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage: GRADIENT_PALETTES[variant],
        backgroundSize: '200% 100%',
        backgroundPosition: '0% 50%',
      }}
    >
      {children}
    </span>
  );
};
