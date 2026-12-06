import React from 'react';
import { ArrowUpRight, Mail, MapPin, MessageCircle } from 'lucide-react';
import { WHATSAPP_DISPLAY, WHATSAPP_LINK } from '@/src/data/approvedCatalog';

interface FooterProps {
  onNavigate: (path: string) => void;
  karachiAddress: string;
  contactEmail: string;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  karachiAddress,
  contactEmail,
}) => {
  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="relative z-10 bg-[#081123] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.15fr_1fr_0.95fr_1.35fr] gap-10">
          <div className="lg:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/assets/aistudio/02_Primary_Logo_Transparent_for_Dark_484bab96.png"
                alt="One Bridge Solution"
                className="h-11 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
              <span className="font-display text-lg font-semibold text-white">
                One Bridge Solution
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              One Brand. Multiple Solutions. Endless Possibilities. Integrated corporate services across Pakistan.
            </p>
            <div className="pt-1">
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#D4AF37] text-[#081123] text-xs font-semibold hover:bg-[#E2BE5B] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Business: {WHATSAPP_DISPLAY}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Business Services
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleLink(e, '/services')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Wedding &amp; Social Events
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleLink(e, '/services')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Corporate Events
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleLink(e, '/services')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Digital Marketing &amp; Corporate Printing
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleLink(e, '/services')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Logistics &amp; Supply Chain Solutions
                </a>
              </li>
              <li>
                <a
                  href="/services"
                  onClick={(e) => handleLink(e, '/services')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Human Resource &amp; Workforce Solutions
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Platform &amp; Governance
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <a
                  href="/about"
                  onClick={(e) => handleLink(e, '/about')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => handleLink(e, '/blog')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Insights &amp; Blog
                </a>
              </li>
              <li>
                <a
                  href="/request-proposal"
                  onClick={(e) => handleLink(e, '/request-proposal')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Request Proposal
                </a>
              </li>
              <li>
                <a
                  href="/privacy-policy"
                  onClick={(e) => handleLink(e, '/privacy-policy')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms-and-conditions"
                  onClick={(e) => handleLink(e, '/terms-and-conditions')}
                  className="hover:text-[#E2BE5B] transition-colors"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => handleLink(e, '/admin')}
                  className="text-slate-300 hover:text-[#E2BE5B] transition-colors font-medium"
                >
                  Team Portal
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Karachi Office
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                {karachiAddress.includes('I.I. Chundrigar Road, Karachi, Pakistan.') ? (
                  <span className="leading-relaxed">
                    <span className="block">
                      {karachiAddress
                        .replace('I.I. Chundrigar Road, Karachi, Pakistan.', '')
                        .trim()}
                    </span>
                    <span className="block whitespace-nowrap text-[13px]">
                      I.I. Chundrigar Road, Karachi, Pakistan.
                    </span>
                  </span>
                ) : (
                  <span>{karachiAddress}</span>
                )}
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a href={`mailto:${contactEmail}`} className="hover:text-white transition-colors">
                  {contactEmail}
                </a>
              </li>
              <li className="text-xs text-slate-400 pt-1">
                Serving Karachi · Lahore · Islamabad · Nationwide Pakistan
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} One Bridge Solution. All rights reserved.</p>
          <p>Karachi, Pakistan · Integrated Corporate &amp; Operational Services</p>
        </div>
      </div>
    </footer>
  );
};
