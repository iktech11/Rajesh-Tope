import React, { useEffect, useRef } from 'react';
import type { Language } from '../types';
import { translations } from '../data/translations';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowDown, ArrowUpRight, Compass, ShieldPlus } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface Props {
  lang: Language;
}

export const Hero: React.FC<Props> = ({ lang }) => {
  const t = translations[lang];
  const warriorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !warriorRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(warriorRef.current, {
        opacity: 0,
        y: 10,
        duration: 0.6,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });

      gsap.to('.corona-yoddha-text', {
        backgroundPosition: '200% 50%',
        duration: 7,
        ease: 'none',
        repeat: -1,
      });

      gsap.to('.corona-yoddha-underline', {
        backgroundPosition: '200% 50%',
        duration: 7,
        ease: 'none',
        repeat: -1,
      });
    }, warriorRef);

    return () => ctx.revert();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="relative pt-24 sm:pt-28 pb-14 sm:pb-20 lg:pt-32 lg:pb-24 bg-transparent border-b border-[#E7EAF0] overflow-hidden">
      {/* Very faint government-building architectural watermark */}
      <svg
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 -translate-x-1/2 bottom-8 w-[640px] sm:w-[860px] h-auto opacity-[0.04] text-[#17243A]"
        viewBox="0 0 860 320"
        fill="currentColor"
      >
        <path d="M430 46 C380 46 340 76 330 116 H530 C520 76 480 46 430 46 Z" />
        <rect x="426" y="14" width="8" height="34" rx="2" />
        <rect x="305" y="118" width="250" height="16" rx="3" />
        <rect x="260" y="138" width="340" height="12" rx="2" />
        <g opacity="0.85">
          <rect x="278" y="154" width="14" height="96" />
          <rect x="318" y="154" width="14" height="96" />
          <rect x="358" y="154" width="14" height="96" />
          <rect x="398" y="154" width="14" height="96" />
          <rect x="448" y="154" width="14" height="96" />
          <rect x="488" y="154" width="14" height="96" />
          <rect x="528" y="154" width="14" height="96" />
          <rect x="568" y="154" width="14" height="96" />
        </g>
        <rect x="225" y="254" width="410" height="14" rx="3" />
      </svg>

      {/* Subtle bottom navy & gold architectural accent wave */}
      <svg
        aria-hidden="true"
        className="pointer-events-none select-none absolute bottom-0 inset-x-0 w-full h-12 sm:h-16"
        viewBox="0 0 1440 64"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M0 48 C 360 62, 920 26, 1440 4 L 1440 20 C 940 46, 360 64, 0 54 Z"
          fill="#C58B45"
          fillOpacity="0.85"
        />
        <path
          d="M0 54 C 380 64, 960 40, 1440 16 L 1440 64 L 0 64 Z"
          fill="#17243A"
        />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          
          {/* Main Content Column with staggered storytelling animation */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col justify-center order-2 lg:order-1"
          >
            {/* Location & State Badge */}
            <div className="mb-3 sm:mb-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#17243A]">
                {lang === 'mr' ? 'घनसावंगी • जालना' : 'Ghansawangi • Jalna'}
              </span>
              <span className="text-[10px] uppercase font-mono tracking-wider text-[#A66E2E] bg-[#FAF5EE] border border-[#EAD7BE]/70 px-2.5 py-0.5 rounded font-bold">
                Maharashtra
              </span>
            </div>

            {/* Corona Yoddha (COVID Warrior) Animated Heading */}
            <div
              ref={warriorRef}
              className="mb-3 sm:mb-4 inline-flex items-start sm:items-center gap-2.5 sm:gap-3 max-w-full"
            >
              <span
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#F59E0B]/15 via-[#D946EF]/10 to-[#2563EB]/15 border border-[#C58B45]/30 flex items-center justify-center shrink-0 shadow-xs mt-0.5 sm:mt-0"
                aria-hidden="true"
              >
                <ShieldPlus className="w-4 h-4 sm:w-5 sm:h-5 text-[#D97706]" />
              </span>

              <div className="inline-block max-w-full">
                <span
                  className="corona-yoddha-text block text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight leading-snug bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, #E65100 0%, #F59E0B 20%, #D946EF 42%, #7C3AED 62%, #2563EB 80%, #E65100 100%)',
                    backgroundSize: '200% 100%',
                    backgroundPosition: '0% 50%',
                    filter: 'drop-shadow(0 2px 8px rgba(217, 70, 239, 0.16))',
                  }}
                >
                  Corona Yoddha (COVID Warrior)
                </span>
                <span
                  aria-hidden="true"
                  className="corona-yoddha-underline block h-[3px] w-full rounded-full mt-1"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, #E65100 0%, #F59E0B 20%, #D946EF 42%, #7C3AED 62%, #2563EB 80%, #E65100 100%)',
                    backgroundSize: '200% 100%',
                    backgroundPosition: '0% 50%',
                    boxShadow: '0 2px 10px rgba(245, 158, 11, 0.25)',
                  }}
                />
              </div>
            </div>

            {/* Main Name: Rajesh Tope */}
            <motion.h1 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#17243A] leading-[1.15] mb-2 sm:mb-3"
            >
              {lang === 'mr' ? 'राजेश अंकुशराव टोपे' : lang === 'hi' ? 'राजेश अंकुशराव टोपे' : 'Rajesh Ankushrao Tope'}
            </motion.h1>

            {/* Official Titles & Credentials */}
            <motion.div 
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="space-y-1 mb-4 sm:mb-6"
            >
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-[2px] bg-[#C58B45] shrink-0" />
                <h2 className="text-base sm:text-lg lg:text-xl font-bold text-[#17243A]">
                  {lang === 'mr' ? 'माजी मंत्री, महाराष्ट्र शासन' : lang === 'hi' ? 'पूर्व मंत्री, महाराष्ट्र शासन' : 'Former Minister, Government of Maharashtra'}
                </h2>
              </div>
              <h3 className="text-xs sm:text-sm lg:text-base font-semibold text-[#667085] pl-5">
                {lang === 'mr' ? 'माजी आमदार – घनसावंगी, जिल्हा जालना' : lang === 'hi' ? 'पूर्व विधायक – घनसावंगी, जिला जालना' : 'Former MLA – Ghansawangi, District Jalna'}
              </h3>
            </motion.div>

            {/* Narrative Description */}
            <motion.p 
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-xs sm:text-sm lg:text-base text-[#667085] leading-relaxed mb-6 sm:mb-8 max-w-2xl font-normal"
            >
              {t.hero.description}
            </motion.p>

            {/* Action CTA Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3.5 mb-8 sm:mb-10"
            >
              <button
                onClick={() => scrollTo('journey')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#17243A] hover:bg-[#243B53] text-white text-xs sm:text-sm font-semibold transition-all shadow-sm hover:shadow-card active:scale-[0.98] min-h-[48px] group"
              >
                <span>{t.hero.exploreJourney}</span>
                <ArrowUpRight className="w-4 h-4 text-[#C58B45] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              <button
                onClick={() => scrollTo('work')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FFFFFF] hover:bg-[#F7F8FA] text-[#17243A] text-xs sm:text-sm font-semibold border border-[#E7EAF0] transition-colors active:scale-[0.98] min-h-[48px]"
              >
                <Compass className="w-4 h-4 text-[#667085]" />
                <span>{t.hero.viewWork}</span>
              </button>

              <button
                onClick={() => scrollTo('connect')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FAF5EE] hover:bg-[#FAF5EE]/80 text-[#A66E2E] text-xs sm:text-sm font-semibold border border-[#EAD7BE] transition-colors active:scale-[0.98] min-h-[48px]"
              >
                <span>{t.hero.publicConnect}</span>
              </button>
            </motion.div>

            {/* Quick Metrics Strip with Animated Counters */}
            <motion.div 
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="pt-4 sm:pt-6 border-t border-[#E7EAF0] grid grid-cols-3 gap-2 sm:gap-4 max-w-xl"
            >
              <div className="p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F7F8FA] to-white border border-[#E7EAF0]/80 shadow-xs hover:shadow-sm hover:border-[#C58B45]/40 hover:-translate-y-0.5 transition-all duration-300">
                <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#17243A] tracking-tight">
                  <AnimatedCounter value={30} suffix="+" duration={1.5} />
                </div>
                <div className="text-[11px] sm:text-xs text-[#667085] font-medium mt-0.5">
                  {lang === 'mr' ? 'वर्षे जनसेवा' : 'Years Service'}
                </div>
              </div>
              <div className="p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F7F8FA] to-white border border-[#E7EAF0]/80 shadow-xs hover:shadow-sm hover:border-[#C58B45]/40 hover:-translate-y-0.5 transition-all duration-300">
                <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#17243A] tracking-tight">
                  <AnimatedCounter value={25} duration={1.5} />
                </div>
                <div className="text-[11px] sm:text-xs text-[#667085] font-medium mt-0.5">
                  {lang === 'mr' ? 'वर्षे आमदार कार्यकाळ' : 'Years as MLA'}
                </div>
              </div>
              <div className="p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-[#F7F8FA] to-white border border-[#E7EAF0]/80 shadow-xs hover:shadow-sm hover:border-[#C58B45]/40 hover:-translate-y-0.5 transition-all duration-300">
                <div className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#17243A] tracking-tight">
                  B.E.
                </div>
                <div className="text-[11px] sm:text-xs text-[#667085] font-medium mt-0.5">
                  {lang === 'mr' ? 'मेकॅनिकल (MIT)' : 'Mechanical (MIT)'}
                </div>
              </div>
            </motion.div>

          </motion.div>

          {/* Portrait Column: Seamless integration without card border or box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col items-center lg:items-end order-1 lg:order-2"
          >
            <div className="relative w-full max-w-[300px] sm:max-w-[360px] lg:max-w-[440px]">
              <div className="relative aspect-[4/4.3] sm:aspect-[4/4.6] overflow-hidden">
                <div
                  data-parallax="image"
                  className="w-full h-full"
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 76% 84% at 50% 45%, #000000 52%, rgba(0,0,0,0.68) 74%, transparent 98%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 76% 84% at 50% 45%, #000000 52%, rgba(0,0,0,0.68) 74%, transparent 98%)',
                  }}
                >
                  <img
                    src={`${import.meta.env.BASE_URL}images/rajesh-tope-portrait.jpg`}
                    alt="Rajesh Tope - Official Portrait"
                    className="w-full h-full object-cover object-top"
                    loading="eager"
                  />
                </div>
                {/* Soft edge fade into clean white background */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FFFFFF] via-[#FFFFFF]/45 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#FFFFFF] to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#FFFFFF] to-transparent"
                />
              </div>

              <div className="mt-1 flex items-center justify-center lg:justify-end gap-2 text-[11px] text-[#667085]">
                <span className="text-[10px] font-mono tracking-widest uppercase text-[#A66E2E] font-semibold">
                  Official Archive
                </span>
                <span aria-hidden="true">•</span>
                <span className="font-semibold text-[#17243A]">
                  {lang === 'mr' ? 'राजेश अंकुशराव टोपे' : 'Rajesh A. Tope'}
                </span>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Scroll Down Indicator */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="hidden sm:flex justify-center mt-10 lg:mt-14"
        >
          <button
            onClick={() => scrollTo('about')}
            className="flex flex-col items-center gap-1.5 text-xs font-semibold text-[#667085] hover:text-[#17243A] transition-colors group focus:outline-none min-h-[44px]"
            aria-label="Scroll to About Me section"
          >
            <span>{t.hero.scrollDown}</span>
            <div className="w-7 h-7 rounded-full border border-[#E7EAF0] bg-white flex items-center justify-center group-hover:border-[#17243A] transition-colors shadow-subtle">
              <ArrowDown className="w-3 h-3 text-[#C58B45] group-hover:translate-y-0.5 transition-transform" />
            </div>
          </button>
        </motion.div>

      </div>
    </section>
  );
};
