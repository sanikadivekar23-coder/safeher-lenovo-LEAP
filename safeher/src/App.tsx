import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ApiClient } from './api.js';
import { User } from './types.js';

// Components
import { Navbar } from './components/Navbar.js';
import { Sidebar } from './components/Sidebar.js';

// Pages
import { Landing } from './pages/Landing.js';
import { Login } from './pages/Login.js';
import { Register } from './pages/Register.js';
import { Dashboard } from './pages/Dashboard.js';
import { AdminDashboard } from './pages/AdminDashboard.js';
import { FileComplaint } from './pages/FileComplaint.js';
import { ComplaintDetails } from './pages/ComplaintDetails.js';
import { AIChat } from './pages/AIChat.js';
import { Vault } from './pages/Vault.js';
import { Resources } from './pages/Resources.js';

import { Loader2 } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const token = ApiClient.getToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const me = await ApiClient.getMe();
        setUser(me);
      } catch (err) {
        // Token expired or invalid
        ApiClient.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    checkSession();
  }, []);

  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    ApiClient.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9FB] flex flex-col items-center justify-center space-y-3">
        <Loader2 className="animate-spin h-10 w-10 text-purple-600" />
        <p className="text-sm font-semibold text-purple-950 font-display">Initializing SafeHer Cryptographic Enclave...</p>
      </div>
    );
  }

  // Layout helper based on login state
  const renderLayout = (element: React.ReactNode, isProtected = true, allowedRoles?: string[]) => {
    const token = ApiClient.getToken();
    
    // Auth Guard redirects
    if (isProtected && !token) {
      return <Navigate to="/login" replace />;
    }

    // SuperAdmin bypasses all role restrictions, otherwise enforce allowed roles
    if (isProtected && allowedRoles && user && user.role !== 'SuperAdmin' && !allowedRoles.includes(user.role)) {
      return <Navigate to={user.role === 'Employee' ? '/dashboard' : '/admin'} replace />;
    }

    // Standard public or logged-in layouts
    return (
      <div className="flex flex-col min-h-screen bg-[#FAF9FB]">
        <Navbar user={user} onLogout={handleLogout} />
        {token && user ? (
          <div className="flex-1 flex flex-row">
            {/* Sidebar navigation */}
            <Sidebar user={user} onLogout={handleLogout} />
            {/* Main content viewport */}
            <main className="flex-1 overflow-y-auto bg-[#FAF9FB] relative">
              {element}
            </main>
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            {element}
          </div>
        )}
      </div>
    );
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={renderLayout(<Landing user={user} />, false)} />
        <Route path="/login" element={user ? <Navigate to={user.role === 'Employee' ? '/dashboard' : '/admin'} replace /> : <Login onLoginSuccess={handleLoginSuccess} />} />
        <Route path="/register" element={user ? <Navigate to={user.role === 'Employee' ? '/dashboard' : '/admin'} replace /> : <Register onRegisterSuccess={handleLoginSuccess} />} />
        
        {/* Core Portal Pages */}
        <Route path="/dashboard" element={renderLayout(<Dashboard />, true, ['Employee', 'SuperAdmin'])} />
        <Route path="/admin" element={renderLayout(<AdminDashboard />, true, ['HR', 'Counselor', 'SuperAdmin'])} />
        
        {/* Complaint filing & review details */}
        <Route path="/file-complaint" element={renderLayout(<FileComplaint />, true)} />
        <Route path="/complaints/:id" element={renderLayout(<ComplaintDetails />, true)} />
        
        {/* Modules & Support centers */}
        <Route path="/ai-assistant" element={renderLayout(<AIChat />, true)} />
        <Route path="/vault" element={renderLayout(<Vault />, true)} />
        <Route path="/resources" element={renderLayout(<Resources />, false)} />
        
        {/* Fallback routing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
