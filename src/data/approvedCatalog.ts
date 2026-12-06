import {
  BlogArticle,
  DivisionName,
  FAQItem,
  ServiceItem,
  SiteSettingRecord,
  TestimonialItem,
} from '@/src/types/domain';

export interface DivisionDetail {
  id: string;
  code: string;
  name: DivisionName;
  shortName: string;
  detailsTitle?: string;
  categoryKicker?: string;
  ctaLabel?: string;
  tagline: string;
  description: string;
  image: string;
  imageAlt: string;
  services: {
    title: string;
    detail: string;
  }[];
  keyBenefits: string[];
  idealFor: string;
}

export const WHATSAPP_DISPLAY = '+92-314-1132693';
export const WHATSAPP_LINK =
  'https://wa.me/923141132693?text=Hello%20One%20Bridge%20Solution%2C%20I%20would%20like%20to%20discuss%20your%20business%20solutions.';

export const BUSINESS_DIVISIONS: DivisionDetail[] = [
  {
    id: 'wedding-social-events',
    code: '01',
    name: 'Wedding & Social Events',
    shortName: 'Wedding & Social Events',
    detailsTitle: 'Moments Crafted for a Lifetime',
    categoryKicker: 'Events, Experiences & Hospitality Services',
    ctaLabel: 'Plan Your Event With Us',
    tagline:
      'Moments Crafted for a Lifetime — heartfelt celebrations woven with warmth, elegance, and effortless hospitality.',
    description:
      'Some moments deserve to be felt deeply, remembered forever, and celebrated without stress. From joyful Mehndi evenings and timeless Baraat & Walima receptions to intimate family milestones, we bring warmth, personalized artistry, and heartfelt hospitality to every detail so you and your loved ones can simply live the magic together.',
    image: '/src/assets/images/service_wedding_social_events_1796328465914.jpg',
    imageAlt: 'Opulent luxury wedding and social event hall with champagne gold chandeliers and floral stage',
    services: [
      {
        title: 'Mehndi, Baraat & Walima Celebrations',
        detail: 'Heartfelt multi-day wedding storytelling crafted around your family traditions, grace, and joy.',
      },
      {
        title: 'Personalized Themes & Floral Artistry',
        detail: 'Romantic stage styling, warm candlelight ambiance, and personalized floral spaces that feel unmistakably yours.',
      },
      {
        title: 'Private Milestone & Social Gatherings',
        detail: 'Intimate anniversaries, family dinners, engagement nights, and cherished reunions filled with warmth.',
      },
      {
        title: 'Dedicated Family Support and Hospitality',
        detail: 'Attentive guest care, seamless venue coordination, and gentle behind-the-scenes stewardship so every smile shines.',
      },
    ],
    keyBenefits: [
      'Be fully present with the people you love while every detail behind the scenes unfolds effortlessly',
      'Warm, personalized styling paired with curated invitations, florals, lighting, and attentive guest hospitality',
      'Trusted care from first blessing to final farewell, honoring every family tradition with grace',
    ],
    idealFor: 'Families and couples envisioning heartfelt weddings and unforgettable social celebrations crafted with care.',
  },
  {
    id: 'corporate-events',
    code: '02',
    name: 'Corporate Events',
    shortName: 'Corporate Events',
    detailsTitle: 'Corporate Events & Experiences',
    categoryKicker: 'Events, Experiences & Hospitality Services',
    ctaLabel: 'Plan Your Event With Us',
    tagline:
      'Conferences and Seminars, Business launches, Corporate dinners, Award Ceremonies, Team Events, and Brand Activations.',
    description:
      'Professional event management solutions designed to represent your brand, engage your audience, and create impactful experiences.',
    image: '/src/assets/images/division_events_experiences_1795899933070.jpg',
    imageAlt: 'Grand corporate leadership summit and gala hall with warm golden stage lighting',
    services: [
      {
        title: 'Conferences and Seminars',
        detail: 'Executive conferences, annual industry seminars, and multi-track corporate knowledge gatherings.',
      },
      {
        title: 'Business launches',
        detail: 'Product and business launches engineered with cohesive stage production and media coordination.',
      },
      {
        title: 'Corporate dinners',
        detail: 'Executive hospitality, formal corporate dinners, and VIP protocol coordination.',
      },
      {
        title: 'Award Ceremonies',
        detail: 'Structured award ceremonies with stage direction, audio-visual production, and recipient hospitality.',
      },
      {
        title: 'Team Events',
        detail: 'Corporate offsites, annual retreats, milestone team events, and internal engagement programs.',
      },
      {
        title: 'Brand Activations',
        detail: 'High-engagement experiential booths, live audience activations, and integrated brand showcases.',
      },
    ],
    keyBenefits: [
      'Single-point accountability across staging, printing, guest logistics, and hospitality',
      'Zero-surprise execution backed by detailed run-of-show governance',
      'End-to-end corporate production crafted to represent your brand and engage audiences',
    ],
    idealFor: 'Enterprises hosting conferences, seminars, business launches, corporate dinners, award ceremonies, or brand activations.',
  },
  {
    id: 'brand-growth',
    code: '03',
    name: 'Business Growth & Brand Solutions',
    shortName: 'Digital Marketing & Corporate Printing',
    detailsTitle: 'Digital Marketing & Corporate Printing',
    tagline: 'Building authoritative market presence across digital channels and precision corporate print.',
    description:
      'Helping Pakistani and regional enterprises elevate visibility, trust, and commercial positioning through integrated digital marketing, visual identity systems, and executive-grade corporate printing.',
    image: '/src/assets/images/division_brand_growth_1795899933391.jpg',
    imageAlt: 'One Bridge Solution brand strategy studio with corporate print collateral and digital guidelines',
    services: [
      {
        title: 'Digital Marketing & Branding',
        detail: 'Brand positioning, social media stewardship, performance lead campaigns, and search visibility.',
      },
      {
        title: 'Corporate Printing Solutions',
        detail: 'Executive stationery, annual reports, packaging, offset & digital print runs with strict quality control.',
      },
      {
        title: 'Creative Design Systems',
        detail: 'Corporate profiles, investor pitch decks, visual guidelines, and retail brand assets.',
      },
      {
        title: 'Marketing Materials & Merchandising',
        detail: 'Trade show collateral, branded corporate gifting kits, and point-of-sale displays.',
      },
    ],
    keyBenefits: [
      'Unified brand consistency across digital touchpoints and physical print collateral',
      'Reliable Karachi-based print production with enterprise-grade finishing and turnaround',
      'Measurable campaign execution tailored to Pakistani B2B and consumer audiences',
    ],
    idealFor: 'Organizations launching new market initiatives, rebranding, or consolidating agency & print vendors.',
  },
  {
    id: 'supply-chain',
    code: '04',
    name: 'Business Operations & Supply Chain Solutions',
    shortName: 'Logistics & Supply Chain Solutions',
    detailsTitle: 'Logistics & Supply Chain Solutions',
    tagline: 'Dependable nationwide logistics, distribution coordination, and commercial trading support.',
    description:
      'Strengthening operational continuity for growing enterprises through structured logistics planning, dependable freight transportation, distribution support, and commercial trading facilitation.',
    image: '/src/assets/images/division_supply_chain_1795899934235.jpg',
    imageAlt: 'Modern logistics and supply chain distribution hub at golden hour',
    services: [
      {
        title: 'Logistics Solutions',
        detail: 'End-to-end cargo coordination, port-to-warehouse movement, and scheduled commercial dispatches.',
      },
      {
        title: 'Supply Chain Management',
        detail: 'Inventory flow alignment, vendor coordination, and bottleneck reduction across regional corridors.',
      },
      {
        title: 'Transportation & Distribution Support',
        detail: 'Dedicated fleet scheduling and multi-city distribution across Karachi, Lahore, and Islamabad.',
      },
      {
        title: 'Trading Support Services',
        detail: 'Procurement facilitation, commercial documentation support, and B2B sourcing coordination.',
      },
    ],
    keyBenefits: [
      'Reduced operational friction across Pakistan’s primary commercial hubs',
      'Transparent dispatch tracking and disciplined delivery SLA adherence',
      'Seamless integration with corporate procurement and event equipment logistics',
    ],
    idealFor: 'Manufacturers, distributors, and multi-site corporates optimizing movement from Karachi ports inland.',
  },
  {
    id: 'workforce-hr',
    code: '05',
    name: 'Human Capital & Workforce Solutions',
    shortName: 'Human Resource & Workforce Solutions',
    detailsTitle: 'Human Resource & Workforce Solutions',
    tagline: 'Compliant recruitment, third-party workforce management, and scalable staffing support.',
    description:
      'Empowering organizations with vetted talent, compliant third-party workforce administration, and structured HR support so leadership teams can focus purely on core growth.',
    image: '/src/assets/images/division_workforce_hr_1795899934033.jpg',
    imageAlt: 'Pakistani corporate HR and executive leadership team collaborating in modern boardroom',
    services: [
      {
        title: 'Human Resource Solutions',
        detail: 'HR policy structuring, onboarding frameworks, performance systems, and employee relations.',
      },
      {
        title: 'Workforce Outsourcing',
        detail: 'Managed operational, administrative, and field teams deployed under clear governance.',
      },
      {
        title: 'Recruitment & Staffing Support',
        detail: 'Targeted candidate sourcing, screening, and executive/specialist placement across Pakistan.',
      },
      {
        title: 'Third-Party Workforce Management',
        detail: 'Attendance oversight, payroll coordination, statutory compliance, and retention support.',
      },
    ],
    keyBenefits: [
      'Faster deployment of vetted corporate, commercial, and operational personnel',
      'Structured compliance and third-party administrative oversight reducing internal HR burden',
      'Flexible workforce scaling aligned with seasonal projects or nationwide expansion',
    ],
    idealFor: 'Growing enterprises scaling regional operations, field teams, or specialized project departments.',
  },
];

