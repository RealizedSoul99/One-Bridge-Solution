import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { BUSINESS_DIVISIONS } from '@/src/data/approvedCatalog';
import { SiteSettingRecord } from '@/src/types/domain';

interface AboutPageProps {
  siteSettings: SiteSettingRecord;
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ siteSettings, onNavigate }) => {
  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-[#081123] text-white py-16 sm:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-medium text-[#E2BE5B]">
              About One Bridge Solution · Karachi, Pakistan
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-balance">
              One Brand. Multiple Solutions. Endless Possibilities.
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              One Bridge Solution is a dynamic, integrated business solutions company dedicated to helping organizations across Pakistan grow, operate efficiently, and build a stronger market presence.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-center">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#081123] text-balance">
              Our Strategic Mission &amp; Partnership Philosophy
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {siteSettings.missionStatement}
            </p>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              From creating impactful brand experiences and managing high-stakes corporate events to strengthening supply chains, providing vetted workforce solutions, and delivering executive corporate printing, One Bridge Solution unifies specialized execution under one accountable framework.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                <div className="font-display text-sm font-semibold text-[#081123] mb-1">
                  Reliability
                </div>
                <p className="text-xs text-slate-600">
                  Predictable SLAs and disciplined operational governance.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                <div className="font-display text-sm font-semibold text-[#081123] mb-1">
                  Creativity
                </div>
                <p className="text-xs text-slate-600">
                  Impactful brand storytelling, print craft, and memorable events.
                </p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC]">
                <div className="font-display text-sm font-semibold text-[#081123] mb-1">
                  Excellence
                </div>
                <p className="text-xs text-slate-600">
                  Long-term client partnerships built for sustainable growth.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] rounded-2xl overflow-hidden border border-slate-200 bg-[#081123]">
              <img
                src="/src/assets/images/about_karachi_hq_1795899934671.jpg"
                alt="One Bridge Solution corporate advisory office architecture"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#081123] mb-3">
              Five Integrated Services Serving Pakistan &amp; Emerging Regional Markets
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Our goal is simple: empower businesses with the right solutions so leadership can focus on core growth while One Bridge Solution manages the capabilities that support success.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BUSINESS_DIVISIONS.map((div) => (
              <div
                key={div.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4"
              >
                <div className="text-xs font-mono-tabular text-[#9A7414]">
                  {div.code} · Core Service
                </div>
                <h3 className="font-display text-xl font-semibold text-[#081123]">
                  {div.detailsTitle || div.shortName}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{div.description}</p>
                <ul className="space-y-1.5 pt-1">
                  {div.keyBenefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#B68D1A] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/request-proposal')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#081123] text-white text-sm font-semibold rounded-lg hover:bg-[#132549] transition-colors cursor-pointer"
            >
              <span>Request a Corporate Proposal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-6 py-3 border border-slate-300 bg-white text-[#081123] text-sm font-medium rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Book a Free Consultation
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
