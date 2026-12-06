import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { submitProposalToFirestore } from '@/src/lib/firestoreService';
import {
  BudgetRangeOption,
  LeadDivision,
  TimelineOption,
} from '@/src/types/domain';

interface RequestProposalPageProps {
  initialDivision?: LeadDivision | null;
}

const SERVICE_CHECKBOXES = [
  'Wedding & Social Events (Mehndi / Baraat / Walima)',
  'Personalized Wedding Themes & Family Hospitality',
  'Conferences, Seminars & Business Launches',
  'Corporate Dinners, Award Ceremonies & Team Events',
  'Brand Activations & Experiential Showcases',
  'Digital Marketing & Branding',
  'Corporate Printing Solutions',
  'Creative Design & Marketing Materials',
  'Logistics & Supply Chain Management',
  'Transportation & Distribution Support',
  'Trading Support Services',
  'Human Resource, Recruitment & Workforce Outsourcing',
];

export const RequestProposalPage: React.FC<RequestProposalPageProps> = ({
  initialDivision,
}) => {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [division, setDivision] = useState<LeadDivision>(
    initialDivision || 'Integrated Multi-Division'
  );
  const [servicesSelected, setServicesSelected] = useState<string[]>([
    'Wedding & Social Events (Mehndi / Baraat / Walima)',
  ]);
  const [timeline, setTimeline] = useState<TimelineOption>('1 - 3 Months');
  const [budgetRange, setBudgetRange] = useState<BudgetRangeOption>('To Be Discussed');
  const [requirements, setRequirements] = useState('');
  const [referenceDocUrl, setReferenceDocUrl] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{ proposalId: string; leadId: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleService = (srv: string) => {
    setServicesSelected((prev) =>
      prev.includes(srv) ? prev.filter((item) => item !== srv) : [...prev, srv].slice(0, 12)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim() !== '') return;
    setErrorMsg(null);

    if (servicesSelected.length === 0) {
      setErrorMsg('Please select at least one service capability.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitProposalToFirestore({
        fullName,
        companyName,
        email,
        phone,
        division,
        servicesSelected,
        timeline,
        budgetRange,
        requirements,
        referenceDocUrl,
      });
      setReceipt(result);
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setRequirements('');
      setReferenceDocUrl('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit proposal request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-[#081123] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#E2BE5B] mb-2">
            Commercial Proposal Intake
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl text-balance mb-4">
            Request a Custom Corporate Proposal
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Outline your project scope, target timeline, and required services so our leadership team can prepare a structured commercial proposal.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {receipt ? (
          <div className="bg-white border border-emerald-200 rounded-2xl p-8 space-y-4">
            <div className="flex items-center gap-3 text-emerald-800">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              <h2 className="font-display text-2xl font-semibold">
                Proposal Request Logged
              </h2>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed">
              Your structured RFP has been stored securely and assigned to our advisory desk.
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1 font-mono-tabular">
              <div>Proposal Reference: {receipt.proposalId}</div>
              <div>CRM Lead Reference: {receipt.leadId}</div>
            </div>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="px-5 py-2.5 bg-[#081123] text-white text-xs font-semibold rounded-lg hover:bg-[#132549] cursor-pointer"
            >
              Submit Another Proposal Request
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 space-y-6"
          >
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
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
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Company / Organization *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Corporate Email *
                </label>
                <input
                  type="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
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
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Primary Service *
                </label>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value as LeadDivision)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Integrated Multi-Division">Integrated Multi-Service</option>
                  <option value="Wedding & Social Events">
                    Wedding &amp; Social Events
                  </option>
                  <option value="Corporate Events">Corporate Events</option>
                  <option value="Business Growth & Brand Solutions">
                    Digital Marketing &amp; Corporate Printing
                  </option>
                  <option value="Business Operations & Supply Chain Solutions">
                    Logistics &amp; Supply Chain Solutions
                  </option>
                  <option value="Human Capital & Workforce Solutions">
                    Human Resource &amp; Workforce Solutions
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Target Timeline *
                </label>
                <select
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value as TimelineOption)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Immediate (Within 2 Weeks)">Immediate (Within 2 Weeks)</option>
                  <option value="1 - 3 Months">1 - 3 Months</option>
                  <option value="3 - 6 Months">3 - 6 Months</option>
                  <option value="Annual Retainer">Annual Retainer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Estimated Budget Range
                </label>
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value as BudgetRangeOption)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="To Be Discussed">To Be Discussed</option>
                  <option value="PKR 250K - 750K">PKR 250K - 750K</option>
                  <option value="PKR 750K - 2M">PKR 750K - 2M</option>
                  <option value="PKR 2M - 5M">PKR 2M - 5M</option>
                  <option value="PKR 5M+ / Enterprise">PKR 5M+ / Enterprise</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-700 mb-2">
                Required Services (Select up to 12) *
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SERVICE_CHECKBOXES.map((srv) => {
                  const checked = servicesSelected.includes(srv);
                  return (
                    <label
                      key={srv}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#081123] text-white border-[#081123]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleService(srv)}
                        className="accent-[#D4AF37]"
                      />
                      <span>{srv}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Project Requirements &amp; Deliverables *
              </label>
              <textarea
                required
                minLength={10}
                maxLength={3000}
                rows={5}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Describe event headcount, campaign goals, print quantities, logistics routes, or workforce headcount..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Optional Reference Brief / RFP Link (Google Drive, PDF URL)
              </label>
              <input
                type="url"
                maxLength={400}
                value={referenceDocUrl}
                onChange={(e) => setReferenceDocUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
              />
            </div>

            {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 bg-[#D4AF37] text-[#081123] text-sm font-semibold rounded-lg hover:bg-[#E2BE5B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting Proposal Request...' : 'Submit Proposal Request'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
};