export function getDivisionDisplayName(division: string): string {
  switch (division) {
    case 'Wedding & Social Events':
      return 'Wedding & Social Events';
    case 'Corporate Events':
      return 'Corporate Events';
    case 'Business Growth & Brand Solutions':
      return 'Digital Marketing & Corporate Printing';
    case 'Business Operations & Supply Chain Solutions':
      return 'Logistics & Supply Chain Solutions';
    case 'Human Capital & Workforce Solutions':
      return 'Human Resource & Workforce Solutions';
    case 'Integrated Multi-Division':
      return 'Integrated Multi-Service';
    default:
      return division;
  }
}

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-wedding-management',
    division: 'Wedding & Social Events',
    title: 'Moments Crafted for a Lifetime — Wedding & Social Events',
    slug: 'wedding-social-events-coordination',
    summary: 'From intimate celebrations to grand wedding festivities, we manage every detail — planning, décor, coordination, and execution — so you can enjoy every precious moment.',
    deliverables: ['Mehndi, Baraat & Walima Celebrations', 'Personalized Themes & Floral Artistry', 'Private Milestone Gatherings', 'Dedicated Family Support and Hospitality'],
    seoTitle: 'Wedding & Social Events Pakistan | One Bridge Solution',
    seoDescription: 'Heartfelt wedding planning for Mehndi, Baraat, and Walima plus social events with full coordination in Karachi.',
    published: true,
    order: 1,
  },
  {
    id: 'srv-corporate-events',
    division: 'Corporate Events',
    title: 'Corporate Events & Experiences',
    slug: 'corporate-events-experiences',
    summary: 'Professional event management solutions designed to represent your brand, engage your audience, and create impactful experiences.',
    deliverables: ['Conferences and Seminars', 'Business launches', 'Corporate dinners', 'Award Ceremonies', 'Team Events', 'Brand Activations'],
    seoTitle: 'Corporate Events Management Karachi | One Bridge Solution',
    seoDescription: 'Professional corporate conferences, seminars, business launches, corporate dinners, award ceremonies, team events, and brand activations in Pakistan.',
    published: true,
    order: 2,
  },
  {
    id: 'srv-digital-branding',
    division: 'Business Growth & Brand Solutions',
    title: 'Digital Marketing & Corporate Branding',
    slug: 'digital-marketing-corporate-branding',
    summary: 'Strategic brand positioning, social media management, SEO, and lead-generation campaigns built for enterprise credibility.',
    deliverables: ['Brand Identity Guidelines', 'Performance Ad Management', 'LinkedIn & Search Growth', 'Monthly Analytics Reporting'],
    seoTitle: 'Digital Marketing & Branding Services Pakistan | One Bridge Solution',
    seoDescription: 'Enterprise digital marketing, brand identity, and growth campaigns in Karachi, Pakistan.',
    published: true,
    order: 3,
  },
  {
    id: 'srv-corporate-printing',
    division: 'Business Growth & Brand Solutions',
    title: 'Corporate Printing & Creative Materials',
    slug: 'corporate-printing-creative-materials',
    summary: 'High-precision corporate stationery, annual reports, packaging, and branded marketing collateral delivered on schedule.',
    deliverables: ['Executive Stationery & Profiles', 'Packaging & Custom Boxes', 'Event Backdrop & Signage Print', 'Corporate Gifting Kits'],
    seoTitle: 'Corporate Printing Solutions Karachi | One Bridge Solution',
    seoDescription: 'Premium corporate printing, packaging, and branded materials across Pakistan.',
    published: true,
    order: 4,
  },
  {
    id: 'srv-logistics-supply',
    division: 'Business Operations & Supply Chain Solutions',
    title: 'Logistics, Transportation & Supply Chain Support',
    slug: 'logistics-transportation-supply-chain',
    summary: 'Coordinated freight movement, distribution scheduling, and trading support services connecting Karachi hubs with nationwide markets.',
    deliverables: ['Route & Fleet Coordination', 'Supply Chain Optimization', 'Distribution Scheduling', 'Trading Documentation Support'],
    seoTitle: 'Logistics & Supply Chain Solutions Karachi | One Bridge Solution',
    seoDescription: 'Reliable transportation, distribution, and supply chain management services in Pakistan.',
    published: true,
    order: 5,
  },
  {
    id: 'srv-workforce-hr',
    division: 'Human Capital & Workforce Solutions',
    title: 'HR Advisory, Recruitment & Third-Party Workforce',
    slug: 'hr-advisory-recruitment-workforce',
    summary: 'Comprehensive talent acquisition, workforce outsourcing, and compliant third-party manpower management across Pakistan.',
    deliverables: ['Talent Sourcing & Screening', 'Third-Party Staff Onboarding', 'Payroll & Compliance Coordination', 'Workforce Performance Oversight'],
    seoTitle: 'HR & Workforce Outsourcing Pakistan | One Bridge Solution',
    seoDescription: 'Recruitment, staffing support, and third-party workforce management in Karachi and nationwide.',
    published: true,
    order: 6,
  },
];

