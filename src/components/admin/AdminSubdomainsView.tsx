import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Link2,
  Globe,
  Search,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  Lock,
  Server,
  RefreshCw,
} from 'lucide-react';

export const AdminSubdomainsView: React.FC = () => {
  const { allWebsites, navigate, addToast } = useApp();
  const [search, setSearch] = useState('');

  const filtered = allWebsites.filter((site) =>
    site.subdomain.toLowerCase().includes(search.toLowerCase()) ||
    site.schoolName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Kelola Subdomain & DNS Multi-Tenant
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daftar seluruh routing subdomain aktif di bawah domain induk <code className="bg-slate-200 px-1 py-0.5 rounded text-indigo-700 font-mono">*.smktelkom.com</code>.
          </p>
        </div>

        <button
          onClick={() => addToast('Pemeriksaan status DNS Wildcard: Semua Sehat!', 'success')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Cek Koneksi DNS</span>
        </button>
      </div>

      {/* Wildcard Node Stats Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
              DNS Routing Engine
            </span>
            <h3 className="text-lg font-bold">Wildcard Ingress Proxy Status: ACTIVE</h3>
            <p className="text-xs text-slate-400">
              Host Record: <code className="text-indigo-300 font-mono">*.smktelkom.com</code> • CNAME Target: <code className="text-indigo-300 font-mono">ingress-prod.edusite.id</code>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Let's Encrypt Wildcard SSL Active
            </span>
          </div>
        </div>
      </div>

      {/* Subdomains Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari subdomain atau sekolah..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium hidden sm:block">
            {filtered.length} Subdomain Terdaftar
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Alamat Subdomain</th>
                <th className="py-3.5 px-4">Sekolah Pemilik</th>
                <th className="py-3.5 px-4">DNS Status</th>
                <th className="py-3.5 px-4">SSL Certificate</th>
                <th className="py-3.5 px-4 sm:px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filtered.map((site) => (
                <tr key={site.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 sm:px-6 font-mono font-bold text-indigo-600">
                    https://{site.fullDomain}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">
                    {site.schoolName}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3" />
                      Propagated
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                      <Lock className="w-3 h-3 text-emerald-600" />
                      Auto Wildcard HTTPS
                    </span>
                  </td>
                  <td className="py-3.5 px-4 sm:px-6 text-right">
                    <button
                      onClick={() => navigate('/site/sobat')}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Kunjungi</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
