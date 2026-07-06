import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiClient } from '../api.js';
import { Complaint, ComplaintCategory, UrgencyLevel, ComplaintStatus, User } from '../types.js';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge.js';
import {
  ShieldAlert,
  Search,
  Filter,
  UserCheck,
  TrendingUp,
  FileBarChart,
  EyeOff,
  UserCheck2,
  Calendar,
  AlertOctagon,
  ChevronRight,
  Loader2,
  CheckCircle2,
  Lock,
  Plus,
  Trash2,
  RefreshCw,
  Database,
  Users,
  Settings,
  AlertTriangle
} from 'lucide-react';

export function AdminDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reviewers, setReviewers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filtering state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('All');

  // Master Control tab states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'oversight' | 'master_control'>('oversight');
  const [adminUsers, setAdminUsers] = useState<User[]>([]);
  const [systemConfig, setSystemConfig] = useState<any>(null);
  const [configLoading, setConfigLoading] = useState(false);

  // Create User form state
  const [newUserFullName, setNewUserFullName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('Employee');
  const [newUserDepartment, setNewUserDepartment] = useState('');
  const [userFormError, setUserFormError] = useState('');
  const [userFormSuccess, setUserFormSuccess] = useState('');

  // Custom category form state
  const [newCatKey, setNewCatKey] = useState('');
  const [newCatLabel, setNewCatLabel] = useState('');
  const [catFormError, setCatFormError] = useState('');
  const [catFormSuccess, setCatFormSuccess] = useState('');

  const [actionLoading, setActionLoading] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');
  const [actionErrorMessage, setActionErrorMessage] = useState('');

  const refreshUsersAndConfig = async () => {
    try {
      setConfigLoading(true);
      const isSuper = currentUser?.role === 'SuperAdmin';
      const [users, config, cases] = await Promise.all([
        isSuper ? ApiClient.adminListUsers() : Promise.resolve([]),
        isSuper ? ApiClient.adminGetSystemConfig() : Promise.resolve(null),
        ApiClient.listComplaints()
      ]);
      if (isSuper) {
        setAdminUsers(users);
        setSystemConfig(config);
      }
      setComplaints(cases);
    } catch (err: any) {
      console.error('Failed to refresh dynamic admin control data:', err);
    } finally {
      setConfigLoading(false);
    }
  };

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [cases, revs, me] = await Promise.all([
          ApiClient.listComplaints(),
          ApiClient.listReviewers(),
          ApiClient.getMe().catch(() => null)
        ]);
        setComplaints(cases);
        setReviewers(revs);
        setCurrentUser(me);

        // If SuperAdmin, pull users directory and config settings
        if (me && me.role === 'SuperAdmin') {
          const [users, config] = await Promise.all([
            ApiClient.adminListUsers(),
            ApiClient.adminGetSystemConfig()
          ]);
          setAdminUsers(users);
          setSystemConfig(config);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to authenticate and compile executive data logs.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Handler operations
  const handleToggleMaintenanceMode = async () => {
    if (!systemConfig) return;
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      const updated = await ApiClient.adminUpdateSystemConfig({
        maintenanceMode: !systemConfig.maintenanceMode
      });
      setSystemConfig(updated);
      setActionSuccessMessage(`Maintenance mode ${!systemConfig.maintenanceMode ? 'ENABLED' : 'DISABLED'} successfully.`);
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleTogglePrivacyMode = async () => {
    if (!systemConfig) return;
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      const nextMask = systemConfig.privacyMasking === 'strict' ? 'standard' : 'strict';
      const updated = await ApiClient.adminUpdateSystemConfig({
        privacyMasking: nextMask
      });
      setSystemConfig(updated);
      setActionSuccessMessage(`Privacy protection level toggled to ${nextMask.toUpperCase()} masking.`);
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleToggleCategory = async (catKey: string, currentStatus: boolean) => {
    if (!systemConfig) return;
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      const updatedCats = systemConfig.categories.map((c: any) => {
        if (c.key === catKey) return { ...c, isActive: !currentStatus };
        return c;
      });
      const updated = await ApiClient.adminUpdateSystemConfig({
        categories: updatedCats
      });
      setSystemConfig(updated);
      setActionSuccessMessage(`Intake category status changed successfully.`);
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatKey || !newCatLabel || !systemConfig) return;
    try {
      setCatFormError('');
      setCatFormSuccess('');
      const key = newCatKey.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
      if (systemConfig.categories.some((c: any) => c.key === key)) {
        setCatFormError('Category key already exists.');
        return;
      }
      const updatedCats = [
        ...systemConfig.categories,
        { key, label: newCatLabel.trim(), isActive: true }
      ];
      const updated = await ApiClient.adminUpdateSystemConfig({
        categories: updatedCats
      });
      setSystemConfig(updated);
      setNewCatKey('');
      setNewCatLabel('');
      setCatFormSuccess('Custom category appended dynamically to the intake framework!');
    } catch (err: any) {
      setCatFormError(err.message);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserFullName || !newUserEmail || !newUserPassword) return;
    try {
      setUserFormError('');
      setUserFormSuccess('');
      await ApiClient.adminCreateUser({
        fullName: newUserFullName.trim(),
        email: newUserEmail.trim(),
        password: newUserPassword,
        role: newUserRole,
        department: newUserDepartment.trim()
      });
      setNewUserFullName('');
      setNewUserEmail('');
      setNewUserPassword('');
      setNewUserDepartment('');
      setUserFormSuccess('New corporate staff profile registered successfully!');
      await refreshUsersAndConfig();
    } catch (err: any) {
      setUserFormError(err.message);
    }
  };

  const handleUpdateUserRole = async (userId: string, role: string) => {
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      await ApiClient.adminUpdateUserRole(userId, role);
      setActionSuccessMessage('User privileges elevated/updated successfully.');
      await refreshUsersAndConfig();
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you absolutely sure you want to permanently purge this user account? This cannot be undone.')) return;
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      await ApiClient.adminDeleteUser(userId);
      setActionSuccessMessage('User account permanently deleted from the registry.');
      await refreshUsersAndConfig();
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleHardDeleteComplaint = async (id: string) => {
    if (!window.confirm('WARNING: Hard-deleting will permanently scrub this incident report and all of its attached evidence. Continue?')) return;
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      await ApiClient.adminDeleteComplaint(id);
      setActionSuccessMessage('Incident case successfully wiped from system logs.');
      await refreshUsersAndConfig();
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleReassignCase = async (id: string, reviewerId: string) => {
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      await ApiClient.updateComplaint(id, { assignedToId: reviewerId || undefined, note: 'Admin supervisor reassignment override.' });
      setActionSuccessMessage('Case assignment overridden successfully.');
      await refreshUsersAndConfig();
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleForceStatus = async (id: string, status: ComplaintStatus) => {
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      await ApiClient.updateComplaint(id, { status, note: 'Master administrative status override transition.' });
      setActionSuccessMessage(`Case status overridden to ${status}.`);
      await refreshUsersAndConfig();
    } catch (err: any) {
      setActionErrorMessage(err.message);
    }
  };

  const handleSeedMocks = async () => {
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      setActionLoading(true);
      await ApiClient.adminSeedMockCases();
      setActionSuccessMessage('Populated database with 3 highly detailed mockup incidents!');
      await refreshUsersAndConfig();
    } catch (err: any) {
      setActionErrorMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetDb = async () => {
    if (!window.confirm('CRITICAL ALERT: This will wipe all logged complaints, custom accounts, and categories, resetting the database back to original fresh seeds. Proceed?')) return;
    try {
      setActionSuccessMessage('');
      setActionErrorMessage('');
      setActionLoading(true);
      await ApiClient.adminResetDatabase();
      setActionSuccessMessage('System database successfully restored to pristine factory seeds!');
      // Force page refresh to sync state cleanly
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      setActionErrorMessage(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Filter complaints
  const filtered = complaints.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          c.caseId.toLowerCase().includes(search.toLowerCase()) ||
                          (c.description && c.description.toLowerCase().includes(search.toLowerCase()));
    
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || c.category === categoryFilter;
    const matchesUrgency = urgencyFilter === 'All' || c.urgency === urgencyFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesUrgency;
  });

  // Analytics Math
  const total = complaints.length;
  const pending = complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  const anonymousCount = complaints.filter(c => c.isAnonymous).length;
  const identifiedCount = total - anonymousCount;
  const criticalCount = complaints.filter(c => c.urgency === 'critical' || c.urgency === 'high').length;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 100;
  const anonymousPercentage = total > 0 ? Math.round((anonymousCount / total) * 100) : 0;

  // Category counts
  const catCounts: Record<ComplaintCategory, number> = {
    sexual_harassment: 0,
    verbal_harassment: 0,
    workplace_discrimination: 0,
    gender_bias: 0,
    unequal_pay: 0,
    bullying_intimidation: 0,
    stalking_unwanted_contact: 0,
    unsafe_environment: 0,
    retaliation: 0,
    other: 0
  };
  
  complaints.forEach(c => {
    if (catCounts[c.category] !== undefined) {
      catCounts[c.category]++;
    }
  });

  const categoryLabels: Record<ComplaintCategory, string> = {
    sexual_harassment: 'Sexual Harassment',
    verbal_harassment: 'Verbal Harassment',
    workplace_discrimination: 'Workplace Discrimination',
    gender_bias: 'Gender Bias',
    unequal_pay: 'Unequal Pay Concerns',
    bullying_intimidation: 'Bullying & Intimidation',
    stalking_unwanted_contact: 'Stalking & Unwanted Contact',
    unsafe_environment: 'Unsafe Environment',
    retaliation: 'Retaliation',
    other: 'Other Equality Concerns'
  };

  const getUrgencyColor = (level: UrgencyLevel) => {
    switch (level) {
      case 'critical': return 'text-rose-600 bg-rose-50 border-rose-200';
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8" id="page-admin-dashboard">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-purple-100 pb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-purple-950 tracking-tight flex items-center space-x-2">
            <Lock className="h-6 w-6 text-purple-700" />
            <span>Case Supervisor Portal</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {currentUser?.role === 'SuperAdmin' 
              ? 'Complete overall administrative control. Manage staff directories, custom intake categories, and factory resets.' 
              : 'Review submitted logs, assign cases, track resolution, and view gender equality statistics.'}
          </p>
        </div>
      </div>

      {/* Global Status notifications for administrative actions */}
      {actionSuccessMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span className="font-semibold">{actionSuccessMessage}</span>
        </div>
      )}
      {actionErrorMessage && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex items-center space-x-2 animate-fade-in">
          <AlertTriangle className="h-5 w-5 text-rose-600" />
          <span className="font-semibold">{actionErrorMessage}</span>
        </div>
      )}

      {/* SuperAdmin Tab Switcher */}
      {currentUser && currentUser.role === 'SuperAdmin' && (
        <div className="flex border-b border-purple-100 gap-1 mt-2">
          <button
            onClick={() => setActiveTab('oversight')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center space-x-2 ${activeTab === 'oversight' ? 'border-purple-600 text-purple-900 bg-purple-50/50 rounded-t-xl' : 'border-transparent text-gray-500 hover:text-purple-600 hover:bg-gray-50 rounded-t-xl'}`}
          >
            <FileBarChart className="h-4 w-4" />
            <span>Oversight & Analytics Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('master_control')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-all flex items-center space-x-2 ${activeTab === 'master_control' ? 'border-amber-500 text-amber-900 bg-amber-50/40 rounded-t-xl' : 'border-transparent text-gray-500 hover:text-amber-600 hover:bg-gray-50 rounded-t-xl'}`}
            id="admin-master-tab-btn"
          >
            <Lock className="h-4 w-4 text-amber-500" />
            <span>👑 Master Control Center</span>
          </button>
        </div>
      )}

      {/* TAB 1: OVERSIGHT & ANALYTICS */}
      {activeTab === 'oversight' && (
        <>
          {/* Admin Quick KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Claims Registered</p>
                <p className="font-display font-bold text-3xl text-purple-950 mt-1">{total}</p>
              </div>
              <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
                <ShieldAlert className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Unresolved/Pending</p>
                <p className="font-display font-bold text-3xl text-amber-600 mt-1">{pending}</p>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
                <AlertOctagon className="h-6 w-6 animate-pulse" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Resolution Rate</p>
                <p className="font-display font-bold text-3xl text-emerald-600 mt-1">{resolutionRate}%</p>
              </div>
              <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Anonymous Rate</p>
                <p className="font-display font-bold text-3xl text-indigo-600 mt-1">{anonymousPercentage}%</p>
              </div>
              <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
                <EyeOff className="h-6 w-6" />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3" id="admin-dashboard-loading">
              <Loader2 className="animate-spin h-8 w-8 text-purple-600" />
              <p className="text-sm text-gray-500">Retrieving case files from secure vaults...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-sm text-rose-600 bg-white rounded-2xl border border-rose-100 flex flex-col items-center space-y-2">
              <AlertOctagon className="h-8 w-8 text-rose-500" />
              <p>{error}</p>
            </div>
          ) : (
            <>
              {/* Executive Analytics Dashboard Widgets */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="admin-analytics-widgets">
                {/* Category Breakdown Custom SVG Graph */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
                  <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2">
                    <FileBarChart className="h-5 w-5 text-purple-600" />
                    <span>Complaints by Case Category</span>
                  </h3>
                  
                  <div className="space-y-4 pt-2">
                    {Object.entries(catCounts).map(([cat, count]) => {
                      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
                      return (
                        <div key={cat} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-gray-700">{categoryLabels[cat as ComplaintCategory] || cat}</span>
                            <span className="font-semibold text-purple-900">{count} cases ({percent}%)</span>
                          </div>
                          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-purple-600 rounded-full transition-all duration-500" 
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Support Ratio & Action Plan Box */}
                <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-purple-100 shadow-xs flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2">
                      <TrendingUp className="h-5 w-5 text-purple-600" />
                      <span>Anonymity Protection Ratio</span>
                    </h3>

                    <div className="flex justify-center py-6">
                      {/* Beautiful Custom SVG Donut Chart */}
                      <svg className="w-36 h-36" viewBox="0 0 36 36">
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f3e8ff" strokeWidth="4" />
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#7c3aed" strokeWidth="4" 
                          strokeDasharray={`${anonymousPercentage} ${100 - anonymousPercentage}`} 
                          strokeDashoffset="25" 
                          strokeLinecap="round"
                        />
                        <text x="18" y="20" textAnchor="middle" className="font-display font-bold fill-purple-950" fontSize="4.2">
                          {anonymousPercentage}% Anon
                        </text>
                      </svg>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <div className="flex items-center space-x-1.5">
                          <span className="h-2.5 w-2.5 bg-purple-600 rounded-full" />
                          <span>Anonymous Claims</span>
                        </div>
                        <span className="font-bold">{anonymousCount}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <div className="flex items-center space-x-1.5">
                          <span className="h-2.5 w-2.5 bg-purple-100 rounded-full" />
                          <span>Identified Claims</span>
                        </div>
                        <span className="font-bold">{identifiedCount}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100/50 mt-6 text-xs text-purple-950 leading-relaxed">
                    <p className="font-semibold text-purple-800 mb-1">Corporate Actionable Directive</p>
                    A high anonymous rate indicates that staff value protective log isolation. Maintain secure, separate communication systems.
                  </div>
                </div>
              </div>

              {/* Incident Registry Table with filter headers */}
              <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-hidden">
                {/* Filtering bar header */}
                <div className="p-6 border-b border-purple-50 bg-purple-50/10 space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <h3 className="font-display font-bold text-lg text-purple-950">Incident Management Logs</h3>
                    
                    {/* Search input */}
                    <div className="relative w-full md:w-72">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Search className="h-4 w-4" />
                      </span>
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by ID, keyword, title..."
                        className="block w-full pl-9 pr-3 py-2 border border-purple-100 rounded-xl text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none focus:border-transparent bg-white"
                      />
                    </div>
                  </div>

                  {/* Advanced select filters */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Filter Status</label>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="block w-full text-xs px-2.5 py-2 border border-purple-100 rounded-xl bg-white text-gray-800"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Submitted">Submitted</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Evidence Requested">Evidence Requested</option>
                        <option value="Escalated">Escalated</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                        <option value="Reopened">Reopened</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Filter Category</label>
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="block w-full text-xs px-2.5 py-2 border border-purple-100 rounded-xl bg-white text-gray-800"
                      >
                        <option value="All">All Categories</option>
                        {Object.entries(categoryLabels).map(([key, value]) => (
                          <option key={key} value={key}>{value}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Filter Urgency</label>
                      <select
                        value={urgencyFilter}
                        onChange={(e) => setUrgencyFilter(e.target.value)}
                        className="block w-full text-xs px-2.5 py-2 border border-purple-100 rounded-xl bg-white text-gray-800"
                      >
                        <option value="All">All Urgency Levels</option>
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* List Table */}
                {filtered.length === 0 ? (
                  <div className="py-16 text-center text-sm text-gray-400">
                    No reports match your selected filtrations.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-purple-50/20 border-b border-purple-100 text-gray-400 font-semibold uppercase tracking-wider text-[10px]">
                          <th className="py-4 px-6">Case ID</th>
                          <th className="py-4 px-6">Incident Details</th>
                          <th className="py-4 px-6">Identity Mode</th>
                          <th className="py-4 px-6">Urgency</th>
                          <th className="py-4 px-6">Status</th>
                          <th className="py-4 px-6">Assigned To</th>
                          <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-purple-50">
                        {filtered.map((c) => (
                          <tr key={c.id} className="hover:bg-purple-50/10 transition-colors">
                            <td className="py-4 px-6 font-mono font-bold text-purple-700">
                              {c.caseId}
                            </td>
                            <td className="py-4 px-6 max-w-sm">
                              <p className="font-semibold text-gray-900 truncate text-sm">{c.title}</p>
                              <div className="flex items-center space-x-1.5 text-gray-400 text-[10px] mt-0.5">
                                <span className="font-medium text-purple-600">{categoryLabels[c.category] || c.category}</span>
                                <span>•</span>
                                <span>{c.incidentDate}</span>
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              {c.isAnonymous ? (
                                <span className="inline-flex items-center space-x-1 text-slate-500 font-semibold bg-slate-50 px-2 py-0.5 rounded-sm border border-slate-200">
                                  <EyeOff className="h-3.5 w-3.5" />
                                  <span>Anonymous</span>
                                </span>
                              ) : (
                                <div>
                                  <p className="font-medium text-gray-900">{c.submittedBy?.fullName}</p>
                                  <p className="text-[10px] text-gray-400">{c.submittedBy?.department || 'Staff'}</p>
                                </div>
                              )}
                            </td>
                            <td className="py-4 px-6">
                              <UrgencyBadge urgency={c.urgency} />
                            </td>
                            <td className="py-4 px-6">
                              <div className="flex flex-col space-y-1.5 items-start">
                                <StatusBadge status={c.status} />
                                <select
                                  value={c.status}
                                  onChange={(e) => handleForceStatus(c.id, e.target.value as any)}
                                  className="text-[10px] border border-purple-200 hover:border-purple-300 rounded bg-purple-50/50 px-1.5 py-0.5 text-purple-900 font-semibold focus:outline-none focus:ring-1 focus:ring-purple-500 transition-colors cursor-pointer"
                                  title="Quick Update Status"
                                >
                                  <option value="Submitted">Submitted</option>
                                  <option value="Under Review">In Process</option>
                                  <option value="Evidence Requested">Need Evidence</option>
                                  <option value="Escalated">Escalated</option>
                                  <option value="Resolved">Resolved</option>
                                  <option value="Closed">Completed / Closed</option>
                                  <option value="Reopened">Reopened</option>
                                </select>
                              </div>
                            </td>
                            <td className="py-4 px-6">
                              {c.assignedTo ? (
                                <div className="flex items-center space-x-1 text-purple-800">
                                  <UserCheck className="h-4 w-4 text-purple-500" />
                                  <span>{c.assignedTo.fullName}</span>
                                </div>
                              ) : (
                                <span className="text-gray-400 italic font-mono">Unassigned</span>
                              )}
                            </td>
                            <td className="py-4 px-6 text-right">
                              <div className="flex items-center justify-end space-x-2">
                                {currentUser?.role === 'SuperAdmin' && (
                                  <button
                                    onClick={() => handleHardDeleteComplaint(c.id)}
                                    className="p-1 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-all"
                                    title="Hard Purge Case"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                                <Link
                                  to={`/complaints/${c.id}`}
                                  className="inline-flex items-center space-x-1 text-purple-700 hover:text-purple-900 font-semibold hover:underline"
                                  id={`view-action-btn-${c.id}`}
                                >
                                  <span>Inspect</span>
                                  <ChevronRight className="h-4 w-4" />
                                </Link>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {/* TAB 2: SUPERADMIN MASTER CONTROL PANEL */}
      {activeTab === 'master_control' && currentUser?.role === 'SuperAdmin' && (
        <div className="space-y-8 animate-fade-in" id="admin-master-control-tab">
          
          {/* Row 1: System Overrides & Global Config */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* System Status and Diagnostics */}
            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-6">
              <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-3">
                <Database className="h-5 w-5 text-amber-500" />
                <span>System Overrides & Diagnostics</span>
              </h3>

              <div className="space-y-3.5 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Cryptographic Database:</span>
                  <span className="font-mono text-emerald-600 font-bold flex items-center space-x-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse mr-1" />
                    <span>ONLINE (Self-Healing JSON)</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Is Isolate Environment:</span>
                  <span className="font-mono text-purple-700 font-bold">Yes (/data/db.json)</span>
                </div>
                <div className="flex justify-between">
                  <span>Global Registered Users:</span>
                  <span className="font-bold text-purple-950">{adminUsers.length} active</span>
                </div>
                <div className="flex justify-between">
                  <span>Intake Categories Count:</span>
                  <span className="font-bold text-purple-950">{systemConfig?.categories?.length || 10}</span>
                </div>
                <div className="flex justify-between">
                  <span>Maintenance Override:</span>
                  <span className={`font-semibold px-1.5 py-0.5 rounded-sm ${systemConfig?.maintenanceMode ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500'}`}>
                    {systemConfig?.maintenanceMode ? 'ACTIVE (RESTRICTED)' : 'INACTIVE'}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex flex-col gap-2.5">
                <button
                  onClick={handleToggleMaintenanceMode}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${systemConfig?.maintenanceMode ? 'bg-amber-500 border-amber-400 text-white hover:bg-amber-600' : 'bg-white border-purple-200 text-purple-700 hover:bg-purple-50'}`}
                >
                  <span>Toggle Maintenance Restriction</span>
                  <Settings className={`h-4 w-4 ${systemConfig?.maintenanceMode ? 'animate-spin' : ''}`} />
                </button>

                <button
                  onClick={handleTogglePrivacyMode}
                  className="w-full text-left px-4 py-2.5 rounded-xl border border-purple-200 bg-white text-purple-700 hover:bg-purple-50 text-xs font-semibold flex items-center justify-between transition-all"
                >
                  <span>Toggle Force-Mask Privacy level</span>
                  <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold">
                    {systemConfig?.privacyMasking === 'strict' ? 'Strict' : 'Standard'}
                  </span>
                </button>
              </div>
            </div>

            {/* Quick Demo Evaluation Tools */}
            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-3">
                <RefreshCw className="h-5 w-5 text-purple-600" />
                <span>Demo Evaluation & Resets</span>
              </h3>
              
              <p className="text-xs text-gray-500 leading-relaxed">
                As an evaluator, use these instant actions to seed rich, detailed harassment and wage disparity test data, or purge everything back to factory presets.
              </p>

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleSeedMocks}
                  disabled={actionLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-xs transition-colors flex items-center justify-center space-x-2 disabled:bg-purple-400"
                >
                  <span>SeedTest Incidents (Adds 3 cases)</span>
                </button>

                <button
                  onClick={handleResetDb}
                  disabled={actionLoading}
                  className="w-full bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 font-semibold text-xs py-2.5 px-4 rounded-xl transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <span>Emergency Restore Factory Seeds</span>
                </button>
              </div>
            </div>

            {/* Dynamic Intake Category Form */}
            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-3">
                <Plus className="h-5 w-5 text-purple-600" />
                <span>Add Custom Intake Category</span>
              </h3>

              <form onSubmit={handleCreateCategory} className="space-y-3">
                {catFormSuccess && <p className="text-[11px] text-emerald-600 font-bold">{catFormSuccess}</p>}
                {catFormError && <p className="text-[11px] text-rose-600 font-bold">{catFormError}</p>}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Category Code / Key</label>
                  <input
                    type="text"
                    required
                    value={newCatKey}
                    onChange={(e) => setNewCatKey(e.target.value)}
                    placeholder="e.g. remote_harassment"
                    className="block w-full border border-purple-100 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-purple-500 bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Human Readable Label</label>
                  <input
                    type="text"
                    required
                    value={newCatLabel}
                    onChange={(e) => setNewCatLabel(e.target.value)}
                    placeholder="e.g. Virtual Workplace Harassment"
                    className="block w-full border border-purple-100 px-3 py-2 rounded-xl text-xs focus:ring-1 focus:ring-purple-500 bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-purple-950 hover:bg-purple-900 text-white font-semibold text-xs py-2 px-4 rounded-xl transition-colors"
                >
                  Append Category Globally
                </button>
              </form>
            </div>
          </div>

          {/* Row 2: Intake Categories & User Privilege Overlord */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Intake Categories List & Status Toggle */}
            <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-3">
                <Settings className="h-5 w-5 text-purple-600" />
                <span>Manage Intake Categories</span>
              </h3>
              
              <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1">
                {systemConfig?.categories?.map((cat: any) => (
                  <div key={cat.key} className="flex items-center justify-between p-2.5 rounded-xl border border-purple-50 text-xs hover:bg-purple-50/20">
                    <div>
                      <p className="font-semibold text-gray-900">{cat.label}</p>
                      <p className="font-mono text-[9px] text-gray-400">{cat.key}</p>
                    </div>
                    <button
                      onClick={() => handleToggleCategory(cat.key, cat.isActive)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${cat.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}
                    >
                      {cat.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Corporate User Directory & Elevation Manager */}
            <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-3">
                <Users className="h-5 w-5 text-purple-600" />
                <span>Corporate Staff Directory & Privilege Escalation</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Users Directory list */}
                <div className="md:col-span-8 space-y-3">
                  <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1">
                    {adminUsers.map((u) => (
                      <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-xl border border-purple-50 text-xs gap-3 hover:bg-purple-50/20">
                        <div>
                          <p className="font-bold text-purple-950 text-sm">{u.fullName}</p>
                          <p className="text-gray-400 font-mono text-[10px]">{u.email}</p>
                          <p className="text-[10px] text-gray-500 font-semibold mt-0.5">Dep: {u.department || 'Staff Operations'}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateUserRole(u.id, e.target.value)}
                            className="bg-white border border-purple-100 rounded px-2 py-1 text-[11px] font-semibold text-purple-900"
                            disabled={u.id === currentUser?.id}
                          >
                            <option value="Employee">Employee</option>
                            <option value="HR">HR Specialist</option>
                            <option value="Counselor">Counselor</option>
                            <option value="SuperAdmin">SuperAdmin</option>
                          </select>
                          
                          {u.id !== currentUser?.id && (
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded transition-all"
                              title="Delete Account"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Provision account form */}
                <div className="md:col-span-4 bg-purple-50/30 p-4 rounded-xl border border-purple-100">
                  <h4 className="font-display font-bold text-xs text-purple-950 uppercase tracking-wider mb-3">Provision Account</h4>
                  <form onSubmit={handleCreateUser} className="space-y-3">
                    {userFormSuccess && <p className="text-[11px] text-emerald-600 font-bold">{userFormSuccess}</p>}
                    {userFormError && <p className="text-[11px] text-rose-600 font-bold">{userFormError}</p>}
                    <div>
                      <input
                        type="text"
                        required
                        value={newUserFullName}
                        onChange={(e) => setNewUserFullName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full bg-white border border-purple-100 text-xs px-2.5 py-2 rounded focus:outline-none"
                      />
                    </div>
                    <div>
                      <input
                        type="email"
                        required
                        value={newUserEmail}
                        onChange={(e) => setNewUserEmail(e.target.value)}
                        placeholder="Work Email"
                        className="w-full bg-white border border-purple-100 text-xs px-2.5 py-2 rounded focus:outline-none"
                      />
                    </div>
                    <div>
                      <input
                        type="password"
                        required
                        value={newUserPassword}
                        onChange={(e) => setNewUserPassword(e.target.value)}
                        placeholder="Temporary Password"
                        className="w-full bg-white border border-purple-100 text-xs px-2.5 py-2 rounded focus:outline-none"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={newUserDepartment}
                        onChange={(e) => setNewUserDepartment(e.target.value)}
                        placeholder="Department"
                        className="w-full bg-white border border-purple-100 text-xs px-2.5 py-2 rounded focus:outline-none"
                      />
                    </div>
                    <div>
                      <select
                        value={newUserRole}
                        onChange={(e) => setNewUserRole(e.target.value)}
                        className="w-full bg-white border border-purple-100 text-xs px-2.5 py-2 rounded focus:outline-none text-gray-700 font-medium"
                      >
                        <option value="Employee">Employee</option>
                        <option value="HR">HR Specialist</option>
                        <option value="Counselor">Counselor</option>
                        <option value="SuperAdmin">SuperAdmin</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-2 rounded transition-colors"
                    >
                      Provision Account
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Force Override Registry Panel */}
          <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
            <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2 border-b border-purple-50 pb-3">
              <ShieldAlert className="h-5 w-5 text-rose-500" />
              <span>Incident Override Registry Panel</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-purple-50/10 border-b border-purple-100 text-gray-400 font-semibold text-[10px] uppercase tracking-wider">
                    <th className="py-3 px-4">Case ID</th>
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Urgency</th>
                    <th className="py-3 px-4">Forced Status</th>
                    <th className="py-3 px-4">Supervisor Override</th>
                    <th className="py-3 px-4 text-right">Emergency Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50">
                  {complaints.map((c) => (
                    <tr key={c.id} className="hover:bg-purple-50/5">
                      <td className="py-3.5 px-4 font-mono font-bold text-purple-800">
                        {c.caseId}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-gray-900 truncate max-w-xs">{c.title}</p>
                        <p className="text-[10px] text-purple-600 mt-0.5">{categoryLabels[c.category] || c.category}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <UrgencyBadge urgency={c.urgency} />
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.status}
                          onChange={(e) => handleForceStatus(c.id, e.target.value as ComplaintStatus)}
                          className="bg-white border border-purple-100 rounded text-[11px] font-semibold text-purple-950 px-2 py-1"
                        >
                          <option value="Submitted">Submitted</option>
                          <option value="Under Review">Under Review</option>
                          <option value="Evidence Requested">Evidence Requested</option>
                          <option value="Escalated">Escalated</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                          <option value="Reopened">Reopened</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={c.assignedTo?.id || ''}
                          onChange={(e) => handleReassignCase(c.id, e.target.value)}
                          className="bg-white border border-purple-100 rounded text-[11px] text-purple-950 px-2 py-1 font-semibold"
                        >
                          <option value="">Unassigned</option>
                          {reviewers.map(r => (
                            <option key={r.id} value={r.id}>{r.fullName} ({r.role})</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleHardDeleteComplaint(c.id)}
                          className="px-3 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded font-bold text-[10px] transition-all"
                        >
                          Hard Purge
                        </button>
                      </td>
                    </tr>
                  ))}
                  {complaints.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-gray-400 italic">
                        No claims registered. Seed or file complaints to test super override operations.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
