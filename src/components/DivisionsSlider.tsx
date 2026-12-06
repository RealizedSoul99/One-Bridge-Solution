import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { BUSINESS_DIVISIONS, DivisionDetail } from '@/src/data/approvedCatalog';

interface DivisionsSliderProps {
  onSelectDivisionForProposal: (divisionName: string) => void;
  onSelectDivisionForConsultation: (divisionName: string) => void;
}

const SLIDE_INTERVAL_MS = 5000;
const TOTAL_SLIDES = BUSINESS_DIVISIONS.length;

export const DivisionsSlider: React.FC<DivisionsSliderProps> = ({
  onSelectDivisionForProposal,
  onSelectDivisionForConsultation,
}) => {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [modalDivision, setModalDivision] = useState<DivisionDetail | null>(null);
  const [imgErrorMap, setImgErrorMap] = useState<Record<string, boolean>>({});
  const prefersReducedMotion = useReducedMotion();

  const slidesWithClone = useMemo(
    () => [...BUSINESS_DIVISIONS, BUSINESS_DIVISIONS[0]],
    []
  );

  const activeIndex = trackIndex % TOTAL_SLIDES;

  const handlePrev = useCallback(() => {
    setIsTransitioning(true);
    setTrackIndex((prev) => (prev <= 0 ? TOTAL_SLIDES - 1 : prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsTransitioning(true);
    setTrackIndex((prev) => (prev >= TOTAL_SLIDES ? TOTAL_SLIDES : prev + 1));
  }, []);

  const handleSelectSlide = useCallback((idx: number) => {
    setIsTransitioning(true);
    setTrackIndex(idx);
  }, []);

  const handleTrackTransitionEnd = useCallback(() => {
    if (trackIndex === TOTAL_SLIDES) {
      setIsTransitioning(false);
      setTrackIndex(0);
    }
  }, [trackIndex]);

  useEffect(() => {
    if (!isTransitioning) {
      const raf = window.requestAnimationFrame(() => {
        setIsTransitioning(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [isTransitioning]);

  useEffect(() => {
    if (isPaused || modalDivision || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setIsTransitioning(true);
      setTrackIndex((prev) => (prev >= TOTAL_SLIDES ? TOTAL_SLIDES : prev + 1));
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, modalDivision, prefersReducedMotion]);

  return (
    <section
      id="divisions-showcase"
      className="relative z-10 py-20 bg-white border-b border-slate-200"
      aria-labelledby="divisions-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-medium text-[#9A7414]">
              Our Services · Integrated Capabilities
            </p>
            <h2
              id="divisions-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#081123] text-balance"
            >
              Five Specialized Services Under One Trusted Brand.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Explore our five integrated service areas designed to support your business and special occasions. From unforgettable wedding and social celebrations to professional corporate events, digital marketing, corporate printing, logistics, supply chain, and workforce solutions, we bring everything together under one trusted brand.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous service slide"
              className="w-11 h-11 rounded-lg border border-slate-200 bg-white text-[#081123] hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next service slide"
              className="w-11 h-11 rounded-lg border border-slate-200 bg-white text-[#081123] hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive Five-Service Cards */}
        <div
          role="tablist"
          aria-label="Business services"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8"
        >
          {BUSINESS_DIVISIONS.map((div, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={div.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectSlide(idx)}
                className={`p-5 rounded-xl border text-left flex flex-col justify-between gap-3 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#081123] text-white border-[#081123] shadow-md'
                    : 'bg-[#F8FAFC] text-[#081123] border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div className="space-y-2">
                  <div
                    className={`text-xs font-mono-tabular font-medium ${
                      isSelected ? 'text-[#E2BE5B]' : 'text-[#9A7414]'
                    }`}
                  >
                    {div.code} · Service
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-semibold leading-snug">
                    {div.shortName}
                  </h3>
                  <p
                    className={`text-xs leading-relaxed line-clamp-3 ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {div.tagline}
                  </p>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold pt-1 ${
                    isSelected ? 'text-[#E2BE5B]' : 'text-[#081123]'
                  }`}
                >
                  <span>{isSelected ? 'Selected Service' : 'Preview Service'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Carousel Viewport */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          className="relative rounded-2xl overflow-hidden bg-[#081123] border border-slate-200 h-[440px] sm:h-[500px] lg:h-[540px]"
        >
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            style={{
              transform: `translate3d(-${trackIndex * 100}%, 0, 0)`,
              transition:
                prefersReducedMotion || !isTransitioning
                  ? 'none'
                  : 'transform 850ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="flex w-full h-full will-change-transform"
          >
            {slidesWithClone.map((slide, idx) => {
              const isClone = idx === TOTAL_SLIDES;
              return (
                <div
                  key={`${slide.id}-${idx}`}
                  aria-hidden={isClone}
                  className="relative w-full h-full shrink-0 flex flex-col justify-end"
                >
                  {!imgErrorMap[slide.id] ? (
                    <img
                      src={slide.image}
                      alt={slide.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrorMap((prev) => ({ ...prev, [slide.id]: true }))
                      }
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#081123] via-[#132549] to-[#0B172E]" />
                  )}

                  {/* Contrast Scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081123] via-[#081123]/70 to-[#081123]/20" />

                  <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-4xl">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#E2BE5B] mb-3">
                      <span className="font-mono-tabular">{slide.code}</span>
                      <span aria-hidden="true">/</span>
                      <span>{slide.categoryKicker || 'One Bridge Solution Core Service'}</span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-4xl font-semibold text-white tracking-tight text-balance mb-3">
                      {slide.shortName}
                    </h3>

                    <p className="text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed mb-6">
                      {slide.tagline}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        tabIndex={isClone ? -1 : 0}
                        onClick={() => setModalDivision(slide)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#D4AF37] text-[#081123] text-sm font-semibold rounded-lg hover:bg-[#E2BE5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Explore Services</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        tabIndex={isClone ? -1 : 0}
                        onClick={() => onSelectDivisionForProposal(slide.name)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 text-white border border-white/25 text-sm font-medium rounded-lg hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>{slide.ctaLabel || 'Request Proposal'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Subtle Slide Progress Indicator */}
          <div className="absolute bottom-6 right-6 z-20 hidden sm:flex items-center gap-2">
            {BUSINESS_DIVISIONS.map((d, i) => {
              const isCurrent = i === activeIndex;
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-label={`View slide ${i + 1}: ${d.shortName}`}
                  onClick={() => handleSelectSlide(i)}
                  className={`relative h-1.5 rounded-full overflow-hidden transition-all cursor-pointer ${
                    isCurrent ? 'w-10 bg-white/25' : 'w-3 bg-white/40 hover:bg-white/70'
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      key={`${d.id}-${isPaused ? 'paused' : 'active'}`}
                      initial={{ scaleX: isPaused ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={
                        isPaused || prefersReducedMotion
                          ? { duration: 0 }
                          : { duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' }
                      }
                      className="block h-full w-full origin-left bg-[#D4AF37]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Division Detail Modal */}
      <AnimatePresence>
        {modalDivision && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-division-title"
            className="fixed inset-0 z-50 bg-[#081123]/80 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="bg-white text-[#0F172A] rounded-2xl max-w-3xl w-full overflow-hidden border border-slate-200 shadow-2xl my-auto"
            >
              <div className="relative h-52 sm:h-60 bg-[#081123]">
                <img
                  src={modalDivision.image}
                  alt={modalDivision.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081123] via-[#081123]/55 to-transparent" />
                <button
                  type="button"
                  onClick={() => setModalDivision(null)}
                  aria-label="Close service details"
                  className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-[#081123]/80 text-white hover:bg-[#081123] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-5 left-6 right-6">
                  <div className="text-xs font-medium text-[#E2BE5B] mb-1">
                    {modalDivision.code} · {modalDivision.categoryKicker || 'Service Capabilities'}
                  </div>
                  <h3
                    id="modal-division-title"
                    className="font-display text-2xl sm:text-3xl font-semibold text-white"
                  >
                    {modalDivision.detailsTitle || modalDivision.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6 max-h-[65vh] overflow-y-auto">
                <div>
                  <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
                    {modalDivision.description}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    Ideal for: {modalDivision.idealFor}
                  </p>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-[#081123] mb-3">
                    Core Services Included
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {modalDivision.services.map((srv) => (
                      <div
                        key={srv.title}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70"
                      >
                        <div className="font-medium text-sm text-[#081123] mb-1">
                          {srv.title}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{srv.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-display text-sm font-semibold text-[#081123] mb-2.5">
                    Key Business Benefits
                  </h4>
                  <ul className="space-y-2">
                    {modalDivision.keyBenefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                      >
                        <Check className="w-4 h-4 text-[#B68D1A] shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const name = modalDivision.name;
                      setModalDivision(null);
                      onSelectDivisionForConsultation(name);
                    }}
                    className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-medium text-[#081123] hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Book Free Consultation
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const name = modalDivision.name;
                      setModalDivision(null);
                      onSelectDivisionForProposal(name);
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#081123] text-white text-sm font-semibold hover:bg-[#132549] transition-colors cursor-pointer"
                  >
                    {modalDivision.ctaLabel || 'Request Proposal for This Service'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
