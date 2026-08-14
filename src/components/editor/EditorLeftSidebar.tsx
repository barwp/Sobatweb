import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Layers,
  FileText,
  Palette,
  Settings,
  Plus,
  ArrowUp,
  ArrowDown,
  Trash2,
  Copy,
  GripVertical,
  Eye,
  EyeOff,
  Sparkles,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { SectionItem } from '../../types';

export const EditorLeftSidebar: React.FC = () => {
  const {
    website,
    updateWebsite,
    updateSection,
    removeSection,
    duplicateSection,
    moveSection,
    selectedElement,
    setSelectedElement,
    setIsAddSectionModalOpen,
    openMediaPicker,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'sections' | 'pages' | 'theme' | 'settings'>('sections');
  const [newPageName, setNewPageName] = useState('');
  const [isAddingPage, setIsAddingPage] = useState(false);

  // Theme palettes presets
  const THEME_PALETTES = [
    { name: 'Sky Tech (Default)', primary: '#0284c7', dark: '#0369a1', accent: '#f59e0b' },
    { name: 'Indigo Academic', primary: '#4f46e5', dark: '#3730a3', accent: '#10b981' },
    { name: 'Emerald Vokasi', primary: '#059669', dark: '#065f46', accent: '#f97316' },
    { name: 'Violet Creative', primary: '#7c3aed', dark: '#5b21b6', accent: '#ec4899' },
    { name: 'Classic Navy', primary: '#1e3a8a', dark: '#172554', accent: '#eab308' },
  ];

  const handleApplyTheme = (palette: typeof THEME_PALETTES[0]) => {
    updateWebsite({
      theme: {
        ...website.theme,
        primaryColor: palette.primary,
        primaryDark: palette.dark,
        accentColor: palette.accent,
      },
    });
    addToast({
      type: 'success',
      title: 'Tema Diterapkan',
      message: `Skema warna ${palette.name} berhasil disimpan.`,
    });
  };

  const handleAddPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPageName.trim()) return;
    const slug = '/' + newPageName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newPage = {
      id: `page-${Date.now()}`,
      name: newPageName,
      slug,
      status: 'published' as const,
      lastUpdated: 'Baru saja',
      isHome: false,
      order: website.pages.length + 1,
    };
    updateWebsite({ pages: [...website.pages, newPage] });
    setNewPageName('');
    setIsAddingPage(false);
    addToast({
      type: 'success',
      title: 'Halaman Baru',
      message: `Halaman "${newPageName}" berhasil dibuat.`,
    });
  };

  return (
    <div className="w-80 bg-white border-r border-slate-200 flex flex-col h-[calc(100vh-3.5rem)] select-none shrink-0 z-20">
      {/* Top Tab Bar */}
      <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50/70 p-1 gap-1 text-[11px] font-medium text-slate-500">
        <button
          onClick={() => setActiveTab('sections')}
          className={`py-2 px-1 rounded-lg flex flex-col items-center gap-1 transition-all ${
            activeTab === 'sections'
              ? 'bg-white text-sky-700 shadow-xs font-semibold'
              : 'hover:bg-slate-200/60 hover:text-slate-800'
          }`}
          title="Kelola Section Tata Letak"
        >
          <Layers className="w-4 h-4" />
          <span>Sections</span>
        </button>

        <button
          onClick={() => setActiveTab('pages')}
          className={`py-2 px-1 rounded-lg flex flex-col items-center gap-1 transition-all ${
            activeTab === 'pages'
              ? 'bg-white text-sky-700 shadow-xs font-semibold'
              : 'hover:bg-slate-200/60 hover:text-slate-800'
          }`}
          title="Kelola Halaman"
        >
          <FileText className="w-4 h-4" />
          <span>Halaman</span>
        </button>

        <button
          onClick={() => setActiveTab('theme')}
          className={`py-2 px-1 rounded-lg flex flex-col items-center gap-1 transition-all ${
            activeTab === 'theme'
              ? 'bg-white text-sky-700 shadow-xs font-semibold'
              : 'hover:bg-slate-200/60 hover:text-slate-800'
          }`}
          title="Gaya & Tema Warna"
        >
          <Palette className="w-4 h-4" />
          <span>Tema</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`py-2 px-1 rounded-lg flex flex-col items-center gap-1 transition-all ${
            activeTab === 'settings'
              ? 'bg-white text-sky-700 shadow-xs font-semibold'
              : 'hover:bg-slate-200/60 hover:text-slate-800'
          }`}
          title="Pengaturan SEO & Web"
        >
          <Settings className="w-4 h-4" />
          <span>SEO</span>
        </button>
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* ================= TAB 1: SECTIONS ================= */}
        {activeTab === 'sections' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Susunan Section
                </h4>
                <p className="text-[11px] text-slate-400">
                  {website.sections.length} blok pada halaman beranda
                </p>
              </div>
              <button
                onClick={() => setIsAddSectionModalOpen(true)}
                className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-medium flex items-center gap-1 shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>

            {/* List of sections */}
            <div className="space-y-2">
              {website.sections.map((section, index) => {
                const isSelected = selectedElement?.sectionId === section.id && selectedElement.type === 'section';
                return (
                  <div
                    key={section.id}
                    onClick={() =>
                      setSelectedElement({
                        type: 'section',
                        sectionId: section.id,
                      })
                    }
                    className={`group p-2.5 rounded-xl border transition-all cursor-pointer bg-white text-left ${
                      isSelected
                        ? 'border-sky-500 ring-2 ring-sky-500/20 shadow-xs bg-sky-50/30'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <GripVertical className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-500 cursor-grab shrink-0" />
                        <div className="truncate">
                          <span className="text-xs font-semibold text-slate-800 block truncate">
                            {section.title || section.type}
                          </span>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                            {section.type} • {section.settings.bgStyle}
                          </span>
                        </div>
                      </div>

                      {/* Quick section action tools */}
                      <div className="flex items-center gap-0.5 opacity-60 group-hover:opacity-100 transition-opacity">
                        <button
                          disabled={index === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSection(section.id, 'up');
                          }}
                          className="p-1 hover:bg-slate-200 rounded text-slate-500 disabled:opacity-30"
                          title="Pindah ke Atas"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          disabled={index === website.sections.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            moveSection(section.id, 'down');
                          }}
                          className="p-1 hover:bg-slate-200 rounded text-slate-500 disabled:opacity-30"
                          title="Pindah ke Bawah"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            duplicateSection(section.id);
                          }}
                          className="p-1 hover:bg-slate-200 rounded text-slate-500"
                          title="Duplikat Section"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSection(section.id);
                          }}
                          className="p-1 hover:bg-rose-100 rounded text-rose-500"
                          title="Hapus Section"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Add Section Button */}
            <button
              onClick={() => setIsAddSectionModalOpen(true)}
              className="w-full py-2.5 border-2 border-dashed border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-600 hover:text-sky-600 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Section Baru</span>
            </button>
          </div>
        )}

        {/* ================= TAB 2: PAGES ================= */}
        {activeTab === 'pages' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Daftar Halaman
                </h4>
                <p className="text-[11px] text-slate-400">
                  Struktur halaman website sekolah
                </p>
              </div>
              <button
                onClick={() => setIsAddingPage(!isAddingPage)}
                className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-xs font-medium flex items-center gap-1 shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Halaman</span>
              </button>
            </div>

            {/* Add Page inline form */}
            {isAddingPage && (
              <form onSubmit={handleAddPage} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs animate-in fade-in duration-150">
                <span className="font-semibold text-slate-700 block">Nama Halaman Baru:</span>
                <input
                  type="text"
                  placeholder="Contoh: Ekstrakulikuler"
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                  autoFocus
                />
                <div className="flex justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingPage(false)}
                    className="px-2.5 py-1 text-slate-500 hover:text-slate-800 text-xs"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-sky-600 text-white rounded-md text-xs font-medium"
                  >
                    Simpan
                  </button>
                </div>
              </form>
            )}

            {/* Page List */}
            <div className="space-y-1.5">
              {website.pages.map((page) => (
                <div
                  key={page.id}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                    page.isHome
                      ? 'bg-sky-50/40 border-sky-200 text-sky-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{page.name}</span>
                    {page.isHome && (
                      <span className="px-1.5 py-0.5 bg-sky-100 text-sky-700 rounded text-[10px] font-semibold">
                        Beranda
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">{page.slug}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: THEME ================= */}
        {activeTab === 'theme' && (
          <div className="space-y-4 text-xs">
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Preset Palet Warna
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Pilih kombinasi warna profesional yang selaras dengan identitas sekolah
              </p>
            </div>

            <div className="space-y-2">
              {THEME_PALETTES.map((pal) => (
                <button
                  key={pal.name}
                  onClick={() => handleApplyTheme(pal)}
                  className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                    website.theme.primaryColor === pal.primary
                      ? 'border-sky-500 bg-sky-50/40 ring-2 ring-sky-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="font-medium text-slate-800">{pal.name}</div>
                  <div className="flex items-center gap-1">
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                      style={{ backgroundColor: pal.primary }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                      style={{ backgroundColor: pal.dark }}
                    />
                    <span
                      className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                      style={{ backgroundColor: pal.accent }}
                    />
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Font Tipografi
                </label>
                <select
                  value={website.theme.fontFamily}
                  onChange={(e) =>
                    updateWebsite({
                      theme: { ...website.theme, fontFamily: e.target.value },
                    })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                >
                  <option value="Inter, sans-serif">Inter (Modern & Bersih)</option>
                  <option value="'Plus Jakarta Sans', sans-serif">Plus Jakarta Sans (Elegan)</option>
                  <option value="'Outfit', sans-serif">Outfit (Futuristik & Tegas)</option>
                  <option value="system-ui, sans-serif">System Default</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Kelengkungan Sudut (Corner Radius)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['sm', 'md', 'lg', 'full'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() =>
                        updateWebsite({
                          theme: { ...website.theme, borderRadius: r },
                        })
                      }
                      className={`py-1.5 border rounded-lg uppercase text-[10px] font-bold ${
                        website.theme.borderRadius === r
                          ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: SETTINGS & SEO ================= */}
        {activeTab === 'settings' && (
          <div className="space-y-4 text-xs">
            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Pengaturan SEO & Metadata
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Optimasi pencarian Google & pratinjau sosial media
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Judul Website (SEO Title)
                </label>
                <input
                  type="text"
                  value={website.seo.title}
                  onChange={(e) =>
                    updateWebsite({
                      seo: { ...website.seo, title: e.target.value },
                    })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Deskripsi Singkat (Meta Description)
                </label>
                <textarea
                  rows={3}
                  value={website.seo.description}
                  onChange={(e) =>
                    updateWebsite({
                      seo: { ...website.seo, description: e.target.value },
                    })
                  }
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs leading-relaxed resize-none"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Gambar Share Banner (OG Image)
                </label>
                <div className="flex items-center gap-2">
                  <img
                    src={website.seo.ogImage}
                    alt="OG"
                    className="w-12 h-8 rounded object-cover border border-slate-200"
                  />
                  <button
                    onClick={() =>
                      openMediaPicker((url) => {
                        updateWebsite({
                          seo: { ...website.seo, ogImage: url },
                        });
                      })
                    }
                    className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                  >
                    Ganti Banner
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
