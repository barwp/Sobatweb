import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldCheck,
  LayoutDashboard,
  Building2,
  Globe,
  Layout,
  Link2,
  History,
  Users,
  LogOut,
  ChevronRight,
  Menu as MenuIcon,
  X,
  ExternalLink,
  Search,
} from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<Props> = ({ children }) => {
  const { currentRoute, navigate, logout, switchRole } = useApp();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const navItemClass = (path: string) => {
    const isActive = currentRoute === path;
    return `w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
      isActive
        ? 'bg-indigo-600 text-white shadow-xs'
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
    }`;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4 select-none bg-slate-900 text-slate-300">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-white tracking-tight leading-tight">
              Edusite SuperAdmin
            </h3>
            <p className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">
              Multi-Tenant Engine
            </p>
          </div>
        </div>

        {/* Admin Navigation */}
        <div className="space-y-1">
          <button
            onClick={() => {
              navigate('/admin');
              setMobileDrawerOpen(false);
            }}
            className={navItemClass('/admin')}
          >
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4 text-indigo-400" />
              <span>Dashboard Admin</span>
            </span>
          </button>

          <button
            onClick={() => {
              navigate('/admin/schools');
              setMobileDrawerOpen(false);
            }}
            className={navItemClass('/admin/schools')}
          >
            <span className="flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-sky-400" />
              <span>Kelola Akun Sekolah</span>
            </span>
          </button>

          <button
            onClick={() => {
              navigate('/admin/websites');
              setMobileDrawerOpen(false);
            }}
            className={navItemClass('/admin/websites')}
          >
            <span className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>Kelola Website Sekolah</span>
            </span>
          </button>

          <button
            onClick={() => {
              navigate('/admin/templates');
              setMobileDrawerOpen(false);
            }}
            className={navItemClass('/admin/templates')}
          >
            <span className="flex items-center gap-2.5">
              <Layout className="w-4 h-4 text-amber-400" />
              <span>Kelola Template Desain</span>
            </span>
          </button>

          <button
            onClick={() => {
              navigate('/admin/subdomains');
              setMobileDrawerOpen(false);
            }}
            className={navItemClass('/admin/subdomains')}
          >
            <span className="flex items-center gap-2.5">
              <Link2 className="w-4 h-4 text-purple-400" />
              <span>Kelola Subdomain & DNS</span>
            </span>
          </button>

          <button
            onClick={() => {
              navigate('/admin/logs');
              setMobileDrawerOpen(false);
            }}
            className={navItemClass('/admin/logs')}
          >
            <span className="flex items-center gap-2.5">
              <History className="w-4 h-4 text-teal-400" />
              <span>Activity & Audit Log</span>
            </span>
          </button>
        </div>
      </div>

      {/* Admin Profile & Switch */}
      <div className="pt-4 border-t border-slate-800 space-y-2">
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-800/80 border border-slate-700">
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-white truncate">Super Administrator</p>
            <p className="text-[10px] text-slate-400 truncate">admin@edusite.id</p>
          </div>
          <button
            onClick={logout}
            className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-700 transition-colors"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <nav className="h-16 bg-slate-900 border-b border-slate-800 px-4 sm:px-6 flex items-center justify-between sticky top-10 z-30 text-white">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-white tracking-tight flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              Edusite Admin Portal
            </span>
            <span className="text-slate-600">/</span>
            <span className="text-xs font-semibold text-slate-400 hidden sm:inline">
              Superadmin Control Center
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => switchRole('school')}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <span>Beralih ke User Sekolah</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 bg-slate-900 shrink-0 border-r border-slate-800">
          <SidebarContent />
        </aside>

        {/* Mobile Drawer */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-xs"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <div className="relative w-72 bg-slate-900 h-full z-10 shadow-2xl flex flex-col">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between text-white">
                <span className="font-bold text-xs">Menu Admin</span>
                <button onClick={() => setMobileDrawerOpen(false)} className="p-1 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SidebarContent />
              </div>
            </div>
          </div>
        )}

        {/* Content View */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};
