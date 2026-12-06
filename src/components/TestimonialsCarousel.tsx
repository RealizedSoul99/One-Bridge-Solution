import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Pause, Play, Quote } from 'lucide-react';
import { getDivisionDisplayName } from '@/src/data/approvedCatalog';
import { TestimonialItem } from '@/src/types/domain';

interface TestimonialsCarouselProps {
  testimonials: TestimonialItem[];
}

const AUTOPLAY_INTERVAL_MS = 4500;

export const TestimonialsCarousel: React.FC<TestimonialsCarouselProps> = ({
  testimonials,
}) => {
  const items = testimonials;
  const total = items.length;
  const prefersReducedMotion = useReducedMotion();

  const [visibleCount, setVisibleCount] = useState<number>(() => {
    if (typeof window === 'undefined') return 3;
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  });

  const [trackIndex, setTrackIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [isHoverOrFocusPaused, setIsHoverOrFocusPaused] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const updateCount = () => {
      if (window.innerWidth >= 1024) setVisibleCount(3);
      else if (window.innerWidth >= 768) setVisibleCount(2);
      else setVisibleCount(1);
    };
    updateCount();
    window.addEventListener('resize', updateCount);
    return () => window.removeEventListener('resize', updateCount);
  }, []);

  const effectiveVisible = Math.max(1, Math.min(visibleCount, total || 1));
  const canLoop = total > effectiveVisible;
  const isPaused = isHoverOrFocusPaused || isUserPaused || Boolean(prefersReducedMotion) || !canLoop;

  const slides = useMemo(() => {
    if (!canLoop) return items;
    return [...items, ...items.slice(0, effectiveVisible)];
  }, [items, canLoop, effectiveVisible]);

  const activeIndex = total > 0 ? trackIndex % total : 0;

  useEffect(() => {
    if (trackIndex > total && total > 0) {
      setIsTransitioning(false);
      setTrackIndex(0);
    }
  }, [total, trackIndex]);

  useEffect(() => {
    if (!isTransitioning) {
      const raf = window.requestAnimationFrame(() => {
        setIsTransitioning(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [isTransitioning]);

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    if (prefersReducedMotion || !canLoop) {
      setIsTransitioning(!prefersReducedMotion);
      setTrackIndex((prev) => (prev + 1) % total);
      return;
    }
    setIsTransitioning(true);
    setTrackIndex((prev) => (prev >= total ? total : prev + 1));
  }, [total, canLoop, prefersReducedMotion]);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setIsTransitioning(true);
    setTrackIndex((prev) => (prev <= 0 ? total - 1 : prev - 1));
  }, [total]);

  const handleJumpTo = useCallback((idx: number) => {
    setIsTransitioning(true);
    setTrackIndex(idx);
  }, []);

  const handleTrackTransitionEnd = useCallback(() => {
    if (canLoop && trackIndex >= total) {
      setIsTransitioning(false);
      setTrackIndex(0);
    }
  }, [canLoop, trackIndex, total]);

  useEffect(() => {
    if (isPaused || total <= 1) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      handleNext();
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, total, handleNext]);

  if (total === 0) return null;

  return (
    <section
      className="relative z-10 py-20 bg-white border-b border-slate-200"
      aria-roledescription="carousel"
      aria-label="Client feedback and measurable outcomes"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Client Partnerships Across Pakistan
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#081123] text-balance">
              Measurable Execution Backed by Single-Point Accountability
            </h2>
          </div>

          {total > 1 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous client testimonial"
                className="w-11 h-11 rounded-lg border border-slate-200 bg-white text-[#081123] hover:bg-slate-100 transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsUserPaused((p) => !p)}
                aria-label={isUserPaused ? 'Resume auto-play' : 'Pause auto-play'}
                aria-pressed={isUserPaused}
                className="w-11 h-11 rounded-lg border border-slate-200 bg-white text-[#081123] hover:bg-slate-100 transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                {isUserPaused ? (
                  <Play className="w-4 h-4" />
                ) : (
                  <Pause className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next client testimonial"
                className="w-11 h-11 rounded-lg border border-slate-200 bg-white text-[#081123] hover:bg-slate-100 transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Sliding Carousel Viewport */}
        <div
          onMouseEnter={() => setIsHoverOrFocusPaused(true)}
          onMouseLeave={() => setIsHoverOrFocusPaused(false)}
          onFocusCapture={() => setIsHoverOrFocusPaused(true)}
          onBlurCapture={() => setIsHoverOrFocusPaused(false)}
          onTouchStart={(e) => {
            touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const startX = touchStartXRef.current;
            const endX = e.changedTouches[0]?.clientX;
            touchStartXRef.current = null;
            if (startX == null || endX == null) return;
            const delta = endX - startX;
            if (delta > 45) handlePrev();
            else if (delta < -45) handleNext();
          }}
          className="-mx-3 overflow-hidden"
        >
          <div
            onTransitionEnd={handleTrackTransitionEnd}
            style={{
              transform: `translate3d(-${(trackIndex * 100) / effectiveVisible}%, 0, 0)`,
              transition:
                prefersReducedMotion || !isTransitioning
                  ? 'none'
                  : 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="flex flex-nowrap items-stretch will-change-transform"
          >
            {slides.map((item, idx) => {
              const isClone = canLoop && idx >= total;
              const displayIndex = String((idx % total) + 1).padStart(2, '0');
              return (
                <div
                  key={`${item.id}-${idx}`}
                  aria-hidden={isClone}
                  style={{ flex: `0 0 ${100 / effectiveVisible}%` }}
                  className="px-3 flex"
                >
                  <article className="w-full p-6 sm:p-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-[#9A7414]">
                          <span className="font-mono-tabular text-slate-400">
                            {displayIndex}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span>{getDivisionDisplayName(item.division)}</span>
                        </div>
                        <Quote
                          className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      </div>

                      <blockquote className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                        “{item.quote}”
                      </blockquote>
                    </div>

                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      {item.outcomeMetric && (
                        <div className="text-xs font-semibold text-[#081123] font-mono-tabular">
                          {item.outcomeMetric}
                        </div>
                      )}
                      <div className="text-xs text-slate-600">
                        <span className="font-semibold text-[#0F172A]">
                          {item.clientName}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>
                          {item.role}, {item.organization}
                        </span>
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Progress Indicators & Counter */}
        {total > 1 && (
          <div className="mt-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
              {items.map((t, i) => {
                const isCurrent = i === activeIndex;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`View testimonial ${i + 1}: ${t.clientName}`}
                    onClick={() => handleJumpTo(i)}
                    className={`relative h-1.5 rounded-full overflow-hidden transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                      isCurrent
                        ? 'w-10 bg-slate-200'
                        : 'w-3 bg-slate-300 hover:bg-slate-400'
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        key={`${t.id}-${activeIndex}-${isPaused ? 'paused' : 'active'}`}
                        initial={{ scaleX: isPaused ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          isPaused
                            ? { duration: 0 }
                            : { duration: AUTOPLAY_INTERVAL_MS / 1000, ease: 'linear' }
                        }
                        className="block h-full w-full origin-left bg-[#D4AF37]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="font-mono-tabular text-xs text-slate-500">
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
