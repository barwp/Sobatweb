import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Layout,
  Palette,
  Eye,
  Check,
  CheckCircle2,
  Sparkles,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  X,
  Sliders,
  RefreshCw,
  Layers,
  Award,
  BookOpen,
  Users,
  ShieldCheck,
  Globe,
  Info,
} from 'lucide-react';
import { TemplateItem } from '../../types';
import { MOCK_TEMPLATES } from '../../data/mockData';

// Color Presets for School Themes
const THEME_COLOR_PRESETS = [
  {
    name: 'Biru Edukasi (Kemendikbud)',
    primary: '#0284c7',
    primaryDark: '#0369a1',
    accent: '#f59e0b',
    description: 'Kombinasi klasik modern biru langit dan aksen emas terpercaya.',
  },
  {
    name: 'Hijau Prestasi & Islami',
    primary: '#059669',
    primaryDark: '#047857',
    accent: '#f97316',
    description: 'Nuansa hijau sejuk berpadu oranye cerah untuk sekolah/madrasah.',
  },
  {
    name: 'Merah Vokasi & Telkom',
    primary: '#dc2626',
    primaryDark: '#b91c1c',
    accent: '#0284c7',
    description: 'Berani, energetik, dan berkarakter kuat untuk SMK teknologi.',
  },
  {
    name: 'Royal Navy & Gold',
    primary: '#1e3a8a',
    primaryDark: '#172554',
    accent: '#d97706',
    description: 'Kesan prestisius, akademis tinggi, dan berwibawa.',
  },
  {
    name: 'Ungu Kreatif & Multimedia',
    primary: '#7c3aed',
    primaryDark: '#6d28d9',
    accent: '#ec4899',
    description: 'Dinamis dan ekspresif untuk sekolah seni & teknologi kreatif.',
  },
  {
    name: 'Teal & Cyan Futuristik',
    primary: '#0d9488',
    primaryDark: '#115e59',
    accent: '#06b6d4',
    description: 'Gaya modern berteknologi tinggi dengan kontras tajam.',
  },
];

const FONT_OPTIONS = [
  { id: 'Inter, sans-serif', name: 'Inter (Modern & Bersih)', category: 'Sans-Serif' },
  { id: 'Plus Jakarta Sans, sans-serif', name: 'Plus Jakarta Sans (Formal & Dinamis)', category: 'Sans-Serif' },
  { id: 'Poppins, sans-serif', name: 'Poppins (Ramah & Terbuka)', category: 'Geometric' },
  { id: 'Playfair Display, serif', name: 'Playfair Display (Akademis Klasik)', category: 'Serif' },
  { id: 'Space Grotesk, sans-serif', name: 'Space Grotesk (Teknologi Vokasi)', category: 'Tech' },
];

