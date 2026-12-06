import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  clampText,
  db,
  emailToInviteId,
  generateSafeId,
  handleFirestoreError,
  isValidEmailFormat,
  isValidSafeSlug,
} from '@/src/lib/firebase';
import {
  AIConversationRecord,
  AIMessageRecord,
  BLUEPRINT_LIMITS,
  BlogArticle,
  BudgetRangeOption,
  ClientRecord,
  FAQItem,
  LeadDivision,
  LeadRecord,
  LeadSource,
  LeadStatus,
  ProposalRecord,
  ProposalStatus,
  ROLE_PERMISSION_MAP,
  ServiceItem,
  SiteSettingRecord,
  StaffInvite,
  StaffRole,
  StaffUser,
  TestimonialItem,
  TimelineOption,
} from '@/src/types/domain';
import {
  DEFAULT_BLOGS,
  DEFAULT_FAQS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '@/src/data/approvedCatalog';

// --- PUBLIC READERS ---

export async function fetchPublishedServices(): Promise<ServiceItem[]> {
  try {
    const q = query(collection(db, 'services'), where('published', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SERVICES;
    const orderOverride: Record<string, number> = {
      'srv-wedding-management': 1,
      'srv-corporate-events': 2,
      'srv-digital-branding': 3,
      'srv-corporate-printing': 4,
      'srv-logistics-supply': 5,
      'srv-workforce-hr': 6,
    };
    return snap.docs
      .map((d) => {
        const item = d.data() as ServiceItem;
        const nextOrder = orderOverride[item.id] ?? item.order ?? 99;
        if (item.id === 'srv-wedding-management' || item.title === 'Bespoke Wedding & Theme Event Coordination') {
          return {
            ...item,
            division: 'Wedding & Social Events' as const,
            title: 'Moments Crafted for a Lifetime — Wedding & Social Events',
            slug: 'wedding-social-events-coordination',
            summary:
              'From intimate celebrations to grand wedding festivities, we manage every detail — planning, décor, coordination, and execution — so you can enjoy every precious moment.',
            deliverables: Array.isArray(item.deliverables)
              ? item.deliverables.map((d) =>
                  d.replace(
                    /Dedicated Family Concierge\s*(&|and)\s*Hospitality/gi,
                    'Dedicated Family Support and Hospitality'
                  )
                )
              : item.deliverables,
            order: nextOrder,
          };
        }
        if (item.id === 'srv-corporate-events' || String(item.division) === 'Business Experiences & Event Solutions') {
          return {
            ...item,
            division: 'Corporate Events' as const,
            title: 'Corporate Events & Experiences',
            slug: 'corporate-events-experiences',
            summary:
              'Professional event management solutions designed to represent your brand, engage your audience, and create impactful experiences.',
            deliverables: [
              'Conferences and Seminars',
              'Business launches',
              'Corporate dinners',
              'Award Ceremonies',
              'Team Events',
              'Brand Activations',
            ],
            order: nextOrder,
          };
        }
        return { ...item, order: nextOrder };
      })
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function fetchPublishedBlogs(): Promise<BlogArticle[]> {
  try {
    const q = query(collection(db, 'blogs'), where('status', '==', 'Published'));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_BLOGS;
    return snap.docs.map((d) => {
      const item = d.data() as BlogArticle;
      return {
        ...item,
        author:
          item.author === 'Experiences & Events Division'
            ? 'Experiences & Events Service Desk'
            : item.author,
        content: item.content
          .replace(
            'Business Operations & Supply Chain division',
            'Business Operations & Supply Chain service'
          )
          .replace(
            /Human Capital & Workforce Solutions/gi,
            'Human Resource & Workforce Solutions'
          ),
      };
    });
  } catch {
    return DEFAULT_BLOGS;
  }
}

export async function fetchPublishedFaqs(): Promise<FAQItem[]> {
  try {
    const q = query(collection(db, 'faqs'), where('published', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_FAQS;
    return snap.docs
      .map((d) => {
        const item = d.data() as FAQItem;
        return {
          ...item,
          question: item.question.replace(/multiple divisions\?/gi, 'multiple services?'),
          answer: item.answer
            .replace(/multiple divisions\b/gi, 'multiple services')
            .replace(/Our headquarters\b/gi, 'Our primary office')
            .replace(/\bheadquarters\b/gi, 'office')
            .replace(/Human Capital & Workforce Solutions/gi, 'Human Resource & Workforce Solutions'),
        };
      })
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  } catch {
    return DEFAULT_FAQS;
  }
}

export async function fetchPublishedTestimonials(): Promise<TestimonialItem[]> {
  try {
    const q = query(collection(db, 'testimonials'), where('published', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_TESTIMONIALS;
    const remoteItems = snap.docs.map((d) => {
      const item = d.data() as TestimonialItem;
      return {
        ...item,
        division:
          String(item.division) === 'Business Experiences & Event Solutions'
            ? ('Corporate Events' as const)
            : item.division,
      };
    });
    const existingIds = new Set(remoteItems.map((t) => t.id));
    const missingDefaults = DEFAULT_TESTIMONIALS.filter((t) => !existingIds.has(t.id));
    return [...remoteItems, ...missingDefaults];
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}

export async function fetchPublicSiteSettings(): Promise<SiteSettingRecord> {
  try {
    const q = query(collection(db, 'site_settings'), where('publicVisible', '==', true));
    const snap = await getDocs(q);
    if (snap.empty) return DEFAULT_SITE_SETTINGS;
    const record = snap.docs[0].data() as SiteSettingRecord;
    const isLegacyAddress =
      !record.karachiAddress ||
      record.karachiAddress.includes('Clifton') ||
      record.karachiAddress.includes('Shahrah-e-Faisal') ||
      record.karachiAddress.includes('Corporate Advisory Center') ||
      record.karachiAddress.includes('Chudrigarh') ||
      record.karachiAddress.includes('Office No.105');
    const isLegacyEmail =
      !record.contactEmail ||
      record.contactEmail.trim().toLowerCase() === 'advisory@onebridgesolution.pk';
    const isLegacyHeadline =
      !record.heroHeadline ||
      record.heroHeadline.trim() === 'One Brand. Multiple Solutions. Endless Possibilities.' ||
      record.heroHeadline.trim() === 'Professional Solutions for Modern Businesses';
    const isLegacySubheadline =
      !record.heroSubheadline ||
      record.heroSubheadline.includes('Event Experiences, Supply Chain Logistics') ||
      record.heroSubheadline.includes('unifying Corporate Events, Brand Growth');
    return {
      ...DEFAULT_SITE_SETTINGS,
      ...record,
      heroHeadline: isLegacyHeadline
        ? DEFAULT_SITE_SETTINGS.heroHeadline
        : record.heroHeadline,
      heroSubheadline: (isLegacySubheadline
        ? DEFAULT_SITE_SETTINGS.heroSubheadline
        : record.heroSubheadline
      ).replace(/Human Capital & Workforce Solutions/gi, 'Human Resource & Workforce Solutions'),
      karachiAddress: isLegacyAddress
        ? DEFAULT_SITE_SETTINGS.karachiAddress
        : record.karachiAddress,
      contactEmail: isLegacyEmail
        ? DEFAULT_SITE_SETTINGS.contactEmail
        : record.contactEmail,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

// --- PUBLIC FORM SUBMISSIONS ---

export interface LeadSubmissionInput {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  city: string;
  division: LeadDivision;
  serviceInterest: string;
  leadSource: LeadSource;
  requirements: string;
}

export async function submitLeadToFirestore(input: LeadSubmissionInput): Promise<string> {
  const id = generateSafeId('lead');
  if (!isValidEmailFormat(input.email)) {
    throw new Error('Please provide a valid email address.');
  }
  const fullName = clampText(input.fullName, BLUEPRINT_LIMITS.maxNameLength);
  const phone = clampText(input.phone, BLUEPRINT_LIMITS.maxPhoneLength);
  const requirements = clampText(input.requirements, BLUEPRINT_LIMITS.maxRequirementsLength);

  if (fullName.length < 2 || phone.length < 6 || requirements.length < 5) {
    throw new Error('Please complete your name, phone number, and project requirements.');
  }

  const payload: LeadRecord = {
    id,
    fullName,
    companyName: clampText(input.companyName || 'Individual / Direct', BLUEPRINT_LIMITS.maxCompanyLength),
    email: clampText(input.email.toLowerCase(), BLUEPRINT_LIMITS.maxEmailLength),
    phone,
    city: clampText(input.city || 'Karachi', BLUEPRINT_LIMITS.maxCityLength),
    division: input.division,
    serviceInterest: clampText(input.serviceInterest || input.division, 140),
    leadSource: input.leadSource,
    requirements,
    status: 'New',
    assignedTo: 'Unassigned',
    assignedUid: '',
    followUpDate: '',
    notes: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'leads', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `leads/${id}`);
  }
}

export interface ProposalSubmissionInput {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  division: LeadDivision;
  servicesSelected: string[];
  timeline: TimelineOption;
  budgetRange: BudgetRangeOption;
  requirements: string;
  referenceDocUrl?: string;
}

export async function submitProposalToFirestore(input: ProposalSubmissionInput): Promise<{
  proposalId: string;
  leadId: string;
}> {
  if (!isValidEmailFormat(input.email)) {
    throw new Error('Please provide a valid corporate email address.');
  }
  const fullName = clampText(input.fullName, BLUEPRINT_LIMITS.maxNameLength);
  const companyName = clampText(input.companyName, BLUEPRINT_LIMITS.maxCompanyLength);
  const phone = clampText(input.phone, BLUEPRINT_LIMITS.maxPhoneLength);
  const requirements = clampText(input.requirements, BLUEPRINT_LIMITS.maxProposalRequirementsLength);
  const servicesSelected = input.servicesSelected
    .map((s) => clampText(s, 100))
    .filter(Boolean)
    .slice(0, 12);

  if (
    fullName.length < 2 ||
    companyName.length < 2 ||
    phone.length < 6 ||
    requirements.length < 10 ||
    servicesSelected.length < 1
  ) {
    throw new Error('Please complete all required fields and select at least one service.');
  }

  const proposalId = generateSafeId('prop');
  const proposalPayload: ProposalRecord = {
    id: proposalId,
    fullName,
    companyName,
    email: clampText(input.email.toLowerCase(), BLUEPRINT_LIMITS.maxEmailLength),
    phone,
    division: input.division,
    servicesSelected,
    timeline: input.timeline,
    budgetRange: input.budgetRange,
    requirements,
    referenceDocUrl: clampText(input.referenceDocUrl || '', 400),
    status: 'Submitted',
    internalNotes: '',
    assignedTo: 'Unassigned',
    assignedUid: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'proposals', proposalId), proposalPayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `proposals/${proposalId}`);
  }

  // Also create a synchronized CRM Lead record for unified pipeline tracking
  const leadId = await submitLeadToFirestore({
    fullName,
    companyName,
    email: input.email,
    phone,
    city: 'Pakistan',
    division: input.division,
    serviceInterest: servicesSelected.join(', ').slice(0, 140),
    leadSource: 'Request Proposal',
    requirements: `Proposal ${proposalId} (${input.timeline} · ${input.budgetRange}): ${requirements}`.slice(
      0,
      BLUEPRINT_LIMITS.maxRequirementsLength
    ),
  });

  return { proposalId, leadId };
}

// --- AI ASSISTANT PERSISTENCE ---

export async function ensureAIConversation(
  conversationId: string,
  recommendedDivision: string
): Promise<void> {
  const payload: AIConversationRecord = {
    id: conversationId,
    sessionId: conversationId,
    visitorName: '',
    visitorEmail: '',
    visitorPhone: '',
    recommendedDivision: clampText(recommendedDivision, 120),
    leadStatus: 'Browsing',
    summary: 'Website visitor initiated AI assistant session.',
    messageCount: 0,
    assignedUid: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'ai_conversations', conversationId), payload, { merge: false });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `ai_conversations/${conversationId}`);
  }
}

export async function appendAIMessage(
  conversationId: string,
  sender: 'visitor' | 'assistant',
  text: string
): Promise<void> {
  const msgId = generateSafeId('msg');
  const payload: AIMessageRecord = {
    id: msgId,
    sender,
    text: clampText(text, 2000),
    assignedUid: '',
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'ai_conversations', conversationId, 'messages', msgId), payload);
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.CREATE,
      `ai_conversations/${conversationId}/messages/${msgId}`
    );
  }
}

export async function updateAIConversationMeta(
  conversationId: string,
  updates: Partial<
    Pick<
      AIConversationRecord,
      'visitorName' | 'visitorEmail' | 'visitorPhone' | 'recommendedDivision' | 'leadStatus' | 'summary' | 'messageCount'
    >
  >
): Promise<void> {
  try {
    await updateDoc(doc(db, 'ai_conversations', conversationId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `ai_conversations/${conversationId}`);
  }
}

// --- ADMIN CRM & CMS OPERATIONS ---

export async function fetchAllLeads(uid: string, isSuperAdmin: boolean): Promise<LeadRecord[]> {
  try {
    const q = isSuperAdmin
      ? query(collection(db, 'leads'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'leads'), where('assignedUid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LeadRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leads');
  }
}

export async function updateLeadRecord(
  leadId: string,
  updates: Partial<Pick<LeadRecord, 'status' | 'notes' | 'assignedTo' | 'assignedUid' | 'followUpDate'>>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'leads', leadId), {
      ...(updates.status ? { status: updates.status } : {}),
      ...(updates.notes !== undefined ? { notes: clampText(updates.notes, 2000) } : {}),
      ...(updates.assignedTo !== undefined ? { assignedTo: clampText(updates.assignedTo, 120) } : {}),
      ...(updates.assignedUid !== undefined ? { assignedUid: clampText(updates.assignedUid, 128) } : {}),
      ...(updates.followUpDate !== undefined ? { followUpDate: clampText(updates.followUpDate, 40) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `leads/${leadId}`);
  }
}

export async function deleteLeadRecord(leadId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', leadId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `leads/${leadId}`);
  }
}

export async function fetchAllProposals(uid: string, isSuperAdmin: boolean): Promise<ProposalRecord[]> {
  try {
    const q = isSuperAdmin
      ? query(collection(db, 'proposals'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'proposals'), where('assignedUid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ProposalRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'proposals');
  }
}

export async function updateProposalRecord(
  proposalId: string,
  updates: {
    status?: ProposalStatus;
    internalNotes?: string;
    assignedTo?: string;
    assignedUid?: string;
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'proposals', proposalId), {
      ...(updates.status ? { status: updates.status } : {}),
      ...(updates.internalNotes !== undefined ? { internalNotes: clampText(updates.internalNotes, 2000) } : {}),
      ...(updates.assignedTo !== undefined ? { assignedTo: clampText(updates.assignedTo, 120) } : {}),
      ...(updates.assignedUid !== undefined ? { assignedUid: clampText(updates.assignedUid, 128) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `proposals/${proposalId}`);
  }
}

export async function fetchAllClients(uid: string, isSuperAdmin: boolean): Promise<ClientRecord[]> {
  try {
    const q = isSuperAdmin
      ? query(collection(db, 'clients'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'clients'), where('assignedUid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ClientRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'clients');
  }
}

export async function createClientRecord(
  input: Omit<ClientRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = generateSafeId('client');
  const payload: ClientRecord = {
    id,
    companyName: clampText(input.companyName, 150),
    industry: clampText(input.industry, 100),
    primaryContact: clampText(input.primaryContact, 120),
    email: clampText(input.email, 160),
    phone: clampText(input.phone, 32),
    city: clampText(input.city || 'Karachi', 80),
    activeDivisions: input.activeDivisions.slice(0, 5),
    projectSummary: clampText(input.projectSummary, 1000),
    notes: clampText(input.notes, 2000),
    status: input.status,
    assignedUid: clampText(input.assignedUid, 128),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'clients', id), payload);
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `clients/${id}`);
  }
}

export async function fetchAllAIConversations(
  uid: string,
  isSuperAdmin: boolean
): Promise<AIConversationRecord[]> {
  try {
    const q = isSuperAdmin
      ? query(collection(db, 'ai_conversations'), orderBy('updatedAt', 'desc'))
      : query(collection(db, 'ai_conversations'), where('assignedUid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AIConversationRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'ai_conversations');
  }
}

export async function fetchAIMessagesForConversation(
  conversationId: string,
  uid: string,
  isSuperAdmin: boolean
): Promise<AIMessageRecord[]> {
  try {
    const q = isSuperAdmin
      ? query(collection(db, 'ai_conversations', conversationId, 'messages'), orderBy('createdAt', 'asc'))
      : query(
          collection(db, 'ai_conversations', conversationId, 'messages'),
          where('assignedUid', '==', uid)
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AIMessageRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `ai_conversations/${conversationId}/messages`);
  }
}

export async function fetchAdminServices(isSuperAdmin: boolean): Promise<ServiceItem[]> {
  try {
    const q = isSuperAdmin
      ? collection(db, 'services')
      : query(collection(db, 'services'), where('published', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as ServiceItem)
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'services');
  }
}

export async function saveServiceItem(service: ServiceItem): Promise<void> {
  const slug = service.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
  if (!isValidSafeSlug(slug)) {
    throw new Error('Service slug must contain only lowercase letters, numbers, and hyphens.');
  }
  const payload: ServiceItem = {
    ...service,
    title: clampText(service.title, 140),
    slug,
    summary: clampText(service.summary, 500),
    deliverables: service.deliverables.map((d) => clampText(d, 120)).slice(0, 10),
    seoTitle: clampText(service.seoTitle, 120),
    seoDescription: clampText(service.seoDescription, 220),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'services', service.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `services/${service.id}`);
  }
}

export async function deleteServiceItem(serviceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `services/${serviceId}`);
  }
}

export async function fetchAdminBlogs(isSuperAdmin: boolean): Promise<BlogArticle[]> {
  try {
    const q = isSuperAdmin
      ? collection(db, 'blogs')
      : query(collection(db, 'blogs'), where('status', '==', 'Published'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as BlogArticle);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'blogs');
  }
}

export async function saveBlogArticle(article: BlogArticle): Promise<void> {
  const slug = article.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '');
  if (!isValidSafeSlug(slug)) {
    throw new Error('Blog slug must use lowercase letters, numbers, and hyphens.');
  }
  const payload: BlogArticle = {
    ...article,
    title: clampText(article.title, 180),
    slug,
    excerpt: clampText(article.excerpt, 400),
    content: clampText(article.content, 12000),
    author: clampText(article.author, 100),
    readTime: clampText(article.readTime, 30),
    seoTitle: clampText(article.seoTitle, 120),
    seoDescription: clampText(article.seoDescription, 220),
    publishedDate: clampText(article.publishedDate, 40),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'blogs', article.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `blogs/${article.id}`);
  }
}

export async function deleteBlogArticle(blogId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'blogs', blogId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `blogs/${blogId}`);
  }
}

export async function fetchAdminFaqs(isSuperAdmin: boolean): Promise<FAQItem[]> {
  try {
    const q = isSuperAdmin
      ? collection(db, 'faqs')
      : query(collection(db, 'faqs'), where('published', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as FAQItem).sort((a, b) => a.order - b.order);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'faqs');
  }
}

export async function saveFaqItem(faq: FAQItem): Promise<void> {
  const payload: FAQItem = {
    ...faq,
    category: clampText(faq.category, 80),
    question: clampText(faq.question, 300),
    answer: clampText(faq.answer, 1500),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'faqs', faq.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `faqs/${faq.id}`);
  }
}

export async function deleteFaqItem(faqId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'faqs', faqId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `faqs/${faqId}`);
  }
}

