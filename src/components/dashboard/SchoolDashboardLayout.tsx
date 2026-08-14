import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Globe,
  FileText,
  Menu as MenuIcon,
  Image as ImageIcon,
  BookOpen,
  Users,
  Newspaper,
  Palette,
  Settings,
  LogOut,
  ChevronRight,
  ExternalLink,
  ChevronDown,
  Layers,
  Sparkles,
  Link2,
  X,
  Eye,
  ShieldCheck,
} from 'lucide-react';

interface Props {
  children: React.ReactNode;
}

export const SchoolDashboardLayout: React.FC<Props> = ({ children }) => {
  const {
    currentSchool,
    website,
    currentRoute,
    navigate,
    logout,
  } = useApp();

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [websiteMenuOpen, setWebsiteMenuOpen] = useState(true);
  const [contentMenuOpen, setContentMenuOpen] = useState(true);

  const navItemClass = (path: string) => {
    const isActive = currentRoute === path;
    return `w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
      isActive
        ? 'bg-sky-600 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;
  };

  const subNavItemClass = (path: string) => {
    const isActive = currentRoute === path;
    return `w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
      isActive
        ? 'bg-sky-50 text-sky-700 font-semibold'
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
    }`;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-4 select-none">
      <div className="space-y-5">
        {/* School Branding */}
        <div className="flex items-center gap-3 px-2 py-1">
          <img
            src={currentSchool.logo}
            alt="Logo"
            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-xs shrink-0"
          />
          <div className="overflow-hidden">
            <h3 className="font-bold text-xs text-slate-900 truncate leading-tight">
              {currentSchool.name}
            </h3>
            <p className="text-[11px] text-slate-400 truncate mt-0.5 font-mono">
              {website.subdomain}.smktelkom.com
            </p>
          </div>
        </div>

        {/* Action Button: Edit Website directly */}
        <button
          onClick={() => {
            navigate(`/editor/${website.id}`);
            setMobileDrawerOpen(false);
          }}
          className="w-full py-2.5 px-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <Palette className="w-4 h-4" />
          <span>Buka Visual Editor</span>
        </button>

        {/* Main Nav Menu */}
        <div className="space-y-1">
          <button
            onClick={() => {
              navigate('/dashboard');
              setMobileDrawerOpen(false);
            }}
            className={navItemClass('/dashboard')}
          >
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </span>
          </button>

          {/* Website Submenu */}
          <div className="pt-1">
            <button
              onClick={() => setWebsiteMenuOpen(!websiteMenuOpen)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider hover:text-slate-600"
            >
              <span>Website</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  websiteMenuOpen ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {websiteMenuOpen && (
              <div className="pl-2 space-y-0.5 mt-1 border-l-2 border-slate-100 ml-3">
                <button
                  onClick={() => {
                    navigate(`/editor/${website.id}`);
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass(`/editor/${website.id}`)}
                >
                  <Palette className="w-3.5 h-3.5 text-amber-500" />
                  <span>Edit Website</span>
                </button>
                <button
                  onClick={() => {
                    navigate('/dashboard/website/pages');
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass('/dashboard/website/pages')}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Halaman (Pages)</span>
                </button>
                <button
                  onClick={() => {
                    navigate('/dashboard/website/navigation');
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass('/dashboard/website/navigation')}
                >
                  <MenuIcon className="w-3.5 h-3.5" />
                  <span>Navigasi Menu</span>
                </button>
                <button
                  onClick={() => {
                    navigate('/site/sobat');
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass('/site/sobat')}
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Preview Website</span>
                </button>
              </div>
            )}
          </div>

          {/* Content Submenu */}
          <div className="pt-2">
            <button
              onClick={() => setContentMenuOpen(!contentMenuOpen)}
              className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider hover:text-slate-600"
            >
              <span>Konten Sekolah</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  contentMenuOpen ? 'rotate-0' : '-rotate-90'
                }`}
              />
            </button>

            {contentMenuOpen && (
              <div className="pl-2 space-y-0.5 mt-1 border-l-2 border-slate-100 ml-3">
                <button
                  onClick={() => {
                    navigate('/dashboard/content/news');
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass('/dashboard/content/news')}
                >
                  <Newspaper className="w-3.5 h-3.5 text-sky-600" />
                  <span>Berita & Artikel</span>
                </button>
                <button
                  onClick={() => {
                    navigate('/dashboard/content/gallery');
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass('/dashboard/content/gallery')}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-teal-600" />
                  <span>Galeri Foto</span>
                </button>
                <button
                  onClick={() => {
                    navigate('/dashboard/content/teachers');
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass('/dashboard/content/teachers')}
                >
                  <Users className="w-3.5 h-3.5 text-violet-600" />
                  <span>Guru & Pendidik</span>
                </button>
                <button
                  onClick={() => {
                    navigate('/dashboard/content/programs');
                    setMobileDrawerOpen(false);
                  }}
                  className={subNavItemClass('/dashboard/content/programs')}
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                  <span>Program Jurusan</span>
                </button>
              </div>
            )}
          </div>

          {/* Media, Subdomain, Settings */}
          <div className="pt-2 space-y-1">
            <button
              onClick={() => {
                navigate('/dashboard/media');
                setMobileDrawerOpen(false);
              }}
              className={navItemClass('/dashboard/media')}
            >
              <span className="flex items-center gap-2.5">
                <ImageIcon className="w-4 h-4" />
                <span>Media Library</span>
              </span>
            </button>

            <button
              onClick={() => {
                navigate('/dashboard/subdomain');
                setMobileDrawerOpen(false);
              }}
              className={navItemClass('/dashboard/subdomain')}
            >
              <span className="flex items-center gap-2.5">
                <Link2 className="w-4 h-4" />
                <span>Subdomain</span>
              </span>
            </button>

            <button
              onClick={() => {
                navigate('/dashboard/settings');
                setMobileDrawerOpen(false);
              }}
              className={navItemClass('/dashboard/settings')}
            >
              <span className="flex items-center gap-2.5">
                <Settings className="w-4 h-4" />
                <span>Pengaturan Sekolah</span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom User info & Logout */}
      <div className="pt-4 border-t border-slate-200/80 space-y-2">
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-slate-800 truncate">{currentSchool.personInCharge}</p>
            <p className="text-[10px] text-slate-400 truncate">{currentSchool.email}</p>
          </div>
          <button
            onClick={logout}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Navbar */}
      <nav className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-10 z-30">
        <div className="flex items-center gap-3">
          {/* Mobile drawer toggle */}
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <span className="font-extrabold text-sm text-slate-900 tracking-tight">
              Edusite
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
              School Dashboard
            </span>
          </div>
        </div>

        {/* Top Right Quick Actions */}
        <div className="flex items-center gap-3">
          <a
            href={`https://${website.fullDomain}`}
            onClick={(e) => {
              e.preventDefault();
              navigate('/site/sobat');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 text-xs text-sky-700 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg font-medium border border-sky-200 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{website.fullDomain}</span>
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>

          <button
            onClick={() => navigate(`/editor/${website.id}`)}
            className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Edit Website</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-64 bg-white border-r border-slate-200 shrink-0">
          <SidebarContent />
        </aside>

        {/* Mobile Drawer */}
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <div className="relative w-72 bg-white h-full z-10 shadow-2xl flex flex-col">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <span className="font-bold text-xs text-slate-800">Menu Navigasi</span>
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

        {/* Main View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
};
