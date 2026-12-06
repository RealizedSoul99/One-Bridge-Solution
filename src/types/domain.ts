export type DivisionName =
  | 'Corporate Events'
  | 'Business Growth & Brand Solutions'
  | 'Business Operations & Supply Chain Solutions'
  | 'Human Capital & Workforce Solutions'
  | 'Wedding & Social Events';

export type LeadDivision = DivisionName | 'Integrated Multi-Division';

export type StaffRole = 'Super Admin' | 'Admin' | 'Content Manager' | 'Sales Manager';

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Won'
  | 'Lost';

export type LeadSource =
  | 'Contact Form'
  | 'Consultation Booking'
  | 'Service Discovery'
  | 'AI Assistant'
  | 'Request Proposal'
  | 'WhatsApp Referral';

export type ProposalStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Drafting'
  | 'Sent'
  | 'Approved'
  | 'Declined';

export type TimelineOption =
  | 'Immediate (Within 2 Weeks)'
  | '1 - 3 Months'
  | '3 - 6 Months'
  | 'Annual Retainer';

export type BudgetRangeOption =
  | 'PKR 250K - 750K'
  | 'PKR 750K - 2M'
  | 'PKR 2M - 5M'
  | 'PKR 5M+ / Enterprise'
  | 'To Be Discussed';

export type BlogCategory =
  | 'Brand & Digital'
  | 'Corporate Events'
  | 'Supply Chain'
  | 'Workforce & HR'
  | 'Corporate Strategy';

export interface StaffUser {
  uid: string;
  name: string;
  email: string;
  role: StaffRole;
  permissions: string[];
  status: 'Active' | 'Suspended';
  createdAt?: unknown;
  lastLogin?: unknown;
}

export interface StaffInvite {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  permissions: string[];
  invitedBy: string;
  updatedAt?: unknown;
}

export interface LeadRecord {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  city: string;
  division: LeadDivision;
  serviceInterest: string;
  leadSource: LeadSource;
  requirements: string;
  status: LeadStatus;
  assignedTo: string;
  assignedUid: string;
  followUpDate: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientRecord {
  id: string;
  companyName: string;
  industry: string;
  primaryContact: string;
  email: string;
  phone: string;
  city: string;
  activeDivisions: string[];
  projectSummary: string;
  notes: string;
  status: 'Active' | 'Completed' | 'On Hold';
  assignedUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProposalRecord {
  id: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  division: LeadDivision;
  servicesSelected: string[];
  timeline: TimelineOption;
  budgetRange: BudgetRangeOption;
  requirements: string;
  referenceDocUrl: string;
  status: ProposalStatus;
  internalNotes: string;
  assignedTo: string;
  assignedUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  division: DivisionName;
  title: string;
  slug: string;
  summary: string;
  deliverables: string[];
  seoTitle: string;
  seoDescription: string;
  published: boolean;
  order: number;
  updatedAt?: unknown;
}

export interface BlogArticle {
  id: string;
  title: string;
  slug: string;
  category: BlogCategory;
  excerpt: string;
  content: string;
  author: string;
  readTime: string;
  seoTitle: string;
  seoDescription: string;
  status: 'Published' | 'Draft';
  publishedDate: string;
  updatedAt?: unknown;
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  role: string;
  organization: string;
  division: string;
  quote: string;
  outcomeMetric: string;
  published: boolean;
  updatedAt?: unknown;
}

export interface AIConversationRecord {
  id: string;
  sessionId: string;
  visitorName: string;
  visitorEmail: string;
  visitorPhone: string;
  recommendedDivision: string;
  leadStatus: 'Browsing' | 'Qualified' | 'Escalated to Team' | 'Booked Consultation';
  summary: string;
  messageCount: number;
  assignedUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AIMessageRecord {
  id: string;
  sender: 'visitor' | 'assistant';
  text: string;
  assignedUid: string;
  createdAt?: unknown;
}

export interface SiteSettingRecord {
  id: string;
  heroHeadline: string;
  heroSubheadline: string;
  missionStatement: string;
  karachiAddress: string;
  contactEmail: string;
  whatsappNumber: string;
  publicVisible: boolean;
  updatedAt?: unknown;
}

export const SUPER_ADMIN_EMAIL = 'hafeezsaima99@gmail.com';

export const LEAD_STATUS_PIPELINE: LeadStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
];

export const PROPOSAL_STATUSES: ProposalStatus[] = [
  'Submitted',
  'Under Review',
  'Drafting',
  'Sent',
  'Approved',
  'Declined',
];

export const ROLE_PERMISSION_MAP: Record<StaffRole, string[]> = {
  'Super Admin': [
    'overview:read',
    'leads:read',
    'leads:write',
    'proposals:read',
    'proposals:write',
    'clients:read',
    'clients:write',
    'content:write',
    'users:manage',
    'ai:read',
  ],
  Admin: [
    'overview:read',
    'leads:read',
    'leads:write',
    'proposals:read',
    'proposals:write',
    'clients:read',
    'clients:write',
    'content:write',
    'users:manage',
    'ai:read',
  ],
  'Sales Manager': [
    'overview:read',
    'leads:read',
    'leads:write',
    'proposals:read',
    'proposals:write',
    'clients:read',
    'clients:write',
    'ai:read',
  ],
  'Content Manager': ['overview:read', 'content:write'],
};

export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  emailPattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  slugPattern: /^[a-z0-9-]+$/,
  maxIdLength: 128,
  maxNameLength: 120,
  maxCompanyLength: 150,
  maxEmailLength: 160,
  maxPhoneLength: 32,
  maxCityLength: 80,
  maxRequirementsLength: 2000,
  maxProposalRequirementsLength: 3000,
  maxNotesLength: 2000,
} as const;
