import React, { useEffect, useState } from 'react';
import type { Language } from './types';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LoadingScreen } from './components/LoadingScreen';
import { PremiumWhiteBackground } from './components/PremiumWhiteBackground';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutMe } from './components/AboutMe';
import { PoliticalJourney } from './components/PoliticalJourney';
import { MinisterialExperience } from './components/MinisterialExperience';
import { GhansawangiConstituency } from './components/GhansawangiConstituency';
import { DevelopmentWork } from './components/DevelopmentWork';
import { PublicConnect } from './components/PublicConnect';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';

export function App() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Smooth GSAP ScrollTrigger section reveals below the hero
      gsap.utils.toArray<HTMLElement>('main section:not(#home)').forEach((section) => {
        gsap.from(section, {
          autoAlpha: 0,
          y: 22,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });
      });
    });

    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      // Subtle desktop-only parallax on selected existing images
      gsap.utils.toArray<HTMLElement>('[data-parallax="image"]').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          },
        );
      });
    });

    return () => mm.revert();
  }, []);

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('rt_preferred_lang');
      if (saved === 'mr' || saved === 'en' || saved === 'hi') return saved as Language;
    } catch {}
    return 'en'; // Default to English as requested
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isAdminOpen, setIsAdminOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search).get('admin') === 'true';
    }
    return false;
  });

  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    try {
      localStorage.setItem('rt_preferred_lang', newLang);
    } catch {}
  };

  return (
    <div className="relative min-h-screen bg-[#FFFFFF] text-[#17243A] flex flex-col font-sans selection:bg-[#C58B45]/20 selection:text-[#17243A] overflow-x-hidden w-full">
      {/* Subtle Animated White, Silver-Blue & Gold Background */}
      <PremiumWhiteBackground />

      {/* 2-Second Branded Loading Screen on initial visit */}
      {isLoading && (
        <LoadingScreen onComplete={() => setIsLoading(false)} lang={lang} />
      )}

      {/* Sticky Mobile-First Header */}
      <Header
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Main Content Sections */}
      <main className="relative z-10 flex-1 w-full overflow-x-hidden">
        <Hero lang={lang} />
        <AboutMe lang={lang} />
        <PoliticalJourney lang={lang} />
        <MinisterialExperience lang={lang} />
        <GhansawangiConstituency lang={lang} />
        <DevelopmentWork lang={lang} />
        <PublicConnect lang={lang} />
        <ContactSection lang={lang} />
      </main>

      {/* Footer with Developer Credit */}
      <Footer
        lang={lang}
        onLanguageChange={handleLanguageChange}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Admin Management Dashboard */}
      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        lang={lang}
      />
    </div>
  );
}

export default App;
