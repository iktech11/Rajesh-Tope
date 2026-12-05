import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Language, DevelopmentProject } from '../types';
import { translations } from '../data/translations';
import { developmentProjects } from '../data/politicalData';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  X,
  Search,
  ShieldCheck,
  ChevronRight,
  Droplet,
  Route,
  GraduationCap,
  Activity,
  Wheat,
  Home,
  Building,
  HeartHandshake
} from 'lucide-react';
import { ShiningText } from './ShiningText';

interface Props {
  lang: Language;
}

export const DevelopmentWork: React.FC<Props> = ({ lang }) => {
  const t = translations[lang];
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeProject, setActiveProject] = useState<DevelopmentProject | null>(null);
  const [isWorkModalOpen, setIsWorkModalOpen] = useState(false);
  const pushedHistoryRef = useRef(false);

  // Lock background page scroll whenever the Development Work pop-up or project detail modal is open
  useEffect(() => {
    if (!isWorkModalOpen && !activeProject) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [isWorkModalOpen, activeProject]);

  // Handle browser/device Back button so pressing Back closes the pop-up instead of exiting the site
  useEffect(() => {
    if (!isWorkModalOpen && !activeProject) return;

    if (!pushedHistoryRef.current) {
      window.history.pushState({ modal: 'development-work' }, '');
      pushedHistoryRef.current = true;
    }

    const handlePopState = () => {
      if (activeProject) {
        setActiveProject(null);
        window.history.pushState({ modal: 'development-work' }, '');
        return;
      }
      if (isWorkModalOpen) {
        pushedHistoryRef.current = false;
        setIsWorkModalOpen(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isWorkModalOpen, activeProject]);

  const closeWorkModal = () => {
    setActiveProject(null);
    setIsWorkModalOpen(false);
    if (pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
  };

  const categories = [
    { id: 'all', label: t.work.allCategories },
    { id: 'roads', label: lang === 'mr' ? 'रस्ते व पायाभूत सुविधा' : 'Roads & Infrastructure' },
    { id: 'water', label: lang === 'mr' ? 'पाणीपुरवठा व सिंचन' : 'Water & Irrigation' },
    { id: 'education', label: lang === 'mr' ? 'शिक्षण व कौशल्य' : 'Education' },
    { id: 'health', label: lang === 'mr' ? 'आरोग्य व्यवस्था' : 'Healthcare' },
    { id: 'agriculture', label: lang === 'mr' ? 'शेती व सहकार' : 'Agriculture' },
    { id: 'rural', label: lang === 'mr' ? 'ग्रामीण विकास' : 'Rural Dev' },
    { id: 'facilities', label: lang === 'mr' ? 'नागरी सुविधा' : 'Public Facilities' },
    { id: 'social', label: lang === 'mr' ? 'सामाजिक उपक्रम' : 'Social Initiatives' },
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'water': return Droplet;
      case 'roads': return Route;
      case 'education': return GraduationCap;
      case 'health': return Activity;
      case 'agriculture': return Wheat;
      case 'rural': return Home;
      case 'facilities': return Building;
      default: return HeartHandshake;
    }
  };

  const filteredProjects = developmentProjects.filter(p => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const titleText = p.title[lang].toLowerCase();
    const villageText = p.village.toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchesQuery = !searchQuery || titleText.includes(q) || villageText.includes(q);
    return matchesCategory && matchesQuery;
  });

  return (
    <section id="work" className="py-12 sm:py-16 lg:py-24 bg-[#F7F8FA]/80 border-b border-[#E7EAF0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Clickable Section Header Card -> Opens Full Development Work Pop-up */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsWorkModalOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsWorkModalOpen(true);
            }
          }}
          className="bg-white rounded-2xl border border-[#E7EAF0] p-6 sm:p-8 shadow-sm hover:shadow-card hover:border-[#17243A]/30 transition-all cursor-pointer group flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F7F8FA] border border-[#E7EAF0] text-xs font-semibold mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C58B45]" />
              <ShiningText variant="teal">{t.work.tag}</ShiningText>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              <ShiningText variant="teal">{t.work.heading}</ShiningText>
            </h2>
            <p className="text-xs sm:text-sm lg:text-base text-[#667085] mt-1.5">
              {t.work.subheading}
            </p>
            <div className="w-12 h-1 bg-[#C58B45] mt-3 rounded-full" />
          </div>

          <div className="shrink-0">
            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#17243A] group-hover:bg-[#243B53] text-white text-xs sm:text-sm font-semibold transition-colors shadow-sm min-h-[44px]">
              <span>
                {lang === 'mr'
                  ? 'सर्व प्रकल्प पहा'
                  : lang === 'hi'
                    ? 'सभी परियोजनाएं देखें'
                    : 'View All Initiatives'}
              </span>
              <ChevronRight className="w-4 h-4 text-[#C58B45] group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </div>

      </div>

      {/* Full Development Work Pop-up Modal (portaled to document.body so it sits above fixed Header) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isWorkModalOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 overscroll-none">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                  onClick={closeWorkModal}
                />

                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  className="relative w-full max-w-6xl bg-[#F7F8FA] rounded-2xl shadow-elevated border border-[#E7EAF0] overflow-hidden z-10 max-h-[90vh] flex flex-col"
                >
                  {/* Sticky Top Bar with always-visible Cancel/Close button in top-right corner */}
                  <div className="sticky top-0 z-20 px-4 sm:px-5 py-3.5 bg-[#17243A] text-white flex items-center justify-between gap-3 shrink-0 border-b border-white/10">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#C58B45] font-bold">
                        {t.work.tag}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold truncate">
                        {t.work.heading}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={closeWorkModal}
                      title="Close"
                      aria-label="Close"
                      className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

              {/* Scrollable Pop-up Content (only this scrolls; background page is locked) */}
              <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain flex-1 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-[#667085]">
                    {t.work.subheading}
                  </p>

                  {/* Search Bar */}
                  <div className="relative w-full md:w-72 shrink-0">
                    <Search className="w-4 h-4 text-[#667085] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder={lang === 'mr' ? 'विकासकाम किंवा गाव शोधा...' : 'Search project or village...'}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#E7EAF0] bg-white text-xs text-[#17243A] placeholder-[#667085] focus:outline-none focus:border-[#17243A] min-h-[42px]"
                    />
                  </div>
                </div>

                {/* Category Filter Horizontal Scroll */}
                <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all min-h-[38px] flex items-center ${selectedCategory === cat.id
                        ? 'bg-[#17243A] text-white shadow-sm'
                        : 'bg-white text-[#667085] border border-[#E7EAF0] hover:text-[#17243A]'
                        }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Projects Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {filteredProjects.map((project, idx) => {
                    const Icon = getCategoryIcon(project.category);
                    return (
                      <div
                        key={project.id}
                        onClick={() => setActiveProject(project)}
                        className="bg-white rounded-2xl border border-[#E7EAF0] p-5 shadow-sm hover:shadow-card hover:border-[#17243A]/30 transition-all cursor-pointer flex flex-col justify-between group"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-[#F1F3F6]">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-xl bg-[#FAF5EE] border border-[#EAD7BE] flex items-center justify-center text-[#C58B45] shrink-0">
                                <Icon className="w-4 h-4" />
                              </div>
                              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#667085]">
                                {project.category}
                              </span>
                            </div>

                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${project.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}>
                              {project.status === 'Completed' ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                              <span>{project.status}</span>
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-[#667085] mb-2">
                            <span className="flex items-center gap-1 font-medium text-[#17243A]">
                              <MapPin className="w-3.5 h-3.5 text-[#C58B45] shrink-0" />
                              <span className="line-clamp-1">{project.village}</span>
                            </span>
                            <span className="flex items-center gap-1 font-mono text-[11px] shrink-0">
                              <Calendar className="w-3 h-3" />
                              <span>{project.year}</span>
                            </span>
                          </div>

                          <h3 className="text-sm sm:text-base font-bold mb-2 leading-snug line-clamp-2">
                            <ShiningText
                              variant={(['teal', 'crimson', 'indigo', 'amber', 'emerald', 'royal', 'violet', 'amber'] as const)[idx % 8]}
                            >
                              {project.title[lang]}
                            </ShiningText>
                          </h3>

                          <p className="text-xs text-[#667085] leading-relaxed line-clamp-3 mb-4">
                            {project.description[lang]}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#F1F3F6] flex items-center justify-between text-xs font-semibold text-[#17243A]">
                          <span className="text-[10px] sm:text-[11px] font-mono text-[#667085] truncate max-w-[160px]">
                            {project.officialRef || 'SANCTIONED'}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#C58B45] text-xs font-bold group-hover:translate-x-0.5 transition-transform shrink-0">
                            <span>{lang === 'mr' ? 'सविस्तर पहा' : 'View'}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Informative Note */}
                <div className="pt-2 text-center text-xs text-[#667085] max-w-2xl mx-auto">
                  {t.work.placeholderNote}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {/* Project Detail Modal (NO PHOTO, portaled to document.body above Development Work modal) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeProject && (
              <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setActiveProject(null)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-xl bg-white rounded-2xl shadow-elevated border border-[#E7EAF0] overflow-hidden z-10 max-h-[90vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-[#E7EAF0] flex items-center justify-between bg-[#F7F8FA]">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C58B45]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{lang === 'mr' ? 'अधिकृत विकास प्रकल्प' : 'Verified Project Record'}</span>
                </div>
                <button
                  onClick={() => setActiveProject(null)}
                  className="p-1.5 rounded-lg border border-[#E7EAF0] bg-white text-[#667085] hover:text-[#17243A] min-h-[36px] min-w-[36px] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-[#FAF5EE] text-[#A66E2E] border border-[#EAD7BE]">
                      {activeProject.status}
                    </span>
                    <span className="text-xs text-[#667085]">
                      {activeProject.year} • {activeProject.village}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#17243A] leading-snug">
                    {activeProject.title[lang]}
                  </h3>
                </div>

                {/* Description */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#667085] mb-1.5">
                    {lang === 'mr' ? 'प्रकल्प सविस्तर माहिती' : 'Project Description'}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#17243A] leading-relaxed">
                    {activeProject.description[lang]}
                  </p>
                </div>

                {/* Impact */}
                {activeProject.impact && (
                  <div className="p-3.5 sm:p-4 rounded-xl bg-[#FAF5EE] border border-[#EAD7BE]">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#A66E2E] mb-1">
                      {lang === 'mr' ? 'स्थानिक जनतेला लाभ / परिणाम' : 'Constituency Impact'}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#17243A] font-medium leading-relaxed">
                      {activeProject.impact[lang]}
                    </p>
                  </div>
                )}

                {/* Metadata Reference Box */}
                <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#F7F8FA] rounded-xl text-xs border border-[#E7EAF0]">
                  <div>
                    <span className="text-[#667085] block">{t.work.locationLabel}:</span>
                    <span className="font-semibold text-[#17243A]">{activeProject.village}, {activeProject.taluka}</span>
                  </div>
                  <div>
                    <span className="text-[#667085] block">{t.work.officialRefLabel}:</span>
                    <span className="font-mono font-semibold text-[#17243A] truncate block">{activeProject.officialRef || 'SANCTIONED'}</span>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3 border-t border-[#E7EAF0] bg-[#FFFFFF] flex justify-end">
                <button
                  onClick={() => setActiveProject(null)}
                  className="px-4 py-2 rounded-xl bg-[#17243A] text-white text-xs font-semibold hover:bg-[#243B53] transition-colors min-h-[40px]"
                >
                  {t.work.modalClose}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
      )}

    </section>
  );
};
