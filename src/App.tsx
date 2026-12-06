import React, { useCallback, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/src/context/FirebaseContext';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { AIAssistantWidget } from '@/src/components/AIAssistantWidget';
import { HomePage } from '@/src/pages/HomePage';
import { AboutPage } from '@/src/pages/AboutPage';
import { ServicesPage } from '@/src/pages/ServicesPage';
import { BlogPage } from '@/src/pages/BlogPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { RequestProposalPage } from '@/src/pages/RequestProposalPage';
import { PrivacyPolicyPage, TermsPage } from '@/src/pages/LegalPages';
import { AdminDashboardPage } from '@/src/pages/AdminDashboardPage';
import {
  fetchPublicSiteSettings,
  fetchPublishedBlogs,
  fetchPublishedFaqs,
  fetchPublishedServices,
  fetchPublishedTestimonials,
} from '@/src/lib/firestoreService';
import {
  DEFAULT_BLOGS,
  DEFAULT_FAQS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '@/src/data/approvedCatalog';
import {
  BlogArticle,
  FAQItem,
  LeadDivision,
  ServiceItem,
  SiteSettingRecord,
  TestimonialItem,
} from '@/src/types/domain';

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'One Bridge Solution – Integrated Business Solutions Pakistan',
    description:
      'One Partner. Multiple Solutions. Endless Possibilities. Integrated corporate branding, event management, logistics supply chain, and HR workforce solutions in Karachi, Pakistan.',
  },
  '/about': {
    title: 'About Us | One Bridge Solution Pakistan',
    description:
      'Learn about One Bridge Solution’s mission, strategic services, and Karachi office serving organizations across Pakistan.',
  },
  '/services': {
    title: 'Services | One Bridge Solution Pakistan',
    description:
      'Explore Wedding & Social Events, Corporate Events, Digital Marketing & Corporate Printing, Logistics & Supply Chain Solutions, and Human Resource & Workforce Solutions.',
  },
  '/blog': {
    title: 'Insights & Corporate Blog | One Bridge Solution',
    description:
      'Thought leadership on corporate branding, event management, supply chain logistics, and workforce solutions in Pakistan.',
  },
  '/contact': {
    title: 'Book Free Consultation | One Bridge Solution Karachi',
    description:
      'Schedule a free corporate consultation with One Bridge Solution in Karachi or connect via WhatsApp Business.',
  },
  '/request-proposal': {
    title: 'Request Proposal | One Bridge Solution',
    description:
      'Submit your project requirements for a tailored corporate proposal across Branding, Events, Supply Chain, or HR Solutions.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | One Bridge Solution',
    description: 'Privacy and data governance standards for One Bridge Solution.',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | One Bridge Solution',
    description: 'Corporate terms and conditions for One Bridge Solution.',
  },
  '/admin': {
    title: 'Team Portal | One Bridge Solution',
    description: 'Authorized internal CRM, proposal, and CMS portal.',
  },
};

function normalizePath(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return ROUTE_META[clean] ? clean : '/';
}

const AppShell: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [prefillDivision, setPrefillDivision] = useState<LeadDivision | null>(null);

  const [siteSettings, setSiteSettings] = useState<SiteSettingRecord>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [blogs, setBlogs] = useState<BlogArticle[]>(DEFAULT_BLOGS);
  const [faqs, setFaqs] = useState<FAQItem[]>(DEFAULT_FAQS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);

  useEffect(() => {
    Promise.all([
      fetchPublicSiteSettings(),
      fetchPublishedServices(),
      fetchPublishedBlogs(),
      fetchPublishedFaqs(),
      fetchPublishedTestimonials(),
    ]).then(([settings, srvs, blgs, fq, tests]) => {
      setSiteSettings(settings);
      setServices(srvs);
      setBlogs(blgs);
      setFaqs(fq);
      setTestimonials(tests);
    });
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[currentPath] || ROUTE_META['/'];
    document.title = meta.title;
    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', meta.description);
  }, [currentPath]);

  useEffect(() => {
    const onPop = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((path: string, division?: LeadDivision) => {
    const nextPath = normalizePath(path);
    if (division) setPrefillDivision(division);
    else if (nextPath !== '/contact' && nextPath !== '/request-proposal' && nextPath !== '/services') {
      setPrefillDivision(null);
    }
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setCurrentPath(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isAdminRoute = currentPath === '/admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {!isAdminRoute && <Header currentPath={currentPath} onNavigate={navigate} />}

      <main className="flex-1">
        {currentPath === '/' && (
          <HomePage
            siteSettings={siteSettings}
            testimonials={testimonials}
            faqs={faqs}
            onNavigate={navigate}
          />
        )}
        {currentPath === '/about' && (
          <AboutPage siteSettings={siteSettings} onNavigate={navigate} />
        )}
        {currentPath === '/services' && (
          <ServicesPage
            services={services}
            initialDivision={prefillDivision}
            onNavigate={navigate}
          />
        )}
        {currentPath === '/blog' && <BlogPage blogs={blogs} onNavigate={navigate} />}
        {currentPath === '/contact' && (
          <ContactPage siteSettings={siteSettings} initialDivision={prefillDivision} />
        )}
        {currentPath === '/request-proposal' && (
          <RequestProposalPage initialDivision={prefillDivision} />
        )}
        {currentPath === '/privacy-policy' && <PrivacyPolicyPage />}
        {currentPath === '/terms-and-conditions' && <TermsPage />}
        {currentPath === '/admin' && <AdminDashboardPage onNavigate={navigate} />}
      </main>

      {!isAdminRoute && (
        <>
          <Footer
            onNavigate={navigate}
            karachiAddress={siteSettings.karachiAddress}
            contactEmail={siteSettings.contactEmail}
          />
          <AIAssistantWidget onNavigate={navigate} />
        </>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AppShell />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
