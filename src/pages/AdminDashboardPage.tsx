import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Briefcase,
  Building2,
  Download,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useFirebase } from '@/src/context/FirebaseContext';
import {
  createClientRecord,
  deleteBlogArticle,
  deleteFaqItem,
  deleteLeadRecord,
  deleteServiceItem,
  fetchAIMessagesForConversation,
  fetchAdminBlogs,
  fetchAdminFaqs,
  fetchAdminServices,
  fetchAdminTestimonials,
  fetchAllAIConversations,
  fetchAllClients,
  fetchAllLeads,
  fetchAllProposals,
  fetchPublicSiteSettings,
  fetchStaffInvites,
  fetchStaffUsers,
  inviteStaffMember,
  saveBlogArticle,
  saveFaqItem,
  saveServiceItem,
  saveSiteSettings,
  saveTestimonialItem,
  seedInitialApprovedContent,
  updateLeadRecord,
  updateProposalRecord,
  updateStaffUserRole,
} from '@/src/lib/firestoreService';
import { generateSafeId } from '@/src/lib/firebase';
import { DEFAULT_SITE_SETTINGS, getDivisionDisplayName } from '@/src/data/approvedCatalog';
import {
  AIConversationRecord,
  AIMessageRecord,
  BlogArticle,
  BlogCategory,
  ClientRecord,
  DivisionName,
  FAQItem,
  LEAD_STATUS_PIPELINE,
  LeadRecord,
  LeadStatus,
  PROPOSAL_STATUSES,
  ProposalRecord,
  ProposalStatus,
  ServiceItem,
  SiteSettingRecord,
  StaffInvite,
  StaffRole,
  StaffUser,
  TestimonialItem,
} from '@/src/types/domain';

type AdminTab =
  | 'overview'
  | 'leads'
  | 'proposals'
  | 'clients'
  | 'cms'
  | 'ai_logs'
  | 'team'
  | 'roadmap';

type CmsSubTab = 'services' | 'blogs' | 'faqs' | 'testimonials' | 'settings';

