import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Upload,
  Search,
  Check,
  Image as ImageIcon,
  FileText,
  Copy,
  Trash2,
  Filter,
} from 'lucide-react';
import { MediaItem } from '../../types';

export const MediaLibraryModal: React.FC = () => {
  const {
    isMediaLibraryModalOpen,
    setIsMediaLibraryModalOpen,
    mediaList,
    uploadMedia,
    deleteMedia,
    mediaSelectCallback,
    addToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'image' | 'document' | 'logo'>('all');
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isMediaLibraryModalOpen) return null;

  const filteredMedia = mediaList.filter((item) => {
    const matchesQuery = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = selectedFilter === 'all' || item.category === selectedFilter;
    return matchesQuery && matchesFilter;
  });

  const handleSelect = (item: MediaItem) => {
    if (mediaSelectCallback) {
      mediaSelectCallback(item.url);
      setIsMediaLibraryModalOpen(false);
      addToast({
        type: 'success',
        title: 'Gambar Terpasang',
        message: `Gambar ${item.name} berhasil diterapkan.`,
      });
    } else {
      setSelectedMedia(item);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      const fakeUrl = URL.createObjectURL(file);
      uploadMedia({
        name: file.name,
        url: fakeUrl,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        type: file.type.includes('pdf') ? 'document' : 'image',
      });
    }
  };

  const copyUrlToClipboard = (url: string) => {
    navigator.clipboard?.writeText(url);
    addToast({
      type: 'info',
      title: 'Link Disalin',
      message: 'URL media berhasil disalin ke clipboard.',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-semibold text-lg text-slate-900 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-sky-600" />
              Media Library
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih dari koleksi media atau unggah file baru untuk website sekolah
            </p>
          </div>
          <button
            onClick={() => setIsMediaLibraryModalOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar (Search, Filter, Upload) */}
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari file media..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
            </div>
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-medium">
              {(['all', 'image', 'document', 'logo'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-2.5 py-1 rounded-md capitalize transition-all ${
                    selectedFilter === filter
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {filter === 'all' ? 'Semua' : filter}
                </button>
              ))}
            </div>
          </div>

          <div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept="image/*,.pdf"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Unggah File</span>
            </button>
          </div>
        </div>

        {/* Modal Body: Grid & Details Panel */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          {/* Media Grid */}
          <div className="flex-1 p-5 overflow-y-auto max-h-[55vh]">
            {/* Drag and Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.[0]) {
                  const file = e.dataTransfer.files[0];
                  uploadMedia({
                    name: file.name,
                    url: URL.createObjectURL(file),
                    size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
                    type: file.type.includes('pdf') ? 'document' : 'image',
                  });
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`mb-4 border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-sky-500 bg-sky-50'
                  : 'border-slate-200 hover:border-sky-400 bg-slate-50/50 hover:bg-sky-50/30'
              }`}
            >
              <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
              <p className="text-xs font-medium text-slate-700">
                Tarik & jatuhkan file ke sini atau <span className="text-sky-600 font-semibold">klik untuk memilih</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">JPG, PNG, WebP atau PDF hingga 10MB</p>
            </div>

            {filteredMedia.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs">
                Tidak ada media yang cocok dengan filter pencarian.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {filteredMedia.map((item) => {
                  const isSelected = selectedMedia?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      className={`group relative rounded-xl border overflow-hidden cursor-pointer transition-all bg-white flex flex-col ${
                        isSelected
                          ? 'border-sky-600 ring-2 ring-sky-500/20 shadow-md'
                          : 'border-slate-200 hover:border-slate-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="aspect-4/3 bg-slate-100 overflow-hidden relative flex items-center justify-center">
                        {item.category === 'document' ? (
                          <FileText className="w-10 h-10 text-rose-500" />
                        ) : (
                          <img
                            src={item.url}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        )}
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-5 h-5 bg-sky-600 text-white rounded-full flex items-center justify-center shadow-sm">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </div>
                      <div className="p-2 border-t border-slate-100 bg-white text-left">
                        <p className="text-[11px] font-medium text-slate-800 truncate" title={item.name}>
                          {item.name}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5 flex justify-between">
                          <span>{item.size}</span>
                          <span className="capitalize">{item.category}</span>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Details Sidebar if selected */}
          {selectedMedia && (
            <div className="w-full md:w-64 border-t md:border-t-0 md:border-l border-slate-200 p-4 bg-slate-50/70 text-xs flex flex-col justify-between">
              <div>
                <h4 className="font-semibold text-slate-900 mb-3">Detail File</h4>
                <div className="rounded-lg overflow-hidden border border-slate-200 mb-3 bg-white">
                  {selectedMedia.category === 'document' ? (
                    <div className="py-8 flex items-center justify-center bg-slate-100">
                      <FileText className="w-12 h-12 text-rose-500" />
                    </div>
                  ) : (
                    <img src={selectedMedia.url} alt={selectedMedia.name} className="w-full h-32 object-cover" />
                  )}
                </div>

                <div className="space-y-2 text-[11px] text-slate-600">
                  <div>
                    <span className="text-slate-400 block">Nama File:</span>
                    <span className="font-medium text-slate-800 break-all">{selectedMedia.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Ukuran:</span>
                    <span className="font-medium text-slate-800">{selectedMedia.size}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Diupload:</span>
                    <span className="font-medium text-slate-800">{selectedMedia.uploadedAt}</span>
                  </div>
                  {selectedMedia.dimensions && (
                    <div>
                      <span className="text-slate-400 block">Dimensi:</span>
                      <span className="font-medium text-slate-800">{selectedMedia.dimensions}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2">
                <button
                  onClick={() => copyUrlToClipboard(selectedMedia.url)}
                  className="w-full py-1.5 px-3 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-700 font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin URL</span>
                </button>
                <button
                  onClick={() => {
                    deleteMedia(selectedMedia.id);
                    setSelectedMedia(null);
                  }}
                  className="w-full py-1.5 px-3 text-rose-600 hover:bg-rose-50 border border-transparent rounded-lg font-medium flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Media</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs">
          <span className="text-slate-500">
            Total {mediaList.length} file di media library
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMediaLibraryModalOpen(false)}
              className="px-4 py-1.5 text-slate-600 hover:text-slate-800 font-medium rounded-lg hover:bg-slate-200 transition-colors"
            >
              Tutup
            </button>
            {mediaSelectCallback && selectedMedia && (
              <button
                onClick={() => {
                  mediaSelectCallback(selectedMedia.url);
                  setIsMediaLibraryModalOpen(false);
                }}
                className="px-4 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-medium rounded-lg shadow-xs transition-colors"
              >
                Gunakan Gambar Ini
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
