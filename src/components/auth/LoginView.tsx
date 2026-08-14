import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, navigate } = useApp();
  const [email, setEmail] = useState('admin@smksobat.sch.id');
  const [password, setPassword] = useState('••••••••');
  const [role, setRole] = useState<'school' | 'admin'>('school');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(role);
  };

  const autofillDemo = (selectedRole: 'school' | 'admin') => {
    setRole(selectedRole);
    if (selectedRole === 'school') {
      setEmail('admin@smksobat.sch.id');
      setPassword('password123');
    } else {
      setEmail('superadmin@edusite.id');
      setPassword('adminsecret');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans relative overflow-hidden">
      {/* Background soft glow decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-sky-500/10 to-transparent blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-xl mb-4 font-black text-xl">
          E
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Masuk ke Portal Edusite
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-400">
          Platform Website Builder Multi-Tenant Khusus Sekolah
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="bg-slate-850 bg-slate-900/90 border border-slate-800 py-8 px-6 sm:px-10 shadow-2xl rounded-3xl backdrop-blur-md space-y-6">
          {/* Role selector pill */}
          <div className="p-1 bg-slate-800 rounded-xl flex items-center gap-1 border border-slate-700">
            <button
              type="button"
              onClick={() => autofillDemo('school')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                role === 'school'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>User Sekolah</span>
            </button>
            <button
              type="button"
              onClick={() => autofillDemo('admin')}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                role === 'admin'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>SuperAdmin</span>
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 text-xs"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-semibold text-slate-300">Kata Sandi</label>
                <a href="#forgot" onClick={(e) => e.preventDefault()} className="text-[11px] text-sky-400 hover:underline">
                  Lupa sandi?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 text-xs"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white rounded-xl font-bold text-xs shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <span>Masuk Sekarang</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials helper */}
          <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-400 space-y-2">
            <span className="font-bold text-slate-300 block">💡 Akses Cepat Demo:</span>
            <div className="space-y-1 bg-slate-800/50 p-2.5 rounded-xl border border-slate-800">
              <p>• <strong>User Sekolah:</strong> Mengelola SMK Sobat & Visual Editor</p>
              <p>• <strong>SuperAdmin:</strong> Mengelola seluruh tenant & template</p>
            </div>
          </div>

          <div className="text-center text-xs text-slate-400">
            Belum mendaftarkan sekolah Anda?{' '}
            <button
              onClick={() => navigate('/register')}
              className="font-bold text-sky-400 hover:underline"
            >
              Daftar Akun Baru
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
