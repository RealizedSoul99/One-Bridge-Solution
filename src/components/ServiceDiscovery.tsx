import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { submitLeadToFirestore } from '@/src/lib/firestoreService';
import { getDivisionDisplayName } from '@/src/data/approvedCatalog';
import { LeadDivision } from '@/src/types/domain';

interface ServiceDiscoveryOption {
  id: string;
  label: string;
  division: LeadDivision;
  summary: string;
  deliverables: string[];
}

const DISCOVERY_OPTIONS: ServiceDiscoveryOption[] = [
  {
    id: 'wedding-social',
    label: 'Wedding & Social Events',
    division: 'Wedding & Social Events',
    summary:
      'Moments crafted for a lifetime—from joyful Mehndi evenings and timeless Baraat & Walima receptions to intimate family milestones, wrapped in warmth and heartfelt hospitality.',
    deliverables: [
      'Mehndi, Baraat & Walima celebrations crafted with heart',
      'Personalized theme styling, florals & romantic stage artistry',
      'Dedicated family support, invitation printing & guest care',
    ],
  },
  {
    id: 'corporate-events',
    label: 'Corporate Events',
    division: 'Corporate Events',
    summary:
      'Professional event management solutions designed to represent your brand, engage your audience, and create impactful experiences.',
    deliverables: [
      'Conferences and Seminars & Business launches',
      'Corporate dinners & Award Ceremonies',
      'Team Events & Brand Activations',
    ],
  },
  {
    id: 'marketing',
    label: 'Digital Marketing',
    division: 'Business Growth & Brand Solutions',
    summary:
      'Strengthen brand equity, search visibility, and B2B/B2C lead generation across Pakistan’s digital channels.',
    deliverables: [
      'Brand strategy & visual identity architecture',
      'Performance campaigns, social stewardship & SEO',
      'Campaign creative & executive pitch assets',
    ],
  },
  {
    id: 'printing',
    label: 'Corporate Printing',
    division: 'Business Growth & Brand Solutions',
    summary:
      'Produce executive stationery, packaging, annual reports, and event branding collateral with strict finish control.',
    deliverables: [
      'Offset & digital corporate stationery runs',
      'Custom product packaging & corporate gifting kits',
      'Large-format exhibition & conference signage',
    ],
  },
  {
    id: 'logistics',
    label: 'Logistics & Supply Chain',
    division: 'Business Operations & Supply Chain Solutions',
    summary:
      'Streamline port-to-warehouse cargo movement, multi-city freight distribution, and commercial trading support.',
    deliverables: [
      'Dedicated Karachi & nationwide fleet scheduling',
      'Supply chain coordination & vendor alignment',
      'Commercial trading & dispatch documentation support',
    ],
  },
  {
    id: 'hr',
    label: 'Human Resource & Workforce',
    division: 'Human Capital & Workforce Solutions',
    summary:
      'Deploy vetted operational, administrative, and corporate teams with compliant third-party workforce administration.',
    deliverables: [
      'Targeted recruitment & candidate vetting',
      'Third-party workforce outsourcing & payroll oversight',
      'Structured HR policy & onboarding governance',
    ],
  },
  {
    id: 'integrated',
    label: 'Multi-Service Partner (All Services)',
    division: 'Integrated Multi-Division',
    summary:
      'Unify wedding & social celebrations, corporate events, digital marketing & corporate printing, logistics, and workforce execution under one trusted brand.',
    deliverables: [
      'Single-point executive account governance',
      'Cross-service project scheduling & consolidated billing',
      'Tailored Pakistan & regional rollout execution',
    ],
  },
];

interface ServiceDiscoveryProps {
  onOpenProposal: (division: LeadDivision) => void;
}

