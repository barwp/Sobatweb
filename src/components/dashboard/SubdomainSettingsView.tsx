import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Link2,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Copy,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  Server,
  Lock,
} from 'lucide-react';

export const SubdomainSettingsView: React.FC = () => {
  const { website, updateSubdomain, addToast, navigate } = useApp();

  const [subdomainInput, setSubdomainInput] = useState(website.subdomain);
  const [isChecking, setIsChecking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSaveSubdomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subdomainInput.trim()) return;

    setIsChecking(true);
    setTimeout(() => {
      setIsChecking(false);
      updateSubdomain(subdomainInput.trim().toLowerCase());
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    }, 600);
  };

  const copyDomain = (domain: string) => {
    navigator.clipboard?.writeText(domain);
    addToast('Domain disalin ke clipboard!', 'info');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Pengaturan Subdomain & Domain
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Kelola alamat akses website sekolah di jaringan multi-tenant platform.
        </p>
      </div>

      {/* Main Subdomain Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-6">
        <div>
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-sky-600" />
            Alamat Subdomain Sekolah
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Website Anda dapat diakses langsung oleh siswa, guru, dan publik menggunakan subdomain di bawah ini.
          </p>
        </div>

        <form onSubmit={handleSaveSubdomain} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1.5">
              Nama Subdomain
            </label>
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 overflow-hidden focus-within:ring-2 focus-within:ring-sky-500/20 focus-within:border-sky-500">
              <span className="pl-3 pr-1 text-slate-400 font-mono text-xs select-none">https://</span>
              <input
                type="text"
                value={subdomainInput}
                onChange={(e) => {
                  setSubdomainInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                }}
                className="py-2.5 px-2 bg-transparent text-slate-900 font-bold font-mono text-xs flex-1 outline-none"
                placeholder="nama-sekolah"
                required
              />
              <span className="px-3 py-2.5 bg-slate-100 border-l border-slate-200 text-slate-600 font-semibold font-mono text-xs select-none">
                .smktelkom.com
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Gunakan huruf kecil, angka, dan tanda hubung (-). Tanpa spasi atau karakter spesial.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isChecking}
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors flex items-center gap-2"
            >
              {isChecking ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Memverifikasi Subdomain...</span>
                </>
              ) : (
                <span>Simpan Perubahan Subdomain</span>
              )}
            </button>

            {isSaved && (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4" />
                Subdomain berhasil diaktifkan!
              </span>
            )}
          </div>
        </form>

        {/* Live Domain Status Card */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xs text-slate-900 block font-mono">
                {website.fullDomain}
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Aktif & Terhubung
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                  <Lock className="w-3 h-3 text-emerald-600" /> SSL Active (Let's Encrypt)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyDomain(`https://${website.fullDomain}`)}
              className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              <span>Salin URL</span>
            </button>

            <button
              onClick={() => navigate('/site/sobat')}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
            >
              <span>Kunjungi Website</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Custom Domain Guidance Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-indigo-600" />
            <h4 className="font-bold text-sm text-slate-900">
              Gunakan Custom Domain Sendiri (opsional)
            </h4>
          </div>
          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[10px] font-bold">
            Fitur Sekolah Pro
          </span>
        </div>

        <p className="text-slate-600 leading-relaxed">
          Jika sekolah Anda telah memiliki domain sendiri (seperti <code className="bg-slate-100 px-1 py-0.5 rounded text-sky-700 font-mono">smktelkom-bdg.sch.id</code>), Anda dapat mengarahkannya ke platform kami dengan menambahkan DNS Record:
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-left border border-slate-200 rounded-xl overflow-hidden font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="p-2.5">Type</th>
                <th className="p-2.5">Name / Host</th>
                <th className="p-2.5">Target / Value</th>
                <th className="p-2.5">TTL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr>
                <td className="p-2.5 font-bold text-sky-700">CNAME</td>
                <td className="p-2.5">@ / www</td>
                <td className="p-2.5 text-slate-800">cname.smktelkom.com</td>
                <td className="p-2.5 text-slate-400">Automatic / 3600</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
