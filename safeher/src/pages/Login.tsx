import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Loader2, ArrowLeft, AlertCircle } from 'lucide-react';
import { ApiClient } from '../api.js';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

export function Login({ onLoginSuccess }: LoginProps) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide your corporate or registration email and password.');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const data = await ApiClient.login({ email, password });
      onLoginSuccess(data.user);
      
      if (data.user.role === 'HR' || data.user.role === 'Counselor') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Incorrect credentials. Please verify your email and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9FB] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8" id="page-login">
      {/* Back Button */}
      <div className="absolute top-6 left-6">
        <Link to="/" className="inline-flex items-center space-x-1.5 text-sm text-gray-500 hover:text-purple-700 transition-colors" id="login-back-btn">
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="bg-purple-600 p-2.5 rounded-xl text-white shadow-md flex items-center justify-center">
            <ShieldCheck className="h-6 w-6" />
          </div>
        </div>
        <h2 className="mt-6 text-center font-display font-bold text-3xl text-purple-950 tracking-tight" id="login-header">
          Access Your SafeHer Portal
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500">
          Your credentials and actions remain fully secure and logs are masked.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xs border border-purple-100 rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit} id="login-form">
            
            {/* Error Notification */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex items-start space-x-2" id="login-error-alert">
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <span className="leading-normal">{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Corporate or Personal Email
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm placeholder-gray-400"
                  placeholder="name@organization.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Secure Password
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type="password"
                  id="password"
                  name="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm placeholder-gray-400"
                  placeholder="••••••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-purple-600 border-purple-200 rounded focus:ring-purple-500"
                />
                <label htmlFor="remember-me" className="ml-2 block text-gray-500">
                  Secure stay signed-in
                </label>
              </div>
              <Link to="/forgot-password" id="login-forgot-pwd" className="font-medium text-purple-600 hover:text-purple-700 hover:underline">
                Forgot password?
              </Link>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-xs text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all disabled:opacity-50"
                id="login-submit-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    <span>Decrypting Identity...</span>
                  </>
                ) : (
                  <span>Authenticate Session</span>
                )}
              </button>
            </div>
          </form>

          {/* Quick Info Credentials for ease-of-use */}
          <div className="mt-6 pt-6 border-t border-purple-50 space-y-2 text-xs text-gray-500 bg-purple-50/50 p-4 rounded-xl">
            <p className="font-semibold text-purple-800">Demo Profiles (Available instantly):</p>
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div>
                <p className="text-gray-400 uppercase tracking-widest text-[9px] font-bold">Standard Employee</p>
                <p className="text-gray-700">sarah.j@example.com</p>
                <p className="text-gray-400">pwd: <span className="font-bold text-purple-700">password123</span></p>
              </div>
              <div>
                <p className="text-gray-400 uppercase tracking-widest text-[9px] font-bold">HR Supervisor</p>
                <p className="text-gray-700">claire.hr@safeher.org</p>
                <p className="text-gray-400">pwd: <span className="font-bold text-purple-700">admin123</span></p>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-gray-500">
            <span>New organization? </span>
            <Link to="/register" className="font-medium text-purple-600 hover:text-purple-700 hover:underline" id="login-register-link">
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
