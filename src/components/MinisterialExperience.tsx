import React from 'react';
import type { Language } from '../types';
import { translations } from '../data/translations';
import { portfolios } from '../data/politicalData';
import { motion } from 'framer-motion';
import {
  Activity,
  GraduationCap,
  HeartPulse,
  Droplet,
  Zap,
  Leaf,
  Building2,
  CheckCircle,
  Briefcase
} from 'lucide-react';
import { ShiningText } from './ShiningText';

interface Props {
  lang: Language;
}

export const MinisterialExperience: React.FC<Props> = ({ lang }) => {
  const t = translations[lang];

  const getPortfolioImage = (id: string) => {
    switch (id) {
      case 'p-higher-edu': return `${import.meta.env.BASE_URL}images/ministerial-education.webp`;
      case 'p-medical-edu': return `${import.meta.env.BASE_URL}images/ministerial-medical.jpg`;
      case 'p-water': return `${import.meta.env.BASE_URL}images/ministerial-water.jpg`;
      case 'p-energy': return `${import.meta.env.BASE_URL}images/ministerial-energy.jpg`;
      case 'p-environment': return `${import.meta.env.BASE_URL}images/ministerial-environment.png`;
      case 'p-urban': return `${import.meta.env.BASE_URL}images/ministerial-urban.webp`;
      case 'p-health': return `${import.meta.env.BASE_URL}images/ministerial-health.webp`;
      default: return null;
    }
  };
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Activity': return Activity;
      case 'GraduationCap': return GraduationCap;
      case 'HeartPulse': return HeartPulse;
      case 'Droplet': return Droplet;
      case 'Zap': return Zap;
      case 'Leaf': return Leaf;
      case 'Building2': return Building2;
      default: return Briefcase;
    }
  };

  return (
    <section id="ministerial" className="py-12 sm:py-16 lg:py-24 bg-[#F7F8FA]/80 border-b border-[#E7EAF0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="max-w-3xl mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E7EAF0] text-xs font-semibold mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C58B45]" />
            <ShiningText variant="amber">{t.ministerial.tag}</ShiningText>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            <ShiningText variant="amber">{t.ministerial.heading}</ShiningText>
          </h2>
          <p className="text-xs sm:text-sm lg:text-base text-[#667085] mt-1.5">
            {t.ministerial.subheading}
          </p>
          <div className="w-12 h-1 bg-[#C58B45] mt-3 rounded-full" />
        </div>

        {/* Health Ministry Highlight Banner (2019–2022) with Image 1 Background */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 sm:mb-12 rounded-2xl text-white p-5 sm:p-8 lg:p-9 shadow-elevated relative overflow-hidden group min-h-[220px]"
        >
          {/* Background Image 1 */}
          <div
            data-parallax="image"
            className="absolute inset-0 bg-cover bg-center scale-110 transition-transform duration-700 group-hover:scale-[1.14]"
            style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/ministerial-health.webp)` }}
          />
          {/* Deep professional overlay for clean contrast and readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#17243A]/95 via-[#17243A]/90 to-[#17243A]/75 group-hover:from-[#17243A]/95 transition-colors" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start lg:items-center">
            <div className="lg:col-span-8 space-y-2.5 sm:space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C58B45]/20 border border-[#C58B45]/40 text-[11px] sm:text-xs font-semibold uppercase tracking-wider font-mono">
                <ShiningText variant="footer">{t.ministerial.healthHighlight}</ShiningText>
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold tracking-tight leading-snug">
                <ShiningText variant="footer">
                  {lang === 'mr' ? 'सार्वजनिक आरोग्य व कुटुंब कल्याण मंत्रालय (महाराष्ट्र शासन)' : 'Department of Public Health & Family Welfare, Govt. of Maharashtra'}
                </ShiningText>
              </h3>
              <p className="text-xs sm:text-sm lg:text-base leading-relaxed max-w-2xl font-normal">
                <ShiningText variant="footer">{t.ministerial.healthDesc}</ShiningText>
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col justify-center items-start lg:items-end w-full">
              <div className="bg-[#17243A]/70 backdrop-blur-md rounded-xl p-3.5 sm:p-4 border border-white/20 w-full sm:w-auto shadow-sm">
                <div className="text-[10px] sm:text-xs uppercase tracking-wider font-mono font-bold mb-0.5">
                  <ShiningText variant="footer">Tenure / कार्यकाळ</ShiningText>
                </div>
                <div className="text-base sm:text-lg font-bold">
                  <ShiningText variant="footer">2019 – 2022</ShiningText>
                </div>
                <div className="text-[11px] mt-0.5">
                  <ShiningText variant="footer">Cabinet Minister Rank</ShiningText>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Portfolio Cards Grid: 1 col on mobile, 2 on md, 3 on lg */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {portfolios.map((portfolio, idx) => {
            const IconComponent = getIcon(portfolio.iconName);
            const bgImage = getPortfolioImage(portfolio.id);

            return (
              <motion.div
                key={portfolio.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.4, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className="rounded-2xl border border-[#E7EAF0] bg-white text-[#17243A] shadow-sm hover:shadow-card transition-all flex flex-col overflow-hidden group"
              >
                {/* Clean Top Photo Frame (keeps photos crisp & text 100% readable below) */}
                <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-[#17243A]">
                  {bgImage ? (
                    <>
                      <img
                        src={bgImage}
                        alt={portfolio.department[lang]}
                        loading="lazy"
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#17243A]/75 via-[#17243A]/20 to-transparent" />
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#17243A] via-[#1F334D] to-[#26433A] flex items-center justify-center">
                      <IconComponent className="w-12 h-12 text-[#C58B45]/40" />
                    </div>
                  )}

                  {/* Top-left Icon & Top-right Tenure Pill */}
                  <div className="absolute inset-x-4 top-3.5 flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-[#FAF5EE]/95 border border-[#EAD7BE] flex items-center justify-center text-[#C58B45] shrink-0 shadow-sm">
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <span className="px-2.5 py-1 rounded-md text-[10px] sm:text-[11px] font-mono font-semibold bg-[#17243A]/85 backdrop-blur-sm text-white border border-white/20 shadow-sm">
                      {portfolio.tenure}
                    </span>
                  </div>
                </div>

                {/* High-Contrast Card Body */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Department Name */}
                    <h3 className="text-base sm:text-lg font-bold mb-1 leading-snug">
                      <ShiningText
                        variant={(['amber', 'royal', 'crimson', 'teal', 'indigo', 'emerald', 'violet'] as const)[idx % 7]}
                      >
                        {portfolio.department[lang]}
                      </ShiningText>
                    </h3>

                    {/* Designation */}
                    <p className="text-xs font-semibold text-[#A66E2E] mb-2.5">
                      {portfolio.designation[lang]}
                    </p>

                    {/* Narrative Description */}
                    <p className="text-xs sm:text-sm leading-relaxed mb-4 text-[#667085]">
                      {portfolio.description[lang]}
                    </p>
                  </div>

                  {/* Key Decisions */}
                  <div className="pt-3 border-t border-[#F1F3F6] space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#667085]">
                      {lang === 'mr' ? 'प्रमुख धोरणे व निर्णय:' : 'Key Policies & Initiatives:'}
                    </span>
                    <ul className="space-y-1 text-xs text-[#17243A]/90">
                      {portfolio.keyInitiatives[lang].map((init, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5 text-[#C58B45] shrink-0 mt-0.5" />
                          <span className="leading-snug">{init}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Note on Portfolio Tenures */}
        <div className="mt-6 sm:mt-8 text-center text-xs text-[#667085] px-4">
          {lang === 'mr'
            ? '* वरील विविध खात्यांची जबाबदारी वेगवेगळ्या शासन कार्यकाळात पार पाडलेली असून, सर्व खाती एकाच वेळी नव्हती.'
            : '* Ministerial portfolios were held across different state government tenures as documented in legislative records, not held simultaneously.'}
        </div>

      </div>
    </section>
  );
};
