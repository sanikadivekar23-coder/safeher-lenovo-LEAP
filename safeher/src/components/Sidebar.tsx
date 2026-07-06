import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  FileText,
  ShieldCheck,
  PlusCircle,
  Sparkles,
  FolderLock,
  BookOpen,
  LogOut,
  User,
  Activity,
  BarChart3
} from 'lucide-react';
import { User as UserType } from '../types.js';

interface SidebarProps {
  user: UserType;
  onLogout: () => void;
}

export function Sidebar({ user, onLogout }: SidebarProps) {
  const location = useLocation();

  const isHR = user.role === 'HR' || user.role === 'SuperAdmin' || user.role === 'Counselor';

  const menuItems = isHR
    ? [
        {
          path: '/admin',
          label: 'Admin Dashboard',
          icon: ShieldCheck,
          id: 'sidebar-hr-cases'
        },
        {
          path: '/resources',
          label: 'Help Handbook',
          icon: BookOpen,
          id: 'sidebar-hr-resources'
        }
      ]
    : [
        {
          path: '/dashboard',
          label: 'My Complaint Log',
          icon: FileText,
          id: 'sidebar-emp-cases'
        },
        {
          path: '/file-complaint',
          label: 'File Secure Report',
          icon: PlusCircle,
          id: 'sidebar-emp-report'
        },
        {
          path: '/ai-assistant',
          label: 'AI Counseling Aid',
          icon: Sparkles,
          id: 'sidebar-emp-ai'
        },
        {
          path: '/vault',
          label: 'Secure Evidence Vault',
          icon: FolderLock,
          id: 'sidebar-emp-vault'
        },
        {
          path: '/resources',
          label: 'Rights Handbook',
          icon: BookOpen,
          id: 'sidebar-emp-resources'
        }
      ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="w-64 bg-white border-r border-purple-100 flex flex-col justify-between h-[calc(100vh-4rem)] sticky top-16" id="dashboard-sidebar">
      {/* Menu Links */}
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="mb-6 px-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Navigation</p>
        </div>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                id={item.id}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  active
                    ? 'bg-purple-50 text-purple-700 border-l-4 border-purple-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-purple-700'
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? 'text-purple-600' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Information */}
      <div className="p-4 border-t border-purple-50 bg-purple-50/40">
        <div className="flex items-center space-x-3 mb-4">
          <div className="h-9 w-9 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold shadow-xs">
            <User className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{user.fullName}</p>
            <p className="text-xs text-purple-700 font-medium">{user.role} Portal</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center space-x-2 py-2 px-4 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold transition-all"
          id="sidebar-logout-btn"
        >
          <LogOut className="h-4 w-4" />
          <span>Exit Secure Session</span>
        </button>
      </div>
    </aside>
  );
}
