import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../../components/Modal';
import { ThemeToggle } from '../../components/ThemeToggle';
import {
  Building,
  Plus,
  Search,
  CheckCircle2,
  ExternalLink,
  LogOut,
  Key,
  Inbox,
  Mail,
  Phone,
  LayoutDashboard,
  Clock,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserPlus,
  FileText,
  ArrowUpDown,
  Menu,
  X
} from 'lucide-react';

interface FollowUpEvent {
  id: string;
  action: string;
  note: string;
  by: string;
  createdAt: string;
}

interface EnquiryRecord {
  id: string;
  enquiryId: string;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  enquiryType: string;
  description: string;
  status: 'New' | 'In Progress' | 'Completed';
  assignedAgent: string;
  assignedAgentName?: string;
  followUpNotes?: string;
  internalNotes?: string;
  followUpHistory?: FollowUpEvent[];
  createdAt: string;
  updatedAt?: string;
}

const normalizeStatus = (raw: string): 'New' | 'In Progress' | 'Completed' => {
  if (raw === 'Completed' || raw === 'Converted' || raw === 'Closed') return 'Completed';
  if (raw === 'In Progress' || raw === 'In Review' || raw === 'Contacted') return 'In Progress';
  return 'New';
};

export const AgentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { enterSchoolAsAgent } = useAuth();
  const [enteringSchoolId, setEnteringSchoolId] = useState<string | null>(null);
  const [addUserSchool, setAddUserSchool] = useState<any | null>(null);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [addUserError, setAddUserError] = useState('');
  const [addUserSuccess, setAddUserSuccess] = useState('');
  const [addUserForm, setAddUserForm] = useState({
    role: 'staff' as 'admin' | 'staff',
    fullName: '',
    email: '',
    phone: '',
    designation: 'Teacher',
    password: ''
  });

  const [schools, setSchools] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [activeNav, setActiveNav] = useState<'overview' | 'enquiries' | 'schools'>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Schools filter
  const [schoolSearchTerm, setSchoolSearchTerm] = useState('');

  // Enquiries CRM Filters, Sorting & Pagination
  const [enquirySearch, setEnquirySearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'New' | 'In Progress' | 'Completed'>('All');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | '7d' | '30d'>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  // Enquiry Details Drawer / Modal
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [detailStatus, setDetailStatus] = useState<'New' | 'In Progress' | 'Completed'>('New');
  const [detailAssignedAgent, setDetailAssignedAgent] = useState('agent@pssr.com');
  const [detailInternalNotes, setDetailInternalNotes] = useState('');
  const [newFollowUpEntry, setNewFollowUpEntry] = useState('');
  const [isSavingDetail, setIsSavingDetail] = useState(false);
  const [detailSaveMsg, setDetailSaveMsg] = useState('');

  // Provision School Modal State
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [isSubmittingSchool, setIsSubmittingSchool] = useState(false);
  const [schoolSuccessMsg, setSchoolSuccessMsg] = useState('');
  const [schoolErrorMsg, setSchoolErrorMsg] = useState('');
  const [formData, setFormData] = useState({
    schoolName: '',
    schoolCode: '',
    address: '',
    city: 'Hyderabad',
    state: 'Telangana',
    postalCode: '500001',
    phone: '',
    email: '',
    website: '',
    adminFullName: '',
    adminEmail: '',
    adminPhone: '',
    adminPassword: '',
    adminConfirmPassword: '',
    academicYearName: '2026-2027',
    startDate: '2026-06-01',
    attendanceCutoffTime: '10:30',
    defaultCurrency: 'INR'
  });

  // Change Password Modal State
  const [isEditPasswordOpen, setIsEditPasswordOpen] = useState(false);
  const [editAgentEmail, setEditAgentEmail] = useState('agent@pssr.com');
  const [newAgentPassword, setNewAgentPassword] = useState('');
  const [confirmAgentPassword, setConfirmAgentPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');

  const fetchAgentSchools = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/agent/schools');
      if (res.data.success) {
        setSchools(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch agent provisioned schools', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAgentEnquiries = async () => {
    try {
      const res = await api.get('/agent/enquiries');
      if (res.data.success) {
        const normalized = (res.data.data || []).map((item: any) => ({
          ...item,
          status: normalizeStatus(item.status)
        }));
        setEnquiries(normalized);
      }
    } catch (err: any) {
      if (err?.response?.status === 401) {
        localStorage.removeItem('agent_token');
        localStorage.removeItem('agent_data');
        navigate('/agent/login', { replace: true });
        return;
      }
      console.error('Failed to fetch agent enquiries', err);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem('agent_token')) {
      navigate('/agent/login', { replace: true });
      return;
    }
    fetchAgentSchools();
    fetchAgentEnquiries();
  }, [navigate]);

  const openEnquiryDetails = (enq: EnquiryRecord) => {
    setSelectedEnquiry(enq);
    setDetailStatus(normalizeStatus(enq.status));
    setDetailAssignedAgent(enq.assignedAgent || 'agent@pssr.com');
    setDetailInternalNotes(enq.internalNotes || enq.followUpNotes || '');
    setNewFollowUpEntry('');
    setDetailSaveMsg('');
  };

  const handleSaveEnquiryDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setIsSavingDetail(true);
    setDetailSaveMsg('');

    try {
      const payload: any = {
        status: detailStatus,
        assignedAgent: detailAssignedAgent.trim() || 'agent@pssr.com',
        internalNotes: detailInternalNotes.trim()
      };
      if (newFollowUpEntry.trim().length >= 2) {
        payload.followUpEntry = newFollowUpEntry.trim();
      }

      const res = await api.patch(`/agent/enquiries/${selectedEnquiry.id}`, payload);
      if (res.data.success && res.data.data) {
        const updated: EnquiryRecord = {
          ...res.data.data,
          status: normalizeStatus(res.data.data.status)
        };
        setEnquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setSelectedEnquiry(updated);
        setNewFollowUpEntry('');
        setDetailSaveMsg('Changes saved.');
      }
    } catch (err) {
      console.error('Failed to update enquiry', err);
    } finally {
      setIsSavingDetail(false);
    }
  };

  const handleQuickStatusChange = async (id: string, nextStatus: 'New' | 'In Progress' | 'Completed') => {
    try {
      const res = await api.patch(`/agent/enquiries/${id}`, { status: nextStatus });
      if (res.data.success && res.data.data) {
        const updated: EnquiryRecord = {
          ...res.data.data,
          status: normalizeStatus(res.data.data.status)
        };
        setEnquiries((prev) => prev.map((item) => (item.id === id ? updated : item)));
        if (selectedEnquiry?.id === id) {
          setSelectedEnquiry(updated);
          setDetailStatus(updated.status);
        }
      }
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleRegisterSchoolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSchoolErrorMsg('');
    setSchoolSuccessMsg('');

    if (formData.adminPassword !== formData.adminConfirmPassword) {
      setSchoolErrorMsg('Admin passwords do not match.');
      return;
    }

    setIsSubmittingSchool(true);
    try {
      const res = await api.post('/agent/schools/register', formData);
      if (res.data.success) {
        setSchoolSuccessMsg(
          res.data.message || `School "${formData.schoolName}" successfully provisioned.`
        );
        fetchAgentSchools();
        setTimeout(() => {
          setIsRegisterModalOpen(false);
          setSchoolSuccessMsg('');
        }, 1800);
      }
    } catch (err: any) {
      setSchoolErrorMsg(err.response?.data?.message || 'Failed to provision new school.');
    } finally {
      setIsSubmittingSchool(false);
    }
  };

  const handleSaveAgentPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErrorMsg('');
    setPasswordSuccessMsg('');

    if (!newAgentPassword || newAgentPassword.length < 4) {
      setPasswordErrorMsg('Password must be at least 4 characters long.');
      return;
    }
    if (newAgentPassword !== confirmAgentPassword) {
      setPasswordErrorMsg('Passwords do not match.');
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await api.post('/agent/change-password', {
        email: editAgentEmail,
        newPassword: newAgentPassword
      });
      if (res.data.success) {
        setPasswordSuccessMsg(res.data.message || 'Password updated successfully.');
        setTimeout(() => {
          setIsEditPasswordOpen(false);
          setPasswordSuccessMsg('');
          setNewAgentPassword('');
          setConfirmAgentPassword('');
        }, 1600);
      }
    } catch (err: any) {
      setPasswordErrorMsg(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  // Real DB-driven Metrics
  const newCount = enquiries.filter((e) => e.status === 'New').length;
  const inProgressCount = enquiries.filter((e) => e.status === 'In Progress').length;
  const completedCount = enquiries.filter((e) => e.status === 'Completed').length;
  const pendingFollowUps = enquiries.filter((e) => e.status !== 'Completed');

  const recentActivity = useMemo(() => {
    const events: Array<FollowUpEvent & { enquiryId: string; fullName: string }> = [];
    enquiries.forEach((enq) => {
      if (Array.isArray(enq.followUpHistory) && enq.followUpHistory.length > 0) {
        enq.followUpHistory.forEach((ev) => {
          events.push({ ...ev, enquiryId: enq.enquiryId, fullName: enq.fullName });
        });
      } else {
        events.push({
          id: `${enq.id}-created`,
          action: 'Enquiry Received',
          note: `${enq.enquiryType} enquiry from ${enq.fullName}`,
          by: 'System',
          createdAt: enq.createdAt,
          enquiryId: enq.enquiryId,
          fullName: enq.fullName
        });
      }
    });
    return events
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
  }, [enquiries]);

  // Filtered & Sorted Enquiries
  const filteredEnquiries = useMemo(() => {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const list = enquiries.filter((enq) => {
      if (statusFilter !== 'All' && enq.status !== statusFilter) return false;

      const createdMs = new Date(enq.createdAt).getTime();
      if (dateFilter === 'today' && createdMs < startOfToday.getTime()) return false;
      if (dateFilter === '7d' && createdMs < now - 7 * 86400000) return false;
      if (dateFilter === '30d' && createdMs < now - 30 * 86400000) return false;

      const q = enquirySearch.trim().toLowerCase();
      if (!q) return true;
      return (
        enq.enquiryId.toLowerCase().includes(q) ||
        enq.fullName.toLowerCase().includes(q) ||
        enq.email.toLowerCase().includes(q) ||
        enq.phone.toLowerCase().includes(q) ||
        (enq.organization || '').toLowerCase().includes(q) ||
        enq.enquiryType.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortOrder === 'name') {
        return a.fullName.localeCompare(b.fullName);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [enquiries, statusFilter, dateFilter, enquirySearch, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredEnquiries.length / PAGE_SIZE));
  const pagedEnquiries = filteredEnquiries.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, dateFilter, enquirySearch, sortOrder]);

  const filteredSchools = schools.filter(
    (s) =>
      s.name.toLowerCase().includes(schoolSearchTerm.toLowerCase()) ||
      s.schoolCode.toLowerCase().includes(schoolSearchTerm.toLowerCase()) ||
      s.adminEmail.toLowerCase().includes(schoolSearchTerm.toLowerCase())
  );

  const statusBadgeClass = (status: 'New' | 'In Progress' | 'Completed') => {
    if (status === 'Completed') {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
    if (status === 'In Progress') {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
    return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
  };

  const sidebarItems = [
    { id: 'overview' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'enquiries' as const, label: 'Enquiries', icon: Inbox, badge: newCount },
    { id: 'schools' as const, label: 'Client Schools', icon: Building, badge: schools.length }
  ];

  return (
    <div className="min-h-screen bg-[#111827] text-[#F3F4F6] flex">
      {/* LEFT SIDEBAR NAVIGATION (DESKTOP) */}
      <aside className="hidden md:flex w-60 shrink-0 bg-[#111827] border-r border-[#303B4D] flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="h-14 px-4 border-b border-[#303B4D] flex items-center gap-2.5">
            <img
              src="/pssr-logo.png"
              alt="PSSR Technologies"
              className="w-7 h-7 rounded object-contain bg-white p-0.5 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#F3F4F6] tracking-tight truncate">
                PSSR AGENT CRM
              </p>
              <p className="text-[10px] text-[#9CA3AF] truncate">
                Operations &amp; Leads
              </p>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full h-9 px-3 rounded-md text-xs font-medium flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#1F2937]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-[#243244] text-blue-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-[#303B4D] space-y-1.5">
          <button
            type="button"
            onClick={() => setIsEditPasswordOpen(true)}
            className="w-full h-9 px-3 rounded-md text-xs font-medium text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#1F2937] flex items-center gap-2.5 transition-colors"
          >
            <Key className="w-3.5 h-3.5 text-blue-400" />
            <span>Change Password</span>
          </button>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('agent_token');
              localStorage.removeItem('agent_data');
              navigate('/');
            }}
            className="w-full h-9 px-3 rounded-md text-xs font-medium text-[#9CA3AF] hover:text-red-400 hover:bg-[#1F2937] flex items-center gap-2.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER */}
        <header className="h-14 bg-[#1F2937] border-b border-[#303B4D] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden p-1.5 rounded text-[#9CA3AF] hover:text-[#F3F4F6]"
              aria-label="Toggle CRM Menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <h1 className="text-sm font-semibold text-[#F3F4F6]">
              {activeNav === 'overview'
                ? 'CRM Overview'
                : activeNav === 'enquiries'
                  ? 'Enquiry Management'
                  : 'Client Schools Directory'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setIsRegisterModalOpen(true)}
              className="h-8 px-3 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-md transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Provision School</span>
            </button>
          </div>
        </header>

        {/* MOBILE NAV DRAWER */}
        {mobileNavOpen && (
          <div className="md:hidden bg-[#1F2937] border-b border-[#303B4D] px-4 py-3 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded text-xs font-medium flex items-center justify-between ${
                  activeNav === item.id ? 'bg-blue-600 text-white' : 'text-[#9CA3AF]'
                }`}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && <span>{item.badge}</span>}
              </button>
            ))}
          </div>
        )}

        {/* PAGE BODY */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* VIEW 1: CRM OVERVIEW */}
          {activeNav === 'overview' && (
            <>
              {/* Real Database-Driven KPI Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-[#1F2937] border border-[#303B4D] space-y-1">
                  <span className="text-xs font-medium text-[#9CA3AF]">Total Enquiries</span>
                  <div className="text-2xl font-bold text-[#F3F4F6] font-mono">
                    {enquiries.length}
                  </div>
                  <span className="text-[11px] text-[#9CA3AF] block">All website leads</span>
                </div>

                <div className="p-4 rounded-lg bg-[#1F2937] border border-[#303B4D] space-y-1">
                  <span className="text-xs font-medium text-[#9CA3AF]">New Enquiries</span>
                  <div className="text-2xl font-bold text-blue-400 font-mono">{newCount}</div>
                  <span className="text-[11px] text-[#9CA3AF] block">Awaiting initial review</span>
                </div>

                <div className="p-4 rounded-lg bg-[#1F2937] border border-[#303B4D] space-y-1">
                  <span className="text-xs font-medium text-[#9CA3AF]">In Progress</span>
                  <div className="text-2xl font-bold text-amber-400 font-mono">
                    {inProgressCount}
                  </div>
                  <span className="text-[11px] text-[#9CA3AF] block">Active follow-ups</span>
                </div>

                <div className="p-4 rounded-lg bg-[#1F2937] border border-[#303B4D] space-y-1">
                  <span className="text-xs font-medium text-[#9CA3AF]">Completed</span>
                  <div className="text-2xl font-bold text-emerald-400 font-mono">
                    {completedCount}
                  </div>
                  <span className="text-[11px] text-[#9CA3AF] block">Resolved enquiries</span>
                </div>
              </div>

              {/* Recent Enquiries + Pending Follow-ups & Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-[#1F2937] border border-[#303B4D] rounded-lg overflow-hidden">
                  <div className="px-4 py-3.5 border-b border-[#303B4D] flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#F3F4F6]">Recent Enquiries</h2>
                    <button
                      type="button"
                      onClick={() => setActiveNav('enquiries')}
                      className="text-xs font-medium text-blue-400 hover:underline"
                    >
                      View all ({enquiries.length})
                    </button>
                  </div>

                  {enquiries.length === 0 ? (
                    <div className="p-8 text-center text-xs text-[#9CA3AF]">
                      No enquiries submitted yet. Public enquiries from the website will appear here.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#303B4D]">
                      {enquiries.slice(0, 5).map((enq) => (
                        <div
                          key={enq.id}
                          onClick={() => openEnquiryDetails(enq)}
                          className="p-4 hover:bg-[#243244]/50 cursor-pointer transition-colors flex items-start justify-between gap-4"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-semibold text-blue-400">
                                {enq.enquiryId}
                              </span>
                              <span className="text-xs font-semibold text-[#F3F4F6] truncate">
                                {enq.fullName}
                              </span>
                            </div>
                            <p className="text-xs text-[#9CA3AF] truncate">
                              {enq.enquiryType}
                              {enq.organization ? ` · ${enq.organization}` : ''}
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-medium shrink-0 ${statusBadgeClass(
                              enq.status
                            )}`}
                          >
                            {enq.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 space-y-6">
                  {/* Pending Follow-ups */}
                  <div className="bg-[#1F2937] border border-[#303B4D] rounded-lg overflow-hidden">
                    <div className="px-4 py-3.5 border-b border-[#303B4D] flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-[#F3F4F6]">
                        Pending Follow-Ups ({pendingFollowUps.length})
                      </h2>
                    </div>
                    {pendingFollowUps.length === 0 ? (
                      <div className="p-5 text-xs text-[#9CA3AF]">
                        All enquiries are currently completed.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#303B4D]">
                        {pendingFollowUps.slice(0, 4).map((enq) => (
                          <div
                            key={enq.id}
                            onClick={() => openEnquiryDetails(enq)}
                            className="px-4 py-3 hover:bg-[#243244]/50 cursor-pointer flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[#F3F4F6] truncate">
                                {enq.fullName} ({enq.enquiryId})
                              </p>
                              <p className="text-[11px] text-[#9CA3AF] truncate">
                                {enq.phone} · {enq.assignedAgent}
                              </p>
                            </div>
                            <span className="text-[11px] text-blue-400 font-medium shrink-0">
                              Open
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Recent Activity */}
                  <div className="bg-[#1F2937] border border-[#303B4D] rounded-lg overflow-hidden">
                    <div className="px-4 py-3.5 border-b border-[#303B4D]">
                      <h2 className="text-sm font-semibold text-[#F3F4F6]">Recent Activity</h2>
                    </div>
                    {recentActivity.length === 0 ? (
                      <div className="p-5 text-xs text-[#9CA3AF]">
                        Activity updates will appear as enquiries arrive and are managed.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#303B4D]">
                        {recentActivity.map((ev) => (
                          <div key={ev.id} className="px-4 py-3 space-y-0.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-[#F3F4F6]">
                                {ev.action} · {ev.enquiryId}
                              </span>
                              <span className="text-[10px] text-[#9CA3AF]">
                                {new Date(ev.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#9CA3AF] truncate">{ev.note}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* VIEW 2: ENQUIRY MANAGEMENT */}
          {activeNav === 'enquiries' && (
            <div className="bg-[#1F2937] rounded-lg border border-[#303B4D] overflow-hidden">
              <div className="p-4 border-b border-[#303B4D] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-sm text-[#F3F4F6]">
                    Enquiries ({filteredEnquiries.length})
                  </h2>
                  <p className="text-xs text-[#9CA3AF]">
                    Click any enquiry row to view full details, internal notes, and follow-up history.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={enquirySearch}
                      onChange={(e) => setEnquirySearch(e.target.value)}
                      placeholder="Search ID, name, email, org..."
                      className="h-8 w-52 bg-[#243244] border border-[#303B4D] rounded-md pl-8 pr-3 text-xs text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="h-8 bg-[#243244] border border-[#303B4D] rounded-md px-2.5 text-xs text-[#F3F4F6] focus:outline-none focus:border-blue-500"
                  >
                    <option value="All">All Statuses</option>
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <select
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value as any)}
                    className="h-8 bg-[#243244] border border-[#303B4D] rounded-md px-2.5 text-xs text-[#F3F4F6] focus:outline-none focus:border-blue-500"
                  >
                    <option value="all">All Dates</option>
                    <option value="today">Today</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      setSortOrder((prev) =>
                        prev === 'newest' ? 'oldest' : prev === 'oldest' ? 'name' : 'newest'
                      )
                    }
                    className="h-8 px-2.5 bg-[#243244] border border-[#303B4D] rounded-md text-xs text-[#F3F4F6] inline-flex items-center gap-1.5"
                    title="Cycle sort order"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-blue-400" />
                    <span>
                      {sortOrder === 'newest'
                        ? 'Newest'
                        : sortOrder === 'oldest'
                          ? 'Oldest'
                          : 'Name A–Z'}
                    </span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#243244] text-[#9CA3AF] font-medium text-[11px] uppercase tracking-wider border-b border-[#303B4D]">
                      <th className="py-2.5 px-4">Enquiry ID</th>
                      <th className="py-2.5 px-4">Customer Name</th>
                      <th className="py-2.5 px-4">Email &amp; Phone</th>
                      <th className="py-2.5 px-4">Organisation</th>
                      <th className="py-2.5 px-4">Enquiry Type</th>
                      <th className="py-2.5 px-4">Submitted</th>
                      <th className="py-2.5 px-4">Assigned Agent</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303B4D]">
                    {pagedEnquiries.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-10 text-center text-[#9CA3AF]">
                          No enquiries match the selected filters.
                        </td>
                      </tr>
                    ) : (
                      pagedEnquiries.map((enq) => (
                        <tr
                          key={enq.id}
                          className="hover:bg-[#243244]/50 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono font-semibold text-blue-400 whitespace-nowrap">
                            {enq.enquiryId}
                          </td>
                          <td className="py-3 px-4 font-medium text-[#F3F4F6] whitespace-nowrap">
                            {enq.fullName}
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-[#F3F4F6]">{enq.email}</div>
                            <div className="text-[11px] text-[#9CA3AF]">{enq.phone}</div>
                          </td>
                          <td className="py-3 px-4 text-[#9CA3AF]">
                            {enq.organization || '—'}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded bg-[#243244] border border-[#303B4D] text-[#F3F4F6] text-[11px]">
                              {enq.enquiryType}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#9CA3AF] whitespace-nowrap">
                            {new Date(enq.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-[#9CA3AF] whitespace-nowrap">
                            {enq.assignedAgent}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={enq.status}
                              onChange={(e) =>
                                handleQuickStatusChange(
                                  enq.id,
                                  e.target.value as 'New' | 'In Progress' | 'Completed'
                                )
                              }
                              className="h-7 bg-[#243244] border border-[#303B4D] rounded px-2 text-xs text-[#F3F4F6] focus:outline-none focus:border-blue-500"
                            >
                              <option value="New">New</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEnquiryDetails(enq)}
                              className="px-2.5 py-1 rounded bg-[#243244] hover:bg-blue-600 text-[#F3F4F6] hover:text-white border border-[#303B4D] text-[11px] font-medium transition-colors"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-4 py-3 border-t border-[#303B4D] flex items-center justify-between text-xs text-[#9CA3AF]">
                  <span>
                    Page {currentPage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="p-1.5 rounded border border-[#303B4D] disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="p-1.5 rounded border border-[#303B4D] disabled:opacity-40"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: CLIENT SCHOOLS ROSTER */}
          {activeNav === 'schools' && (
            <div className="bg-[#1F2937] rounded-lg border border-[#303B4D] overflow-hidden">
              <div className="p-4 border-b border-[#303B4D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-sm text-[#F3F4F6]">
                    Provisioned Client Schools ({filteredSchools.length})
                  </h2>
                  <p className="text-xs text-[#9CA3AF]">
                    Registered institutions provisioned internally by authorized PSSR agents.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={schoolSearchTerm}
                    onChange={(e) => setSchoolSearchTerm(e.target.value)}
                    placeholder="Search school name or code..."
                    className="w-full h-8 bg-[#243244] border border-[#303B4D] rounded-md pl-8 pr-3 text-xs text-[#F3F4F6] placeholder-[#9CA3AF] focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {addUserSuccess && (
                <div className="mx-4 mt-3 p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/50 text-emerald-400 text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{addUserSuccess}</span>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#243244] text-[#9CA3AF] font-medium text-[11px] uppercase tracking-wider border-b border-[#303B4D]">
                      <th className="py-2.5 px-4">Code</th>
                      <th className="py-2.5 px-4">School Name</th>
                      <th className="py-2.5 px-4">Admin Contact</th>
                      <th className="py-2.5 px-4">Location</th>
                      <th className="py-2.5 px-4 text-center">Students</th>
                      <th className="py-2.5 px-4 text-right">Portal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#303B4D]">
                    {isLoading ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#9CA3AF]">
                          Loading schools...
                        </td>
                      </tr>
                    ) : filteredSchools.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#9CA3AF]">
                          No provisioned schools found.
                        </td>
                      </tr>
                    ) : (
                      filteredSchools.map((sch) => (
                        <tr key={sch.id} className="hover:bg-[#243244]/50 transition-colors">
                          <td className="py-3 px-4 font-mono font-semibold text-blue-400">
                            {sch.schoolCode}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#F3F4F6]">{sch.name}</p>
                            <p className="text-[11px] text-[#9CA3AF]">{sch.email || sch.phone}</p>
                          </td>
                          <td className="py-3 px-4">
                            <p className="text-[#F3F4F6]">{sch.adminName}</p>
                            <p className="text-[11px] text-[#9CA3AF] font-mono">{sch.adminEmail}</p>
                          </td>
                          <td className="py-3 px-4 text-[#9CA3AF]">
                            {sch.city}, {sch.state}
                          </td>
                          <td className="py-3 px-4 text-center font-mono text-[#F3F4F6]">
                            {sch.studentCount}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setAddUserSchool(sch);
                                  setAddUserError('');
                                  setAddUserForm({
                                    role: 'staff',
                                    fullName: '',
                                    email: '',
                                    phone: '',
                                    designation: 'Teacher',
                                    password: ''
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#243244] hover:bg-emerald-600 text-[#F3F4F6] hover:text-white border border-[#303B4D] rounded text-[11px] font-medium transition-colors"
                              >
                                <UserPlus className="w-3 h-3" />
                                <span>Add User</span>
                              </button>
                              <button
                                type="button"
                                disabled={enteringSchoolId === sch.id}
                                onClick={async () => {
                                  setEnteringSchoolId(sch.id);
                                  try {
                                    const res = await api.post(`/agent/schools/${sch.id}/access`);
                                    if (res.data.success) {
                                      enterSchoolAsAgent(res.data.token, res.data.user, res.data.school);
                                      navigate('/admin/dashboard');
                                    }
                                  } catch (err) {
                                    console.error('Failed to enter school portal', err);
                                  } finally {
                                    setEnteringSchoolId(null);
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded text-[11px] font-medium transition-colors"
                              >
                                <span>{enteringSchoolId === sch.id ? 'Opening...' : 'Manage Portal'}</span>
                                <ExternalLink className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                title="Open Public School Page"
                                onClick={() => navigate(`/school/${sch.schoolCode}`)}
                                className="inline-flex items-center px-2 py-1 bg-[#243244] hover:bg-gray-700 text-[#9CA3AF] hover:text-[#F3F4F6] border border-[#303B4D] rounded text-[11px] transition-colors"
                              >
                                Public
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ENQUIRY DETAILS & FOLLOW-UP MODAL */}
      <Modal
        isOpen={Boolean(selectedEnquiry)}
        onClose={() => setSelectedEnquiry(null)}
        title={`Enquiry Details · ${selectedEnquiry?.enquiryId || ''}`}
      >
        {selectedEnquiry && (
          <div className="space-y-4 text-xs">
            {/* Customer Header */}
            <div className="p-3.5 rounded-lg bg-[#243244] border border-[#303B4D] space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-semibold text-[#F3F4F6]">
                    {selectedEnquiry.fullName}
                  </h4>
                  <p className="text-[11px] text-[#9CA3AF]">
                    {selectedEnquiry.organization || 'Individual / Not specified'} ·{' '}
                    <span className="text-blue-400">{selectedEnquiry.enquiryType}</span>
                  </p>
                </div>
                <span className="text-[10px] text-[#9CA3AF]">
                  {new Date(selectedEnquiry.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex flex-wrap gap-3 pt-1 text-[11px]">
                <a
                  href={`mailto:${selectedEnquiry.email}`}
                  className="inline-flex items-center gap-1 text-blue-400 hover:underline"
                >
                  <Mail className="w-3 h-3" />
                  <span>{selectedEnquiry.email}</span>
                </a>
                <a
                  href={`tel:${selectedEnquiry.phone}`}
                  className="inline-flex items-center gap-1 text-blue-400 hover:underline"
                >
                  <Phone className="w-3 h-3" />
                  <span>{selectedEnquiry.phone}</span>
                </a>
              </div>
            </div>

            {/* Original Message */}
            <div className="space-y-1">
              <span className="text-[11px] font-medium text-[#9CA3AF] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Original Enquiry Message</span>
              </span>
              <p className="p-3 rounded-lg bg-[#243244] border border-[#303B4D] text-[#F3F4F6] leading-relaxed">
                {selectedEnquiry.description}
              </p>
            </div>

            {/* Management Form */}
            <form onSubmit={handleSaveEnquiryDetails} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#9CA3AF] mb-1">
                    Status
                  </label>
                  <select
                    value={detailStatus}
                    onChange={(e) => setDetailStatus(e.target.value as any)}
                    className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6] focus:outline-none focus:border-blue-500"
                  >
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#9CA3AF] mb-1">
                    Assigned Agent
                  </label>
                  <div className="relative">
                    <UserCheck className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={detailAssignedAgent}
                      onChange={(e) => setDetailAssignedAgent(e.target.value)}
                      className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md pl-8 pr-3 text-xs text-[#F3F4F6] focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#9CA3AF] mb-1">
                  Internal Notes
                </label>
                <textarea
                  rows={2}
                  value={detailInternalNotes}
                  onChange={(e) => setDetailInternalNotes(e.target.value)}
                  placeholder="Internal context for the team..."
                  className="w-full bg-[#243244] border border-[#303B4D] rounded-md p-2.5 text-xs text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#9CA3AF] mb-1">
                  Record New Follow-Up
                </label>
                <input
                  type="text"
                  value={newFollowUpEntry}
                  onChange={(e) => setNewFollowUpEntry(e.target.value)}
                  placeholder="e.g. Called principal, demo scheduled for Friday 11 AM"
                  className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6] placeholder-[#9CA3AF] focus:outline-none focus:border-blue-500"
                />
              </div>

              {detailSaveMsg && (
                <div className="p-2 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{detailSaveMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingDetail}
                className="w-full h-9 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-md transition-colors disabled:opacity-50"
              >
                {isSavingDetail ? 'Saving...' : 'Save Updates'}
              </button>
            </form>

            {/* Follow-Up History */}
            {Array.isArray(selectedEnquiry.followUpHistory) &&
              selectedEnquiry.followUpHistory.length > 0 && (
                <div className="pt-2 border-t border-[#303B4D] space-y-2">
                  <span className="text-[11px] font-medium text-[#9CA3AF] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Follow-Up History</span>
                  </span>
                  <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                    {selectedEnquiry.followUpHistory.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-2 rounded bg-[#243244]/70 border border-[#303B4D] text-[11px]"
                      >
                        <div className="flex items-center justify-between text-[#9CA3AF]">
                          <span className="font-semibold text-[#F3F4F6]">{ev.action}</span>
                          <span>{new Date(ev.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-[#9CA3AF] mt-0.5">{ev.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </Modal>

      {/* CHANGE PASSWORD MODAL */}
      <Modal
        isOpen={isEditPasswordOpen}
        onClose={() => setIsEditPasswordOpen(false)}
        title="Change Agent Security Password"
      >
        <form onSubmit={handleSaveAgentPassword} className="space-y-3.5 text-xs">
          {passwordSuccessMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-md font-medium">
              {passwordSuccessMsg}
            </div>
          )}
          {passwordErrorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-md font-medium">
              {passwordErrorMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
              Agent Email / Login ID
            </label>
            <input
              type="text"
              readOnly
              value={editAgentEmail}
              onChange={(e) => setEditAgentEmail(e.target.value)}
              className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#9CA3AF]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
              New Password *
            </label>
            <input
              type="password"
              required
              value={newAgentPassword}
              onChange={(e) => setNewAgentPassword(e.target.value)}
              className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
              Confirm Password *
            </label>
            <input
              type="password"
              required
              value={confirmAgentPassword}
              onChange={(e) => setConfirmAgentPassword(e.target.value)}
              className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
            />
          </div>
          <button
            type="submit"
            disabled={isSavingPassword}
            className="w-full h-9 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-md transition-colors disabled:opacity-50"
          >
            {isSavingPassword ? 'Updating...' : 'Update Agent Password'}
          </button>
        </form>
      </Modal>

      {/* PROVISION BUYER SCHOOL MODAL (INTERNAL AGENT ONLY) */}
      <Modal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        title="Provision Client School"
      >
        <form onSubmit={handleRegisterSchoolSubmit} className="space-y-3.5 text-xs">
          {schoolSuccessMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-md font-medium">
              {schoolSuccessMsg}
            </div>
          )}
          {schoolErrorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-md font-medium">
              {schoolErrorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                School Name *
              </label>
              <input
                type="text"
                name="schoolName"
                required
                value={formData.schoolName}
                onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                School Code *
              </label>
              <input
                type="text"
                name="schoolCode"
                required
                value={formData.schoolCode}
                onChange={(e) =>
                  setFormData({ ...formData, schoolCode: e.target.value.toUpperCase() })
                }
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs font-mono text-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                School Email *
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                School Phone *
              </label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Address *
              </label>
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Admin Full Name *
              </label>
              <input
                type="text"
                name="adminFullName"
                required
                value={formData.adminFullName}
                onChange={(e) => setFormData({ ...formData, adminFullName: e.target.value })}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Admin Login ID / Email *
              </label>
              <input
                type="text"
                name="adminEmail"
                required
                value={formData.adminEmail}
                onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Admin Password *
              </label>
              <input
                type="password"
                name="adminPassword"
                required
                value={formData.adminPassword}
                onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Confirm Password *
              </label>
              <input
                type="password"
                name="adminConfirmPassword"
                required
                value={formData.adminConfirmPassword}
                onChange={(e) =>
                  setFormData({ ...formData, adminConfirmPassword: e.target.value })
                }
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmittingSchool}
            className="w-full h-9 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-md transition-colors disabled:opacity-50"
          >
            {isSubmittingSchool ? 'Provisioning School...' : 'Provision School License'}
          </button>
        </form>
      </Modal>

      {/* ADD USER TO SCHOOL MODAL */}
      <Modal
        isOpen={Boolean(addUserSchool)}
        onClose={() => setAddUserSchool(null)}
        title={`Add User · ${addUserSchool?.name || ''}`}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!addUserSchool) return;
            setAddUserError('');
            setIsAddingUser(true);
            try {
              const res = await api.post(`/agent/schools/${addUserSchool.id}/users`, addUserForm);
              if (res.data.success) {
                setAddUserSuccess(res.data.message);
                setAddUserSchool(null);
                fetchAgentSchools();
                setTimeout(() => setAddUserSuccess(''), 5000);
              }
            } catch (err: any) {
              setAddUserError(err?.response?.data?.message || 'Failed to add user.');
            } finally {
              setIsAddingUser(false);
            }
          }}
          className="space-y-3.5 text-xs"
        >
          {addUserError && (
            <div className="p-2.5 bg-red-950/40 border border-red-800/50 text-red-400 rounded-md">
              {addUserError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Account Role *
              </label>
              <select
                value={addUserForm.role}
                onChange={(e) => {
                  const nextRole = e.target.value as 'admin' | 'staff';
                  setAddUserForm((prev) => ({
                    ...prev,
                    role: nextRole,
                    designation: nextRole === 'admin' ? 'School Administrator' : 'Teacher'
                  }));
                }}
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              >
                <option value="staff">Staff / Teacher</option>
                <option value="admin">School Administrator</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Designation
              </label>
              <input
                type="text"
                value={addUserForm.designation}
                onChange={(e) => setAddUserForm({ ...addUserForm, designation: e.target.value })}
                placeholder="Teacher / Principal"
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={addUserForm.fullName}
                onChange={(e) => setAddUserForm({ ...addUserForm, fullName: e.target.value })}
                placeholder="e.g. Rajesh Sharma"
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={addUserForm.phone}
                onChange={(e) => setAddUserForm({ ...addUserForm, phone: e.target.value })}
                placeholder="9876543210"
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Login Email / ID *
              </label>
              <input
                type="text"
                required
                value={addUserForm.email}
                onChange={(e) => setAddUserForm({ ...addUserForm, email: e.target.value })}
                placeholder="e.g. teacher@school.com"
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CA3AF] mb-1">
                Password (min 6 chars) *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={addUserForm.password}
                onChange={(e) => setAddUserForm({ ...addUserForm, password: e.target.value })}
                placeholder="••••••••"
                className="w-full h-9 bg-[#243244] border border-[#303B4D] rounded-md px-3 text-xs text-[#F3F4F6]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isAddingUser}
            className="w-full h-9 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-md transition-colors disabled:opacity-50"
          >
            {isAddingUser ? 'Creating User...' : 'Create School User'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default AgentDashboardPage;
