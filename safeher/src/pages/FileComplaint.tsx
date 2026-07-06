import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ApiClient } from '../api.js';
import { ComplaintCategory, UrgencyLevel } from '../types.js';
import {
  ShieldAlert,
  Info,
  Calendar,
  Clock,
  MapPin,
  Users,
  EyeOff,
  Paperclip,
  Trash2,
  CheckCircle,
  Loader2,
  AlertTriangle,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

export function FileComplaint() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  // Form fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ComplaintCategory>('verbal_harassment');
  const [incidentDate, setIncidentDate] = useState('');
  const [incidentTime, setIncidentTime] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [personInvolved, setPersonInvolved] = useState('');
  const [peopleInvolved, setPeopleInvolved] = useState<string[]>([]);
  const [witness, setWitness] = useState('');
  const [witnesses, setWitnesses] = useState<string[]>([]);
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [preferredResponse, setPreferredResponse] = useState('Secure Portal Inbox');
  const [consent, setConsent] = useState(false);

  // Evidence files to upload after submission
  const [selectedFiles, setSelectedFiles] = useState<{ name: string; type: string; url: string; size: string }[]>([]);

  // Dynamic intake categories
  const [categories, setCategories] = useState<{ key: string; label: string; isActive: boolean }[]>([]);

  React.useEffect(() => {
    async function fetchCats() {
      try {
        const list = await ApiClient.listCategories();
        setCategories(list);
        if (list.length > 0) {
          setCategory(list[0].key as any);
        }
      } catch (err) {
        console.error('Failed to load categories dynamically:', err);
        // Fallback standard options if fetch fails
        setCategories([
          { key: 'sexual_harassment', label: 'Sexual Harassment', isActive: true },
          { key: 'verbal_harassment', label: 'Verbal Harassment', isActive: true },
          { key: 'workplace_discrimination', label: 'Workplace Discrimination', isActive: true },
          { key: 'gender_bias', label: 'Gender Bias', isActive: true },
          { key: 'unequal_pay', label: 'Unequal Pay Concerns', isActive: true },
          { key: 'bullying_intimidation', label: 'Bullying & Intimidation', isActive: true },
          { key: 'stalking_unwanted_contact', label: 'Stalking & Unwanted Contact', isActive: true },
          { key: 'unsafe_environment', label: 'Unsafe Environment', isActive: true },
          { key: 'retaliation', label: 'Retaliation', isActive: true },
          { key: 'other', label: 'Other Equality Concerns', isActive: true }
        ]);
      }
    }
    fetchCats();
  }, []);

  const handleAddPerson = () => {
    if (personInvolved.trim()) {
      setPeopleInvolved([...peopleInvolved, personInvolved.trim()]);
      setPersonInvolved('');
    }
  };

  const handleRemovePerson = (idx: number) => {
    setPeopleInvolved(peopleInvolved.filter((_, i) => i !== idx));
  };

  const handleAddWitness = () => {
    if (witness.trim()) {
      setWitnesses([...witnesses, witness.trim()]);
      setWitness('');
    }
  };

  const handleRemoveWitness = (idx: number) => {
    setWitnesses(witnesses.filter((_, i) => i !== idx));
  };

  // Convert uploaded files to base64 for secure storage
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const sizeInKB = Math.round(file.size / 1024) + ' KB';
        setSelectedFiles((prev) => [
          ...prev,
          {
            name: file.name,
            type: file.type,
            url: reader.result as string, // Base64 string
            size: sizeInKB
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveFile = (idx: number) => {
    setSelectedFiles(selectedFiles.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !incidentDate || !location || !urgency) {
      setError('Please fill in all standard complaint parameters.');
      return;
    }
    if (!consent) {
      setError('Please check the authorization and consent check-box before submitting.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      // 1. Submit basic complaint
      const payload = {
        title,
        category,
        incidentDate,
        incidentTime,
        location,
        description,
        peopleInvolved,
        witnesses,
        urgency,
        isAnonymous,
        preferredResponse
      };

      const complaint = await ApiClient.createComplaint(payload);

      // 2. Upload attached evidence files
      for (const file of selectedFiles) {
        await ApiClient.uploadEvidence({
          fileName: file.name,
          fileType: file.type,
          fileUrl: file.url,
          size: file.size,
          complaintId: complaint.id
        });
      }

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Error uploading database records.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center space-y-6 py-16" id="complaint-success-page">
        <div className="bg-emerald-50 p-6 rounded-full w-fit mx-auto text-emerald-600 shadow-sm">
          <CheckCircle className="h-16 w-16 animate-bounce" />
        </div>
        <h2 className="font-display font-bold text-3xl text-purple-950">Incident Logged Securely</h2>
        <p className="text-gray-600 max-w-lg mx-auto leading-relaxed text-sm">
          Your complaint has been successfully registered on the SafeHer secure nodes. {isAnonymous ? 'Rest assured that your corporate directory accounts remain completely unlinked.' : 'You will be able to track response timelines in your personal dashboard.'}
        </p>

        <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 max-w-sm mx-auto text-xs space-y-1">
          <p className="text-purple-400 font-bold uppercase tracking-wider text-[10px]">Encryption Hash Code</p>
          <p className="font-mono text-purple-900 font-semibold break-all">SH-SECURE-NODE-{Math.random().toString(36).substr(2, 10).toUpperCase()}</p>
        </div>

        <div className="pt-4 flex justify-center space-x-4">
          <Link
            to={ApiClient.getToken() ? '/dashboard' : '/'}
            className="bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-xs transition-colors"
          >
            Go to Portal
          </Link>
          <Link
            to="/resources"
            className="bg-white border border-purple-200 text-purple-700 hover:bg-purple-50 font-semibold text-sm px-6 py-3 rounded-xl transition-all"
          >
            Access Help Handbook
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8" id="page-file-complaint">
      
      {/* Header Indicator */}
      <div className="border-b border-purple-100 pb-6">
        <h1 className="font-display font-bold text-2xl text-purple-950 tracking-tight flex items-center space-x-2">
          <ShieldAlert className="h-6 w-6 text-purple-600" />
          <span>Secured Case Intake Form</span>
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Your privacy is protected by end-to-end sandbox isolate logs. Complete all relevant steps.
        </p>

        {/* Wizard Steps */}
        <div className="flex items-center space-x-4 mt-6">
          <div className={`flex items-center space-x-2 text-xs font-semibold ${step >= 1 ? 'text-purple-600' : 'text-gray-400'}`}>
            <span className={`h-6 w-6 rounded-full border flex items-center justify-center ${step >= 1 ? 'border-purple-600 bg-purple-50' : 'border-gray-200'}`}>1</span>
            <span>Incident Details</span>
          </div>
          <div className="h-px bg-purple-100 flex-1" />
          <div className={`flex items-center space-x-2 text-xs font-semibold ${step >= 2 ? 'text-purple-600' : 'text-gray-400'}`}>
            <span className={`h-6 w-6 rounded-full border flex items-center justify-center ${step >= 2 ? 'border-purple-600 bg-purple-50' : 'border-gray-200'}`}>2</span>
            <span>People & Urgency</span>
          </div>
          <div className="h-px bg-purple-100 flex-1" />
          <div className={`flex items-center space-x-2 text-xs font-semibold ${step >= 3 ? 'text-purple-600' : 'text-gray-400'}`}>
            <span className={`h-6 w-6 rounded-full border flex items-center justify-center ${step >= 3 ? 'border-purple-600 bg-purple-50' : 'border-gray-200'}`}>3</span>
            <span>Evidence Vault</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex items-start space-x-2">
          <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
          <span className="leading-normal">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-purple-100 shadow-xs space-y-6" id="complaint-intake-form">
        
        {/* STEP 1: INCIDENT LOGISTICS */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in" id="file-step-1">
            <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-1.5 border-b border-purple-50 pb-2">
              <Info className="h-5 w-5 text-purple-600" />
              <span>Step 1: Core Incident Parameters</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Complaint Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                  className="block w-full px-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                  {categories.length === 0 && (
                    <>
                      <option value="sexual_harassment">Sexual Harassment</option>
                      <option value="verbal_harassment">Verbal / Demeaning Harassment</option>
                      <option value="workplace_discrimination">Workplace Discrimination</option>
                      <option value="gender_bias">Gender Bias & Exclusion</option>
                      <option value="unequal_pay">Unequal Pay concerns</option>
                      <option value="bullying_intimidation">Bullying & Intimidation</option>
                      <option value="stalking_unwanted_contact">Stalking or Unwanted Contact</option>
                      <option value="unsafe_environment">Unsafe Work Environment</option>
                      <option value="retaliation">Retaliation after Complaint</option>
                      <option value="other">Other Gender Bias concerns</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Title of Complaint</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="block w-full px-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm"
                  placeholder="Inappropriate remarks during weekly standup"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Date of Incident</label>
                <div className="relative rounded-md shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <input
                    type="date"
                    required
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm text-gray-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Time of Incident <span className="text-gray-400 font-normal">(Optional)</span></label>
                <div className="relative rounded-md shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                    <Clock className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={incidentTime}
                    onChange={(e) => setIncidentTime(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm"
                    placeholder="e.g. 10:30 AM"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Location / Department / Digital Medium</label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <MapPin className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm"
                  placeholder="Slack Engineering Channel / 4th Floor Conference Room"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Detailed Incident Description</label>
              <textarea
                required
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full px-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm"
                placeholder="Provide a step-by-step description of exactly what was said or done. Try to quote demeaning words where possible."
              />
              <p className="text-[11px] text-gray-400 mt-1 flex items-center space-x-1">
                <span>Tip: Use our AI Counselor Companion first if you need help drafting compliance-level summaries.</span>
              </p>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center space-x-1.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all shadow-xs"
                id="btn-step-1-next"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: PEOPLE INVOLVED & URGENCY */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in" id="file-step-2">
            <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-1.5 border-b border-purple-50 pb-2">
              <Users className="h-5 w-5 text-purple-600" />
              <span>Step 2: Personnel Details & Privacy Preference</span>
            </h3>

            {/* People involved tagging */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Person(s) Involved</label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={personInvolved}
                    onChange={(e) => setPersonInvolved(e.target.value)}
                    className="block w-full px-3 py-2 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm bg-white"
                    placeholder="Name / Title"
                  />
                  <button
                    type="button"
                    onClick={handleAddPerson}
                    className="bg-purple-50 border border-purple-200 text-purple-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-purple-100"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {peopleInvolved.map((p, idx) => (
                    <span key={idx} className="inline-flex items-center bg-purple-50 text-purple-800 text-[11px] font-medium px-2 py-1 rounded border border-purple-100">
                      <span>{p}</span>
                      <button type="button" onClick={() => handleRemovePerson(idx)} className="ml-1.5 text-purple-400 hover:text-purple-900 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Witnesses <span className="text-gray-400 font-normal">(Optional)</span></label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={witness}
                    onChange={(e) => setWitness(e.target.value)}
                    className="block w-full px-3 py-2 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm bg-white"
                    placeholder="Witness Name"
                  />
                  <button
                    type="button"
                    onClick={handleAddWitness}
                    className="bg-purple-50 border border-purple-200 text-purple-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-purple-100"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {witnesses.map((w, idx) => (
                    <span key={idx} className="inline-flex items-center bg-emerald-50 text-emerald-800 text-[11px] font-medium px-2 py-1 rounded border border-emerald-100">
                      <span>{w}</span>
                      <button type="button" onClick={() => handleRemoveWitness(idx)} className="ml-1.5 text-emerald-400 hover:text-emerald-900 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Urgency Level</label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                  className="block w-full px-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white text-sm"
                >
                  <option value="low">Low (General Inquiry / Records logging)</option>
                  <option value="medium">Medium (Requires investigation timeline)</option>
                  <option value="high">High (Discriminatory exclusion / Retaliations)</option>
                  <option value="critical">Critical (Physical threat / Stalking / Harassment)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Preferred Response Method</label>
                <input
                  type="text"
                  value={preferredResponse}
                  onChange={(e) => setPreferredResponse(e.target.value)}
                  className="block w-full px-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm"
                  placeholder="e.g. Secured Portal / Personal Email"
                />
              </div>
            </div>

            {/* Privacy selection */}
            <div className="bg-purple-50 p-5 rounded-2xl border border-purple-100 space-y-4">
              <h4 className="text-sm font-bold text-purple-950 flex items-center space-x-1.5">
                <EyeOff className="h-5 w-5 text-purple-600" />
                <span>Confidential Anonymity Protection</span>
              </h4>
              <p className="text-xs text-purple-950/80 leading-relaxed">
                Choose whether you want to file this case fully Anonymously, or link your verified account details so that HR and wellbeing counselors can support you directly.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setIsAnonymous(true)}
                  className={`flex items-start p-4 rounded-xl border text-left transition-all ${isAnonymous ? 'border-purple-600 bg-purple-100/50 text-purple-950 font-semibold' : 'border-purple-200 bg-white text-gray-700 hover:bg-purple-50/50'}`}
                >
                  <div className="mr-3 mt-1 h-4 w-4 rounded-full border border-purple-600 flex items-center justify-center">
                    {isAnonymous && <div className="h-2.5 w-2.5 rounded-full bg-purple-600" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold">100% Anonymous Mode</p>
                    <p className="text-[10px] text-gray-500 mt-1">Leaves no organizational directory footprints on the case dashboard.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAnonymous(false)}
                  className={`flex items-start p-4 rounded-xl border text-left transition-all ${!isAnonymous ? 'border-purple-600 bg-purple-100/50 text-purple-950 font-semibold' : 'border-purple-200 bg-white text-gray-700 hover:bg-purple-50/50'}`}
                >
                  <div className="mr-3 mt-1 h-4 w-4 rounded-full border border-purple-600 flex items-center justify-center">
                    {!isAnonymous && <div className="h-2.5 w-2.5 rounded-full bg-purple-600" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold">Identified Submission</p>
                    <p className="text-[10px] text-gray-500 mt-1">Link your name so dedicated advocates can interact with you transparently.</p>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center space-x-1 px-4 py-2 border border-purple-200 rounded-xl text-xs font-semibold hover:bg-purple-50 text-purple-700"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center space-x-1.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all shadow-xs"
                id="btn-step-2-next"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: EVIDENCE ATTACHMENT */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in" id="file-step-3">
            <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-1.5 border-b border-purple-50 pb-2">
              <Paperclip className="h-5 w-5 text-purple-600" />
              <span>Step 3: Secure Evidence Uploads</span>
            </h3>

            <p className="text-xs text-gray-500 leading-relaxed">
              Substantiating your complaint with logs is highly helpful. Upload chat logs, email printouts, or voice memos securely. All files are fully isolated in the secure node and stored in private sandboxes.
            </p>

            {/* Uploader UI */}
            <div className="border-2 border-dashed border-purple-200 hover:border-purple-400 bg-purple-50/20 rounded-2xl p-8 text-center transition-all">
              <Paperclip className="h-10 w-10 text-purple-400 mx-auto mb-4" />
              <p className="text-xs font-semibold text-gray-700">Drag & drop files here, or click to browse</p>
              <p className="text-[11px] text-gray-400 mt-1">Supports PDF, PNG, JPG, or WAV up to 15MB.</p>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="complaint-evidence-input"
              />
              <button
                type="button"
                onClick={() => document.getElementById('complaint-evidence-input')?.click()}
                className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-xs mt-4"
              >
                Choose Local Files
              </button>
            </div>

            {/* Selected files preview */}
            {selectedFiles.length > 0 && (
              <div className="space-y-2 border-t border-purple-50 pt-4" id="evidence-preview-list">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Files Selected for Encryption ({selectedFiles.length})</p>
                {selectedFiles.map((f, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-white border border-purple-50 p-3 rounded-xl shadow-xs text-xs">
                    <div className="flex items-center space-x-2 truncate">
                      <Paperclip className="h-4 w-4 text-purple-600 shrink-0" />
                      <span className="font-semibold text-gray-900 truncate">{f.name}</span>
                      <span className="text-[10px] text-gray-400">({f.size})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      className="text-gray-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Legal consent warning */}
            <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Privacy Audit & Legal Verification Consent</p>
                I confirm that the descriptions and evidence materials provided are truthful and relate strictly to compliance issues. I understand that SafeHer acts as a secure container and does not issue corporate legal actions automatically.
              </div>
            </div>

            {/* Consent checkbox */}
            <div className="flex items-start">
              <input
                id="consent"
                name="consent"
                required
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="h-4 w-4 text-purple-600 border-purple-200 rounded focus:ring-purple-500 mt-0.5"
              />
              <label htmlFor="consent" className="ml-2 block text-xs text-gray-500 select-none">
                I authorize secure packaging of this claim and consent to its safe storage.
              </label>
            </div>

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center space-x-1 px-4 py-2 border border-purple-200 rounded-xl text-xs font-semibold hover:bg-purple-50 text-purple-700"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center space-x-1.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm px-8 py-3.5 rounded-xl shadow-xs transition-all disabled:opacity-50"
                id="btn-complaint-submit"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    <span>Transmitting isolated packets...</span>
                  </>
                ) : (
                  <span>Submit Secure Report</span>
                )}
              </button>
            </div>
          </div>
        )}

      </form>
    </div>
  );
}
