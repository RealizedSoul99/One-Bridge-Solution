import React, { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { submitLeadToFirestore } from '@/src/lib/firestoreService';
import { WHATSAPP_DISPLAY, WHATSAPP_LINK } from '@/src/data/approvedCatalog';
import { LeadDivision, SiteSettingRecord } from '@/src/types/domain';

interface ContactPageProps {
  siteSettings: SiteSettingRecord;
  initialDivision?: LeadDivision | null;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  siteSettings,
  initialDivision,
}) => {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Karachi');
  const [division, setDivision] = useState<LeadDivision>(
    initialDivision || 'Integrated Multi-Division'
  );
  const [requirements, setRequirements] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim() !== '') return;
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const leadId = await submitLeadToFirestore({
        fullName,
        companyName,
        email,
        phone,
        city,
        division,
        serviceInterest: `Free Consultation (${division})`,
        leadSource: 'Consultation Booking',
        requirements,
      });
      setConfirmationId(leadId);
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setRequirements('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC]">
      <section className="bg-[#081123] text-white py-16 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-medium text-[#E2BE5B] mb-2">
            Contact &amp; Free Consultation
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight max-w-3xl text-balance mb-4">
            Schedule a Free Advisory Consultation
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Connect with our Karachi office to discuss branding, printing, corporate or social events, logistics, or workforce requirements.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#081123]">
              Direct Channels
            </h2>

            <div className="space-y-4 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#B68D1A] shrink-0 mt-1" />
                <div>
                  <div className="font-medium text-[#081123]">Karachi Office</div>
                  {siteSettings.karachiAddress.includes('I.I. Chundrigar Road, Karachi, Pakistan.') ? (
                    <div className="text-slate-600 leading-relaxed">
                      <span className="block">
                        {siteSettings.karachiAddress
                          .replace('I.I. Chundrigar Road, Karachi, Pakistan.', '')
                          .trim()}
                      </span>
                      <span className="block whitespace-nowrap">
                        I.I. Chundrigar Road, Karachi, Pakistan.
                      </span>
                    </div>
                  ) : (
                    <div className="text-slate-600">{siteSettings.karachiAddress}</div>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#B68D1A] shrink-0 mt-1" />
                <div>
                  <div className="font-medium text-[#081123]">WhatsApp Business</div>
                  <div className="text-slate-600">{WHATSAPP_DISPLAY}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#B68D1A] shrink-0 mt-1" />
                <div>
                  <div className="font-medium text-[#081123]">Corporate Advisory Email</div>
                  <a
                    href={`mailto:${siteSettings.contactEmail}`}
                    className="text-slate-600 hover:text-[#081123] underline-offset-2 hover:underline transition-colors"
                  >
                    {siteSettings.contactEmail}
                  </a>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#081123] text-white text-sm font-semibold rounded-lg hover:bg-[#132549] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#E2BE5B]" />
                <span>Chat on WhatsApp Business</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold text-[#081123] mb-1">
            Book a Free Consultation
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            All enquiries are securely logged into our CRM pipeline for prompt review.
          </p>

          {confirmationId ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 space-y-3">
              <h3 className="font-display text-base font-semibold text-emerald-900">
                Consultation Request Received
              </h3>
              <p className="text-sm text-emerald-800">
                Reference ID: <span className="font-mono-tabular font-semibold">{confirmationId}</span>. Our advisory lead will reach out within one business day.
              </p>
              <button
                type="button"
                onClick={() => setConfirmationId(null)}
                className="text-xs font-semibold text-emerald-900 underline cursor-pointer"
              >
                Send another message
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
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Organization / Company
                  </label>
                  <input
                    type="text"
                    maxLength={150}
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Organization name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.pk"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Phone / WhatsApp Number *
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Service of Interest *
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value as LeadDivision)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="Integrated Multi-Division">Integrated Multi-Service</option>
                    <option value="Wedding & Social Events">Wedding &amp; Social Events</option>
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
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Consultation Topic &amp; Requirements *
                </label>
                <textarea
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={4}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Share your goals, preferred dates, or operational scope..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300"
                />
              </div>

              {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 bg-[#D4AF37] text-[#081123] text-sm font-semibold rounded-lg hover:bg-[#E2BE5B] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Booking...' : 'Book Free Consultation'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