export const DEFAULT_BLOGS: BlogArticle[] = [
  {
    id: 'blog-integrated-partner-advantage',
    title: 'Why Pakistani Enterprises Are Consolidating Fragmented Vendors Under One Strategic Partner',
    slug: 'consolidating-fragmented-vendors-pakistan',
    category: 'Corporate Strategy',
    excerpt: 'Managing separate agencies for branding, corporate events, printing, logistics, and staffing creates costly coordination gaps. Here is how integrated execution changes outcomes.',
    content:
      'Rapidly scaling organizations in Karachi, Lahore, and Islamabad frequently encounter a hidden operational tax: vendor fragmentation. When a product launch requires one agency for digital marketing, a second printer for packaging, a third logistics partner for regional distribution, and a fourth agency for activation staff, leadership spends more time reconciling timelines than driving strategy.\n\nOne Bridge Solution was architected to eliminate those friction points. By housing Wedding & Social Events, Corporate Events, Digital Marketing & Corporate Printing, Logistics & Supply Chain Solutions, and Human Resource & Workforce Solutions within one accountable leadership framework, clients gain a single point of governance.\n\nWhether preparing for an annual national sales summit or scaling a multi-city distribution rollout, integrated execution compresses lead times, safeguards brand consistency, and protects operational budgets.',
    author: 'One Bridge Strategy Desk',
    readTime: '4 min read',
    seoTitle: 'Consolidating Business Vendors in Pakistan | One Bridge Solution',
    seoDescription: 'Learn why leading Pakistani corporates choose an integrated partner for branding, events, logistics, and HR.',
    status: 'Published',
    publishedDate: 'November 2026',
  },
  {
    id: 'blog-karachi-supply-chain-resilience',
    title: 'Building Agile Distribution & Trading Workflows From Karachi Port to Upcountry Hubs',
    slug: 'agile-distribution-karachi-to-upcountry',
    category: 'Supply Chain',
    excerpt: 'Practical operational levers for reducing transit delays, tightening vendor handoffs, and maintaining distribution reliability across Pakistan’s commercial corridors.',
    content:
      'As Pakistan’s maritime and commercial gateway, Karachi sets the tempo for national supply chains. Yet port-to-warehouse handoffs and inter-city dispatch schedules often suffer from disconnected vendor communication.\n\nEffective supply chain support relies on three pillars: predictable fleet scheduling, proactive documentation readiness in trading operations, and real-time exception escalation. At One Bridge Solution, our Business Operations & Supply Chain service aligns transportation support with commercial procurement timelines so inventory reaches regional markets cleanly and on schedule.',
    author: 'Operations Advisory Team',
    readTime: '5 min read',
    seoTitle: 'Supply Chain Resilience in Karachi | One Bridge Solution',
    seoDescription: 'How structured logistics and distribution support improve supply chain reliability across Pakistan.',
    status: 'Published',
    publishedDate: 'November 2026',
  },
  {
    id: 'blog-corporate-summit-playbook',
    title: 'Executive Event Architecture: Designing High-Impact Conferences & Product Launches',
    slug: 'executive-event-architecture-product-launches',
    category: 'Corporate Events',
    excerpt: 'How cohesive stage design, printed delegate kits, and disciplined run-of-show governance transform corporate gatherings into measurable brand equity.',
    content:
      'A corporate summit or product launch is one of the highest-leverage moments in a company’s annual calendar. Every detail—from digital invitations and embossed delegate folders to stage acoustics and hospitality—communicates organizational caliber.\n\nBecause One Bridge Solution connects Corporate Events directly with our Corporate Printing and Workforce teams, every printed badge, stage backdrop, and trained host operates under one unified production plan.',
    author: 'Corporate Events Service Desk',
    readTime: '4 min read',
    seoTitle: 'Corporate Summit & Product Launch Planning Pakistan | One Bridge Solution',
    seoDescription: 'Best practices for designing executive conferences, brand activations, and product launches in Pakistan.',
    status: 'Published',
    publishedDate: 'October 2026',
  },
];

