import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  Globe,
  Link2,
  Layout,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
  Palette,
  Eye,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';

export const AdminOverview: React.FC = () => {
  const {
    allSchools,
    allWebsites,
    allTemplates,
    activityLogs,
    navigate,
    toggleSchoolStatus,
  } = useApp();

  const totalSchools = allSchools.length;
  const activeWebsites = allWebsites.filter((w) => w.status === 'published' || w.status === 'changed').length;
  const totalTemplates = allTemplates.length;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Dashboard SuperAdmin
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Ringkasan ekosistem multi-tenant seluruh sekolah terdaftar dan status website.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/admin/templates')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Layout className="w-4 h-4" />
            <span>Kelola Template</span>
          </button>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">Total Sekolah</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{totalSchools}</span>
            <span className="text-[11px] text-emerald-600 font-medium mt-0.5 block">+1 minggu ini</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">Website Aktif</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{activeWebsites}</span>
            <span className="text-[11px] text-emerald-600 font-medium mt-0.5 block">100% Online</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">Subdomain Terdaftar</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{allWebsites.length}</span>
            <span className="text-[11px] text-indigo-600 font-medium mt-0.5 block">DNS Propagated</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Link2 className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-medium text-slate-500 block">Template Desain</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{totalTemplates}</span>
            <span className="text-[11px] text-amber-600 font-medium mt-0.5 block">Siap pakai</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Layout className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Registered Schools & Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Schools list table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                Akun Sekolah Terdaftar
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Kelola status akses dan buka visual editor langsung dari akun sekolah
              </p>
            </div>

            <button
              onClick={() => navigate('/admin/schools')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              <span>Lihat Semua</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {allSchools.map((school) => {
              const website = allWebsites.find((w) => w.schoolId === school.id);
              return (
                <div
                  key={school.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={school.logo}
                      alt={school.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                          {school.name}
                        </h4>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            school.status === 'active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : school.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {school.status}
                        </span>
                      </div>
                      <p className="text-slate-500 text-[11px] mt-0.5">
                        NPSN: {school.npsn} • PIC: {school.personInCharge} ({school.email})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {website && (
                      <button
                        onClick={() => navigate(`/editor/${website.id}`)}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                        title="Buka Visual Editor Website Sekolah Ini"
                      >
                        <Palette className="w-3.5 h-3.5" />
                        <span>Buka Editor</span>
                      </button>
                    )}

                    <button
                      onClick={() => toggleSchoolStatus(school.id)}
                      className="px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg font-medium text-xs transition-colors"
                    >
                      {school.status === 'active' ? 'Suspend' : 'Aktifkan'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Activity Log Trail */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              Activity Log Terbaru
            </h3>
            <button
              onClick={() => navigate('/admin/logs')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Semua
            </button>
          </div>

          <div className="space-y-3">
            {activityLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{log.action}</span>
                  <span className="text-[10px] text-slate-400">{log.timestamp}</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-tight">{log.details}</p>
                <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                  <span>{log.schoolName}</span>
                  <span className="font-mono">{log.ipAddress}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
