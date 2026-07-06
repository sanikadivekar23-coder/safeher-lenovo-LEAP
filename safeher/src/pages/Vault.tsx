import React, { useState, useEffect } from 'react';
import {
  FolderLock,
  Paperclip,
  Trash2,
  Download,
  Info,
  Calendar,
  Sparkles,
  Search,
  CheckCircle,
  FileText
} from 'lucide-react';

interface LocalEvidenceItem {
  id: string;
  name: string;
  category: string;
  date: string;
  notes: string;
  fileUrl: string;
  fileSize: string;
  fileType: string;
}

export function Vault() {
  const [items, setItems] = useState<LocalEvidenceItem[]>([]);
  const [search, setSearch] = useState('');
  
  // New item form
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Email Printout');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [fileData, setFileData] = useState<{ name: string; url: string; size: string; type: string } | null>(null);

  // Load items from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('safeher_local_vault');
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        // Clear corrupt state
      }
    }
  }, []);

  const saveToStorage = (updatedList: LocalEvidenceItem[]) => {
    localStorage.setItem('safeher_local_vault', JSON.stringify(updatedList));
    setItems(updatedList);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const sizeInKB = Math.round(file.size / 1024) + ' KB';
      setFileData({
        name: file.name,
        url: reader.result as string,
        size: sizeInKB,
        type: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAddEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !date || !fileData) {
      alert('Please select a file to upload and enter all mandatory parameters.');
      return;
    }

    const newItem: LocalEvidenceItem = {
      id: 'vault_' + Math.random().toString(36).substr(2, 9),
      name,
      category,
      date,
      notes,
      fileUrl: fileData.url,
      fileSize: fileData.size,
      fileType: fileData.type
    };

    const updated = [newItem, ...items];
    saveToStorage(updated);

    // Reset form fields
    setName('');
    setNotes('');
    setFileData(null);
    alert('Evidence item has been safely added to your localized browser locker.');
  };

  const handleRemoveItem = (id: string) => {
    if (confirm('Are you absolutely sure you want to permanently erase this evidence file? This cannot be undone.')) {
      const updated = items.filter(item => item.id !== id);
      saveToStorage(updated);
    }
  };

  const filteredItems = items.filter(item => {
    return item.name.toLowerCase().includes(search.toLowerCase()) || 
           item.notes.toLowerCase().includes(search.toLowerCase()) || 
           item.category.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8" id="page-local-vault">
      
      {/* Header Info */}
      <div className="border-b border-purple-100 pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-purple-950 tracking-tight flex items-center space-x-2">
            <FolderLock className="h-6 w-6 text-purple-600" />
            <span>Secure Local Evidence Locker</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Build and store incident documentation on your local browser engine. Fully offline, client-side, and hidden.
          </p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-xs text-amber-900 leading-normal flex items-start space-x-2.5">
        <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Why maintain a local evidence log?</p>
          Corporate harassment or discrimination disputes can be highly stressful. Keeping an isolated timeline of emails, chat messages, or journal entries in a separate safe space is essential to build credible documentation for legal recourse, union consultation, or HR inquiries.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ADD EVIDENCE FORM (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-5">
          <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-1.5 border-b border-purple-50 pb-2">
            <Paperclip className="h-5 w-5 text-purple-600" />
            <span>Add File to Local Locker</span>
          </h3>

          <form onSubmit={handleAddEvidence} className="space-y-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Document Title</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Slack screenshot of derogatory comment"
                className="block w-full px-3 py-2.5 border border-purple-100 rounded-xl focus:ring-1 focus:ring-purple-500 focus:outline-none text-xs bg-white text-gray-800"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Document Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="block w-full px-2.5 py-2.5 border border-purple-100 rounded-xl bg-white text-gray-800 focus:outline-none"
                >
                  <option value="Email Printout">Email Printout</option>
                  <option value="Chat Screenshot">Chat Screenshot</option>
                  <option value="Contract Copy">Contract Copy</option>
                  <option value="Voice Recording">Voice Recording</option>
                  <option value="Witness Statement">Witness Statement</option>
                  <option value="Personal Log">Personal Log</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Incident Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="block w-full px-2.5 py-2.5 border border-purple-100 rounded-xl bg-white text-gray-800 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Brief Notes</label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add contextual notes (e.g. sent by team lead at 9pm)..."
                className="block w-full px-3 py-2.5 border border-purple-100 rounded-xl focus:ring-1 focus:ring-purple-500 focus:outline-none text-xs bg-white text-gray-800"
              />
            </div>

            {/* Local uploader */}
            <div className="border border-dashed border-purple-200 hover:border-purple-400 rounded-xl p-4 text-center bg-purple-50/10">
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                id="vault-uploader-input"
              />
              <button
                type="button"
                onClick={() => document.getElementById('vault-uploader-input')?.click()}
                className="bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold px-4 py-2 rounded-lg text-[11px] transition-colors"
              >
                Choose Local File
              </button>

              {fileData ? (
                <div className="mt-2 text-[10px] text-purple-950 font-semibold flex items-center justify-center space-x-1">
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  <span className="truncate">{fileData.name} ({fileData.size})</span>
                </div>
              ) : (
                <p className="text-[10px] text-gray-400 mt-1">Select a screenshot or document.</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl shadow-xs transition-colors"
            >
              Secure Item in Locker
            </button>
          </form>
        </div>

        {/* VAULT ITEMS LIST (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-purple-50 pb-3 gap-3">
            <h3 className="font-display font-bold text-base text-purple-950 flex items-center space-x-1.5">
              <FolderLock className="h-5 w-5 text-purple-600" />
              <span>Your Locker Cabinets ({items.length})</span>
            </h3>

            {/* Search filter */}
            <div className="relative rounded-md shadow-xs w-full sm:w-48">
              <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-gray-400">
                <Search className="h-3.5 w-3.5" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search locker..."
                className="block w-full pl-8 pr-2.5 py-1.5 border border-purple-100 rounded-xl text-[11px] focus:ring-1 focus:ring-purple-500 focus:outline-none bg-white"
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="py-20 text-center text-xs text-gray-400 space-y-2">
              <FolderLock className="h-8 w-8 text-purple-300 mx-auto" />
              <p>Your evidence locker is completely empty.</p>
              <p className="text-[10px]">Use the form on the left to add your first local screenshot.</p>
            </div>
          ) : (
            <div className="divide-y divide-purple-50 space-y-3 pt-2 max-h-[500px] overflow-y-auto">
              {filteredItems.map((item) => (
                <div key={item.id} className="p-4 bg-purple-50/20 hover:bg-purple-50/40 rounded-xl border border-purple-100/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1.5 max-w-md">
                    <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                        {item.category}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">Date: {item.date}</span>
                    </div>
                    <h4 className="font-semibold text-gray-900">{item.name}</h4>
                    {item.notes && <p className="text-[11px] text-gray-500 italic leading-normal">{item.notes}</p>}
                    <p className="text-[10px] text-gray-400 font-mono">{item.fileSize}</p>
                  </div>

                  <div className="flex space-x-2 shrink-0">
                    <a
                      href={item.fileUrl}
                      download={item.name}
                      className="inline-flex items-center space-x-1 bg-white hover:bg-purple-50 border border-purple-100 text-purple-700 p-2 rounded-lg text-[10px] font-bold"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.id)}
                      className="inline-flex items-center space-x-1 bg-white hover:bg-rose-50 border border-rose-100 text-rose-700 p-2 rounded-lg text-[10px]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
