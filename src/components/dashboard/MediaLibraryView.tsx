import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Image as ImageIcon,
  Upload,
  Trash2,
  Check,
  Search,
  Filter,
  FileText,
  Copy,
  FolderOpen,
} from 'lucide-react';

export const MediaLibraryView: React.FC = () => {
  const { mediaList, uploadMedia, deleteMedia, addToast } = useApp();
  const [activeTab, setActiveTab] = useState<'all' | 'image' | 'document'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const filteredMedia = mediaList.filter((item) => {
    const matchesTab =
      activeTab === 'all' ||
      (activeTab === 'image' && item.type.startsWith('image/')) ||
      (activeTab === 'document' && !item.type.startsWith('image/'));
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleSimulatedUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setTimeout(() => {
      const file = files[0];
      const mockUrl = URL.createObjectURL(file);
      uploadMedia({
        name: file.name,
        url: mockUrl,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.type || 'image/jpeg',
        dimensions: '1920x1080',
      });
      setIsUploading(false);
      addToast('File berhasil diunggah ke Media Library', 'success');
    }, 800);
  };

  const copyUrlToClipboard = (url: string) => {
    navigator.clipboard?.writeText(url);
    addToast('URL berhasil disalin ke clipboard!', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Media Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola foto kegiatan, banner kejuruan, dan dokumen sekolah.
          </p>
        </div>

        <label className="cursor-pointer px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-2 shrink-0">
          <Upload className="w-4 h-4" />
          <span>{isUploading ? 'Mengunggah...' : 'Upload File Baru'}</span>
          <input
            type="file"
            className="hidden"
            accept="image/*,.pdf"
            onChange={handleSimulatedUpload}
            disabled={isUploading}
          />
        </label>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          {(['all', 'image', 'document'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                activeTab === tab
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab === 'all' ? 'Semua File' : tab === 'image' ? 'Foto / Gambar' : 'Dokumen PDF'}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama file..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
          />
        </div>
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredMedia.map((item) => {
          const isImg = item.type.startsWith('image/');
          return (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
            >
              <div className="aspect-4/3 bg-slate-100 relative overflow-hidden flex items-center justify-center">
                {isImg ? (
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <FileText className="w-12 h-12 text-slate-400" />
                )}

                {/* Hover overlay actions */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <button
                    onClick={() => copyUrlToClipboard(item.url)}
                    className="p-2 bg-white/90 hover:bg-white text-slate-800 rounded-lg shadow-sm"
                    title="Salin Link URL"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteMedia(item.id)}
                    className="p-2 bg-rose-600/90 hover:bg-rose-600 text-white rounded-lg shadow-sm"
                    title="Hapus File"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-3">
                <h5 className="font-semibold text-xs text-slate-800 truncate" title={item.name}>
                  {item.name}
                </h5>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                  <span>{item.size}</span>
                  <span>{item.uploadedAt}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
