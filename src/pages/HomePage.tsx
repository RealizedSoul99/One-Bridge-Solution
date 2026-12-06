import React, { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { CinematicHeroBackdrop } from '@/src/components/CinematicHeroBackdrop';
import { HeroBridgeCanvas } from '@/src/components/HeroBridgeCanvas';
import { DivisionsSlider } from '@/src/components/DivisionsSlider';
import { ServiceDiscovery } from '@/src/components/ServiceDiscovery';
import { TestimonialsCarousel } from '@/src/components/TestimonialsCarousel';
import {
  WHATSAPP_DISPLAY,
  WHATSAPP_LINK,
} from '@/src/data/approvedCatalog';
import { FAQItem, LeadDivision, SiteSettingRecord, TestimonialItem } from '@/src/types/domain';

interface HomePageProps {
  siteSettings: SiteSettingRecord;
  testimonials: TestimonialItem[];
  faqs: FAQItem[];
  onNavigate: (path: string, prefillDivision?: LeadDivision) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  siteSettings,
  testimonials,
  faqs,
  onNavigate,
}) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);

  return (
    <div>
      {/* Hero Section: fixed looping video clipped cleanly to first viewport below sticky header */}
      <section className="relative h-[calc(100vh-4rem)] supports-[height:100svh]:h-[calc(100svh-4rem)] [clip-path:inset(0)] flex items-center bg-[#050a18] text-white">
        <CinematicHeroBackdrop />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="max-w-2xl space-y-4 sm:space-y-6">
            <p className="hero-enter text-xs sm:text-sm font-medium text-[#d8b03a]">
              Karachi, Pakistan – Integrated Corporate Partner.
            </p>

            <h1 className="hero-enter-delay-1 font-display text-3xl sm:text-5xl lg:text-[58px] font-semibold tracking-tight leading-[1.08] text-white text-balance drop-shadow-[0_4px_32px_rgba(0,0,0,0.45)]">
              {siteSettings.heroHeadline}
            </h1>

            <p className="hero-enter-delay-2 text-sm sm:text-base lg:text-lg text-[#c3cde2] leading-relaxed max-w-xl">
              {siteSettings.heroSubheadline}
            </p>

            <div className="hero-enter-delay-3 flex flex-wrap items-center gap-3.5 pt-1 sm:pt-2">
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#d8b03a] text-[#1a1405] text-sm sm:text-base font-semibold rounded-[10px] hover:bg-[#f3d37a] hover:-translate-y-0.5 hover:shadow-[0_8px_36px_rgba(216,176,58,0.45)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f3d37a] focus-visible:outline-offset-3"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp Us</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('divisions-showcase');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else onNavigate('/services');
                }}
                className="inline-flex items-center justify-center px-6 py-3.5 bg-[#0e1834]/75 text-white border border-white/20 backdrop-blur-md text-sm sm:text-base font-medium rounded-[10px] hover:bg-[#0e1834]/90 hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(76,194,255,0.28)] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f3d37a] focus-visible:outline-offset-3"
              >
                Explore Services
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Business Divisions Slider/Carousel */}
      <DivisionsSlider
        onSelectDivisionForProposal={(divName) =>
          onNavigate('/request-proposal', divName as LeadDivision)
        }
        onSelectDivisionForConsultation={(divName) =>
          onNavigate('/contact', divName as LeadDivision)
        }
      />

      {/* Interactive Service Discovery System */}
      <ServiceDiscovery
        onOpenProposal={(divName) => onNavigate('/request-proposal', divName)}
      />

      {/* Client Proof & Auto-Playing Testimonials Carousel */}
      <TestimonialsCarousel testimonials={testimonials} />

      {/* Frequently Asked Questions */}
      <section className="relative z-10 py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-medium text-slate-500 mb-2">
              Advisory Clarity
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#081123]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    <span className="font-display text-sm sm:text-base font-medium text-[#081123]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final Conversion Section */}
      <section className="relative z-10 py-16 sm:py-20 bg-[#081123] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-medium text-[#E2BE5B]">
                Start a Strategic Conversation
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                Ready to bring all your business services under one trusted brand?
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Submit your project requirements for a tailored proposal, or speak directly with our Karachi advisory desk.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/request-proposal')}
                className="px-6 py-3.5 bg-[#D4AF37] text-[#081123] text-sm font-semibold rounded-lg hover:bg-[#E2BE5B] transition-colors whitespace-nowrap cursor-pointer"
              >
                Request Proposal
              </button>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-slate-700 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#E2BE5B]" />
                <span>WhatsApp {WHATSAPP_DISPLAY}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <div className="w-full max-w-md h-[180px] sm:h-[210px] rounded-2xl border border-slate-800 bg-[#0B172E] overflow-hidden">
              <HeroBridgeCanvas compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
