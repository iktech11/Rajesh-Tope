import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';

interface Props {
  onComplete: () => void;
  lang?: 'mr' | 'en' | 'hi';
}

export const LoadingScreen: React.FC<Props> = ({ onComplete, lang = 'en' }) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const backGlowRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const badgeShineRef = useRef<HTMLSpanElement>(null);
  const glintRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleTextRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  const fullSubtitle =
    lang === 'mr'
      ? 'माजी मंत्री, महाराष्ट्र शासन'
      : lang === 'hi'
        ? 'पूर्व मंत्री, महाराष्ट्र शासन'
        : 'FORMER MINISTER, GOVERNMENT OF MAHARASHTRA';

  useEffect(() => {
    const startTime = Date.now();
    const duration = 1000; // Snappy 1.0 second intro

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (elapsed >= duration) {
        clearInterval(interval);
        setTimeout(() => {
          setVisible(false);
          setTimeout(onComplete, 250);
        }, 80);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [onComplete]);

  useEffect(() => {
    const setStaticSubtitle = () => {
      if (subtitleTextRef.current) subtitleTextRef.current.textContent = fullSubtitle;
      if (cursorRef.current) cursorRef.current.style.opacity = '0';
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !containerRef.current) {
      setStaticSubtitle();
      return;
    }

    const ctx = gsap.context(() => {
      // 1. Soft radial light shining from behind the RT emblem
      if (backGlowRef.current) {
        gsap.to(backGlowRef.current, {
          scale: 1.18,
          opacity: 0.72,
          duration: 1.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // 2. RT emblem subtle glow pulse + gentle float
      if (badgeRef.current) {
        gsap.to(badgeRef.current, {
          y: -2,
          boxShadow: '0 12px 34px rgba(197, 139, 69, 0.42), 0 0 22px rgba(245, 196, 81, 0.28)',
          duration: 1.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // 3. Diagonal golden light sweep across RT emblem
      if (badgeShineRef.current) {
        gsap.fromTo(
          badgeShineRef.current,
          { xPercent: -130 },
          {
            xPercent: 320,
            duration: 1.35,
            repeat: -1,
            repeatDelay: 1.2,
            ease: 'power2.inOut',
          },
        );
      }

      // 4. Corner star glint pulse
      if (glintRef.current) {
        gsap.to(glintRef.current, {
          scale: 1.25,
          opacity: 1,
          duration: 0.9,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }

      // 5. RAJESH TOPE title subtle light sweep
      if (titleRef.current) {
        gsap.to(titleRef.current, {
          backgroundPosition: '220% 50%',
          duration: 3.4,
          repeat: -1,
          ease: 'none',
        });
      }

      // 6. Blinking cursor
      if (cursorRef.current) {
        cursorRef.current.style.opacity = '1';
        gsap.to(cursorRef.current, {
          opacity: 0,
          duration: 0.45,
          repeat: -1,
          yoyo: true,
          ease: 'steps(1)',
        });
      }

      // 7. Typewriter loop for subtitle (zero React re-renders)
      const tracker = { count: 0 };
      const updateSubtitle = () => {
        if (subtitleTextRef.current) {
          subtitleTextRef.current.textContent = fullSubtitle.slice(0, Math.round(tracker.count));
        }
      };
      updateSubtitle();

      const typeTl = gsap.timeline({ repeat: -1, repeatDelay: 0.25 });
      typeTl
        .to(tracker, {
          count: fullSubtitle.length,
          duration: 1.35,
          ease: 'none',
          onUpdate: updateSubtitle,
        })
        .to({}, { duration: 0.95 })
        .to(tracker, {
          count: 0,
          duration: 0.65,
          ease: 'none',
          onUpdate: updateSubtitle,
        });
    }, containerRef);

    return () => ctx.revert();
  }, [fullSubtitle]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={containerRef}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_42%,#FFFFFF_0%,#F3F6FA_68%,#E8EEF5_100%)] text-[#17243A] px-4 overflow-hidden"
          role="status"
          aria-live="polite"
        >
          {/* Top-Left Navy & Gold Diagonal Corner Ribbon */}
          <svg
            className="pointer-events-none select-none fixed top-0 left-0 w-44 h-44 sm:w-72 sm:h-72 -translate-x-2 -translate-y-2"
            viewBox="0 0 300 300"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ribbonNavyTL" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#091322" />
                <stop offset="55%" stopColor="#17243A" />
                <stop offset="100%" stopColor="#243B53" />
              </linearGradient>
              <linearGradient id="ribbonGoldTL" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C58B45" />
                <stop offset="50%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#C58B45" />
              </linearGradient>
            </defs>
            <path d="M0 0 H255 C175 40 85 110 0 215 Z" fill="url(#ribbonNavyTL)" />
            <path
              d="M0 215 C85 110 175 40 255 0"
              stroke="url(#ribbonGoldTL)"
              strokeWidth="5"
              fill="none"
            />
            <path
              d="M0 165 C75 82 145 28 210 0"
              stroke="#C58B45"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>

          {/* Bottom-Right Navy & Gold Diagonal Corner Ribbon */}
          <svg
            className="pointer-events-none select-none fixed bottom-0 right-0 w-44 h-44 sm:w-72 sm:h-72 translate-x-2 translate-y-2"
            viewBox="0 0 300 300"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="ribbonNavyBR" x1="100%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#091322" />
                <stop offset="55%" stopColor="#17243A" />
                <stop offset="100%" stopColor="#243B53" />
              </linearGradient>
              <linearGradient id="ribbonGoldBR" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#C58B45" />
                <stop offset="50%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#C58B45" />
              </linearGradient>
            </defs>
            <path d="M300 300 H45 C125 260 215 190 300 85 Z" fill="url(#ribbonNavyBR)" />
            <path
              d="M300 85 C215 190 125 260 45 300"
              stroke="url(#ribbonGoldBR)"
              strokeWidth="5"
              fill="none"
            />
            <path
              d="M300 135 C225 218 155 272 90 300"
              stroke="#C58B45"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>

          {/* Subtle Architectural & Regional Watermark Backdrop */}
          <svg
            className="pointer-events-none select-none absolute w-[360px] h-[240px] sm:w-[540px] sm:h-[340px] opacity-[0.055] text-[#17243A]"
            viewBox="0 0 540 340"
            fill="currentColor"
            aria-hidden="true"
          >
            {/* Subtle Dome / Legislative Facade Silhouette */}
            <path d="M270 58 C240 58 215 78 208 106 H332 C325 78 300 58 270 58 Z" />
            <rect x="266" y="32" width="8" height="28" rx="2" />
            <rect x="190" y="108" width="160" height="14" rx="3" />
            <rect x="165" y="126" width="210" height="12" rx="2" />
            <g opacity="0.85">
              <rect x="176" y="142" width="12" height="72" />
              <rect x="206" y="142" width="12" height="72" />
              <rect x="236" y="142" width="12" height="72" />
              <rect x="264" y="142" width="12" height="72" />
              <rect x="292" y="142" width="12" height="72" />
              <rect x="322" y="142" width="12" height="72" />
              <rect x="352" y="142" width="12" height="72" />
            </g>
            <rect x="148" y="216" width="244" height="12" rx="3" />
          </svg>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative z-10 flex flex-col items-center w-full max-w-lg px-4 text-center"
          >
            {/* Center RT Emblem with Back Light Shine & Gold Swoosh */}
            <div className="relative mb-6 sm:mb-7 flex items-center justify-center">
              {/* Soft radial light behind RT */}
              <div
                ref={backGlowRef}
                aria-hidden="true"
                className="pointer-events-none absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full opacity-50 blur-xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(245,196,81,0.55) 0%, rgba(197,139,69,0.28) 45%, transparent 72%)',
                }}
              />

              {/* Glowing RT Rounded Square */}
              <div
                ref={badgeRef}
                className="relative overflow-hidden w-24 h-24 sm:w-28 sm:h-28 rounded-[24px] sm:rounded-[28px] bg-gradient-to-br from-[#0C1829] via-[#17243A] to-[#0A1320] border-[2.5px] border-[#D4A259] flex items-center justify-center shadow-[0_10px_28px_rgba(23,36,58,0.28)]"
              >
                {/* Diagonal Light Sweep */}
                <span
                  ref={badgeShineRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#FDE68A]/40 to-transparent skew-x-[-22deg]"
                />

                {/* Crisp White RT Letters */}
                <span className="relative z-10 text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-sans select-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
                  RT
                </span>

                {/* Diagonal Gold Swoosh across RT */}
                <svg
                  className="pointer-events-none absolute inset-0 w-full h-full z-20"
                  viewBox="0 0 112 112"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="rtSwooshGold" x1="15%" y1="80%" x2="85%" y2="35%">
                      <stop offset="0%" stopColor="#B87B32" />
                      <stop offset="50%" stopColor="#FDE68A" />
                      <stop offset="100%" stopColor="#D4A259" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M20 84 C42 66 68 53 94 46 C70 57 46 70 20 84 Z"
                    fill="url(#rtSwooshGold)"
                  />
                </svg>
              </div>

              {/* Subtle Top-Right Star Glint */}
              <span
                ref={glintRef}
                aria-hidden="true"
                className="pointer-events-none absolute -top-1.5 right-1 sm:right-0.5 w-4 h-4 opacity-80"
              >
                <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                  <path
                    d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z"
                    fill="#FDE68A"
                  />
                </svg>
              </span>
            </div>

            {/* Title: RAJESH TOPE */}
            <h1
              ref={titleRef}
              className="text-2xl sm:text-4xl font-extrabold tracking-[0.1em] uppercase font-sans bg-clip-text text-transparent mb-2.5"
              style={{
                backgroundImage:
                  'linear-gradient(90deg, #17243A 0%, #243B53 35%, #B87B32 50%, #243B53 65%, #17243A 100%)',
                backgroundSize: '220% 100%',
                backgroundPosition: '0% 50%',
              }}
            >
              RAJESH TOPE
            </h1>

            {/* Gold Divider with Centered Ashoka Chakra */}
            <div className="flex items-center justify-center gap-3 w-full max-w-xs sm:max-w-sm mb-3">
              <span className="h-[1.5px] flex-1 bg-gradient-to-r from-transparent via-[#C58B45]/75 to-[#C58B45]" />
              <svg
                className="w-6 h-6 text-[#17243A] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10.2" stroke="#C58B45" strokeWidth="1.2" />
                <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="0.9" />
                <circle cx="12" cy="12" r="1.6" fill="currentColor" />
                {Array.from({ length: 12 }).map((_, i) => {
                  const angle = (i * 30 * Math.PI) / 180;
                  const x1 = 12 + Math.cos(angle) * 2;
                  const y1 = 12 + Math.sin(angle) * 2;
                  const x2 = 12 + Math.cos(angle) * 8.4;
                  const y2 = 12 + Math.sin(angle) * 8.4;
                  return (
                    <line
                      key={i}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke="currentColor"
                      strokeWidth="0.7"
                    />
                  );
                })}
              </svg>
              <span className="h-[1.5px] flex-1 bg-gradient-to-l from-transparent via-[#C58B45]/75 to-[#C58B45]" />
            </div>

            {/* Typewriter Loop Subtitle */}
            <p className="relative text-xs sm:text-sm font-bold tracking-[0.14em] text-[#17243A] uppercase mb-6 min-h-[2.4em] flex items-center justify-center">
              <span className="invisible select-none" aria-hidden="true">
                {fullSubtitle}
              </span>
              <span className="absolute inset-0 flex items-center justify-center text-center">
                <span>
                  <span ref={subtitleTextRef} />
                  <span
                    ref={cursorRef}
                    aria-hidden="true"
                    className="inline-block w-[2px] h-[1em] bg-[#C58B45] ml-0.5 align-middle"
                  />
                </span>
              </span>
            </p>

            {/* Premium Navy-to-Gold Progress Bar */}
            <div className="w-64 sm:w-80 h-2.5 sm:h-3 bg-[#E4E9F0] border border-[#D2DBE6] rounded-full overflow-hidden mb-3.5 relative shadow-inner">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#0C1829] via-[#17243A] to-[#E5B869] relative"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'linear' }}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#FDE68A] shadow-[0_0_12px_rgba(245,184,70,0.95)]"
                />
              </motion.div>
            </div>

            {/* LOADING... */}
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.42em] uppercase text-[#17243A]/85 mb-4">
              {lang === 'mr' ? 'लोड होत आहे...' : lang === 'hi' ? 'लोड हो रहा है...' : 'LOADING...'}
            </p>

            {/* Bottom Star Divider */}
            <div className="flex items-center justify-center gap-2.5 w-44 sm:w-52">
              <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#17243A]/30" />
              <span className="text-[10px] text-[#17243A]" aria-hidden="true">
                ★
              </span>
              <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#17243A]/30" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
