import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HeartHandshake, EyeOff, Sparkles, AlertCircle, ArrowRight, MessageSquare, CheckCircle } from 'lucide-react';
import { User } from '../types.js';

interface LandingProps {
  user: User | null;
}

export function Landing({ user }: LandingProps) {
  return (
    <div className="bg-[#FAF9FB] min-h-screen flex flex-col" id="page-landing">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="inline-flex items-center space-x-2 bg-purple-50 border border-purple-200 rounded-full px-4 py-1.5 text-xs font-semibold text-purple-700 animate-fade-in">
              <Sparkles className="h-4 w-4" />
              <span>Gender Equality Compliance Initiative</span>
            </div>
            
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl text-purple-950 tracking-tight leading-tight">
              A secure space to report, <span className="text-purple-600 font-extrabold underline decoration-purple-300">document</span>, and heal.
            </h1>
            
            <p className="text-lg text-gray-600 max-w-2xl leading-relaxed">
              SafeHer empowers women and workplace allies to confidentially register incidents of harassment, discrimination, or unequal bias. Supported by empathetic AI guidance and private evidence tracking, we help build safer, equal corporate environments.
            </p>

            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              {user ? (
                <Link
                  to={user.role === 'Employee' ? '/dashboard' : '/admin'}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-8 py-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 text-base"
                  id="hero-cta-dashboard"
                >
                  <span>Access Secure Portal</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/file-complaint"
                    className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-8 py-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 text-base"
                    id="hero-cta-file"
                  >
                    <span>File Confidential Complaint</span>
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                  <Link
                    to="/register"
                    className="bg-white border border-purple-200 text-purple-700 hover:bg-purple-50 font-medium px-8 py-4 rounded-xl transition-all flex items-center justify-center text-base"
                    id="hero-cta-register"
                  >
                    Register Organization
                  </Link>
                </>
              )}
            </div>

            {/* Verification highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-purple-100">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <CheckCircle className="text-emerald-500 h-5 w-5 shrink-0" />
                <span>100% Secure Cryptography</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <CheckCircle className="text-emerald-500 h-5 w-5 shrink-0" />
                <span>Optional Anonymous Mode</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <CheckCircle className="text-emerald-500 h-5 w-5 shrink-0" />
                <span>Trauma-Aware Care Guidance</span>
              </div>
            </div>
          </div>

          {/* Hero Right Graphic */}
          <div className="lg:col-span-5 relative flex justify-center">
            <div className="relative w-full max-w-md bg-white p-6 rounded-2xl shadow-xl border border-purple-100 flex flex-col space-y-4">
              <div className="flex items-center justify-between border-b border-purple-50 pb-4">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-mono font-medium text-emerald-600 tracking-wider uppercase">SafeHer Connection Active</span>
                </div>
                <span className="text-xs text-gray-400 font-mono">ID: SH-SECURE</span>
              </div>

              <div className="space-y-3">
                <div className="bg-purple-50 rounded-xl p-4 text-xs font-medium text-purple-950 flex items-start space-x-3">
                  <Sparkles className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold mb-1">AI Assistant Guidance</p>
                    <p className="text-gray-600 leading-relaxed">"You are in a safe, confidential space. Let me help you categorize the issue, outline supporting evidence, and draft your incident text respectfully."</p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 text-xs text-gray-800 space-y-2 border border-slate-100">
                  <div className="flex justify-between font-mono font-bold text-[10px] text-gray-400 uppercase tracking-widest">
                    <span>Incident Tracker</span>
                    <span className="text-purple-600">Under Review</span>
                  </div>
                  <p className="font-semibold text-sm">Case SH-2904 Verbal Harassment</p>
                  <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600 rounded-full w-2/3" />
                  </div>
                  <p className="text-[10px] text-gray-500">Last activity: Case audit initiated by HR supervisor.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Statistics Section (Problem Framing) */}
      <section className="bg-purple-950 py-16 px-4 sm:px-6 lg:px-8 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-purple-50 tracking-tight">Understanding the Equality and Harassment Gap</h2>
            <p className="text-purple-200 mt-4 leading-relaxed">Systemic workplace barriers keep incident counts artificially low, as individuals fear professional backlash or procedural distrust.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="bg-purple-900/40 p-8 rounded-2xl border border-purple-800">
              <p className="font-display font-extrabold text-5xl text-purple-300">72%</p>
              <h3 className="font-semibold text-lg mt-3 text-purple-100">Silence Rate</h3>
              <p className="text-sm text-purple-200/70 mt-2">of women subjected to workplace harassment choose never to report due to fear of career reprisal.</p>
            </div>
            <div className="bg-purple-900/40 p-8 rounded-2xl border border-purple-800">
              <p className="font-display font-extrabold text-5xl text-purple-300">3 in 5</p>
              <h3 className="font-semibold text-lg mt-3 text-purple-100">System Bias</h3>
              <p className="text-sm text-purple-200/70 mt-2">report encountering systematic discrimination or general wage disparities within professional career tracks.</p>
            </div>
            <div className="bg-purple-900/40 p-8 rounded-2xl border border-purple-800">
              <p className="font-display font-extrabold text-5xl text-purple-300">Confidential</p>
              <h3 className="font-semibold text-lg mt-3 text-purple-100">SafeHer Solves This</h3>
              <p className="text-sm text-purple-200/70 mt-2">by separating reports from standard email servers and supporting users with non-HR neutral AI agents.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Bento Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-purple-950 tracking-tight">Robust Core Security Pillars</h2>
          <p className="text-gray-600 mt-4 leading-relaxed">Every component of SafeHer is architected specifically to preserve client anonymity, support healing, and maintain rigorous audit compliance.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          <div className="bg-white p-6 rounded-2xl shadow-xs border border-purple-100 hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="bg-purple-100 p-3 rounded-xl text-purple-700 w-fit mb-6">
                <EyeOff className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-purple-950 mb-2">Anonymous Submission</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Submit verified claims anonymously. Our server logs are masked to separate corporate directories from submitted report case IDs.</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-xs border border-purple-100 hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="bg-purple-100 p-3 rounded-xl text-purple-700 w-fit mb-6">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-purple-950 mb-2">AI-Guided Drafting</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Our AI companion listens empathetically, checks parameters, classifies issues, and structures an objective incident timeline for compliance review.</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-xs border border-purple-100 hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="bg-purple-100 p-3 rounded-xl text-purple-700 w-fit mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-purple-950 mb-2">Evidence Locker</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Securely store chat printouts, contract copies, and files in your secure local vault before filing, building a comprehensive, undeniable archive.</p>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-xs border border-purple-100 hover:shadow-md transition-all flex flex-col justify-between">
            <div>
              <div className="bg-purple-100 p-3 rounded-xl text-purple-700 w-fit mb-6">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <h3 className="font-display font-bold text-lg text-purple-950 mb-2">Wellbeing Support</h3>
              <p className="text-sm text-gray-500 leading-relaxed">Direct connection to vetted local legal representation, trauma counseling groups, and safety planning toolkits for continuous support.</p>
            </div>
          </div>

        </div>
      </section>

      {/* Footer Support Warning */}
      <footer className="bg-white border-t border-purple-100 py-12 px-4 sm:px-6 lg:px-8 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-5 w-5 text-purple-600" />
            <span className="font-display font-bold text-sm text-purple-950 tracking-tight">SafeHer Platform</span>
          </div>
          <div className="flex space-x-6 text-gray-400">
            <span>Confidential Workspace Environment</span>
            <span>·</span>
            <span>In collaboration with Equity Partners</span>
          </div>
          <div>
            <span>© 2026 SafeHer. All Rights Protected.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
