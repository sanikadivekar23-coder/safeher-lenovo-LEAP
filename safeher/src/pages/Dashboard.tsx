import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiClient } from '../api.js';
import { Complaint } from '../types.js';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge.js';
import { PlusCircle, Sparkles, FolderLock, FileText, ChevronRight, AlertCircle, Loader2 } from 'lucide-react';

export function Dashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await ApiClient.listComplaints();
        setComplaints(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch your active complaints logs.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalCases = complaints.length;
  const pendingCases = complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').length;
  const resolvedCases = complaints.filter(c => c.status === 'Resolved').length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8" id="page-employee-dashboard">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-purple-100 pb-6">
        <div>
          <h1 className="font-display font-bold text-2xl text-purple-950 tracking-tight" id="emp-dashboard-title">
            Your Secured Compliance Logs
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track active reports, access legal counselors, and update evidence securely.
          </p>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-3">
          <Link
            to="/ai-assistant"
            className="inline-flex items-center space-x-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 px-4 py-2.5 rounded-xl text-sm font-semibold border border-purple-200 transition-colors"
            id="emp-dashboard-ai-btn"
          >
            <Sparkles className="h-4 w-4" />
            <span>AI Counseling Assistant</span>
          </Link>
          <Link
            to="/file-complaint"
            className="inline-flex items-center space-x-1.5 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-xs hover:shadow-md transition-all"
            id="emp-dashboard-file-btn"
          >
            <PlusCircle className="h-4 w-4" />
            <span>File Secure Report</span>
          </Link>
        </div>
      </div>

      {/* Stats Counter Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Reports Registered</p>
            <p className="font-display font-bold text-3xl text-purple-950 mt-1">{totalCases}</p>
          </div>
          <div className="bg-purple-50 p-3 rounded-xl text-purple-600">
            <FileText className="h-6 w-6" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Pending Active Review</p>
            <p className="font-display font-bold text-3xl text-amber-600 mt-1">{pendingCases}</p>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <AlertCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Cases Resolved</p>
            <p className="font-display font-bold text-3xl text-emerald-600 mt-1">{resolvedCases}</p>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <FolderLock className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="bg-white rounded-2xl border border-purple-100 shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-purple-50 flex items-center justify-between bg-purple-50/20">
          <h2 className="font-display font-bold text-lg text-purple-950">Active Cases Registry</h2>
          <span className="text-xs text-gray-400 font-mono">Encryption Lock: SHA-256 Enabled</span>
        </div>

        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3" id="emp-dashboard-loading">
            <Loader2 className="animate-spin h-8 w-8 text-purple-600" />
            <p className="text-sm text-gray-500">Decrypting case registries from private vaults...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-rose-600 flex flex-col items-center space-y-2">
            <AlertCircle className="h-8 w-8 text-rose-500" />
            <p>{error}</p>
          </div>
        ) : complaints.length === 0 ? (
          /* Empty State */
          <div className="py-16 px-6 text-center" id="emp-dashboard-empty">
            <div className="max-w-md mx-auto space-y-4">
              <div className="bg-purple-50 p-4 rounded-full w-fit mx-auto text-purple-600">
                <Sparkles className="h-8 w-8 animate-pulse" />
              </div>
              <h3 className="font-display font-bold text-lg text-purple-950">No Reports Logged Yet</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                You have not filed any non-anonymous complaints yet. If you have been subject to workplace harassment or bias, you can seek advice from our trauma-informed AI counselor or submit a case securely.
              </p>
              <div className="flex justify-center space-x-3 pt-2">
                <Link
                  to="/ai-assistant"
                  className="bg-purple-50 hover:bg-purple-100 text-purple-700 px-4 py-2 rounded-xl text-xs font-semibold border border-purple-200 transition-colors"
                >
                  Ask AI Advisor
                </Link>
                <Link
                  to="/file-complaint"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors"
                >
                  File Complaint
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* Complaint List */
          <div className="divide-y divide-purple-50" id="emp-complaint-list">
            {complaints.map((c) => (
              <Link
                key={c.id}
                to={`/complaints/${c.id}`}
                className="block hover:bg-purple-50/30 transition-all p-6 flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                    <span className="font-mono text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                      {c.caseId}
                    </span>
                    <StatusBadge status={c.status} />
                    <UrgencyBadge urgency={c.urgency} />
                  </div>
                  <h4 className="font-semibold text-gray-900 text-base">{c.title}</h4>
                  <p className="text-xs text-gray-500 line-clamp-1 leading-relaxed">
                    {c.description}
                  </p>
                  <p className="text-[11px] text-gray-400 font-mono">
                    Incident Date: {c.incidentDate} | Created: {new Date(c.createdAt).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex items-center space-x-2 text-purple-700 shrink-0">
                  <span className="text-xs font-semibold">Review Timeline</span>
                  <ChevronRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
