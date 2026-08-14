import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Newspaper,
  Image as ImageIcon,
  Users,
  BookOpen,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface Props {
  initialTab?: 'news' | 'gallery' | 'teachers' | 'programs';
}

export const ContentManagerView: React.FC<Props> = ({ initialTab = 'news' }) => {
  const { website, updateSection, addToast, openMediaPicker } = useApp();
  const [activeTab, setActiveTab] = useState<'news' | 'gallery' | 'teachers' | 'programs'>(initialTab);

  // Find corresponding sections in website state
  const newsSection = website.sections.find((s) => s.type === 'news');
  const gallerySection = website.sections.find((s) => s.type === 'gallery');
  const teachersSection = website.sections.find((s) => s.type === 'teachers');
  const programsSection = website.sections.find((s) => s.type === 'programs');

  // Simple Add simulation for each tab
  const handleAddNews = () => {
    if (!newsSection) return;
    const newArticle = {
      title: 'Workshop Industri & Bootcamp Siswa 2026',
      date: '14 Agustus 2026',
      category: 'Prestasi',
      excerpt: 'Meningkatkan kesiapan kerja melalui mentoring intensif bersama partner teknologi.',
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&auto=format&fit=crop&q=80',
    };
    const updated = [...(newsSection.content.articles || []), newArticle];
    updateSection(newsSection.id, { content: { ...newsSection.content, articles: updated } });
    addToast('Artikel berita baru ditambahkan!', 'success');
  };

  const handleDeleteNews = (index: number) => {
    if (!newsSection) return;
    const updated = (newsSection.content.articles || []).filter((_: any, i: number) => i !== index);
    updateSection(newsSection.id, { content: { ...newsSection.content, articles: updated } });
    addToast('Artikel berita dihapus', 'info');
  };

  const handleAddTeacher = () => {
    if (!teachersSection) return;
    const newTeacher = {
      name: 'Rudi Hartono, M.T.',
      role: 'Ketua Program RPL',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
      experience: '12 Tahun Pengalaman',
    };
    const updated = [...(teachersSection.content.teachers || []), newTeacher];
    updateSection(teachersSection.id, { content: { ...teachersSection.content, teachers: updated } });
    addToast('Data guru baru berhasil ditambahkan!', 'success');
  };

  const handleDeleteTeacher = (index: number) => {
    if (!teachersSection) return;
    const updated = (teachersSection.content.teachers || []).filter((_: any, i: number) => i !== index);
    updateSection(teachersSection.id, { content: { ...teachersSection.content, teachers: updated } });
    addToast('Data guru dihapus', 'info');
  };

  const handleAddProgram = () => {
    if (!programsSection) return;
    const newProg = {
      id: `prog-${Date.now()}`,
      name: 'Animasi & 3D Modeling',
      code: 'ANIMASI',
      description: 'Mencetak animator digital dan 3D visual artist berstandar studio animasi internasional.',
      image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
      tags: ['3D Modeling', 'Blender', 'Motion Graphics'],
    };
    const updated = [...(programsSection.content.programs || []), newProg];
    updateSection(programsSection.id, { content: { ...programsSection.content, programs: updated } });
    addToast('Program keahlian baru berhasil ditambahkan!', 'success');
  };

  const handleDeleteProgram = (index: number) => {
    if (!programsSection) return;
    const updated = (programsSection.content.programs || []).filter((_: any, i: number) => i !== index);
    updateSection(programsSection.id, { content: { ...programsSection.content, programs: updated } });
    addToast('Program keahlian dihapus', 'info');
  };

  const handleAddGallery = () => {
    if (!gallerySection) return;
    openMediaPicker((url) => {
      const newImg = {
        url,
        title: 'Dokumentasi Kegiatan Sekolah',
      };
      const updated = [...(gallerySection.content.images || []), newImg];
      updateSection(gallerySection.id, { content: { ...gallerySection.content, images: updated } });
      addToast('Foto berhasil ditambahkan ke Galeri!', 'success');
    });
  };

  const handleDeleteGallery = (index: number) => {
    if (!gallerySection) return;
    const updated = (gallerySection.content.images || []).filter((_: any, i: number) => i !== index);
    updateSection(gallerySection.id, { content: { ...gallerySection.content, images: updated } });
    addToast('Foto galeri dihapus', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Pengelolaan Konten Sekolah
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola berita, foto dokumentasi kegiatan, guru, dan kurikulum jurusan.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveTab('news')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'news'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Newspaper className="w-4 h-4" />
          <span>Berita & Pengumuman ({newsSection?.content.articles?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('programs')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'programs'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Program Jurusan ({programsSection?.content.programs?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('teachers')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'teachers'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Guru & Pendidik ({teachersSection?.content.teachers?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('gallery')}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'gallery'
              ? 'border-sky-600 text-sky-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Galeri Foto ({gallerySection?.content.images?.length || 0})</span>
        </button>
      </div>

      {/* Tab 1: News */}
      {activeTab === 'news' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800">Daftar Artikel & Berita</h3>
            <button
              onClick={handleAddNews}
              className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tulis Berita Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(newsSection?.content.articles || []).map((art: any, index: number) => (
              <div key={index} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
                <div>
                  <img src={art.image} alt={art.title} className="h-40 w-full object-cover" />
                  <div className="p-4">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                      <span className="px-2 py-0.5 bg-sky-50 text-sky-700 font-semibold rounded">{art.category}</span>
                      <span>{art.date}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 line-clamp-2">{art.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{art.excerpt}</p>
                  </div>
                </div>

                <div className="p-4 pt-0 border-t border-slate-100 mt-2 flex items-center justify-end">
                  <button
                    onClick={() => handleDeleteNews(index)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Programs */}
      {activeTab === 'programs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800">Daftar Jurusan Keahlian</h3>
            <button
              onClick={handleAddProgram}
              className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Jurusan</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(programsSection?.content.programs || []).map((prog: any, idx: number) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between">
                <div>
                  <div className="h-36 bg-slate-100 relative">
                    <img src={prog.image} alt={prog.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2 right-2 px-2 py-0.5 bg-slate-900/80 text-white text-[10px] font-mono font-bold rounded">
                      {prog.code}
                    </span>
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-sm text-slate-900 mb-1">{prog.name}</h4>
                    <p className="text-xs text-slate-500 line-clamp-3">{prog.description}</p>
                  </div>
                </div>

                <div className="p-4 pt-0 border-t border-slate-100 flex items-center justify-end">
                  <button
                    onClick={() => handleDeleteProgram(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Teachers */}
      {activeTab === 'teachers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800">Daftar Tenaga Pendidik & Staf</h3>
            <button
              onClick={handleAddTeacher}
              className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Guru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(teachersSection?.content.teachers || []).map((t: any, idx: number) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-xs relative group">
                <img src={t.image} alt={t.name} className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-sky-500 mb-2" />
                <h4 className="font-bold text-xs text-slate-900">{t.name}</h4>
                <p className="text-[11px] text-sky-600 font-medium">{t.role}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{t.experience}</p>

                <button
                  onClick={() => handleDeleteTeacher(idx)}
                  className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-rose-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Hapus"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Gallery */}
      {activeTab === 'gallery' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800">Foto Dokumentasi Sekolah</h3>
            <button
              onClick={handleAddGallery}
              className="px-3.5 py-1.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Pilih dari Media Library</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {(gallerySection?.content.images || []).map((img: any, idx: number) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs relative group">
                <img src={img.url} alt={img.title} className="aspect-4/3 w-full object-cover" />
                <div className="p-2 bg-white">
                  <p className="text-xs font-medium text-slate-700 truncate">{img.title}</p>
                </div>

                <button
                  onClick={() => handleDeleteGallery(idx)}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
