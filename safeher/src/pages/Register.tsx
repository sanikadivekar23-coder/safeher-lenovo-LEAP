import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, User, Loader2, ArrowLeft, AlertCircle, Building2 } from 'lucide-react';
import { ApiClient } from '../api.js';

interface RegisterProps {
  onRegisterSuccess: (user: any) => void;
}

export function Register({ onRegisterSuccess }: RegisterProps) {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Employee');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !password || !role) {
      setError('Please provide all mandatory credentials for registration.');
      return;
    }

    try {
      setError('');
      setLoading(true);
      const data = await ApiClient.register({ fullName, email, password, role, department });
      onRegisterSuccess(data.user);
      
      if (data.user.role === 'HR' || data.user.role === 'Counselor') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed. This email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9FB] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8" id="page-register">
      {/* Back Button */}
      <div className="absolute top-6 left-6">
        <Link to="/" className="inline-flex items-center space-x-1.5 text-sm text-gray-500 hover:text-purple-700 transition-colors" id="register-back-btn">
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
        <h2 className="mt-6 text-center font-display font-bold text-3xl text-purple-950 tracking-tight" id="register-header">
          Create Your SafeHer Account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-500">
          Set up a secured credentials lock and join the gender equality protection portal.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xs border border-purple-100 rounded-2xl sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit} id="register-form">
            
            {/* Error Notification */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-xs flex items-start space-x-2" id="register-error-alert">
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <span className="leading-normal">{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="fullName" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Full Legal or Preferred Name
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm placeholder-gray-400"
                  placeholder="Sarah Jenkins"
                />
              </div>
            </div>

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
                  placeholder="sarah.j@organization.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="role" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Corporate / Portal Role
              </label>
              <select
                id="role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="block w-full px-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm bg-white text-gray-800"
              >
                <option value="Employee">Standard Employee / Workplace Reporter</option>
                <option value="HR">Human Resources (HR Admin Supervisor)</option>
                <option value="Counselor">Certified Support Representative / Counselor</option>
              </select>
            </div>

            <div>
              <label htmlFor="department" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                Department / Division <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <div className="relative rounded-md shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Building2 className="h-4 w-4" />
                </div>
                <input
                  type="text"
                  id="department"
                  name="department"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-purple-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm placeholder-gray-400"
                  placeholder="Engineering / Sales / Support"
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

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-xs text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all disabled:opacity-50"
                id="register-submit-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    <span>Registering Credentials...</span>
                  </>
                ) : (
                  <span>Initialize Security Account</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-gray-500">
            <span>Already have a secure key? </span>
            <Link to="/login" className="font-medium text-purple-600 hover:text-purple-700 hover:underline" id="register-login-link">
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
