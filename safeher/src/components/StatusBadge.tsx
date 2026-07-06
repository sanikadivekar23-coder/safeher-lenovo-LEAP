import React from 'react';
import { ComplaintStatus, UrgencyLevel } from '../types.js';

interface StatusBadgeProps {
  status: ComplaintStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const getStyles = () => {
    switch (status) {
      case 'Submitted':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Under Review':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Evidence Requested':
        return 'bg-purple-50 text-purple-700 border-purple-200 animate-pulse';
      case 'Escalated':
        return 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Closed':
        return 'bg-gray-100 text-gray-600 border-gray-300';
      case 'Reopened':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStyles()}`} id={`badge-status-${status.replace(/\s+/g, '-').toLowerCase()}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5" />
      {status}
    </span>
  );
}

interface UrgencyBadgeProps {
  urgency: UrgencyLevel;
}

export function UrgencyBadge({ urgency }: UrgencyBadgeProps) {
  const getStyles = () => {
    switch (urgency) {
      case 'low':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'medium':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'high':
        return 'bg-red-50 text-red-700 border-red-200 font-medium';
      case 'critical':
        return 'bg-rose-100 text-rose-900 border-rose-300 font-bold animate-pulse';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono uppercase tracking-wider border ${getStyles()}`} id={`badge-urgency-${urgency}`}>
      {urgency}
    </span>
  );
}