export const DEFAULT_FAQS: FAQItem[] = [
  {
    id: 'faq-integrated-model',
    category: 'General',
    question: 'Can we engage One Bridge Solution for a single service, or do we need multiple services?',
    answer:
      'You can engage us for a single focused requirement—such as wedding & social events, corporate events, digital marketing & corporate printing, logistics & supply chain solutions, or human resource & workforce solutions—or combine multiple services under one integrated retainer.',
    order: 1,
    published: true,
  },
  {
    id: 'faq-geographic-coverage',
    category: 'Coverage',
    question: 'Which cities in Pakistan do you serve?',
    answer:
      'Our primary office and operational command are in Karachi, with active delivery capabilities across Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, and major commercial corridors nationwide.',
    order: 2,
    published: true,
  },
  {
    id: 'faq-proposal-turnaround',
    category: 'Proposals',
    question: 'How quickly do we receive a response after submitting a Request Proposal or Consultation?',
    answer:
      'Our advisory desk reviews every enquiry and proposal brief promptly, scheduling an initial discovery call within one business day to clarify scope, timelines, and deliverables.',
    order: 3,
    published: true,
  },
  {
    id: 'faq-workforce-compliance',
    category: 'Workforce & HR',
    question: 'How does your Third-Party Workforce Management ensure operational reliability?',
    answer:
      'We manage structured candidate vetting, onboarding documentation, attendance tracking, and ongoing HR supervision so your organization gains dependable personnel without administrative overhead.',
    order: 4,
    published: true,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-4',
    clientName: 'Bilal & Ayesha Mansoor',
    role: 'Family Hosts',
    organization: 'Private Wedding Celebrations (Karachi)',
    division: 'Wedding & Social Events',
    quote:
      'From our Mehndi courtyard décor and personalized floral stage to warm guest coordination across the Baraat and Walima, every moment unfolded seamlessly so our family could truly celebrate together.',
    outcomeMetric: '3-day wedding series hosted seamlessly for 650+ guests',
    published: true,
  },
  {
    id: 'test-2',
    clientName: 'Sana Siddiqui',
    role: 'Head of Brand & Communications',
    organization: 'Nexus Financial Services Pakistan',
    division: 'Corporate Events',
    quote:
      'From stage engineering and executive print kits to guest hospitality, their corporate events team delivered our 400-delegate Karachi summit with calm, precision execution.',
    outcomeMetric: '400+ executive delegates hosted with zero schedule drift',
    published: true,
  },
  {
    id: 'test-5',
    clientName: 'Farhan Alvi',
    role: 'Marketing Director',
    organization: 'Vanguard Consumer Electronics Pakistan',
    division: 'Business Growth & Brand Solutions',
    quote:
      'Connecting our digital performance campaigns with corporate printing and packaging production eliminated vendor handoffs and gave our national product rollout a cohesive visual identity.',
    outcomeMetric: '+115% qualified retail partner enquiries in 4 months',
    published: true,
  },
  {
    id: 'test-1',
    clientName: 'Tariq Mahmood',
    role: 'Director of Operations',
    organization: 'Crescent Industrial Trading (Karachi)',
    division: 'Business Operations & Supply Chain Solutions',
    quote:
      'Consolidating our regional distribution coordination and supply chain scheduling under One Bridge Solution eliminated recurring dispatch delays and simplified vendor accountability.',
    outcomeMetric: '32% faster inter-city dispatch turnaround across 3 hubs',
    published: true,
  },
  {
    id: 'test-3',
    clientName: 'Kamran Qureshi',
    role: 'VP Human Resources',
    organization: 'Meridian Consumer Distribution',
    division: 'Human Capital & Workforce Solutions',
    quote:
      'Their third-party workforce management and recruitment pipeline enabled us to staff two new regional branches within three weeks while maintaining strict compliance.',
    outcomeMetric: '45 vetted specialists onboarded in 21 days',
    published: true,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingRecord = {
  id: 'corporate',
  heroHeadline: 'One Partner. Multiple Solutions. Endless Possibilities.',
  heroSubheadline:
    'Pakistan’s integrated corporate partner unifying Wedding & Social Events, Corporate Events, Digital Marketing & Corporate Printing, Logistics & Supply Chain Solutions, and Human Resource & Workforce Solutions under a single standard of excellence.',
  missionStatement:
    'To become the most trusted strategic partner for organizations across Pakistan by delivering innovative solutions, professional services, and operational excellence under one roof.',
  karachiAddress: 'Office Number 105, First Floor, Landmark Plaza, I.I. Chundrigar Road, Karachi, Pakistan.',
  contactEmail: 'onebridgesolutions365@gmail.com',
  whatsappNumber: '+92-314-1132693',
  publicVisible: true,
};
