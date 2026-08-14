import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  ShieldAlert,
  Paintbrush,
  Globe,
  UserCheck,
  UserPlus,
  RefreshCw,
  ChevronDown,
  Layers,
  Sparkles,
} from 'lucide-react';

export const DemoRoleSwitcherBar: React.FC = () => {
  const {
    currentUserRole,
    switchRole,
    currentRoute,
    navigate,
    resetToInitialData,
    website,
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-900 text-slate-200 border-b border-slate-800 text-xs shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-10 flex items-center justify-between gap-3">
        {/* Left: Brand / Tenant Badge */}
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 font-semibold text-white tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Edusite Platform
          </span>
          <span className="hidden sm:inline-block text-slate-500">•</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-slate-400 bg-slate-800 px-2 py-0.5 rounded text-[11px]">
            Tenant: <strong className="text-white font-medium">{website.subdomain}.smktelkom.com</strong>
          </span>
        </div>

        {/* Center: Quick navigation pill buttons */}
        <div className="flex items-center gap-1 overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => {
              if (currentUserRole !== 'school') switchRole('school');
              navigate('/dashboard');
            }}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 whitespace-nowrap ${
              currentRoute.startsWith('/dashboard') && currentUserRole === 'school'
                ? 'bg-sky-600 text-white font-medium shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>User Dashboard</span>
          </button>

          <button
            onClick={() => navigate(`/editor/${website.id}`)}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 whitespace-nowrap ${
              currentRoute.startsWith('/editor')
                ? 'bg-amber-600 text-white font-medium shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Paintbrush className="w-3.5 h-3.5 text-amber-300" />
            <span>Visual Editor</span>
          </button>

          <button
            onClick={() => {
              if (currentUserRole !== 'admin') switchRole('admin');
              navigate('/admin');
            }}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 whitespace-nowrap ${
              currentRoute.startsWith('/admin')
                ? 'bg-indigo-600 text-white font-medium shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Admin Portal</span>
          </button>

          <button
            onClick={() => navigate('/site/sobat')}
            className={`px-2.5 py-1 rounded-md transition-all flex items-center gap-1.5 whitespace-nowrap ${
              currentRoute.startsWith('/site')
                ? 'bg-emerald-600 text-white font-medium shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-emerald-300" />
            <span>Live Public Site</span>
          </button>
        </div>

        {/* Right: Quick actions dropdown & reset */}
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded-md border border-slate-700 transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden md:inline">Jelajah Flow</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsOpen(false)}
                />
                <div className="absolute right-0 mt-1 w-56 bg-slate-800 border border-slate-700 rounded-lg shadow-xl py-1 z-50 text-slate-200">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 border-b border-slate-700">
                    SIMULASI FLOW LENGKAP
                  </div>

                  <button
                    onClick={() => {
                      navigate('/login');
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-slate-700 text-slate-300 hover:text-white"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                    <span>Halaman Login</span>
                  </button>

                  <button
                    onClick={() => {
                      navigate('/register');
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-slate-700 text-slate-300 hover:text-white"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Halaman Register Sekolah</span>
                  </button>

                  <button
                    onClick={() => {
                      navigate('/onboarding');
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-slate-700 text-slate-300 hover:text-white"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>4-Step Onboarding</span>
                  </button>

                  <div className="border-t border-slate-700 my-1" />

                  <button
                    onClick={() => {
                      resetToInitialData();
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left flex items-center gap-2 hover:bg-rose-950/40 text-rose-300 hover:text-rose-200"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reset Data Demo</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
