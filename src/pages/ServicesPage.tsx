import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BUSINESS_DIVISIONS, getDivisionDisplayName } from '@/src/data/approvedCatalog';
import { DivisionName, LeadDivision, ServiceItem } from '@/src/types/domain';

interface ServicesPageProps {
  services: ServiceItem[];
  initialDivision?: LeadDivision | null;
  onNavigate: (path: string, prefillDivision?: LeadDivision) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  services,
  initialDivision,
  onNavigate,
}) => {
  const [selectedDivision, setSelectedDivision] = useState<'All' | DivisionName>(
    initialDivision && initialDivision !== 'Integrated Multi-Division'
      ? initialDivision
      : 'All'
  );

  const filteredServices =
    selectedDivision === 'All'
      ? services
      : services.filter((s) => s.division === selectedDivision);

  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-[#081123] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#E2BE5B] mb-2">
            Capabilities &amp; Service Catalog
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl text-balance mb-4">
            Professional Solutions for Modern Businesses
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Explore our five integrated service areas designed to support your business and special occasions. From unforgettable wedding and social celebrations to professional corporate events, digital marketing, corporate printing, logistics, supply chain, and workforce solutions, we bring everything together under one trusted brand.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Filter Bar */}
        <div
          role="tablist"
          aria-label="Business Services Filter"
          className="flex flex-wrap items-center gap-2.5 p-2.5 bg-[#081123] border border-slate-800 rounded-2xl shadow-sm mb-10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedDivision === 'All'}
            onClick={() => setSelectedDivision('All')}
            className={`px-5 py-2.5 text-sm sm:text-[15px] font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
              selectedDivision === 'All'
                ? 'bg-[#D4AF37] text-[#081123] shadow-sm'
                : 'text-slate-200 hover:bg-[#132549] hover:text-white'
            }`}
          >
            We offer
          </button>
          {BUSINESS_DIVISIONS.map((d) => (
            <button
              key={d.id}
              type="button"
              role="tab"
              aria-selected={selectedDivision === d.name}
              onClick={() => setSelectedDivision(d.name)}
              className={`px-5 py-2.5 text-sm sm:text-[15px] font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                selectedDivision === d.name
                  ? 'bg-[#D4AF37] text-[#081123] shadow-sm'
                  : 'text-slate-200 hover:bg-[#132549] hover:text-white'
              }`}
            >
              {d.code}. {d.shortName}
            </button>
          ))}
        </div>

        {/* Service Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filteredServices.map((srv) => (
            <article
              key={srv.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="text-xs font-medium text-[#9A7414]">
                  {getDivisionDisplayName(srv.division)}
                </div>
                <h2 className="font-display text-lg font-semibold text-[#081123]">
                  {srv.title}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">{srv.summary}</p>
                <ul className="space-y-1.5 pt-2">
                  {srv.deliverables.map((del) => (
                    <li key={del} className="flex items-start gap-2 text-xs text-slate-700">
                      <Check className="w-3.5 h-3.5 text-[#B68D1A] shrink-0 mt-0.5" />
                      <span>{del}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onNavigate('/request-proposal', srv.division)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#081123] hover:text-[#9A7414] cursor-pointer"
                >
                  <span>Request Proposal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact', srv.division)}
                  className="text-xs text-slate-500 hover:text-[#081123] cursor-pointer"
                >
                  Book Consultation
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Full Division Deep Dives */}
        <div className="space-y-8">
          <h2 className="font-display text-2xl font-semibold text-[#081123]">
            Service Profiles &amp; Operational Scope
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {BUSINESS_DIVISIONS.map((div) => (
              <div
                key={div.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="h-48 bg-[#081123] relative">
                  <img
                    src={div.image}
                    alt={div.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081123] via-[#081123]/45 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 text-white">
                    <div className="text-xs font-mono-tabular text-[#E2BE5B]">
                      {div.code}
                      {div.categoryKicker ? ` · ${div.categoryKicker}` : ''}
                    </div>
                    <div className="font-display text-lg font-semibold">
                      {div.detailsTitle || div.name}
                    </div>
                  </div>
                </div>
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {div.services.map((srv) => (
                        <li
                          key={srv.title}
                          className="flex items-start gap-2 text-xs font-medium text-[#081123]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#B68D1A] shrink-0 mt-0.5" />
                          <span>{srv.title}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-sm text-slate-600 leading-relaxed">{div.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('/request-proposal', div.name)}
                      className="px-4 py-2 rounded-lg bg-[#081123] text-white text-xs font-semibold hover:bg-[#132549] transition-colors cursor-pointer"
                    >
                      {div.ctaLabel || 'Request Proposal'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('/contact', div.name)}
                      className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-[#081123] hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      Consult Specialist
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
