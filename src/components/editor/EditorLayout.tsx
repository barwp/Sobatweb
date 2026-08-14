import React from 'react';
import { useApp } from '../../context/AppContext';
import { EditorTopBar } from './EditorTopBar';
import { EditorLeftSidebar } from './EditorLeftSidebar';
import { EditorCanvas } from './EditorCanvas';
import { EditorRightPanel } from './EditorRightPanel';
import { MediaLibraryModal } from '../common/MediaLibraryModal';
import { PublishSuccessModal } from '../common/PublishSuccessModal';
import { AddSectionModal } from '../common/AddSectionModal';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export const EditorLayout: React.FC = () => {
  const { isPreviewMode, setIsPreviewMode, currentUserRole, website, navigate } = useApp();

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      {/* Admin Mode Top Banner if in admin role */}
      {currentUserRole === 'admin' && (
        <div className="bg-indigo-950 text-indigo-200 text-xs px-4 py-1.5 flex items-center justify-between border-b border-indigo-900">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-indigo-800 text-white font-bold rounded text-[10px] tracking-wider uppercase flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-amber-400" />
              Admin Mode
            </span>
            <span>
              Anda sedang mengedit website sekolah: <strong className="text-white">{website.schoolName}</strong> ({website.fullDomain})
            </span>
          </div>
          <button
            onClick={() => navigate('/admin/websites')}
            className="hover:text-white underline text-[11px] flex items-center gap-1"
          >
            <ArrowLeft className="w-3 h-3" />
            Kembali ke Daftar Website Admin
          </button>
        </div>
      )}

      {/* Editor Top Bar */}
      <EditorTopBar />

      {/* Main Workspace (Left Sidebar + Center Canvas + Right Properties) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar (Hidden in Preview Mode) */}
        {!isPreviewMode && <EditorLeftSidebar />}

        {/* Center Live Canvas */}
        <EditorCanvas />

        {/* Right Properties Panel (Hidden in Preview Mode) */}
        {!isPreviewMode && <EditorRightPanel />}
      </div>

      {/* Floating Exit Preview button if in preview mode */}
      {isPreviewMode && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => setIsPreviewMode(false)}
            className="px-5 py-2.5 bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-semibold rounded-full shadow-2xl backdrop-blur-sm border border-slate-700 flex items-center gap-2 transition-all hover:scale-105"
          >
            <span>Keluar dari Pratinjau</span>
          </button>
        </div>
      )}

      {/* Modals */}
      <MediaLibraryModal />
      <PublishSuccessModal />
      <AddSectionModal />
    </div>
  );
};
