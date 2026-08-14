import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Globe,
  Palette,
  Eye,
  ExternalLink,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  Sparkles,
} from 'lucide-react';

export const AdminWebsitesView: React.FC = () => {
  const { allWebsites, allSchools, navigate } = useApp();
  const [search, setSearch] = useState('');

  const filteredWebsites = allWebsites.filter((site) => {
    return (
      site.schoolName.toLowerCase().includes(search.toLowerCase()) ||
      site.subdomain.toLowerCase().includes(search.toLowerCase()) ||
      site.templateName.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Kelola Website Sekolah
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftar seluruh website instansi sekolah, template yang digunakan, dan akses editor admin.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama sekolah, subdomain, template..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
        </div>

        <span className="text-xs font-semibold text-slate-500 hidden sm:block">
          Total {filteredWebsites.length} Website Terdaftar
        </span>
      </div>

      {/* Websites Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredWebsites.map((site) => {
          const isChanged = site.status === 'changed';
          return (
            <div
              key={site.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {site.templateName}
                    </span>
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 mt-1.5 line-clamp-1">
                      {site.schoolName}
                    </h3>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0 ${
                      isChanged
                        ? 'bg-amber-100 text-amber-800'
                        : site.status === 'published'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {isChanged ? 'Changed' : site.status}
                  </span>
                </div>

                {/* Subdomain link */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block mb-0.5">
                    Alamat Subdomain
                  </span>
                  <a
                    href={`https://${site.fullDomain}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/site/sobat');
                    }}
                    className="text-xs font-mono text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 truncate"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>https://{site.fullDomain}</span>
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 pt-1">
                  <div>
                    <span className="text-slate-400 block">Total Halaman:</span>
                    <span className="font-semibold text-slate-800">{site.pages.length} Halaman</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Terakhir Publish:</span>
                    <span className="font-semibold text-slate-800 truncate block">{site.lastPublished}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => navigate('/site/sobat')}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 text-slate-500" />
                  <span>Preview</span>
                </button>

                <button
                  onClick={() => navigate(`/editor/${site.id}`)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Buka Visual Editor</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
