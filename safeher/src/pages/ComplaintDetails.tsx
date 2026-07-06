import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ApiClient } from '../api.js';
import { Complaint, ComplaintStatus, User, EvidenceItem } from '../types.js';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge.js';
import {
  ShieldAlert,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  EyeOff,
  UserCheck,
  ClipboardList,
  Paperclip,
  Trash2,
  RefreshCw,
  Loader2,
  Lock,
  PlusCircle,
  FileText
} from 'lucide-react';

export function ComplaintDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [reviewers, setReviewers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  // HR Update states
  const [status, setStatus] = useState<string>('');
  const [note, setNote] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  // Employee upload state
  const [uploadingEvidence, setUploadingEvidence] = useState(false);
  const [reopenNote, setReopenNote] = useState('');

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        setLoading(true);
        setError('');
        const comp = await ApiClient.getComplaint(id);
        setComplaint(comp);
        
        // Load operational user details
        const me = await ApiClient.getMe();
        setCurrentUser(me);

        // Load HR reviewer list if user is supervisor
        if (me.role !== 'Employee') {
          const revs = await ApiClient.listReviewers();
          setReviewers(revs);
          
          setStatus(comp.status);
          setAssignedToId(comp.assignedTo?.id || '');
          setAdminNotes(comp.adminNotes || '');
        }
      } catch (err: any) {
        setError(err.message || 'Access denied or case not found.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleHRUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;

    try {
      setUpdating(true);
      const updated = await ApiClient.updateComplaint(complaint.id, {
        status: status !== complaint.status ? status : undefined,
        note: note.trim() || undefined,
        assignedToId: assignedToId !== (complaint.assignedTo?.id || '') ? assignedToId : undefined,
        adminNotes: adminNotes
      });
      setComplaint(updated);
      setNote(''); // Clear note after success
      alert('Case updated successfully.');
    } catch (err: any) {
      alert('Failed to save HR modifications: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  const handleEmployeeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !complaint) return;

    try {
      setUploadingEvidence(true);
      
      for (const file of Array.from(files)) {
        await new Promise<void>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = async () => {
            try {
              const sizeInKB = Math.round(file.size / 1024) + ' KB';
              await ApiClient.uploadEvidence({
                fileName: file.name,
                fileType: file.type,
                fileUrl: reader.result as string,
                size: sizeInKB,
                complaintId: complaint.id
              });
              resolve();
            } catch (err) {
              reject(err);
            }
          };
          reader.readAsDataURL(file);
        });
      }

      // Reload complaint with new attachments
      const refreshed = await ApiClient.getComplaint(complaint.id);
      setComplaint(refreshed);
      alert('New evidence attachments added successfully.');
    } catch (err: any) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploadingEvidence(false);
    }
  };

  const handleReopen = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaint) return;

    try {
      setUpdating(true);
      const updated = await ApiClient.reopenComplaint(complaint.id, reopenNote.trim());
      setComplaint(updated);
      setReopenNote('');
      alert('Case reopened. HR has been notified.');
    } catch (err: any) {
      alert('Reopen request failed: ' + err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3" id="details-loading">
        <Loader2 className="animate-spin h-8 w-8 text-purple-600" />
        <p className="text-sm text-gray-500">Retrieving case files with high-grade security protocols...</p>
      </div>
    );
  }

  if (error || !complaint || !currentUser) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center space-y-4 py-20" id="details-error">
        <div className="bg-rose-50 p-4 rounded-full w-fit mx-auto text-rose-600">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h3 className="font-display font-bold text-xl text-purple-950">Secure File Lock Active</h3>
        <p className="text-sm text-gray-500 max-w-sm mx-auto leading-relaxed">
          {error || 'This case does not exist or you do not have permission keys to decrypt it.'}
        </p>
        <Link
          to={currentUser?.role === 'Employee' ? '/dashboard' : '/admin'}
          className="inline-flex items-center space-x-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  const categoryLabels: Record<string, string> = {
    sexual_harassment: 'Sexual Harassment',
    verbal_harassment: 'Verbal Harassment',
    workplace_discrimination: 'Workplace Discrimination',
    gender_bias: 'Gender Bias',
    unequal_pay: 'Unequal Pay Concerns',
    bullying_intimidation: 'Bullying & Intimidation',
    stalking_unwanted_contact: 'Stalking & Unwanted Contact',
    unsafe_environment: 'Unsafe Environment',
    retaliation: 'Retaliation',
    other: 'Other Gender Concerns'
  };

  const isHR = currentUser.role === 'HR' || currentUser.role === 'SuperAdmin' || currentUser.role === 'Counselor';

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8" id="page-case-details">
      
      {/* Header Back Link */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-purple-100 pb-6">
        <div className="space-y-1">
          <Link
            to={isHR ? '/admin' : '/dashboard'}
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-purple-700 hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Dashboard</span>
          </Link>
          <div className="flex items-center space-x-3 flex-wrap gap-y-1">
            <h1 className="font-display font-bold text-2xl text-purple-950 tracking-tight">
              Case {complaint.caseId}
            </h1>
            <StatusBadge status={complaint.status} />
            <UrgencyBadge urgency={complaint.urgency} />
          </div>
          <p className="text-sm text-purple-700 font-medium">Category: {categoryLabels[complaint.category]}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: CLAIM CONTENT (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Detailed description card */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-purple-100 shadow-xs space-y-6">
            <h2 className="font-display font-bold text-lg text-purple-950 border-b border-purple-50 pb-3">{complaint.title}</h2>
            
            {/* Meta logistics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs bg-purple-50/30 p-4 rounded-xl border border-purple-100/30 text-gray-600">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-purple-600" />
                <span>Date: {complaint.incidentDate}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-purple-600" />
                <span>Time: {complaint.incidentTime}</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4 text-purple-600 animate-pulse" />
                <span>Location: {complaint.location}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Detailed Testimony</h4>
              <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{complaint.description}</p>
            </div>

            {/* People Involved & Witnesses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-purple-50 text-xs">
              <div>
                <h4 className="font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center space-x-1">
                  <Users className="h-4 w-4 text-purple-600" />
                  <span>People Involved ({complaint.peopleInvolved.length})</span>
                </h4>
                {complaint.peopleInvolved.length === 0 ? (
                  <p className="text-gray-400 italic">None logged.</p>
                ) : (
                  <ul className="space-y-1 list-disc list-inside text-gray-700">
                    {complaint.peopleInvolved.map((p, idx) => <li key={idx}>{p}</li>)}
                  </ul>
                )}
              </div>

              <div>
                <h4 className="font-bold text-gray-400 uppercase tracking-widest mb-2 flex items-center space-x-1">
                  <ClipboardList className="h-4 w-4 text-purple-600" />
                  <span>Witnesses ({complaint.witnesses?.length || 0})</span>
                </h4>
                {!complaint.witnesses || complaint.witnesses.length === 0 ? (
                  <p className="text-gray-400 italic">None logged.</p>
                ) : (
                  <ul className="space-y-1 list-disc list-inside text-gray-700">
                    {complaint.witnesses.map((w, idx) => <li key={idx}>{w}</li>)}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Secure Evidence Vault Section */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-purple-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-purple-50 pb-3 flex-wrap gap-2">
              <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2">
                <Paperclip className="h-5 w-5 text-purple-600" />
                <span>Complaint Attachments ({complaint.evidence.length})</span>
              </h3>
              
              {/* Employee add extra evidence */}
              {!isHR && (complaint.status !== 'Resolved' && complaint.status !== 'Closed') && (
                <div className="relative">
                  <input
                    type="file"
                    multiple
                    onChange={handleEmployeeUpload}
                    className="hidden"
                    id="add-more-evidence"
                  />
                  <button
                    type="button"
                    disabled={uploadingEvidence}
                    onClick={() => document.getElementById('add-more-evidence')?.click()}
                    className="inline-flex items-center space-x-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold border border-purple-200 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    {uploadingEvidence ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : <PlusCircle className="h-3.5 w-3.5" />}
                    <span>Attach Files</span>
                  </button>
                </div>
              )}
            </div>

            {complaint.evidence.length === 0 ? (
              <p className="text-xs text-gray-400 italic py-4">No evidence has been uploaded to this report yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {complaint.evidence.map((file) => (
                  <div key={file.id} className="flex items-center justify-between bg-purple-50/30 border border-purple-100/30 p-3 rounded-xl shadow-xs text-xs">
                    <div className="flex items-center space-x-2 truncate">
                      <FileText className="h-4 w-4 text-purple-600 shrink-0" />
                      <div className="truncate">
                        <p className="font-semibold text-gray-900 truncate">{file.fileName}</p>
                        <p className="text-[10px] text-gray-400">{file.size} | {new Date(file.uploadedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    
                    {/* Secure base64 download helper */}
                    <a
                      href={file.fileUrl}
                      download={file.fileName}
                      className="p-1.5 hover:bg-purple-100 rounded-lg text-purple-700 font-bold hover:underline shrink-0 text-[10px]"
                    >
                      Download
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reopen Case Form (for Employees when closed) */}
          {!isHR && (complaint.status === 'Resolved' || complaint.status === 'Closed') && (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-purple-100 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-2">
                <RefreshCw className="h-5 w-5 text-purple-600" />
                <span>Case Dissatisfaction? Reopen Case</span>
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                If the investigations or corrective measures did not solve your concern, you have the right to request a reopening of this incident log.
              </p>

              <form onSubmit={handleReopen} className="space-y-4">
                <textarea
                  rows={3}
                  required
                  value={reopenNote}
                  onChange={(e) => setReopenNote(e.target.value)}
                  placeholder="Provide details on why you are reopening this case (e.g., retaliation, further incidents, incomplete resolutions)..."
                  className="block w-full px-3 py-3 border border-purple-100 rounded-xl text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={updating}
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
                >
                  Request Case Reopen
                </button>
              </form>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: PROGRESS & OPERATIONAL HR UPDATES (4 cols) */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* TIMELINE OF PROGRESS (Always visible) */}
          <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
            <h3 className="font-display font-bold text-sm text-purple-950 uppercase tracking-wider border-b border-purple-50 pb-2 flex items-center space-x-1.5">
              <ClipboardList className="h-4 w-4 text-purple-600" />
              <span>Case Audit Timeline</span>
            </h3>

            <div className="space-y-6 pt-2">
              {complaint.statusHistory.map((item, idx) => (
                <div key={item.id} className="relative pl-6 flex items-start">
                  {/* Vertical connecting line */}
                  {idx !== complaint.statusHistory.length - 1 && (
                    <span className="absolute left-2.5 top-6 w-px bg-purple-100 bottom-0 -mb-6" />
                  )}
                  {/* Timeline point */}
                  <span className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full bg-purple-600 border-4 border-purple-100 box-content shrink-0" />
                  
                  <div className="space-y-1 text-xs">
                    <p className="font-bold text-gray-900">{item.status}</p>
                    <p className="text-[10px] text-gray-400 font-mono">
                      {new Date(item.updatedAt).toLocaleString()} by {item.updatedBy}
                    </p>
                    {item.note && (
                      <p className="text-gray-600 bg-purple-50/40 p-2.5 rounded-lg border border-purple-100/30 leading-relaxed mt-1">
                        {item.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* HR SUPERVISOR ACTIONS PANEL (Only visible to HR / Wellbeing Counselors) */}
          {isHR && (
            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-6">
              <h3 className="font-display font-bold text-sm text-purple-950 uppercase tracking-wider border-b border-purple-50 pb-2 flex items-center space-x-1.5">
                <Lock className="h-4 w-4 text-purple-600" />
                <span>HR Supervisor Console</span>
              </h3>

              <form onSubmit={handleHRUpdate} className="space-y-4 text-xs">
                {/* Status selector */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Case Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="block w-full px-2.5 py-2 border border-purple-100 rounded-xl bg-white text-gray-800"
                  >
                    <option value="Submitted">Submitted</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Evidence Requested">Evidence Requested</option>
                    <option value="Escalated">Escalated</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                    <option value="Reopened">Reopened</option>
                  </select>
                </div>

                {/* Assignment selector */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Assign Reviewer</label>
                  <select
                    value={assignedToId}
                    onChange={(e) => setAssignedToId(e.target.value)}
                    className="block w-full px-2.5 py-2 border border-purple-100 rounded-xl bg-white text-gray-800"
                  >
                    <option value="">Unassigned</option>
                    {reviewers.map(r => (
                      <option key={r.id} value={r.id}>{r.fullName} ({r.role})</option>
                    ))}
                  </select>
                </div>

                {/* Audit history update note */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Log timeline Update Note</label>
                  <textarea
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Enter visible logs for the reporter... (e.g. Initial investigation meeting scheduled)."
                    className="block w-full px-2.5 py-2 border border-purple-100 rounded-xl bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>

                {/* Internal Administrative notes (Hidden from employee) */}
                <div className="bg-purple-50/50 p-4 rounded-xl border border-purple-100 space-y-2">
                  <label className="block text-[10px] font-bold text-purple-800 uppercase tracking-widest">Internal Compliance Notes</label>
                  <textarea
                    rows={4}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Enter confidential HR investigation notes... (Strictly hidden from reporter/employee)."
                    className="block w-full px-2.5 py-2 border border-purple-100 rounded-xl bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                  <p className="text-[10px] text-purple-700 italic leading-normal">
                    *Rest assured these notes are completely invisible to standard employee portals.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-xl shadow-xs text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none transition-all disabled:opacity-50"
                >
                  {updating ? (
                    <Loader2 className="animate-spin h-4 w-4 mr-1" />
                  ) : (
                    <span>Commit Modifications</span>
                  )}
                </button>
              </form>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