export const ServiceDiscovery: React.FC<ServiceDiscoveryProps> = ({ onOpenProposal }) => {
  const [selectedId, setSelectedId] = useState<string>('wedding-social');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Karachi');
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selected = DISCOVERY_OPTIONS.find((o) => o.id === selectedId) || DISCOVERY_OPTIONS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim() !== '') return;

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const refId = await submitLeadToFirestore({
        fullName,
        companyName,
        email,
        phone,
        city,
        division: selected.division,
        serviceInterest: selected.label,
        leadSource: 'Service Discovery',
        requirements:
          notes.trim() ||
          `Service Discovery enquiry for ${selected.label} (${selected.division}) in ${city}.`,
      });
      setSubmittedRef(refId);
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setNotes('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry. Please verify your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="service-discovery"
      className="relative z-10 py-20 bg-[#F8FAFC] border-b border-slate-200"
      aria-labelledby="discovery-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Service Discovery System
          </p>
          <h2
            id="discovery-heading"
            className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#081123] text-balance"
          >
            Identify Your Priority Need &amp; Connect With the Right Advisory Team
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive Need Selector + Tailored Scope */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="block text-xs font-medium text-slate-500 mb-3">
                1. Select your immediate operational or brand focus
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {DISCOVERY_OPTIONS.map((opt) => {
                  const active = opt.id === selectedId;
                  const isFullSpan = opt.id === 'integrated';
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(opt.id);
                        setSubmittedRef(null);
                      }}
                      className={`px-3.5 py-3 rounded-xl text-left text-sm font-medium border transition-colors cursor-pointer ${
                        isFullSpan ? 'col-span-2 sm:col-span-3' : ''
                      } ${
                        active
                          ? 'bg-[#081123] text-white border-[#081123]'
                          : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 space-y-4">
              <div className="text-xs font-medium text-[#9A7414]">
                Recommended Service · {getDivisionDisplayName(selected.division)}
              </div>
              <h3 className="font-display text-xl font-semibold text-[#081123]">
                {selected.label}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{selected.summary}</p>
              <ul className="space-y-2 pt-2">
                {selected.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-[#B68D1A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500">
                  Need a formal multi-service commercial RFP?
                </span>
                <button
                  type="button"
                  onClick={() => onOpenProposal(selected.division)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#081123] hover:text-[#9A7414] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>
                    {selected.id === 'corporate-events' || selected.id === 'wedding-social'
                      ? 'Plan Your Event With Us'
                      : 'Full Proposal Form'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Direct Guided Enquiry Form */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <h3 className="font-display text-lg font-semibold text-[#081123] mb-1">
              2. Request a Tailored Briefing ({selected.label})
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Submissions route directly to our Karachi advisory pipeline for a one-business-day response.
            </p>

            {submittedRef ? (
              <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
                <div className="text-sm font-semibold text-emerald-900">
                  Enquiry Confirmed · Reference <span className="font-mono-tabular">{submittedRef}</span>
                </div>
                <p className="text-sm text-emerald-800">
                  Thank you. Our {getDivisionDisplayName(selected.division)} team has received your
                  enquiry and will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="text-xs font-semibold text-emerald-900 underline cursor-pointer"
                >
                  Submit another enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ayesha Siddiqui"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#081123]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company / Organization
                    </label>
                    <input
                      type="text"
                      maxLength={150}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Indus Group Pvt Ltd"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#081123]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.pk"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#081123]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={6}
                      maxLength={32}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92-300-0000000"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#081123]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Primary City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#081123]"
                  >
                    <option value="Karachi">Karachi</option>
                    <option value="Lahore">Lahore</option>
                    <option value="Islamabad / Rawalpindi">Islamabad / Rawalpindi</option>
                    <option value="Faisalabad / Multan">Faisalabad / Multan</option>
                    <option value="Nationwide Pakistan">Nationwide Pakistan</option>
                    <option value="International">International</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Brief Scope or Objective *
                  </label>
                  <textarea
                    required
                    minLength={5}
                    maxLength={1800}
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={`Share your goals for ${selected.label.toLowerCase()}...`}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#081123]"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-600 font-medium">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-5 rounded-lg bg-[#081123] text-white text-sm font-semibold hover:bg-[#132549] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Submitting Enquiry...' : `Submit ${selected.label} Enquiry`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
