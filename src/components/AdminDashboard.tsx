import React, { useState, useEffect, useCallback } from 'react';
import type { Language, PublicConnectSubmission } from '../types';
import { API_URLS } from '../config/api';
import {
  Lock,
  X,
  Users,
  Download,
  LogOut,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Mail,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import {
  buildGmailComposeUrl,
  buildMailtoComposeUrl,
  isMobileDevice,
  isValidEmail
} from '../utils/petitionEmail';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const AdminDashboard: React.FC<Props> = ({ isOpen, onClose, lang }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<'New' | 'Under Review' | 'Action Taken' | 'Closed' | 'password'>('New');
  const [submissions, setSubmissions] = useState<PublicConnectSubmission[]>([]);
  const [selectedSub, setSelectedSub] = useState<PublicConnectSubmission | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [replyDraft, setReplyDraft] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);
  const [isSavingUpdate, setIsSavingUpdate] = useState(false);
  const [updateFeedback, setUpdateFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loginNotice, setLoginNotice] = useState('');

  // Password Change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwChangeStatus, setPwChangeStatus] = useState<{ success?: string; error?: string } | null>(null);
  const [isChangingPw, setIsChangingPw] = useState(false);

  const loadSubmissions = useCallback(async (token: string) => {
    try {
      const res = await fetch(API_URLS.submissions, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
      } else {
        setSubmissions([]);
      }
    } catch {
      setSubmissions([]);
    }
  }, []);

  // Check existing session token on mount / open
  useEffect(() => {
    if (!isOpen) return;
    const token = sessionStorage.getItem('admin_token');
    if (!token) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(API_URLS.adminVerify, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (cancelled) return;
        if (res.ok) {
          setIsAuthenticated(true);
          loadSubmissions(token);
        } else {
          sessionStorage.removeItem('admin_token');
          setIsAuthenticated(false);
        }
      } catch {
        if (!cancelled) {
          sessionStorage.removeItem('admin_token');
          setIsAuthenticated(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOpen, loadSubmissions]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      const res = await fetch(API_URLS.adminLogin, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem('admin_token', data.token);
        setIsAuthenticated(true);
        setPassword('');
        setLoginNotice('');
        loadSubmissions(data.token);
      } else {
        const errData = await res.json().catch(() => ({}));
        setLoginError(errData.error || 'Invalid credentials');
      }
    } catch {
      setLoginError(
        lang === 'mr'
          ? 'सुरक्षित प्रमाणीकरण सर्व्हरशी संपर्क होऊ शकला नाही. (Express Backend API offline)'
          : 'Unable to connect to the secure authentication backend API.'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    const token = sessionStorage.getItem('admin_token');
    if (token) {
      try {
        await fetch(API_URLS.adminLogout, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch { }
    }
    sessionStorage.removeItem('admin_token');
    setIsAuthenticated(false);
    setSelectedSub(null);
    setPassword('');
  };

  const selectSubmission = (sub: PublicConnectSubmission) => {
    if (selectedSub?.id === sub.id) {
      setSelectedSub(null);
      setReplyDraft('');
      setReplyError(null);
      setUpdateFeedback(null);
      return;
    }
    setSelectedSub(sub);
    setNotesDraft(sub.adminNotes || '');
    setReplyDraft('');
    setReplyError(null);
    setUpdateFeedback(null);
  };

  // Close Admin modal on browser/device Back button and lock background scroll
  useEffect(() => {
    if (!isOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const stateTag = { modal: 'admin-dashboard' };
    window.history.pushState(stateTag, '');

    const handlePopState = () => {
      onClose();
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('popstate', handlePopState);
    };
  }, [isOpen, onClose]);

  const handleReplyViaGmail = () => {
    if (!selectedSub) return;
    setReplyError(null);

    if (!isValidEmail(selectedSub.email)) {
      setReplyError('This petition does not have a valid citizen email address.');
      return;
    }

    if (!replyDraft.trim()) {
      setReplyError('Please enter a reply message before opening Gmail.');
      return;
    }

    const payload = {
      to: selectedSub.email!,
      subject: selectedSub.subject,
      body: replyDraft,
    };

    if (isMobileDevice()) {
      window.location.href = buildMailtoComposeUrl(payload);
      return;
    }

    const gmailUrl = buildGmailComposeUrl(payload);
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };

  const updateSubStatus = async (
    id: string,
    newStatus: PublicConnectSubmission['status'],
    notes?: string,
  ) => {
    const token = sessionStorage.getItem('admin_token');
    if (!token) {
      setIsAuthenticated(false);
      setLoginError('Session expired. Please log in again.');
      return;
    }

    setIsSavingUpdate(true);
    setUpdateFeedback(null);

    try {
      const res = await fetch(`${API_URLS.submissions}/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus, adminNotes: notes })
      });

      if (res.status === 401) {
        sessionStorage.removeItem('admin_token');
        setIsAuthenticated(false);
        setSelectedSub(null);
        setLoginError('Session expired or invalidated. Please sign in again.');
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setUpdateFeedback({ type: 'error', text: errData.error || 'Failed to update submission.' });
        return;
      }

      const data = await res.json();
      const savedSub: PublicConnectSubmission = data.submission || {
        ...selectedSub!,
        status: newStatus,
        adminNotes: notes !== undefined ? notes : selectedSub?.adminNotes || '',
      };

      setSubmissions((prev) => prev.map((s) => (s.id === id ? savedSub : s)));
      if (selectedSub && selectedSub.id === id) {
        setSelectedSub(savedSub);
        setNotesDraft(savedSub.adminNotes || '');
      }
      setUpdateFeedback({ type: 'success', text: 'Changes saved.' });
    } catch {
      setUpdateFeedback({ type: 'error', text: 'Unable to reach server while saving changes.' });
    } finally {
      setIsSavingUpdate(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwChangeStatus(null);

    if (newPassword !== confirmPassword) {
      setPwChangeStatus({ error: 'New password and confirmation do not match.' });
      return;
    }

    if (newPassword.length < 4 || newPassword.length > 12) {
      setPwChangeStatus({ error: 'New password must be between 4 and 12 characters long.' });
      return;
    }

    const token = sessionStorage.getItem('admin_token');
    if (!token) {
      setPwChangeStatus({ error: 'Session expired. Please log in again.' });
      return;
    }

    setIsChangingPw(true);
    try {
      const res = await fetch(API_URLS.adminChangePassword, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (res.ok) {
        sessionStorage.removeItem('admin_token');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPwChangeStatus(null);
        setSelectedSub(null);
        setSubmissions([]);
        setIsAuthenticated(false);
        setActiveTab('New');
        setLoginNotice('Password updated securely. All previous sessions were invalidated—please sign in with your new password.');
      } else {
        const errData = await res.json().catch(() => ({}));
        setPwChangeStatus({ error: errData.error || 'Failed to update password.' });
      }
    } catch (err: any) {
      setPwChangeStatus({ error: err.message || 'Server connection error.' });
    } finally {
      setIsChangingPw(false);
    }
  };

  const exportCSV = () => {
    const headers = ['RefNo', 'Date', 'Full Name', 'Mobile Number', 'Email Address', 'Village / City', 'Subject', 'Detailed Message', 'Status', 'Admin Notes'];
    const rows = submissions.map(s => [
      `"${s.refNo}"`,
      `"${s.date}"`,
      `"${s.fullName}"`,
      `"${s.mobile}"`,
      `"${(s.email || '').replace(/"/g, '""')}"`,
      `"${s.village}"`,
      `"${s.subject.replace(/"/g, '""')}"`,
      `"${s.message.replace(/"/g, '""')}"`,
      `"${s.status}"`,
      `"${(s.adminNotes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rajesh_tope_citizen_petitions_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white overscroll-none">
      <div className="relative w-full h-full bg-white overflow-hidden flex flex-col">
        {/* Header Bar */}
        <div className="px-5 py-3.5 border-b border-[#E7EAF0] bg-[#17243A] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#C58B45] text-white flex items-center justify-center font-bold text-xs shrink-0">
              RT
            </div>
            <div>
              <h3 className="font-bold text-xs sm:text-sm tracking-wide">
                {lang === 'mr' ? 'प्रशासक नियंत्रण कक्ष (Admin Control Room)' : 'Office of Rajesh Tope – Admin Panel'}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-slate-300">
                Ghansawangi • Jalna • Citizen Petitions & Review
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-xs text-white hover:bg-white/20 transition-colors min-h-[36px]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {!isAuthenticated ? (
          /* Secure Login Prompt (No Demo PIN, Generic Error Messages, Server Protected) */
          <div className="p-6 sm:p-12 max-w-md mx-auto text-center space-y-5">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF5EE] border border-[#EAD7BE] text-[#C58B45] flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>

            <div>
              <h4 className="text-base sm:text-lg font-bold text-[#17243A]">
                {lang === 'mr' ? 'प्रशासक सुरक्षा पडताळणी' : 'Authorized Access Verification'}
              </h4>
              <p className="text-xs text-[#667085] mt-1">
                {lang === 'mr'
                  ? 'नागरिक निवेदने व्यवस्थापनासाठी प्रशासक पासवर्ड प्रविष्ट करा.'
                  : 'Please enter authorized administrator credentials to manage citizen representations.'}
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5 text-left">
              {loginNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{loginNotice}</span>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#17243A] mb-1">
                  Administrator Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EAF0] text-sm text-[#17243A] focus:outline-none focus:border-[#17243A] min-h-[44px]"
                  autoFocus
                  required
                />
                {loginError && (
                  <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{loginError}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-2.5 rounded-xl bg-[#17243A] hover:bg-[#243B53] text-white text-xs font-bold transition-colors min-h-[44px] disabled:opacity-50"
              >
                {isLoggingIn ? 'Authenticating...' : 'Sign In'}
              </button>
            </form>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top Sub-nav Tabs: Citizen Petitions -> Under Review -> Action Taken -> Closed -> Security & Password */}
            <div className="px-4 sm:px-5 py-2.5 bg-[#F7F8FA] border-b border-[#E7EAF0] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {(
                  [
                    { id: 'New', label: lang === 'mr' ? 'नागरिक निवेदने' : 'Citizen Petitions' },
                    { id: 'Under Review', label: 'Under Review' },
                    { id: 'Action Taken', label: 'Action Taken' },
                    { id: 'Closed', label: 'Closed' },
                  ] as const
                ).map((tab) => {
                  const count = submissions.filter((s) => s.status === tab.id).length;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSelectedSub(null);
                        setUpdateFeedback(null);
                      }}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[36px] shrink-0 ${
                        isActive
                          ? 'bg-white text-[#17243A] shadow-sm border border-[#E7EAF0]'
                          : 'text-[#667085] hover:text-[#17243A]'
                      }`}
                    >
                      {tab.id === 'New' && <Users className="w-3.5 h-3.5 text-[#C58B45]" />}
                      <span>{tab.label}</span>
                      <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#FAF5EE] text-[#A66E2E] text-[10px] font-mono">
                        {count}
                      </span>
                    </button>
                  );
                })}

                <button
                  onClick={() => {
                    setActiveTab('password');
                    setSelectedSub(null);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all min-h-[36px] shrink-0 ${
                    activeTab === 'password'
                      ? 'bg-white text-[#17243A] shadow-sm border border-[#E7EAF0]'
                      : 'text-[#667085] hover:text-[#17243A]'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#C58B45]" />
                  <span>Security & Password</span>
                </button>
              </div>

              {activeTab !== 'password' && (
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E7EAF0] bg-white text-xs font-semibold text-[#17243A] hover:bg-[#F7F8FA] transition-colors min-h-[36px] shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-[#C58B45]" />
                  <span className="hidden sm:inline">{lang === 'mr' ? 'CSV एक्सपोर्ट' : 'Export CSV'}</span>
                </button>
              )}
            </div>

            {/* Tab 1..4: Workflow Status Petitions (Full-width expandable accordion) */}
            {activeTab !== 'password' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#667085] pb-2 border-b border-[#E7EAF0]">
                    <span className="font-semibold text-[#17243A]">
                      {submissions.filter((s) => s.status === activeTab).length}{' '}
                      {activeTab === 'New' ? 'New Citizen Petitions' : `${activeTab} Petitions`}
                    </span>
                    <span className="text-[11px]">Click a petition to expand details, reply &amp; update status</span>
                  </div>

                  {submissions.filter((s) => s.status === activeTab).length === 0 ? (
                    <div className="py-14 flex flex-col items-center justify-center text-center text-[#667085] text-xs">
                      <Users className="w-7 h-7 text-[#D0D6E2] mb-2" />
                      <span>
                        No petitions in{' '}
                        <strong className="text-[#17243A]">
                          {activeTab === 'New' ? 'Citizen Petitions' : activeTab}
                        </strong>
                        .
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {submissions
                        .filter((s) => s.status === activeTab)
                        .map((sub) => {
                          const isExpanded = selectedSub?.id === sub.id;
                          return (
                            <div
                              key={sub.id}
                              className={`rounded-xl border transition-all overflow-hidden ${
                                isExpanded
                                  ? 'border-[#17243A] bg-[#FAF5EE]/30 shadow-sm'
                                  : 'border-[#E7EAF0] bg-white hover:border-[#17243A]/40'
                              }`}
                            >
                              {/* Petition Summary Row (click to expand below) */}
                              <button
                                type="button"
                                onClick={() => selectSubmission(sub)}
                                className="w-full text-left p-3.5 sm:p-4 text-xs focus:outline-none"
                              >
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="font-mono font-bold text-[#A66E2E]">
                                    {sub.refNo}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        sub.status === 'New'
                                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                          : sub.status === 'Under Review'
                                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                            : sub.status === 'Action Taken'
                                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                                      }`}
                                    >
                                      {sub.status}
                                    </span>
                                    <ChevronDown
                                      className={`w-4 h-4 text-[#667085] transition-transform duration-200 ${
                                        isExpanded ? 'rotate-180 text-[#17243A]' : ''
                                      }`}
                                    />
                                  </div>
                                </div>
                                <div className="font-bold text-[#17243A] text-xs sm:text-sm mb-0.5">
                                  {sub.fullName}
                                </div>
                                <div className="text-[#667085] line-clamp-1 mb-1.5 font-medium">
                                  {sub.subject}
                                </div>
                                <div className="flex items-center justify-between text-[11px] text-[#667085] pt-1 border-t border-[#F1F3F6]">
                                  <span>{sub.village}</span>
                                  <span className="font-mono">{sub.date}</span>
                                </div>
                              </button>

                              {/* Expanded Full Details, Workflow Status, Reply & Admin Notes directly below */}
                              {isExpanded && selectedSub && (
                                <div className="border-t border-[#E7EAF0] bg-[#F7F8FA] p-4 sm:p-5 space-y-4">
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs bg-white p-3.5 rounded-xl border border-[#E7EAF0]">
                                    <div>
                                      <span className="text-[#667085] block">Applicant Name:</span>
                                      <span className="font-bold text-[#17243A] text-sm">{selectedSub.fullName}</span>
                                    </div>
                                    <div>
                                      <span className="text-[#667085] block">Mobile Number:</span>
                                      <a href={`tel:${selectedSub.mobile}`} className="font-mono font-bold text-[#17243A] underline">
                                        +91 {selectedSub.mobile}
                                      </a>
                                    </div>
                                    <div>
                                      <span className="text-[#667085] block">Email Address:</span>
                                      {isValidEmail(selectedSub.email) ? (
                                        <span className="font-semibold text-[#17243A] break-all">
                                          {selectedSub.email}
                                        </span>
                                      ) : (
                                        <span className="italic text-[#667085]">Not provided</span>
                                      )}
                                    </div>
                                    <div>
                                      <span className="text-[#667085] block">Village / City:</span>
                                      <span className="font-semibold text-[#17243A]">{selectedSub.village}</span>
                                    </div>
                                  </div>

                                  <div className="text-xs space-y-1.5">
                                    <div>
                                      <span className="text-[#667085] font-medium">Subject: </span>
                                      <span className="font-bold text-[#17243A]">{selectedSub.subject}</span>
                                    </div>
                                    <div>
                                      <span className="text-[#667085] block font-medium mb-1">Detailed Message:</span>
                                      <div className="p-3 bg-white rounded-xl border border-[#E7EAF0] text-[#17243A] leading-relaxed whitespace-pre-wrap max-h-56 overflow-y-auto">
                                        {selectedSub.message}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Status Update */}
                                  <div className="pt-3 border-t border-[#E7EAF0] space-y-1.5">
                                    <label className="text-xs font-bold text-[#17243A] block">
                                      Change Workflow Status:
                                    </label>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                      {(['New', 'Under Review', 'Action Taken', 'Closed'] as const).map((st) => (
                                        <button
                                          key={st}
                                          type="button"
                                          disabled={isSavingUpdate}
                                          onClick={() => updateSubStatus(selectedSub.id, st, notesDraft)}
                                          className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-colors disabled:opacity-50 ${
                                            selectedSub.status === st
                                              ? 'bg-[#17243A] text-white border-[#17243A]'
                                              : 'bg-white text-[#667085] border-[#E7EAF0] hover:text-[#17243A]'
                                          }`}
                                        >
                                          {st}
                                        </button>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Reply to Citizen via Gmail */}
                                  <div className="pt-3 border-t border-[#E7EAF0] space-y-2.5">
                                    <div className="flex items-center gap-1.5">
                                      <Mail className="w-3.5 h-3.5 text-[#C58B45] shrink-0" />
                                      <h4 className="text-xs font-bold text-[#17243A]">
                                        Reply to Citizen
                                      </h4>
                                    </div>

                                    <textarea
                                      rows={4}
                                      value={replyDraft}
                                      onChange={(e) => {
                                        setReplyDraft(e.target.value);
                                        if (replyError) setReplyError(null);
                                      }}
                                      placeholder="Write your official reply to the citizen..."
                                      className="w-full p-2.5 rounded-xl border border-[#E7EAF0] bg-white text-xs text-[#17243A] focus:outline-none focus:border-[#17243A] leading-relaxed"
                                    />

                                    {replyError && (
                                      <p className="text-[11px] text-red-600 flex items-center gap-1">
                                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                        <span>{replyError}</span>
                                      </p>
                                    )}

                                    <div className="flex justify-end">
                                      <button
                                        type="button"
                                        onClick={handleReplyViaGmail}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17243A] hover:bg-[#243B53] text-white text-xs font-bold transition-colors min-h-[38px]"
                                      >
                                        <Mail className="w-3.5 h-3.5 text-[#C58B45]" />
                                        <span>Reply via Gmail</span>
                                        <ExternalLink className="w-3 h-3 opacity-80" />
                                      </button>
                                    </div>
                                  </div>

                                  {/* Admin Notes */}
                                  <div className="pt-3 border-t border-[#E7EAF0] space-y-1.5">
                                    <label className="text-xs font-bold text-[#17243A] block">
                                      Admin Notes:
                                    </label>
                                    <textarea
                                      rows={3}
                                      value={notesDraft}
                                      onChange={(e) => setNotesDraft(e.target.value)}
                                      placeholder="Add internal office / follow-up notes..."
                                      className="w-full p-2.5 rounded-xl border border-[#E7EAF0] bg-white text-xs text-[#17243A] focus:outline-none focus:border-[#17243A]"
                                    />
                                    <div className="flex items-center justify-between gap-2">
                                      {updateFeedback ? (
                                        <span className={`text-[11px] font-medium ${updateFeedback.type === 'success' ? 'text-emerald-700' : 'text-red-600'}`}>
                                          {updateFeedback.text}
                                        </span>
                                      ) : (
                                        <span />
                                      )}
                                      <button
                                        type="button"
                                        disabled={isSavingUpdate}
                                        onClick={() => updateSubStatus(selectedSub.id, selectedSub.status, notesDraft)}
                                        className="px-3 py-1.5 rounded-lg bg-[#17243A] hover:bg-[#243B53] text-white text-[11px] font-bold transition-colors disabled:opacity-50"
                                      >
                                        {isSavingUpdate ? 'Saving...' : 'Save Notes'}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tab 3: Security & Password Management */}
            {activeTab === 'password' && (
              <div className="flex-1 overflow-y-auto p-4 sm:p-8 max-w-lg mx-auto w-full">
                <div className="bg-white rounded-2xl border border-[#E7EAF0] p-6 shadow-sm space-y-5">
                  <div>
                    <h4 className="text-sm font-bold text-[#17243A] flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-[#C58B45]" />
                      <span>Change Administrator Password</span>
                    </h4>
                    <p className="text-xs text-[#667085] mt-1">
                      Update your administrator credentials. Passwords are securely hashed with 12-round bcrypt salt on the server.
                    </p>
                  </div>

                  {pwChangeStatus?.success && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{pwChangeStatus.success}</span>
                    </div>
                  )}

                  {pwChangeStatus?.error && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{pwChangeStatus.error}</span>
                    </div>
                  )}

                  <form onSubmit={handlePasswordChange} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#17243A] mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EAF0] text-xs text-[#17243A] focus:outline-none focus:border-[#17243A]"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#17243A] mb-1">
                        New Password (4–12 characters)
                      </label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EAF0] text-xs text-[#17243A] focus:outline-none focus:border-[#17243A]"
                        required
                        minLength={4}
                        maxLength={12}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#17243A] mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7EAF0] text-xs text-[#17243A] focus:outline-none focus:border-[#17243A]"
                        required
                        minLength={4}
                        maxLength={12}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isChangingPw}
                      className="w-full py-2.5 rounded-xl bg-[#17243A] hover:bg-[#243B53] text-white text-xs font-bold transition-colors min-h-[44px] disabled:opacity-50"
                    >
                      {isChangingPw ? 'Updating Password...' : 'Save New Password'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
