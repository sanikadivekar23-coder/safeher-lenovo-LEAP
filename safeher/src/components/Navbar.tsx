import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldAlert, LogOut, LayoutDashboard, HelpCircle } from 'lucide-react';
import { ApiClient } from '../api.js';
import { User } from '../types.js';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
}

export function Navbar({ user, onLogout }: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-purple-100 shadow-xs sticky top-0 z-50" id="global-navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2" id="nav-logo-link">
              <div className="bg-purple-600 p-2 rounded-lg text-white shadow-sm flex items-center justify-center">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <span className="font-display font-bold text-xl text-purple-900 tracking-tight">SafeHer</span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex space-x-8 items-center">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors ${isActive('/') ? 'text-purple-700' : 'text-gray-500 hover:text-purple-600'}`}
              id="nav-link-landing"
            >
              Mission
            </Link>
            <Link
              to="/resources"
              className={`text-sm font-medium transition-colors ${isActive('/resources') ? 'text-purple-700' : 'text-gray-500 hover:text-purple-600'}`}
              id="nav-link-resources"
            >
              Rights & Support Center
            </Link>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link
                  to={user.role === 'Employee' ? '/dashboard' : '/admin'}
                  className="inline-flex items-center space-x-1 px-4 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50 rounded-lg transition-all border border-purple-200"
                  id="nav-btn-dashboard"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Portal Dashboard</span>
                </Link>
                <button
                  onClick={onLogout}
                  className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                  title="Log out securely"
                  id="nav-btn-logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-500 hover:text-purple-700 px-3 py-2 rounded-lg transition-colors"
                  id="nav-btn-login"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-sm hover:shadow-md transition-all flex items-center space-x-1"
                  id="nav-btn-register"
                >
                  <span>Join SafeHer</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
