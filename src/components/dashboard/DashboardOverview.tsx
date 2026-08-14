import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Globe,
  Palette,
  Eye,
  Settings,
  Sparkles,
  CheckCircle2,
  FileText,
  ImageIcon,
  Clock,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Layers,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const DashboardOverview: React.FC = () => {
  const { currentSchool, website, mediaList, navigate, setIsPublishModalOpen } = useApp();

  const isChanged = website.status === 'changed';

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Selamat datang, {currentSchool.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola tata letak, konten kejuruan, dan publikasi website sekolah Anda dengan mudah.
          </p>
        </div>

        <button
          onClick={() => navigate(`/editor/${website.id}`)}
          className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 shrink-0"
        >
          <Palette className="w-4 h-4" />
          <span>Buka Visual Editor</span>
        </button>
      </div>

      {/* Website Status Hero Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => navigate('/dashboard/templates')}
                className="text-xs font-semibold px-2.5 py-0.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-md transition-colors flex items-center gap-1.5"
                title="Kelola & Ganti Template"
              >
                <Layers className="w-3 h-3 text-indigo-600" />
                <span>Template: <strong>{website.templateName}</strong></span>
              </button>

              {isChanged ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                  Published • Ada Perubahan Belum Dipublish
                </span>
              ) : website.status === 'published' ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Live & Published
                </span>
              ) : (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
                  Draft Mode
                </span>
              )}
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                {website.schoolName}
              </h3>
              <a
                href={`https://${website.fullDomain}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/site/sobat');
                }}
                className="text-xs sm:text-sm font-mono text-sky-600 hover:text-sky-800 inline-flex items-center gap-1.5 mt-1 transition-colors"
              >
                <Globe className="w-4 h-4 text-sky-500" />
                <span>https://{website.fullDomain}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Terakhir diperbarui: <strong>{website.lastUpdated}</strong> • Terakhir dipublish: <strong>{website.lastPublished}</strong>
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigate(`/editor/${website.id}`)}
              className="px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-2"
            >
              <Palette className="w-4 h-4" />
              <span>Edit Website</span>
            </button>

            <button
              onClick={() => navigate('/site/sobat')}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2"
            >
              <Eye className="w-4 h-4 text-slate-500" />
              <span>Preview Website</span>
            </button>

            {isChanged && (
              <button
                onClick={() => setIsPublishModalOpen(true)}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Publish Sekarang</span>
              </button>
            )}

            <button
              onClick={() => navigate('/dashboard/settings')}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-colors"
              title="Pengaturan Website"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 Key Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">Status Website</span>
            <span className="text-lg font-bold text-slate-900 capitalize mt-1 block">
              {website.status === 'changed' ? 'Perubahan Aktif' : 'Terpublikasi'}
            </span>
            <span className="text-[11px] text-emerald-600 font-medium inline-flex items-center gap-1 mt-0.5">
              <ShieldCheck className="w-3 h-3" /> SSL Terproteksi
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">Total Halaman</span>
            <span className="text-lg font-bold text-slate-900 mt-1 block">
              {website.pages.length} Halaman
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Semua aktif
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">File Media</span>
            <span className="text-lg font-bold text-slate-900 mt-1 block">
              {mediaList.length} Item
            </span>
            <span className="text-[11px] text-slate-400 mt-0.5 block">
              Foto & Brosur PDF
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ImageIcon className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">Terakhir Dipublish</span>
            <span className="text-xs font-bold text-slate-900 mt-1.5 block truncate max-w-[140px]">
              {website.lastPublished}
            </span>
            <span className="text-[11px] text-sky-600 font-medium mt-0.5 block">
              Versi v1.8
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Two Columns: Section Layout Quick View & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Section layout overview */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Struktur Blok Section Beranda
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Urutan tampilan konten di halaman utama website sekolah
              </p>
            </div>

            <button
              onClick={() => navigate(`/editor/${website.id}`)}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700 flex items-center gap-1"
            >
              <span>Ubah di Editor</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {website.sections.map((section, idx) => (
              <div
                key={section.id}
                onClick={() => navigate(`/editor/${website.id}`)}
                className="p-3 rounded-xl border border-slate-100 hover:border-sky-300 hover:bg-sky-50/30 transition-all flex items-center justify-between text-xs cursor-pointer group"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-[11px]">
                    {idx + 1}
                  </span>
                  <div>
                    <span className="font-semibold text-slate-800 block group-hover:text-sky-600 transition-colors">
                      {section.title || section.type}
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                      {section.type} • bg {section.settings.bgStyle}
                    </span>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-sky-600 group-hover:translate-x-0.5 transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Quick Links & Help */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
            <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider mb-3">
              Akses Cepat Pengelolaan
            </h4>

            <div className="space-y-2 text-xs">
              <button
                onClick={() => navigate('/dashboard/content/news')}
                className="w-full p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 flex items-center justify-between text-left transition-colors"
              >
                <span className="font-medium text-slate-700">Tulis Berita / Pengumuman</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/content/programs')}
                className="w-full p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 flex items-center justify-between text-left transition-colors"
              >
                <span className="font-medium text-slate-700">Update Jurusan Kejuruan</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/media')}
                className="w-full p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 flex items-center justify-between text-left transition-colors"
              >
                <span className="font-medium text-slate-700">Unggah Foto / Banner</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => navigate('/dashboard/subdomain')}
                className="w-full p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 flex items-center justify-between text-left transition-colors"
              >
                <span className="font-medium text-slate-700">Cek Subdomain & Domain</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-md">
            <h4 className="font-bold text-sm mb-1">Butuh Bantuan Desain?</h4>
            <p className="text-xs opacity-90 leading-relaxed mb-4">
              Tim support Edusite siap membantu sekolah Anda mengkustomisasi website agar tampak lebih berstandar industri.
            </p>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 bg-white text-sky-700 font-bold rounded-xl text-xs inline-block shadow-sm hover:bg-sky-50 transition-colors"
            >
              Hubungi Support WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