export const SchoolTemplatesManagerView: React.FC = () => {
  const {
    website,
    updateWebsite,
    templates,
    allTemplates,
    switchSchoolTemplate,
    navigate,
    addToast,
  } = useApp();

  const templatesList = (allTemplates && allTemplates.length > 0) ? allTemplates : (templates && templates.length > 0 ? templates : MOCK_TEMPLATES);

  // States
  const [activeTab, setActiveTab] = useState<'catalog' | 'customizer'>('catalog');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Preview Modal
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Switch Confirm Modal
  const [confirmSwitchTemplate, setConfirmSwitchTemplate] = useState<TemplateItem | null>(null);
  const [applyDefaultPalette, setApplyDefaultPalette] = useState<boolean>(true);

  // Theme Customizer States
  const [primaryColor, setPrimaryColor] = useState(website.theme?.primaryColor || '#0284c7');
  const [primaryDark, setPrimaryDark] = useState(website.theme?.primaryDark || '#0369a1');
  const [accentColor, setAccentColor] = useState(website.theme?.accentColor || '#f59e0b');
  const [fontFamily, setFontFamily] = useState(website.theme?.fontFamily || 'Inter, sans-serif');
  const [borderRadius, setBorderRadius] = useState<'sm' | 'md' | 'lg' | 'full'>(website.theme?.borderRadius || 'md');

  // Categories
  const categories = [
    { id: 'all', label: 'Semua Kategori' },
    { id: 'Vocational', label: 'Vokasi & SMK' },
    { id: 'Modern', label: 'Modern & Digital' },
    { id: 'Academic', label: 'Akademik & Formal' },
    { id: 'Creative', label: 'Kreatif & Seni' },
    { id: 'Minimal', label: 'Minimalis Ringan' },
  ];

  // Filter templates
  const filteredTemplates = templatesList.filter((tpl) => {
    const matchCategory =
      categoryFilter === 'all' ||
      tpl.category?.toLowerCase() === categoryFilter.toLowerCase() ||
      (categoryFilter === 'Vocational' && (tpl.category === 'Vocational' || tpl.category === 'Vokasi'));
    
    const matchSearch =
      (tpl.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tpl.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tpl.features && tpl.features.some((f) => f.toLowerCase().includes(searchQuery.toLowerCase())));
    
    return matchCategory && matchSearch;
  });

  const activeTemplateItem = templatesList.find(
    (t) => t.id === website.templateId || t.name.toLowerCase() === website.templateName?.toLowerCase()
  ) || templatesList[0];

  const handleApplyThemeCustomization = () => {
    updateWebsite({
      theme: {
        ...website.theme,
        primaryColor,
        primaryDark,
        accentColor,
        fontFamily,
        borderRadius,
      },
    });
    addToast('Kustomisasi tema & identitas warna berhasil disimpan!', 'success');
  };

  const handleConfirmSwitch = () => {
    if (!confirmSwitchTemplate) return;
    switchSchoolTemplate(confirmSwitchTemplate.id, { applyDefaultTheme: applyDefaultPalette });
    
    if (applyDefaultPalette && confirmSwitchTemplate.colorPreview && confirmSwitchTemplate.colorPreview.length > 0) {
      setPrimaryColor(confirmSwitchTemplate.colorPreview[0] || primaryColor);
      setPrimaryDark(confirmSwitchTemplate.colorPreview[1] || primaryDark);
      setAccentColor(confirmSwitchTemplate.colorPreview[3] || confirmSwitchTemplate.colorPreview[2] || accentColor);
    }
    
    setConfirmSwitchTemplate(null);
    setPreviewTemplate(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md text-[11px] font-bold uppercase tracking-wider">
              Desain & Identitas
            </span>
            <span className="text-xs text-slate-400 font-mono">
              v2.5 Telkom Ready
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
            Kelola Template & Tema Website
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pilih tata letak visual profesional, kustomisasi palet warna brand sekolah, dan tinjau tampilan responsif.
          </p>
        </div>

        {/* View Toggle / Action Buttons */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-200/80 p-1 rounded-xl flex items-center gap-1">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layout className="w-3.5 h-3.5 text-indigo-600" />
              <span>Katalog Template</span>
            </button>
            <button
              onClick={() => setActiveTab('customizer')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'customizer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Palette className="w-3.5 h-3.5 text-amber-500" />
              <span>Kustomisasi Warna & Font</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Template Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-lg relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative group shrink-0">
              <img
                src={activeTemplateItem?.thumbnail || 'https://images.unsplash.com/photo-1562774053-701939374585?w=600&auto=format&fit=crop&q=80'}
                alt={activeTemplateItem?.name}
                className="w-28 h-20 sm:w-36 sm:h-24 rounded-2xl object-cover border-2 border-white/20 shadow-md group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute -bottom-2 -right-2 p-1.5 bg-emerald-500 text-white rounded-lg shadow-xs">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Template Aktif
                </span>
                <span className="px-2 py-0.5 bg-white/10 text-slate-200 rounded-md text-[10px] font-medium">
                  Kategori: {activeTemplateItem?.category || 'Modern'}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                {website.templateName || activeTemplateItem?.name}
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                {activeTemplateItem?.description || 'Tata letak visual yang dinamis, berkecepatan tinggi, dan responsif di semua perangkat.'}
              </p>

              {/* Theme Color Indicator Swatches */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-slate-400">Palet Aktif:</span>
                <div className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-lg border border-white/10">
                  <div
                    className="w-3.5 h-3.5 rounded-full shadow-xs border border-white/30"
                    style={{ backgroundColor: website.theme?.primaryColor || '#0284c7' }}
                    title="Primary"
                  />
                  <div
                    className="w-3.5 h-3.5 rounded-full shadow-xs border border-white/30"
                    style={{ backgroundColor: website.theme?.primaryDark || '#0369a1' }}
                    title="Primary Dark"
                  />
                  <div
                    className="w-3.5 h-3.5 rounded-full shadow-xs border border-white/30"
                    style={{ backgroundColor: website.theme?.accentColor || '#f59e0b' }}
                    title="Accent"
                  />
                  <span className="text-[10px] font-mono text-slate-300 ml-1">
                    {website.theme?.fontFamily?.split(',')[0] || 'Inter'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto shrink-0">
            <button
              onClick={() => navigate(`/editor/${website.id}`)}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Palette className="w-4 h-4" />
              <span>Buka Visual Editor</span>
            </button>

            <button
              onClick={() => {
                setPreviewTemplate(activeTemplateItem);
                setPreviewDevice('desktop');
              }}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl text-xs font-semibold backdrop-blur-xs transition-colors flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4 text-sky-300" />
              <span>Pratinjau Interaktif</span>
            </button>

            <button
              onClick={() => navigate('/site/sobat')}
              className="p-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl transition-colors"
              title="Buka Website Live"
            >
              <ExternalLink className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'catalog' ? (
        <div className="space-y-6">
          {/* Filter Bar & Search */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    categoryFilter === cat.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari template atau fitur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Templates Grid */}
          {filteredTemplates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((tpl) => {
                const isActive = tpl.id === website.templateId || tpl.name.toLowerCase() === website.templateName?.toLowerCase();

                return (
                  <div
                    key={tpl.id}
                    className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col justify-between group ${
                      isActive
                        ? 'border-indigo-500 shadow-md ring-2 ring-indigo-500/20'
                        : 'border-slate-200 shadow-xs hover:shadow-xl hover:border-slate-300'
                    }`}
                  >
                    <div>
                      {/* Thumbnail Container */}
                      <div className="h-52 bg-slate-100 relative overflow-hidden">
                        <img
                          src={tpl.thumbnail}
                          alt={tpl.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Overlay Gradient on hover */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                          <button
                            onClick={() => {
                              setPreviewTemplate(tpl);
                              setPreviewDevice('desktop');
                            }}
                            className="w-full py-2 bg-white/90 hover:bg-white text-slate-900 font-bold text-xs rounded-xl shadow-lg backdrop-blur-xs flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02]"
                          >
                            <Eye className="w-3.5 h-3.5 text-indigo-600" />
                            <span>Lihat Pratinjau Demo</span>
                          </button>
                        </div>

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                          <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur-xs text-white rounded-lg text-[10px] font-bold uppercase tracking-wider font-mono">
                            {tpl.category}
                          </span>

                          {isActive && (
                            <span className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm">
                              <Check className="w-3 h-3 stroke-[3]" />
                              Aktif
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Content Details */}
                      <div className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {tpl.name}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                              {tpl.description}
                            </p>
                          </div>
                        </div>

                        {/* Feature Badges */}
                        <div className="space-y-1.5 pt-1">
                          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Fitur Utama:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {tpl.features?.slice(0, 4).map((feat, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[11px] font-medium"
                              >
                                {feat}
                              </span>
                            ))}
                            {tpl.features && tpl.features.length > 4 && (
                              <span className="px-1.5 py-0.5 bg-slate-50 text-slate-400 rounded-md text-[10px]">
                                +{tpl.features.length - 4} lainnya
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Color Palette Preview */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="text-[11px] text-slate-400">Palet Bawaan:</span>
                          <div className="flex items-center gap-1.5">
                            {tpl.colorPreview?.map((color, cIdx) => (
                              <div
                                key={cIdx}
                                className="w-4 h-4 rounded-full border border-slate-200 shadow-2xs"
                                style={{ backgroundColor: color }}
                                title={color}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setPreviewTemplate(tpl);
                          setPreviewDevice('desktop');
                        }}
                        className="px-3 py-2 text-slate-600 hover:text-slate-900 text-xs font-semibold hover:bg-slate-200/70 rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-500" />
                        <span>Pratinjau</span>
                      </button>

                      {isActive ? (
                        <button
                          onClick={() => navigate(`/editor/${website.id}`)}
                          className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
                          <Palette className="w-3.5 h-3.5" />
                          <span>Edit Desain</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setConfirmSwitchTemplate(tpl)}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5"
                        >
                          <span>Gunakan Template</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Filter className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">Tidak ada template ditemukan</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Coba ubah kata kunci pencarian atau pilih kategori template yang berbeda.
              </p>
              <button
                onClick={() => {
                  setCategoryFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Reset Filter
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Theme & Brand Identity Customizer */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left / Main Controls */}
          <div className="lg:col-span-2 space-y-6">
            {/* Color Presets */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-indigo-600" />
                  <span>Preset Palet Warna Resmi Sekolah</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pilih kombinasi warna harmonis yang sesuai dengan identitas institusi dan jenjang pendidikan.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {THEME_COLOR_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setPrimaryColor(preset.primary);
                      setPrimaryDark(preset.primaryDark);
                      setAccentColor(preset.accent);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      primaryColor === preset.primary && accentColor === preset.accent
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-slate-900">{preset.name}</span>
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-4 h-4 rounded-full border border-slate-200"
                          style={{ backgroundColor: preset.primary }}
                          title="Primary"
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-slate-200"
                          style={{ backgroundColor: preset.primaryDark }}
                          title="Dark"
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-slate-200"
                          style={{ backgroundColor: preset.accent }}
                          title="Accent"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">{preset.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Color Pickers */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-sky-600" />
                  <span>Kustomisasi Warna Hex Manual</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sesuaikan kode warna spesifik jika sekolah Anda memiliki panduan brand book tersendiri.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Primary Color */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Warna Utama (Primary)</label>
                  <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full text-xs font-mono font-bold text-slate-800 bg-transparent focus:outline-none uppercase"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400">Header, navbar, tombol aksi utama</span>
                </div>

                {/* Primary Dark */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Warna Gelap (Hover/Active)</label>
                  <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <input
                      type="color"
                      value={primaryDark}
                      onChange={(e) => setPrimaryDark(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={primaryDark}
                      onChange={(e) => setPrimaryDark(e.target.value)}
                      className="w-full text-xs font-mono font-bold text-slate-800 bg-transparent focus:outline-none uppercase"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400">Status hover tombol, gradient dasar</span>
                </div>

                {/* Accent Color */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">Warna Aksen (Highlight)</label>
                  <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="w-full text-xs font-mono font-bold text-slate-800 bg-transparent focus:outline-none uppercase"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400">Badge PPDB, bintang prestasi, highlight</span>
                </div>
              </div>
            </div>

            {/* Typography & Corner Radii */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div>
                <h3 className="font-bold text-base text-slate-900">Tipografi & Bentuk Sudut Elemen</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tentukan jenis huruf dan kelengkungan sudut tombol serta kartu konten.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Font Selector */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Jenis Huruf (Font Family)</label>
                  <div className="space-y-1.5">
                    {FONT_OPTIONS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFontFamily(f.id)}
                        className={`w-full p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                          fontFamily === f.id
                            ? 'border-indigo-600 bg-indigo-50/50 font-bold text-indigo-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                        style={{ fontFamily: f.id }}
                      >
                        <span>{f.name}</span>
                        {fontFamily === f.id && <Check className="w-3.5 h-3.5 text-indigo-600" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Border Radius */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">Gaya Sudut Kartu & Tombol</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'sm', label: 'Minimalis (sm)', desc: 'Sudut tajam tegas' },
                      { id: 'md', label: 'Standar (md)', desc: 'Modern seimbang' },
                      { id: 'lg', label: 'Rounded (lg)', desc: 'Elegan membulat' },
                      { id: 'full', label: 'Pill / Smooth', desc: 'Sangat halus' },
                    ].map((radius) => (
                      <button
                        key={radius.id}
                        onClick={() => setBorderRadius(radius.id as any)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          borderRadius === radius.id
                            ? 'border-indigo-600 bg-indigo-50/50 font-bold text-indigo-900'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <p className="text-xs font-bold">{radius.label}</p>
                        <p className="text-[10px] text-slate-400">{radius.desc}</p>
                      </button>
                    ))}
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mt-3">
                    <p className="text-[11px] text-slate-500 font-medium">Contoh tombol dengan radius ini:</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        style={{
                          backgroundColor: primaryColor,
                          borderRadius: borderRadius === 'sm' ? '6px' : borderRadius === 'md' ? '10px' : borderRadius === 'lg' ? '16px' : '9999px',
                        }}
                        className="px-4 py-1.5 text-white text-xs font-bold shadow-xs"
                      >
                        Daftar PPDB
                      </button>
                      <button
                        style={{
                          borderRadius: borderRadius === 'sm' ? '6px' : borderRadius === 'md' ? '10px' : borderRadius === 'lg' ? '16px' : '9999px',
                          borderColor: primaryColor,
                          color: primaryColor,
                        }}
                        className="px-4 py-1.5 border text-xs font-bold bg-white"
                      >
                        Pelajari Jurusan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Save Customization Button */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  setPrimaryColor(website.theme?.primaryColor || '#0284c7');
                  setPrimaryDark(website.theme?.primaryDark || '#0369a1');
                  setAccentColor(website.theme?.accentColor || '#f59e0b');
                  setFontFamily(website.theme?.fontFamily || 'Inter, sans-serif');
                  setBorderRadius(website.theme?.borderRadius || 'md');
                  addToast('Perubahan dibatalkan, kembali ke nilai saat ini.', 'info');
                }}
                className="px-4 py-2.5 text-slate-600 hover:text-slate-900 text-xs font-semibold hover:bg-slate-100 rounded-xl transition-colors"
              >
                Reset Perubahan
              </button>

              <button
                onClick={handleApplyThemeCustomization}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-700 hover:to-sky-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simpan Kustomisasi Tema</span>
              </button>
            </div>
          </div>

          {/* Right Live Preview Card */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs sticky top-24 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Live Preview Komponen</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                  Real-time CSS
                </span>
              </div>

              {/* Mock School Card Preview */}
              <div
                className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4"
                style={{ fontFamily: fontFamily }}
              >
                {/* Header Mock */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shadow-xs"
                      style={{ backgroundColor: primaryColor }}
                    >
                      ST
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight">SMK Sobat Teknologi</p>
                      <p className="text-[9px] text-slate-400">Pusat Keunggulan</p>
                    </div>
                  </div>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: accentColor }}
                  >
                    PPDB 2026
                  </span>
                </div>

                {/* Hero Mock */}
                <div
                  className="p-4 rounded-xl text-white space-y-2 relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryDark} 100%)`,
                  }}
                >
                  <p className="text-[10px] font-medium text-white/80">Unggulan Nasional</p>
                  <h4 className="text-sm font-extrabold leading-tight">
                    Membangun Generasi Vokasi Berkeahlian Industri Digital
                  </h4>
                  <p className="text-[10px] text-white/90 leading-relaxed">
                    Kurikulum Teaching Factory berstandar internasional.
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      className="px-3 py-1 bg-white text-slate-900 text-[10px] font-bold shadow-xs hover:bg-slate-100"
                      style={{
                        borderRadius: borderRadius === 'sm' ? '4px' : borderRadius === 'md' ? '8px' : borderRadius === 'lg' ? '12px' : '9999px',
                      }}
                    >
                      Daftar Sekarang
                    </button>
                    <button
                      className="px-3 py-1 bg-white/20 text-white text-[10px] font-semibold border border-white/30"
                      style={{
                        borderRadius: borderRadius === 'sm' ? '4px' : borderRadius === 'md' ? '8px' : borderRadius === 'lg' ? '12px' : '9999px',
                      }}
                    >
                      Jelajahi
                    </button>
                  </div>
                </div>

                {/* Program Card Mock */}
                <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: accentColor }}
                    />
                    <p className="text-[11px] font-bold text-slate-800">Rekayasa Perangkat Lunak (RPL)</p>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Pengembangan aplikasi web, mobile iOS & Android, dan integrasi cloud modern.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-800 text-[11px] leading-relaxed flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Kustomisasi warna dan tipografi ini akan otomatis diterapkan ke seluruh halaman website sekolah dan live public URL Anda.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* INTERACTIVE MULTI-DEVICE PREVIEW MODAL */}
      {/* ========================================================================= */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-5xl h-[92vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-700 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Top Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-slate-800 px-3 py-1 rounded-xl">
                  <span className="text-xs font-bold text-white">{previewTemplate.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 bg-indigo-600 text-white rounded">
                    {previewTemplate.category}
                  </span>
                </div>
              </div>

              {/* Device Switcher */}
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                    previewDevice === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Desktop View"
                >
                  <Monitor className="w-4 h-4" />
                  <span className="hidden sm:inline">Desktop</span>
                </button>
                <button
                  onClick={() => setPreviewDevice('tablet')}
                  className={`p-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                    previewDevice === 'tablet' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Tablet View"
                >
                  <Tablet className="w-4 h-4" />
                  <span className="hidden sm:inline">Tablet</span>
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                    previewDevice === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Smartphone View"
                >
                  <Smartphone className="w-4 h-4" />
                  <span className="hidden sm:inline">Mobile</span>
                </button>
              </div>

              {/* Action & Close */}
              <div className="flex items-center gap-2">
                {previewTemplate.id !== website.templateId && (
                  <button
                    onClick={() => {
                      setConfirmSwitchTemplate(previewTemplate);
                    }}
                    className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs"
                  >
                    <span>Gunakan Template Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Mock Browser Viewport */}
            <div className="flex-1 bg-slate-900/40 p-4 sm:p-6 overflow-y-auto flex items-start justify-center">
              <div
                className={`bg-white shadow-2xl transition-all duration-300 rounded-2xl overflow-hidden border border-slate-200 flex flex-col ${
                  previewDevice === 'desktop'
                    ? 'w-full max-w-4xl'
                    : previewDevice === 'tablet'
                    ? 'w-[768px] max-w-full'
                    : 'w-[375px]'
                }`}
              >
                {/* Browser Top Address Bar Mock */}
                <div className="h-9 bg-slate-100 border-b border-slate-200 px-3 flex items-center gap-2 select-none shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex-1 max-w-sm mx-auto bg-white px-3 py-0.5 rounded-md border border-slate-200 text-[10px] text-slate-500 font-mono text-center truncate">
                    https://{website.subdomain || 'sobat'}.smktelkom.com ({previewTemplate.name})
                  </div>
                </div>

                {/* Simulated Web Header */}
                <header
                  className="px-6 py-4 border-b border-slate-100 flex items-center justify-between text-white"
                  style={{
                    backgroundColor: previewTemplate.colorPreview?.[0] || '#0284c7',
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center font-bold text-sm">
                      ST
                    </div>
                    <div>
                      <h4 className="font-bold text-xs leading-tight">SMK Sobat Teknologi</h4>
                      <p className="text-[10px] text-white/80">Pusat Keunggulan</p>
                    </div>
                  </div>
                  <nav className="hidden md:flex items-center gap-4 text-xs font-semibold">
                    <span className="opacity-100 font-bold border-b-2 border-white pb-0.5">Beranda</span>
                    <span className="opacity-80 hover:opacity-100 cursor-pointer">Tentang</span>
                    <span className="opacity-80 hover:opacity-100 cursor-pointer">Jurusan</span>
                    <span className="opacity-80 hover:opacity-100 cursor-pointer">Guru</span>
                    <span className="opacity-80 hover:opacity-100 cursor-pointer">Berita</span>
                    <span className="opacity-80 hover:opacity-100 cursor-pointer">Kontak</span>
                  </nav>
                  <button
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-900 bg-white shadow-xs"
                  >
                    PPDB Online
                  </button>
                </header>

                {/* Simulated Hero Section */}
                <div
                  className="px-6 sm:px-10 py-12 text-white text-center space-y-4 relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${previewTemplate.colorPreview?.[0] || '#0284c7'} 0%, ${previewTemplate.colorPreview?.[1] || '#0f172a'} 100%)`,
                  }}
                >
                  <span
                    className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-slate-900 bg-white shadow-xs"
                    style={{ backgroundColor: previewTemplate.colorPreview?.[3] || previewTemplate.colorPreview?.[2] || '#f59e0b', color: '#fff' }}
                  >
                    ✨ Template: {previewTemplate.name}
                  </span>
                  <h1 className="text-xl sm:text-3xl font-extrabold max-w-2xl mx-auto leading-tight">
                    Membangun Generasi Digital Berkeahlian Industri Global
                  </h1>
                  <p className="text-xs sm:text-sm text-white/90 max-w-xl mx-auto leading-relaxed">
                    SMK Pusat Keunggulan dengan kurikulum Project-Based Learning dan sertifikasi industri internasional.
                  </p>
                  <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                    <button
                      className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-900 bg-white shadow-md hover:bg-slate-100"
                    >
                      Daftar PPDB Online
                    </button>
                    <button
                      className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20"
                    >
                      Jelajahi Jurusan
                    </button>
                  </div>
                </div>

                {/* Simulated Programs Grid */}
                <div className="p-6 sm:p-8 bg-slate-50 space-y-6">
                  <div className="text-center space-y-1">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">Program Unggulan</span>
                    <h3 className="text-lg font-bold text-slate-900">Konsentrasi Keahlian Industri</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { name: 'Rekayasa Perangkat Lunak', code: 'RPL', desc: 'Web & Mobile Development' },
                      { name: 'Teknik Jaringan & Cyber', code: 'TKJ', desc: 'Cloud & Network Security' },
                      { name: 'Desain Komunikasi Visual', code: 'DKV', desc: 'UI/UX & 3D Animation' },
                      { name: 'Bisnis Digital', code: 'BD', desc: 'Fintech & Digital Marketing' },
                    ].map((prog, pIdx) => (
                      <div key={pIdx} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold text-white inline-block"
                          style={{ backgroundColor: previewTemplate.colorPreview?.[0] || '#0284c7' }}
                        >
                          {prog.code}
                        </span>
                        <h4 className="font-bold text-xs text-slate-800">{prog.name}</h4>
                        <p className="text-[11px] text-slate-500">{prog.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Simulated Footer */}
                <footer className="px-6 py-6 bg-slate-900 text-white text-center text-xs space-y-2">
                  <p className="font-bold text-sm">SMK Sobat Teknologi</p>
                  <p className="text-[11px] text-slate-400">© 2026 SMK Sobat Teknologi. Dilindungi Undang-Undang.</p>
                </footer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SWITCH TEMPLATE CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {confirmSwitchTemplate && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-6 border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Layout className="w-6 h-6" />
              </div>
              <button
                onClick={() => setConfirmSwitchTemplate(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-extrabold text-slate-900">
                Ganti Template ke &ldquo;{confirmSwitchTemplate.name}&rdquo;?
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tata letak website sekolah Anda akan diperbarui menggunakan arsitektur template ini. Seluruh data artikel, guru, jurusan, dan konten Anda tetap aman dan tidak hilang.
              </p>
            </div>

            {/* Checkbox: apply default palette */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-start gap-3">
              <input
                type="checkbox"
                id="applyPalette"
                checked={applyDefaultPalette}
                onChange={(e) => setApplyDefaultPalette(e.target.checked)}
                className="w-4 h-4 mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
              <label htmlFor="applyPalette" className="text-xs text-slate-700 cursor-pointer select-none">
                <span className="font-bold block">Terapkan Palet Warna Bawaan Template</span>
                <span className="text-slate-400 text-[11px] block mt-0.5">
                  Menyesuaikan primary & accent color sesuai tema {confirmSwitchTemplate.name}.
                </span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setConfirmSwitchTemplate(null)}
                className="px-4 py-2.5 text-slate-600 hover:text-slate-900 text-xs font-semibold hover:bg-slate-100 rounded-xl transition-colors"
              >
                Batal
              </button>

              <button
                onClick={handleConfirmSwitch}
                className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-700 hover:to-sky-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Konfirmasi & Pasang</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