export async function fetchAdminTestimonials(isSuperAdmin: boolean): Promise<TestimonialItem[]> {
  try {
    const q = isSuperAdmin
      ? collection(db, 'testimonials')
      : query(collection(db, 'testimonials'), where('published', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as TestimonialItem);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'testimonials');
  }
}

export async function saveTestimonialItem(item: TestimonialItem): Promise<void> {
  const payload: TestimonialItem = {
    ...item,
    clientName: clampText(item.clientName, 100),
    role: clampText(item.role, 100),
    organization: clampText(item.organization, 140),
    division: clampText(item.division, 120),
    quote: clampText(item.quote, 800),
    outcomeMetric: clampText(item.outcomeMetric, 120),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'testimonials', item.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `testimonials/${item.id}`);
  }
}

export async function saveSiteSettings(settings: SiteSettingRecord): Promise<void> {
  const payload: SiteSettingRecord = {
    ...settings,
    heroHeadline: clampText(settings.heroHeadline, 160),
    heroSubheadline: clampText(settings.heroSubheadline, 400),
    missionStatement: clampText(settings.missionStatement, 600),
    karachiAddress: clampText(settings.karachiAddress, 240),
    contactEmail: clampText(settings.contactEmail, 160),
    whatsappNumber: clampText(settings.whatsappNumber, 32),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'site_settings', settings.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `site_settings/${settings.id}`);
  }
}

