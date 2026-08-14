import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Layout,
  Plus,
  Check,
  Eye,
  Edit2,
  Copy,
  Trash2,
  Layers,
  Sparkles,
  ExternalLink,
  Search,
  X,
  CheckCircle2,
  Sliders,
  Monitor,
  Tablet,
  Smartphone,
  Info,
  TrendingUp,
} from 'lucide-react';
import { TemplateItem } from '../../types';
import { MOCK_TEMPLATES } from '../../data/mockData';

export const AdminTemplatesView: React.FC = () => {
  const {
    allTemplates,
    templates,
    setTemplates,
    addTemplate,
    updateTemplate,
    deleteTemplate,
    toggleTemplateStatus,
    addToast,
  } = useApp();

  const templatesList = (allTemplates && allTemplates.length > 0) ? allTemplates : (templates && templates.length > 0 ? templates : MOCK_TEMPLATES);

  // States
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<TemplateItem | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Form State for Create / Edit
  const [formData, setFormData] = useState({
    name: '',
    category: 'Modern' as 'Modern' | 'Academic' | 'Creative' | 'Minimal' | 'Vocational',
    thumbnail: '',
    description: '',
    featuresText: '',
    primaryColor: '#0284c7',
    primaryDark: '#0369a1',
    accentColor: '#f59e0b',
  });

  const categories = [
    { id: 'all', label: 'Semua Kategori' },
    { id: 'Vocational', label: 'Vokasi / SMK' },
    { id: 'Modern', label: 'Modern Digital' },
    { id: 'Academic', label: 'Akademik' },
    { id: 'Creative', label: 'Kreatif & Seni' },
    { id: 'Minimal', label: 'Minimalis' },
  ];

  const filteredTemplates = templatesList.filter((t) => {
    const matchesCat =
      selectedCategory === 'all' ||
      t.category?.toLowerCase() === selectedCategory.toLowerCase() ||
      (selectedCategory === 'Vocational' && (t.category === 'Vocational' || t.category === 'Vokasi'));
    
    const matchesSearch =
      (t.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (t.features && t.features.some((f) => f.toLowerCase().includes(search.toLowerCase())));
    
    return matchesCat && matchesSearch;
  });

  // Open Create Modal
  const openCreateModal = () => {
    setFormData({
      name: '',
      category: 'Vocational',
      thumbnail: 'https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80',
      description: 'Template modern khusus institusi pendidikan dengan integrasi PPDB dan etalase kejuruan.',
      featuresText: 'PPDB Online, Showcase Jurusan, Profil Guru, Galeri Fasilitas, Slider Berita',
      primaryColor: '#0284c7',
      primaryDark: '#0369a1',
      accentColor: '#f59e0b',
    });
    setEditingTemplate(null);
    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (tpl: TemplateItem) => {
    setEditingTemplate(tpl);
    setFormData({
      name: tpl.name,
      category: (tpl.category as any) || 'Modern',
      thumbnail: tpl.thumbnail,
      description: tpl.description,
      featuresText: tpl.features?.join(', ') || '',
      primaryColor: tpl.colorPreview?.[0] || '#0284c7',
      primaryDark: tpl.colorPreview?.[1] || '#0369a1',
      accentColor: tpl.colorPreview?.[3] || tpl.colorPreview?.[2] || '#f59e0b',
    });
    setIsCreateModalOpen(true);
  };

  // Handle Save
  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      addToast('Nama template wajib diisi!', 'warning');
      return;
    }

    const featuresArray = formData.featuresText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const colors = [formData.primaryColor, formData.primaryDark, '#ffffff', formData.accentColor];

    if (editingTemplate) {
      updateTemplate(editingTemplate.id, {
        name: formData.name,
        category: formData.category,
        thumbnail: formData.thumbnail,
        description: formData.description,
        features: featuresArray,
        colorPreview: colors,
      });
    } else {
      addTemplate({
        name: formData.name,
        category: formData.category,
        thumbnail: formData.thumbnail,
        description: formData.description,
        features: featuresArray,
        colorPreview: colors,
        userCount: 0,
        active: true,
      });
    }

    setIsCreateModalOpen(false);
  };

  // Duplicate Template
  const handleDuplicate = (template: TemplateItem) => {
    addTemplate({
      name: `${template.name} (Salinan)`,
      category: template.category,
      thumbnail: template.thumbnail,
      description: template.description,
      features: [...(template.features || [])],
      colorPreview: [...(template.colorPreview || ['#0284c7', '#0369a1', '#f59e0b'])],
      userCount: 0,
      active: true,
    });
    addToast(`Template ${template.name} berhasil disalin`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md text-[11px] font-bold uppercase tracking-wider">
              Super Admin Katalog
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-1">
            Kelola Master Template Desain
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola arsip template website resmi untuk seluruh jaringan SMK Telkom dan sekolah mitra.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-700 hover:to-sky-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Template Baru</span>
        </button>
      </div>

      {/* Overview Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Template</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{templatesList.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Kategori Vokasi/SMK</p>
          <p className="text-2xl font-extrabold text-indigo-600 mt-1">
            {templatesList.filter((t) => t.category === 'Vocational' || t.category === 'Vokasi').length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Status Aktif</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {templatesList.filter((t) => t.active !== false).length}
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Sekolah Terpasang</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            {templatesList.reduce((acc, curr) => acc + (curr.userCount || 0), 0)}
          </p>
        </div>
      </div>

      {/* Category Pills & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari template..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all group"
          >
            <div>
              <div className="h-48 bg-slate-100 relative overflow-hidden">
                <img
                  src={template.thumbnail}
                  alt={template.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Badges */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                  <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur-xs text-white rounded-lg text-[10px] font-bold uppercase tracking-wider font-mono">
                    {template.category}
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      template.active !== false
                        ? 'bg-emerald-500 text-white'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {template.active !== false ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {template.name}
                  </h3>
                  <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap">
                    {template.userCount || 0} sekolah
                  </span>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                  {template.description}
                </p>

                {/* Features & Tags */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {template.features?.slice(0, 3).map((feat, fIdx) => (
                    <span
                      key={fIdx}
                      className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[10px] font-medium"
                    >
                      {feat}
                    </span>
                  ))}
                  {template.features && template.features.length > 3 && (
                    <span className="px-1.5 py-0.5 bg-slate-50 text-slate-400 rounded-md text-[10px]">
                      +{template.features.length - 3}
                    </span>
                  )}
                </div>

                {/* Color Swatches */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-400">Palet Warna:</span>
                  <div className="flex items-center gap-1">
                    {template.colorPreview?.map((color, cIdx) => (
                      <div
                        key={cIdx}
                        className="w-3.5 h-3.5 rounded-full border border-slate-200"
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
                  setPreviewTemplate(template);
                  setPreviewDevice('desktop');
                }}
                className="px-2.5 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span>Pratinjau</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleDuplicate(template)}
                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200 rounded-lg transition-colors"
                  title="Duplikat Template"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => openEditModal(template)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-colors flex items-center gap-1"
                >
                  <Edit2 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* CREATE / EDIT TEMPLATE MODAL */}
      {/* ========================================================================= */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl p-6 sm:p-7 border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Layout className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingTemplate ? 'Edit Konfigurasi Template' : 'Buat Master Template Baru'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingTemplate ? 'Perbarui informasi dan palet template' : 'Daftarkan template baru ke katalog'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="space-y-4">
              {/* Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Nama Template *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Contoh: Modern Vocational Next"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">Kategori</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Vocational">Vocational (Vokasi / SMK)</option>
                    <option value="Modern">Modern & Digital</option>
                    <option value="Academic">Academic (Formal)</option>
                    <option value="Creative">Creative (Seni & Media)</option>
                    <option value="Minimal">Minimal (Sederhana)</option>
                  </select>
                </div>
              </div>

              {/* Thumbnail URL */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">URL Gambar Thumbnail</label>
                <input
                  type="url"
                  required
                  value={formData.thumbnail}
                  onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Deskripsi Template</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Jelaskan karakteristik visual dan target sekolah..."
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Features Tag */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Daftar Fitur Bawaan (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={formData.featuresText}
                  onChange={(e) => setFormData({ ...formData, featuresText: e.target.value })}
                  placeholder="Hero Slider, PPDB Online, Galeri, Profil Guru, Jurusan"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Color Swatches */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-slate-700">Palet Warna Default</label>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] text-slate-500 block">Primary</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData.primaryColor}
                        onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <span className="text-xs font-mono font-bold uppercase">{formData.primaryColor}</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] text-slate-500 block">Primary Dark</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData.primaryDark}
                        onChange={(e) => setFormData({ ...formData, primaryDark: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <span className="text-xs font-mono font-bold uppercase">{formData.primaryDark}</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <span className="text-[10px] text-slate-500 block">Accent</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData.accentColor}
                        onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                      />
                      <span className="text-xs font-mono font-bold uppercase">{formData.accentColor}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                {editingTemplate ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Hapus template ${editingTemplate.name}?`)) {
                        deleteTemplate(editingTemplate.id);
                        setIsCreateModalOpen(false);
                      }
                    }}
                    className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Template</span>
                  </button>
                ) : <div />}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 text-slate-600 hover:text-slate-900 text-xs font-semibold hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{editingTemplate ? 'Simpan Perubahan' : 'Buat Template'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADMIN INTERACTIVE PREVIEW MODAL */}
      {/* ========================================================================= */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-4">
          <div className="bg-white w-full max-w-5xl h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-700 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Top Header */}
            <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold">{previewTemplate.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-indigo-600 text-white rounded">
                  {previewTemplate.category}
                </span>
              </div>

              {/* Device Switcher */}
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                    previewDevice === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPreviewDevice('tablet')}
                  className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                    previewDevice === 'tablet' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Tablet className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
                    previewDevice === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => setPreviewTemplate(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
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
                <header
                  className="px-6 py-4 flex items-center justify-between text-white"
                  style={{ backgroundColor: previewTemplate.colorPreview?.[0] || '#0284c7' }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-white/20 flex items-center justify-center font-bold text-xs">
                      ST
                    </div>
                    <span className="font-bold text-xs">SMK Telkom Sample</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 bg-white text-slate-900 font-bold rounded">
                    PPDB 2026
                  </span>
                </header>

                <div
                  className="px-6 py-12 text-white text-center space-y-3"
                  style={{
                    background: `linear-gradient(135deg, ${previewTemplate.colorPreview?.[0] || '#0284c7'} 0%, ${previewTemplate.colorPreview?.[1] || '#0f172a'} 100%)`,
                  }}
                >
                  <h2 className="text-xl sm:text-2xl font-extrabold">{previewTemplate.name}</h2>
                  <p className="text-xs text-white/90 max-w-md mx-auto">{previewTemplate.description}</p>
                </div>

                <div className="p-6 bg-slate-50 space-y-3">
                  <p className="text-xs font-bold text-slate-800">Modul Bawaan Template:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {previewTemplate.features?.map((feat, idx) => (
                      <div key={idx} className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs font-medium text-slate-700">
                        ✓ {feat}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
