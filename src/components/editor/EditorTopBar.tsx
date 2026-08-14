import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldAlert,
  Globe,
} from 'lucide-react';

export const EditorTopBar: React.FC = () => {
  const {
    website,
    navigate,
    currentUserRole,
    deviceViewport,
    setDeviceViewport,
    isPreviewMode,
    setIsPreviewMode,
    editorSaveState,
    setIsPublishModalOpen,
  } = useApp();

  const isChanged = website.status === 'changed';

  return (
    <div className="h-14 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-3 select-none relative z-30">
      {/* Left: Back button & Website / Tenant name */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            if (currentUserRole === 'admin') {
              navigate('/admin/websites');
            } else {
              navigate('/dashboard');
            }
          }}
          className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          title="Kembali ke Dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Dashboard</span>
        </button>

        <div className="h-4 w-px bg-slate-200" />

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-900 truncate max-w-[140px] sm:max-w-[200px]">
            {website.schoolName}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
            <Globe className="w-3 h-3 text-sky-600" />
            {website.fullDomain}
          </span>
        </div>

        {/* Status Badge */}
        <div className="hidden lg:flex items-center gap-1.5 ml-1">
          {isChanged ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800 border border-amber-200">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
              Ada Perubahan Belum Dipublish
            </span>
          ) : website.status === 'published' ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Telah Dipublikasikan
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700">
              Draft
            </span>
          )}
        </div>
      </div>

      {/* Center: Device Viewport Switcher */}
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80">
        <button
          onClick={() => setDeviceViewport('desktop')}
          className={`p-1.5 sm:px-3 sm:py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
            deviceViewport === 'desktop'
              ? 'bg-white text-sky-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Desktop (1440px)"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Desktop</span>
        </button>

        <button
          onClick={() => setDeviceViewport('tablet')}
          className={`p-1.5 sm:px-3 sm:py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
            deviceViewport === 'tablet'
              ? 'bg-white text-sky-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Tablet (768px)"
        >
          <Tablet className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Tablet</span>
        </button>

        <button
          onClick={() => setDeviceViewport('mobile')}
          className={`p-1.5 sm:px-3 sm:py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
            deviceViewport === 'mobile'
              ? 'bg-white text-sky-700 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          title="Mobile (390px)"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Mobile</span>
        </button>
      </div>

      {/* Right: Autosave State, Preview Toggle & Publish Button */}
      <div className="flex items-center gap-2">
        {/* Autosave Status */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 mr-1">
          {editorSaveState === 'saving' ? (
            <>
              <Clock className="w-3.5 h-3.5 animate-spin text-amber-500" />
              <span className="text-slate-500">Menyimpan...</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-slate-500">Tersimpan</span>
            </>
          )}
        </div>

        {/* Preview Button */}
        <button
          onClick={() => setIsPreviewMode(!isPreviewMode)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors border ${
            isPreviewMode
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }`}
        >
          {isPreviewMode ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Keluar Preview</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>Preview</span>
            </>
          )}
        </button>

        {/* Publish Button */}
        <button
          onClick={() => setIsPublishModalOpen(true)}
          className="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-all flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Publish</span>
        </button>
      </div>
    </div>
  );
};