export async function seedInitialApprovedContent(): Promise<void> {
  await Promise.all([
    ...DEFAULT_SERVICES.map((s) => saveServiceItem(s)),
    ...DEFAULT_BLOGS.map((b) => saveBlogArticle(b)),
    ...DEFAULT_FAQS.map((f) => saveFaqItem(f)),
    ...DEFAULT_TESTIMONIALS.map((t) => saveTestimonialItem(t)),
    saveSiteSettings(DEFAULT_SITE_SETTINGS),
  ]);
}

// --- TEAM & RBAC ---

export async function fetchStaffUsers(): Promise<StaffUser[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => d.data() as StaffUser);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export async function fetchStaffInvites(): Promise<StaffInvite[]> {
  try {
    const snap = await getDocs(collection(db, 'staff_invites'));
    return snap.docs.map((d) => d.data() as StaffInvite);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'staff_invites');
  }
}

export async function inviteStaffMember(
  email: string,
  name: string,
  role: StaffRole,
  invitedByEmail: string
): Promise<void> {
  if (!isValidEmailFormat(email)) {
    throw new Error('Invalid email format.');
  }
  const cleanEmail = email.trim().toLowerCase();
  const id = emailToInviteId(cleanEmail);
  const payload: StaffInvite = {
    id,
    email: clampText(cleanEmail, 160),
    name: clampText(name, 120),
    role,
    permissions: ROLE_PERMISSION_MAP[role],
    invitedBy: clampText(invitedByEmail, 160),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'staff_invites', id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `staff_invites/${id}`);
  }
}

export async function updateStaffUserRole(
  uid: string,
  role: StaffRole,
  status: 'Active' | 'Suspended'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      permissions: ROLE_PERMISSION_MAP[role],
      status,
      lastLogin: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}