export const AdminDashboardPage: React.FC<{ onNavigate: (path: string) => void }> = ({
  onNavigate,
}) => {
  const {
    firebaseUser,
    staffProfile,
    authReady,
    isAuthorizedStaff,
    authError,
    signInWithGoogle,
    logout,
    hasRole,
  } = useFirebase();

  const isSuperAdmin = staffProfile?.role === 'Super Admin';
  const canSales = hasRole(['Super Admin', 'Admin', 'Sales Manager']);
  const canContent = hasRole(['Super Admin', 'Admin', 'Content Manager']);
  const canAdminUsers = hasRole(['Super Admin', 'Admin']);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [cmsSubTab, setCmsSubTab] = useState<CmsSubTab>('services');
  const [loadingData, setLoadingData] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // CRM & CMS Datasets
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [proposals, setProposals] = useState<ProposalRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [aiConvs, setAiConvs] = useState<AIConversationRecord[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettingRecord>(DEFAULT_SITE_SETTINGS);
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>([]);
  const [staffInvites, setStaffInvites] = useState<StaffInvite[]>([]);

  // Filters & Selection
  const [leadSearch, setLeadSearch] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'All' | LeadStatus>('All');
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [selectedProposal, setSelectedProposal] = useState<ProposalRecord | null>(null);
  const [selectedConv, setSelectedConv] = useState<AIConversationRecord | null>(null);
  const [convMessages, setConvMessages] = useState<AIMessageRecord[]>([]);

  // New Client Modal/Form
  const [showClientForm, setShowClientForm] = useState(false);
  const [newClientCompany, setNewClientCompany] = useState('');
  const [newClientIndustry, setNewClientIndustry] = useState('');
  const [newClientContact, setNewClientContact] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientSummary, setNewClientSummary] = useState('');

  // New Staff Invite Form
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<StaffRole>('Sales Manager');

  // CMS Quick Forms
  const [newServiceTitle, setNewServiceTitle] = useState('');
  const [newServiceDivision, setNewServiceDivision] = useState<DivisionName>(
    'Business Growth & Brand Solutions'
  );
  const [newServiceSummary, setNewServiceSummary] = useState('');

  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogCategory, setNewBlogCategory] = useState<BlogCategory>('Corporate Strategy');
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newBlogContent, setNewBlogContent] = useState('');
  const [newBlogStatus, setNewBlogStatus] = useState<'Published' | 'Draft'>('Published');

  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');

  const [newTestName, setNewTestName] = useState('');
  const [newTestRole, setNewTestRole] = useState('');
  const [newTestOrg, setNewTestOrg] = useState('');
  const [newTestQuote, setNewTestQuote] = useState('');
  const [newTestMetric, setNewTestMetric] = useState('');

  const loadDashboardData = useCallback(async () => {
    if (!firebaseUser || !isAuthorizedStaff) return;
    setLoadingData(true);
    try {
      const uid = firebaseUser.uid;
      const tasks: Promise<void>[] = [];

      if (canSales) {
        tasks.push(fetchAllLeads(uid, isSuperAdmin).then(setLeads));
        tasks.push(fetchAllProposals(uid, isSuperAdmin).then(setProposals));
        tasks.push(fetchAllClients(uid, isSuperAdmin).then(setClients));
        tasks.push(fetchAllAIConversations(uid, isSuperAdmin).then(setAiConvs));
      }

      if (canContent) {
        tasks.push(fetchAdminServices(isSuperAdmin).then(setServices));
        tasks.push(fetchAdminBlogs(isSuperAdmin).then(setBlogs));
        tasks.push(fetchAdminFaqs(isSuperAdmin).then(setFaqs));
        tasks.push(fetchAdminTestimonials(isSuperAdmin).then(setTestimonials));
        tasks.push(fetchPublicSiteSettings().then(setSiteSettings));
      }

      if (isSuperAdmin) {
        tasks.push(fetchStaffUsers().then(setStaffUsers));
        tasks.push(fetchStaffInvites().then(setStaffInvites));
      }

      await Promise.all(tasks);
    } catch (err) {
      setStatusNotice(err instanceof Error ? err.message : 'Unable to load some records.');
    } finally {
      setLoadingData(false);
    }
  }, [firebaseUser, isAuthorizedStaff, canSales, canContent, isSuperAdmin]);

  useEffect(() => {
    if (authReady && isAuthorizedStaff) {
      loadDashboardData();
    }
  }, [authReady, isAuthorizedStaff, loadDashboardData]);

  // Metrics
  const kpis = useMemo(() => {
    const totalLeads = leads.length;
    const newLeads = leads.filter((l) => l.status === 'New').length;
    const wonLeads = leads.filter((l) => l.status === 'Won').length;
    const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : '0.0';
    const activeProposals = proposals.filter(
      (p) => p.status !== 'Approved' && p.status !== 'Declined'
    ).length;

    return {
      totalLeads,
      newLeads,
      wonLeads,
      conversionRate,
      activeProposals,
    };
  }, [leads, proposals]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchesStatus = leadStatusFilter === 'All' || l.status === leadStatusFilter;
      const q = leadSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        l.fullName.toLowerCase().includes(q) ||
        l.companyName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.division.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [leads, leadStatusFilter, leadSearch]);

  const exportLeadsCsv = () => {
    const headers = [
      'ID',
      'Full Name',
      'Company',
      'Email',
      'Phone',
      'City',
      'Service Category',
      'Source',
      'Status',
      'Assigned To',
      'Follow Up',
    ];
    const rows = filteredLeads.map((l) => [
      l.id,
      l.fullName,
      l.companyName,
      l.email,
      l.phone,
      l.city,
      l.division,
      l.leadSource,
      l.status,
      l.assignedTo,
      l.followUpDate,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `one-bridge-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="text-sm text-slate-600">Verifying team session...</div>
      </div>
    );
  }

  if (!firebaseUser || !isAuthorizedStaff) {
    return (
      <div className="min-h-[80vh] bg-[#081123] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#0E1A33] border border-slate-800 rounded-2xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/02_Primary_Logo_Transparent_for_Dark_484bab96.png"
              alt="One Bridge Solution"
              className="h-10 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
            <div>
              <h1 className="font-display text-xl font-semibold">Team Portal</h1>
              <p className="text-xs text-slate-400">Authorized Internal Access Only</p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            Public website visitors do not need an account. Internal One Bridge Solution team members sign in with their verified corporate Google account.
          </p>

          {authError && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-200 leading-relaxed">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full py-3 px-4 bg-[#D4AF37] text-[#081123] text-sm font-semibold rounded-lg hover:bg-[#E2BE5B] transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>

            {firebaseUser && (
              <button
                type="button"
                onClick={logout}
                className="w-full py-2.5 px-4 border border-slate-700 text-slate-300 text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Sign out ({firebaseUser.email})
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="w-full py-2 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              ← Return to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode; allowed: boolean }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" />, allowed: true },
    { id: 'leads', label: 'Leads CRM', icon: <Users className="w-4 h-4" />, allowed: canSales },
    { id: 'proposals', label: 'Proposals', icon: <FileText className="w-4 h-4" />, allowed: canSales },
    { id: 'clients', label: 'Clients', icon: <Building2 className="w-4 h-4" />, allowed: canSales },
    { id: 'cms', label: 'CMS Content', icon: <Layers className="w-4 h-4" />, allowed: canContent },
    { id: 'ai_logs', label: 'AI Assistant', icon: <Bot className="w-4 h-4" />, allowed: canSales },
    { id: 'team', label: 'Team & Roles', icon: <ShieldCheck className="w-4 h-4" />, allowed: canAdminUsers },
    { id: 'roadmap', label: 'Future Modules', icon: <Briefcase className="w-4 h-4" />, allowed: true },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#081123] text-slate-200 border-b lg:border-b-0 lg:border-r border-slate-800 shrink-0 flex flex-col justify-between">
        <div className="p-5 space-y-6">
          <div>
            <div className="text-xs font-medium text-[#E2BE5B]">Internal Console</div>
            <div className="font-display text-base font-semibold text-white mt-0.5">
              {staffProfile?.name}
            </div>
            <div className="text-xs text-slate-400">
              {staffProfile?.role} · {staffProfile?.email}
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems
              .filter((item) => item.allowed)
              .map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37] text-[#081123] font-semibold'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
          </nav>
        </div>

        <div className="p-5 border-t border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            View Site
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-x-hidden space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="text-xs text-slate-500">
              Team Portal / {navItems.find((n) => n.id === activeTab)?.label}
            </div>
            <h1 className="font-display text-2xl font-semibold text-[#081123]">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {statusNotice && (
              <span className="text-xs text-emerald-700 font-medium">{statusNotice}</span>
            )}
            <button
              type="button"
              onClick={loadDashboardData}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-[#081123] hover:bg-slate-100 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500 mb-1">Total CRM Leads</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#081123]">
                  {kpis.totalLeads}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500 mb-1">New Enquiries</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#9A7414]">
                  {kpis.newLeads}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500 mb-1">Active Proposals</div>
                <div className="font-mono-tabular text-2xl font-semibold text-[#081123]">
                  {kpis.activeProposals}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="text-xs text-slate-500 mb-1">Win Conversion Rate</div>
                <div className="font-mono-tabular text-2xl font-semibold text-emerald-700">
                  {kpis.conversionRate}%
                </div>
              </div>
            </div>

            {canSales && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-base font-semibold text-[#081123]">
                  Lead Pipeline Stage Breakdown
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  {LEAD_STATUS_PIPELINE.map((stage) => {
                    const count = leads.filter((l) => l.status === stage).length;
                    return (
                      <div
                        key={stage}
                        className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70"
                      >
                        <div className="text-[11px] text-slate-500 truncate">{stage}</div>
                        <div className="font-mono-tabular text-lg font-semibold text-[#081123] mt-1">
                          {count}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
              <h2 className="font-display text-base font-semibold text-[#081123]">
                Recent Website Activity
              </h2>
              {leads.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No lead enquiries recorded yet. Submissions from Contact, Service Discovery, Request Proposal, and AI Assistant will appear here automatically.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {leads.slice(0, 6).map((lead) => (
                    <div
                      key={lead.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <span className="font-medium text-[#081123]">{lead.fullName}</span>
                        <span className="text-slate-400"> · </span>
                        <span className="text-slate-600">{lead.companyName}</span>
                        <span className="text-slate-400"> · </span>
                        <span className="text-xs text-slate-500">{lead.leadSource}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-slate-600">{getDivisionDisplayName(lead.division)}</span>
                        <span className="font-semibold text-[#081123]">{lead.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* LEADS CRM */}
        {activeTab === 'leads' && canSales && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <input
                  type="text"
                  value={leadSearch}
                  onChange={(e) => setLeadSearch(e.target.value)}
                  placeholder="Search name, company, email, service..."
                  className="px-3.5 py-2 text-xs rounded-lg border border-slate-300 w-full sm:w-64"
                />
                <select
                  value={leadStatusFilter}
                  onChange={(e) => setLeadStatusFilter(e.target.value as 'All' | LeadStatus)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="All">All Stages</option>
                  {LEAD_STATUS_PIPELINE.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={exportLeadsCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg hover:bg-[#132549] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="py-3 px-4 font-semibold">Contact</th>
                    <th className="py-3 px-4 font-semibold">Service &amp; Source</th>
                    <th className="py-3 px-4 font-semibold">Stage</th>
                    <th className="py-3 px-4 font-semibold">Assigned</th>
                    <th className="py-3 px-4 font-semibold">Follow-Up</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No leads match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#081123]">{lead.fullName}</div>
                          <div className="text-slate-500">
                            {lead.companyName} · {lead.phone}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-[#081123]">{getDivisionDisplayName(lead.division)}</div>
                          <div className="text-slate-500">{lead.leadSource}</div>
                        </td>
                        <td className="py-3 px-4 font-medium text-[#081123]">{lead.status}</td>
                        <td className="py-3 px-4 text-slate-600">{lead.assignedTo}</td>
                        <td className="py-3 px-4 font-mono-tabular text-slate-600">
                          {lead.followUpDate || '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedLead({ ...lead })}
                            className="px-3 py-1.5 rounded-md border border-slate-300 text-[#081123] hover:bg-slate-100 font-medium cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {selectedLead && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-[#081123]">
                    Manage Lead: {selectedLead.fullName} ({selectedLead.companyName})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedLead(null)}
                    className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  Requirements: {selectedLead.requirements}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pipeline Stage
                    </label>
                    <select
                      value={selectedLead.status}
                      onChange={(e) =>
                        setSelectedLead({ ...selectedLead, status: e.target.value as LeadStatus })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      {LEAD_STATUS_PIPELINE.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Assigned Team Member
                    </label>
                    <input
                      type="text"
                      value={selectedLead.assignedTo}
                      onChange={(e) =>
                        setSelectedLead({ ...selectedLead, assignedTo: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Follow-Up Date
                    </label>
                    <input
                      type="date"
                      value={selectedLead.followUpDate}
                      onChange={(e) =>
                        setSelectedLead({ ...selectedLead, followUpDate: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Internal CRM Notes
                  </label>
                  <textarea
                    rows={3}
                    value={selectedLead.notes}
                    onChange={(e) => setSelectedLead({ ...selectedLead, notes: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await updateLeadRecord(selectedLead.id, {
                          status: selectedLead.status,
                          assignedTo: selectedLead.assignedTo,
                          assignedUid: selectedLead.assignedUid,
                          followUpDate: selectedLead.followUpDate,
                          notes: selectedLead.notes,
                        });
                        setStatusNotice('Lead updated.');
                        setSelectedLead(null);
                        loadDashboardData();
                      }}
                      className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg hover:bg-[#132549] cursor-pointer"
                    >
                      Save Lead Updates
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await createClientRecord({
                          companyName: selectedLead.companyName || selectedLead.fullName,
                          industry: 'Corporate Enterprise',
                          primaryContact: selectedLead.fullName,
                          email: selectedLead.email,
                          phone: selectedLead.phone,
                          city: selectedLead.city,
                          activeDivisions: [selectedLead.division],
                          projectSummary: selectedLead.requirements.slice(0, 900),
                          notes: selectedLead.notes,
                          status: 'Active',
                          assignedUid: firebaseUser.uid,
                        });
                        setStatusNotice('Converted lead to Client directory.');
                        loadDashboardData();
                      }}
                      className="px-4 py-2 border border-slate-300 text-xs font-medium rounded-lg hover:bg-slate-100 cursor-pointer"
                    >
                      Convert to Client
                    </button>
                  </div>

                  {canAdminUsers && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteLeadRecord(selectedLead.id);
                        setSelectedLead(null);
                        loadDashboardData();
                      }}
                      className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-800 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PROPOSALS */}
        {activeTab === 'proposals' && canSales && (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="py-3 px-4 font-semibold">Organization</th>
                    <th className="py-3 px-4 font-semibold">Service Category &amp; Scope</th>
                    <th className="py-3 px-4 font-semibold">Timeline / Budget</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {proposals.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No proposal requests submitted yet.
                      </td>
                    </tr>
                  ) : (
                    proposals.map((prop) => (
                      <tr key={prop.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#081123]">{prop.companyName}</div>
                          <div className="text-slate-500">
                            {prop.fullName} · {prop.email}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-[#081123]">{getDivisionDisplayName(prop.division)}</div>
                          <div className="text-slate-500">
                            {prop.servicesSelected.join(', ')}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div>{prop.timeline}</div>
                          <div className="text-slate-500 font-mono-tabular">{prop.budgetRange}</div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#081123]">{prop.status}</td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedProposal({ ...prop })}
                            className="px-3 py-1.5 rounded-md border border-slate-300 text-[#081123] hover:bg-slate-100 font-medium cursor-pointer"
                          >
                            Update
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {selectedProposal && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-[#081123]">
                    Proposal {selectedProposal.id} · {selectedProposal.companyName}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedProposal(null)}
                    className="text-xs text-slate-500 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  {selectedProposal.requirements}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Proposal Status
                    </label>
                    <select
                      value={selectedProposal.status}
                      onChange={(e) =>
                        setSelectedProposal({
                          ...selectedProposal,
                          status: e.target.value as ProposalStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      {PROPOSAL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Assigned Owner
                    </label>
                    <input
                      type="text"
                      value={selectedProposal.assignedTo}
                      onChange={(e) =>
                        setSelectedProposal({ ...selectedProposal, assignedTo: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Internal Proposal Notes
                  </label>
                  <textarea
                    rows={3}
                    value={selectedProposal.internalNotes}
                    onChange={(e) =>
                      setSelectedProposal({ ...selectedProposal, internalNotes: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await updateProposalRecord(selectedProposal.id, {
                      status: selectedProposal.status,
                      assignedTo: selectedProposal.assignedTo,
                      internalNotes: selectedProposal.internalNotes,
                    });
                    setStatusNotice('Proposal updated.');
                    setSelectedProposal(null);
                    loadDashboardData();
                  }}
                  className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg hover:bg-[#132549] cursor-pointer"
                >
                  Save Proposal Status
                </button>
              </div>
            )}
          </div>
        )}

        {/* CLIENTS */}
        {activeTab === 'clients' && canSales && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowClientForm((p) => !p)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg hover:bg-[#132549] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Client Account</span>
              </button>
            </div>

            {showClientForm && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await createClientRecord({
                    companyName: newClientCompany,
                    industry: newClientIndustry,
                    primaryContact: newClientContact,
                    email: newClientEmail,
                    phone: newClientPhone,
                    city: 'Karachi',
                    activeDivisions: ['Integrated Multi-Division'],
                    projectSummary: newClientSummary,
                    notes: '',
                    status: 'Active',
                    assignedUid: firebaseUser.uid,
                  });
                  setShowClientForm(false);
                  setNewClientCompany('');
                  setNewClientIndustry('');
                  setNewClientContact('');
                  setNewClientEmail('');
                  setNewClientPhone('');
                  setNewClientSummary('');
                  loadDashboardData();
                }}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <h3 className="font-display text-sm font-semibold text-[#081123]">
                  New Corporate Client
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    required
                    placeholder="Company Name *"
                    value={newClientCompany}
                    onChange={(e) => setNewClientCompany(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    required
                    placeholder="Industry *"
                    value={newClientIndustry}
                    onChange={(e) => setNewClientIndustry(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    required
                    placeholder="Primary Contact *"
                    value={newClientContact}
                    onChange={(e) => setNewClientContact(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email *"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    required
                    placeholder="Phone *"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <input
                    placeholder="Project Summary"
                    value={newClientSummary}
                    onChange={(e) => setNewClientSummary(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#D4AF37] text-[#081123] text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save Client
                </button>
              </form>
            )}

            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="py-3 px-4 font-semibold">Company</th>
                    <th className="py-3 px-4 font-semibold">Industry</th>
                    <th className="py-3 px-4 font-semibold">Primary Contact</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clients.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        No clients added yet. Convert a qualified lead or add a client account above.
                      </td>
                    </tr>
                  ) : (
                    clients.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3 px-4 font-semibold text-[#081123]">{c.companyName}</td>
                        <td className="py-3 px-4 text-slate-600">{c.industry}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {c.primaryContact} · {c.phone}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#081123]">{c.status}</td>
                        <td className="py-3 px-4 text-slate-600 max-w-xs truncate">
                          {c.projectSummary}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CMS CONTENT */}
        {activeTab === 'cms' && canContent && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-xl">
                {(['services', 'blogs', 'faqs', 'testimonials', 'settings'] as CmsSubTab[]).map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setCmsSubTab(tab)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        cmsSubTab === tab ? 'bg-[#081123] text-white' : 'text-slate-700'
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={async () => {
                  await seedInitialApprovedContent();
                  setStatusNotice('Synced approved catalog defaults to Firestore.');
                  loadDashboardData();
                }}
                className="px-3.5 py-2 border border-slate-300 bg-white text-xs font-semibold rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Seed Approved Defaults
              </button>
            </div>

            {cmsSubTab === 'services' && (
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const id = generateSafeId('srv');
                    await saveServiceItem({
                      id,
                      division: newServiceDivision,
                      title: newServiceTitle,
                      slug: newServiceTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                      summary: newServiceSummary,
                      deliverables: ['Tailored Advisory Execution'],
                      seoTitle: `${newServiceTitle} | One Bridge Solution`,
                      seoDescription: newServiceSummary.slice(0, 160),
                      published: true,
                      order: services.length + 1,
                    });
                    setNewServiceTitle('');
                    setNewServiceSummary('');
                    loadDashboardData();
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input
                    required
                    placeholder="Service Title *"
                    value={newServiceTitle}
                    onChange={(e) => setNewServiceTitle(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <select
                    value={newServiceDivision}
                    onChange={(e) => setNewServiceDivision(e.target.value as DivisionName)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                  >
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
                  <input
                    required
                    minLength={10}
                    placeholder="Service Summary *"
                    value={newServiceSummary}
                    onChange={(e) => setNewServiceSummary(e.target.value)}
                    className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Add Service
                  </button>
                </form>

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {services.map((s) => (
                    <div key={s.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-[#081123]">{s.title}</div>
                        <div className="text-slate-500">{getDivisionDisplayName(s.division)}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteServiceItem(s.id);
                          loadDashboardData();
                        }}
                        className="text-red-600 hover:text-red-800 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsSubTab === 'blogs' && (
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const id = generateSafeId('blog');
                    await saveBlogArticle({
                      id,
                      title: newBlogTitle,
                      slug: newBlogTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                      category: newBlogCategory,
                      excerpt: newBlogExcerpt,
                      content: newBlogContent,
                      author: staffProfile?.name || 'One Bridge Editorial',
                      readTime: '4 min read',
                      seoTitle: newBlogTitle.slice(0, 120),
                      seoDescription: newBlogExcerpt.slice(0, 200),
                      status: newBlogStatus,
                      publishedDate: 'November 2026',
                    });
                    setNewBlogTitle('');
                    setNewBlogExcerpt('');
                    setNewBlogContent('');
                    loadDashboardData();
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      minLength={5}
                      placeholder="Article Title *"
                      value={newBlogTitle}
                      onChange={(e) => setNewBlogTitle(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                    <select
                      value={newBlogCategory}
                      onChange={(e) => setNewBlogCategory(e.target.value as BlogCategory)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Corporate Strategy">Corporate Strategy</option>
                      <option value="Brand & Digital">Brand &amp; Digital</option>
                      <option value="Corporate Events">Corporate Events</option>
                      <option value="Supply Chain">Supply Chain</option>
                      <option value="Workforce & HR">Workforce &amp; HR</option>
                    </select>
                    <select
                      value={newBlogStatus}
                      onChange={(e) => setNewBlogStatus(e.target.value as 'Published' | 'Draft')}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                  <input
                    required
                    minLength={10}
                    placeholder="Short Excerpt *"
                    value={newBlogExcerpt}
                    onChange={(e) => setNewBlogExcerpt(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <textarea
                    required
                    minLength={20}
                    rows={4}
                    placeholder="Article Body Content *"
                    value={newBlogContent}
                    onChange={(e) => setNewBlogContent(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Publish Article
                  </button>
                </form>

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {blogs.map((b) => (
                    <div key={b.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-[#081123]">{b.title}</div>
                        <div className="text-slate-500">
                          {b.category} · {b.status}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteBlogArticle(b.id);
                          loadDashboardData();
                        }}
                        className="text-red-600 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsSubTab === 'faqs' && (
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await saveFaqItem({
                      id: generateSafeId('faq'),
                      category: 'General',
                      question: newFaqQ,
                      answer: newFaqA,
                      order: faqs.length + 1,
                      published: true,
                    });
                    setNewFaqQ('');
                    setNewFaqA('');
                    loadDashboardData();
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <input
                    required
                    minLength={5}
                    placeholder="FAQ Question *"
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <textarea
                    required
                    minLength={10}
                    rows={2}
                    placeholder="FAQ Answer *"
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Add FAQ
                  </button>
                </form>

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {faqs.map((f) => (
                    <div key={f.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="font-semibold text-[#081123]">{f.question}</div>
                        <div className="text-slate-500 mt-1">{f.answer}</div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteFaqItem(f.id);
                          loadDashboardData();
                        }}
                        className="text-red-600 cursor-pointer shrink-0"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsSubTab === 'testimonials' && (
              <div className="space-y-4">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await saveTestimonialItem({
                      id: generateSafeId('test'),
                      clientName: newTestName,
                      role: newTestRole,
                      organization: newTestOrg,
                      division: 'Integrated Multi-Division',
                      quote: newTestQuote,
                      outcomeMetric: newTestMetric,
                      published: true,
                    });
                    setNewTestName('');
                    setNewTestRole('');
                    setNewTestOrg('');
                    setNewTestQuote('');
                    setNewTestMetric('');
                    loadDashboardData();
                  }}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      required
                      placeholder="Client Name *"
                      value={newTestName}
                      onChange={(e) => setNewTestName(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                    <input
                      required
                      placeholder="Role *"
                      value={newTestRole}
                      onChange={(e) => setNewTestRole(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                    <input
                      required
                      placeholder="Organization *"
                      value={newTestOrg}
                      onChange={(e) => setNewTestOrg(e.target.value)}
                      className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <input
                    placeholder="Concrete Outcome Metric (e.g. 30% faster turnaround)"
                    value={newTestMetric}
                    onChange={(e) => setNewTestMetric(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <textarea
                    required
                    minLength={10}
                    rows={2}
                    placeholder="Client Quote *"
                    value={newTestQuote}
                    onChange={(e) => setNewTestQuote(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    Add Testimonial
                  </button>
                </form>

                <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
                  {testimonials.map((t) => (
                    <div key={t.id} className="p-4 text-xs space-y-1">
                      <div className="font-semibold text-[#081123]">
                        {t.clientName} · {t.role}, {t.organization}
                      </div>
                      <div className="text-slate-600">“{t.quote}”</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cmsSubTab === 'settings' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await saveSiteSettings(siteSettings);
                  setStatusNotice('Website settings saved.');
                }}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={siteSettings.heroHeadline}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, heroHeadline: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hero Subheadline
                  </label>
                  <textarea
                    rows={2}
                    value={siteSettings.heroSubheadline}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, heroSubheadline: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Karachi Office Address
                    </label>
                    <input
                      type="text"
                      value={siteSettings.karachiAddress}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, karachiAddress: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={siteSettings.contactEmail}
                      onChange={(e) =>
                        setSiteSettings({ ...siteSettings, contactEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Save Site Settings
                </button>
              </form>
            )}
          </div>
        )}

        {/* AI ASSISTANT CONVERSATIONS */}
        {activeTab === 'ai_logs' && canSales && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
              {aiConvs.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No AI website assistant conversations logged yet.
                </div>
              ) : (
                aiConvs.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={async () => {
                      setSelectedConv(c);
                      const msgs = await fetchAIMessagesForConversation(
                        c.id,
                        firebaseUser.uid,
                        isSuperAdmin
                      );
                      setConvMessages(msgs);
                    }}
                    className="w-full p-4 text-left hover:bg-slate-50 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#081123]">
                        {c.visitorName || c.sessionId}
                      </span>
                      <span className="text-[#9A7414] font-medium">{c.leadStatus}</span>
                    </div>
                    <div className="text-xs text-slate-600 truncate">{c.summary}</div>
                    <div className="text-[11px] text-slate-400">{c.recommendedDivision}</div>
                  </button>
                ))
              )}
            </div>

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-5">
              {selectedConv ? (
                <div className="space-y-3">
                  <div className="border-b border-slate-100 pb-3">
                    <div className="font-display text-sm font-semibold text-[#081123]">
                      Session {selectedConv.sessionId}
                    </div>
                    <div className="text-xs text-slate-500">
                      {selectedConv.visitorEmail || 'Anonymous Visitor'} ·{' '}
                      {selectedConv.recommendedDivision}
                    </div>
                  </div>
                  <div className="space-y-2.5 max-h-96 overflow-y-auto">
                    {convMessages.map((m) => (
                      <div
                        key={m.id}
                        className={`p-3 rounded-lg text-xs ${
                          m.sender === 'visitor'
                            ? 'bg-slate-100 text-slate-900'
                            : 'bg-[#081123] text-white'
                        }`}
                      >
                        <div className="font-semibold mb-1 capitalize">{m.sender}</div>
                        <div>{m.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 py-10 text-center">
                  Select a conversation session to inspect the transcript.
                </div>
              )}
            </div>
          </div>
        )}

        {/* TEAM & RBAC */}
        {activeTab === 'team' && canAdminUsers && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await inviteStaffMember(
                  inviteEmail,
                  inviteName,
                  inviteRole,
                  staffProfile?.email || ''
                );
                setInviteEmail('');
                setInviteName('');
                setStatusNotice('Team invitation saved.');
                loadDashboardData();
              }}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="font-display text-base font-semibold text-[#081123]">
                Pre-Authorize Team Member (Google Sign-In RBAC)
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  required
                  placeholder="Full Name *"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <input
                  required
                  type="email"
                  placeholder="Google Email *"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300"
                />
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as StaffRole)}
                  className="px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Sales Manager">Sales Manager</option>
                  <option value="Content Manager">Content Manager</option>
                  <option value="Admin">Admin</option>
                  <option value="Super Admin">Super Admin</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#081123] text-white text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Authorize Email
                </button>
              </div>
            </form>

            <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="py-3 px-4 font-semibold">Team Member</th>
                    <th className="py-3 px-4 font-semibold">Email</th>
                    <th className="py-3 px-4 font-semibold">Role</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {staffUsers.map((u) => (
                    <tr key={u.uid}>
                      <td className="py-3 px-4 font-semibold text-[#081123]">{u.name}</td>
                      <td className="py-3 px-4 text-slate-600">{u.email}</td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          disabled={u.uid === firebaseUser.uid}
                          onChange={async (e) => {
                            await updateStaffUserRole(
                              u.uid,
                              e.target.value as StaffRole,
                              u.status
                            );
                            loadDashboardData();
                          }}
                          className="px-2 py-1 rounded border border-slate-300 bg-white"
                        >
                          <option value="Super Admin">Super Admin</option>
                          <option value="Admin">Admin</option>
                          <option value="Sales Manager">Sales Manager</option>
                          <option value="Content Manager">Content Manager</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 font-medium text-[#081123]">{u.status}</td>
                    </tr>
                  ))}
                  {staffInvites.map((inv) => (
                    <tr key={inv.id} className="bg-slate-50/50">
                      <td className="py-3 px-4 text-slate-700">{inv.name} (Invited)</td>
                      <td className="py-3 px-4 text-slate-600">{inv.email}</td>
                      <td className="py-3 px-4 text-slate-600">{inv.role}</td>
                      <td className="py-3 px-4 text-amber-700">Pending First Sign-In</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* FUTURE ECOSYSTEM MODULES */}
        {activeTab === 'roadmap' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                title: 'CRM & Webhook Automation',
                phase: 'Phase 3-4 Upgrade',
                detail:
                  'Structured lead and proposal schemas are ready for event-driven webhook triggers, automated follow-up reminders, and SLA escalations.',
              },
              {
                title: 'WhatsApp Business Cloud API',
                phase: 'Phase 4 Upgrade',
                detail:
                  'Currently configured as direct click-to-chat (+92-314-1132693); ready to attach verified Meta Cloud API templates when credentials are provisioned.',
              },
              {
                title: 'Transactional Email Workflows',
                phase: 'Phase 4 Upgrade',
                detail:
                  'Proposal PDF generation and automated confirmation emails ready for SMTP/SendGrid server-side environment binding.',
              },
              {
                title: 'Dedicated Client Portal',
                phase: 'Phase 5 Upgrade',
                detail:
                  'Client directory and proposal records provide the data foundation for client milestone tracking and deliverable approvals.',
              },
              {
                title: 'Autonomous AI & Voice Agents',
                phase: 'Phase 5 Upgrade',
                detail:
                  'Server-side /api/assistant endpoint and ai_conversations schema support upgrading into bilingual Urdu/English voice & scheduling agents.',
              },
              {
                title: 'Executive Business Analytics',
                phase: 'Phase 5 Upgrade',
                detail:
                  'Service-level lead attribution and conversion pipeline tracking structured for multi-city Pakistan & international expansion.',
              },
            ].map((mod) => (
              <div
                key={mod.title}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-2"
              >
                <div className="text-xs font-medium text-[#9A7414]">{mod.phase}</div>
                <h3 className="font-display text-base font-semibold text-[#081123]">
                  {mod.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{mod.detail}</p>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
