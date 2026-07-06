import React, { useState, useRef, useEffect } from 'react';
import { ApiClient } from '../api.js';
import { AIAnalysisResponse, ComplaintCategory } from '../types.js';
import { StatusBadge, UrgencyBadge } from '../components/StatusBadge.js';
import {
  Sparkles,
  Send,
  Loader2,
  Bookmark,
  ShieldCheck,
  AlertOctagon,
  CheckCircle,
  HelpCircle,
  Info,
  Copy,
  PlusCircle,
  Undo
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export function AIChat() {
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Chat window state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      content: "Hello. I am your SafeHer Trauma-Informed Support Companion. I am here to provide a confidential, safe space for you. If you are experiencing workplace harassment, discrimination, or unequal bias, we can discuss it at your pace. I can help you understand your options, organize your thoughts, or draft a professional report. What would you like to explore today?"
    }
  ]);
  const [userInput, setUserInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  // Draft analyzer state
  const [draftInput, setDraftInput] = useState('');
  const [analyzerLoading, setAnalyzerLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIAnalysisResponse | null>(null);

  const [activeTab, setActiveTab] = useState<'chat' | 'analyzer'>('chat');

  // Starter prompts
  const starters = [
    "Am I experiencing workplace harassment?",
    "How can I compile secure evidence logs?",
    "Can you help me draft a complaint about unequal pay?",
    "What are my legal rights against retaliation?"
  ];

  const handleSendChat = async (textToSend?: string) => {
    const input = textToSend || userInput;
    if (!input.trim()) return;

    const updatedMessages = [...messages, { role: 'user' as const, content: input }];
    setMessages(updatedMessages);
    setUserInput('');
    setChatLoading(true);

    try {
      const responseText = await ApiClient.sendChatMessage(updatedMessages);
      setMessages([...updatedMessages, { role: 'model' as const, content: responseText }]);
    } catch (err: any) {
      setMessages([
        ...updatedMessages,
        {
          role: 'model' as const,
          content: "I apologize. I am having difficulty connecting to my secure server cluster. Rest assured that your session is fully isolated. Please try again."
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleAnalyzeDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftInput.trim()) return;

    try {
      setAnalyzerLoading(true);
      const result = await ApiClient.analyzeDraft(draftInput);
      setAnalysisResult(result);
    } catch (err: any) {
      alert('Analysis failed: ' + err.message);
    } finally {
      setAnalyzerLoading(false);
    }
  };

  const handleCopyDraft = () => {
    if (!analysisResult) return;
    navigator.clipboard.writeText(analysisResult.summary);
    alert('Optimized summary draft copied to your clipboard.');
  };

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  const categoryLabels: Record<ComplaintCategory, string> = {
    sexual_harassment: 'Sexual Harassment',
    verbal_harassment: 'Verbal Harassment',
    workplace_discrimination: 'Workplace Discrimination',
    gender_bias: 'Gender Bias',
    unequal_pay: 'Unequal Pay Concerns',
    bullying_intimidation: 'Bullying & Intimidation',
    stalking_unwanted_contact: 'Stalking & Unwanted Contact',
    unsafe_environment: 'Unsafe Work Environment',
    retaliation: 'Retaliation',
    other: 'Other Equality Concerns'
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8" id="page-ai-companion">
      
      {/* Page Header */}
      <div className="border-b border-purple-100 pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-purple-950 tracking-tight flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-purple-600 animate-pulse" />
            <span>AI Support Companion</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Trauma-aware educational companion. Explore protections, draft reports, and classify incidents confidentially.
          </p>
        </div>

        {/* Tab buttons */}
        <div className="bg-purple-100/50 p-1 rounded-xl flex">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'chat' ? 'bg-white text-purple-950 shadow-xs' : 'text-purple-700 hover:bg-purple-50'}`}
          >
            Interactive Chat Counselor
          </button>
          <button
            onClick={() => setActiveTab('analyzer')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === 'analyzer' ? 'bg-white text-purple-950 shadow-xs' : 'text-purple-700 hover:bg-purple-50'}`}
          >
            Draft Optimizer & Analyzer
          </button>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl text-xs text-amber-900 leading-normal flex items-start space-x-2.5">
        <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Confidentiality Sandbox Policy</p>
          This AI module runs strictly on server-side isolated pipelines. Your conversations and drafts are not saved, analyzed, or shared with your employer or corporate HR systems. All guidance is educational and does not constitute formal legal counsel.
        </div>
      </div>

      {/* CHAT TAB */}
      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="ai-chat-tab">
          
          {/* Chat Window (8 cols) */}
          <div className="lg:col-span-8 bg-white border border-purple-100 rounded-2xl shadow-xs overflow-hidden flex flex-col h-[600px]">
            {/* Header */}
            <div className="px-6 py-4 bg-purple-50/30 border-b border-purple-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="h-2.5 w-2.5 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-xs font-bold text-purple-950">Active Confidential Session</span>
              </div>
              <span className="text-[10px] text-gray-400 font-mono">MODEL: GEMINI-3.5-FLASH</span>
            </div>

            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xl p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-purple-600 text-white rounded-br-none'
                      : 'bg-purple-50/70 border border-purple-100/30 text-purple-950 rounded-bl-none'
                  }`}>
                    <p className="font-bold text-[10px] uppercase tracking-wider mb-1 opacity-60">
                      {m.role === 'user' ? 'You (Reporter)' : 'SafeHer Support AI'}
                    </p>
                    {m.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-purple-50 p-4 rounded-2xl rounded-bl-none border border-purple-100/30 text-purple-950 flex items-center space-x-2">
                    <Loader2 className="animate-spin h-4 w-4 text-purple-600" />
                    <span className="text-xs italic text-gray-500">Drafting supportive guidance...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <div className="p-4 border-t border-purple-50 bg-purple-50/10">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="Share what is on your mind..."
                  className="block w-full px-4 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-1 focus:ring-purple-500 text-sm bg-white"
                />
                <button
                  type="button"
                  onClick={() => handleSendChat()}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl shadow-xs hover:shadow-md transition-all flex items-center justify-center shrink-0"
                  id="chat-send-btn"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Prompt Starters Sidebar (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs">
              <h3 className="font-display font-bold text-sm text-purple-950 border-b border-purple-50 pb-2 flex items-center space-x-1.5">
                <HelpCircle className="h-4 w-4 text-purple-600" />
                <span>Suggested Conversations</span>
              </h3>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Click any prompt below to gently start a conversational safety check with the support companion.
              </p>

              <div className="space-y-2 mt-4">
                {starters.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChat(s)}
                    className="w-full text-left p-3 border border-purple-50 hover:border-purple-300 hover:bg-purple-50/20 rounded-xl text-xs text-purple-950 leading-relaxed font-medium transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-purple-950 text-purple-100 p-5 rounded-2xl space-y-3">
              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-purple-300">Safety & Support Directives</h4>
              <p className="text-[11px] text-purple-200/80 leading-relaxed">
                If you feel physically unsafe, threatened at home, or are suffering extreme psychological distress, please use the hotline lists in the Support Center or call emergency lines instantly.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* DRAFT ANALYZER TAB */}
      {activeTab === 'analyzer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="ai-analyzer-tab">
          
          {/* Input Box (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-base text-purple-950">Write Your Raw Notes</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Write down what happened in your own words, including dates, names, demeaning remarks, and demeaning actions. Do not worry about structure; the AI optimizer will convert it into an objective, professional draft.
              </p>

              <form onSubmit={handleAnalyzeDraft} className="space-y-4">
                <textarea
                  rows={8}
                  required
                  value={draftInput}
                  onChange={(e) => setDraftInput(e.target.value)}
                  placeholder="e.g., During meetings my lead always tells me that women don't belong in sales. He also passed me over for promotions even though I had higher targets than David..."
                  className="block w-full px-3 py-3 border border-purple-100 rounded-xl text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={analyzerLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs py-3.5 rounded-xl shadow-xs transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                  id="draft-analyze-btn"
                >
                  {analyzerLoading ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4" />
                      <span>Drafting Compliance Metrics...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Optimize & Analyze Draft</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Analysis Result Display (7 cols) */}
          <div className="lg:col-span-7">
            {!analysisResult ? (
              <div className="bg-purple-50/20 border-2 border-dashed border-purple-200 rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center">
                <Sparkles className="h-12 w-12 text-purple-300 animate-pulse mb-4" />
                <h4 className="font-display font-bold text-base text-purple-950">Diagnostic Analysis Pending</h4>
                <p className="text-xs text-gray-500 max-w-xs mt-2 leading-relaxed">
                  Enter your draft testimony in the text box on the left and click "Optimize" to view structured insights and checklists.
                </p>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-6 animate-fade-in" id="analysis-outputs">
                
                {/* Categorization & Urgency */}
                <div className="flex justify-between items-center border-b border-purple-50 pb-4 flex-wrap gap-2">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">AI Category Suggestion</p>
                    <p className="font-semibold text-purple-900 text-sm mt-0.5">{categoryLabels[analysisResult.categorySuggestion]}</p>
                  </div>
                  <div className="flex space-x-2">
                    <UrgencyBadge urgency={analysisResult.urgency} />
                  </div>
                </div>

                {/* Structured Summary Draft */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center space-x-1">
                      <Bookmark className="h-4 w-4 text-purple-600" />
                      <span>AI-Optimized Testimony Draft</span>
                    </h4>
                    <button
                      type="button"
                      onClick={handleCopyDraft}
                      className="text-purple-700 hover:text-purple-950 text-xs font-semibold flex items-center space-x-1"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Draft</span>
                    </button>
                  </div>
                  <div className="bg-purple-50/30 p-4 rounded-xl border border-purple-100/30 text-xs text-gray-700 leading-relaxed font-medium">
                    {analysisResult.summary}
                  </div>
                </div>

                {/* Evidence Checklist */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recommended Evidence Checklist</h4>
                  <ul className="space-y-1.5 text-xs text-gray-600">
                    {analysisResult.evidenceChecklist.map((item, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Suggested Next Steps */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Actionable Guidelines</h4>
                  <ul className="space-y-1.5 text-xs text-gray-600">
                    {analysisResult.suggestedNextActions.map((item, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="h-4 w-4 bg-purple-100 text-purple-700 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">{idx + 1}</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Counseling / Support center links */}
                {analysisResult.safetyResources.length > 0 && (
                  <div className="bg-purple-950 p-4 rounded-xl text-purple-100 text-xs space-y-1">
                    <p className="font-bold text-purple-300">Empathetic Resources</p>
                    <ul className="list-disc list-inside space-y-1 text-purple-200/80">
                      {analysisResult.safetyResources.map((item, idx) => <li key={idx}>{item}</li>)}
                    </ul>
                  </div>
                )}

              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
