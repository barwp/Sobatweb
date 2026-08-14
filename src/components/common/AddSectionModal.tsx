import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Sparkles,
  LayoutTemplate,
  Users,
  Award,
  BookOpen,
  Newspaper,
  Image as ImageIcon,
  MessageSquareQuote,
  Megaphone,
  PhoneCall,
  PanelBottom,
  Plus,
} from 'lucide-react';
import { SectionItem, SectionType } from '../../types';

interface SectionPreset {
  type: SectionType;
  name: string;
  category: string;
  description: string;
  icon: React.ElementType;
  previewGradient: string;
  defaultData: Omit<SectionItem, 'id'>;
}

const SECTION_PRESETS: SectionPreset[] = [
  {
    type: 'hero',
    name: 'Hero Banner Interaktif',
    category: 'Header & Banner',
    description: 'Header utama dengan headline, subjudul, badge PPDB, tombol aksi, dan foto kampus beresolusi tinggi.',
    icon: Sparkles,
    previewGradient: 'from-sky-500 to-indigo-600',
    defaultData: {
      type: 'hero',
      title: 'Pusat Keunggulan Vokasi Berbasis Teknologi Modern',
      subtitle: 'Menyiapkan lulusan berdaya saing global dengan sertifikasi industri dan kurikulum masa depan.',
      content: {
        badge: '✨ Pendaftaran Gelombang Baru Telah Dibuka',
        primaryBtnText: 'Daftar Sekarang',
        primaryBtnUrl: '#contact',
        secondaryBtnText: 'Lihat Program Jurusan',
        secondaryBtnUrl: '#programs',
        heroImage: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80',
        stat1Number: '98%',
        stat1Label: 'Lulusan Bekerja',
        stat2Number: '40+',
        stat2Label: 'Mitra Industri',
        stat3Number: '1.200+',
        stat3Label: 'Siswa Aktif',
      },
      settings: {
        bgStyle: 'white',
        paddingY: 'lg',
        alignment: 'left',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Pusat Keunggulan',
      },
    },
  },
  {
    type: 'about',
    name: 'Sambutan Kepala Sekolah & Profil',
    category: 'Informasi Sekolah',
    description: 'Menampilkan kutipan kepala sekolah, foto pimpinan, nilai akreditasi, dan poin visi-misi sekolah.',
    icon: LayoutTemplate,
    previewGradient: 'from-emerald-500 to-teal-600',
    defaultData: {
      type: 'about',
      title: 'Membangun Karakter Unggul & Adaptif',
      subtitle: 'Membimbing siswa menjadi profesional berakhlak mulia dan tanggap perubahan zaman.',
      content: {
        principalQuote: 'Pendidikan vokasi adalah kunci mencetak talenta masa depan yang siap berkarya di era revolusi digital.',
        principalName: 'Drs. H. Bambang Hartono, M.T.',
        principalTitle: 'Kepala Sekolah',
        principalImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
        vision: 'Menjadi institusi pendidikan kejuruan berstandar internasional.',
        mission1: 'Melaksanakan pembelajaran berbasis proyek (PBL).',
        mission2: 'Membina kemitraan strategis dengan korporasi global.',
        mission3: 'Menguatkan karakter disiplin dan integritas kerja.',
        accreditationScore: 'Akreditasi A (Unggul)',
        establishedYear: 'Berdiri Sejak 2012',
      },
      settings: {
        bgStyle: 'muted',
        paddingY: 'lg',
        alignment: 'left',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Profil Sekolah',
      },
    },
  },
  {
    type: 'statistics',
    name: 'Statistik & Pencapaian Utama',
    category: 'Informasi Sekolah',
    description: 'Baris angka statistik kunci: jumlah siswa, rasio guru tersertifikasi, mitra industri, dan prestasi.',
    icon: Award,
    previewGradient: 'from-blue-600 to-sky-500',
    defaultData: {
      type: 'statistics',
      title: 'Statistik & Prestasi Sekolah',
      subtitle: 'Pencapaian nyata dalam mendidik generasi terbaik bangsa.',
      content: {
        items: [
          { label: 'Siswa Aktif', value: '1.250+', icon: 'Users', change: '+15% Thn Ini' },
          { label: 'Guru Tersertifikasi', value: '68 Orang', icon: 'Award', change: '100% S1/S2' },
          { label: 'Mitra Perusahaan', value: '45+ PT', icon: 'Building', change: 'Magang & Kerja' },
          { label: 'Keterserapan Lulusan', value: '98.4%', icon: 'TrendingUp', change: 'Langsung Kerja' },
        ],
      },
      settings: {
        bgStyle: 'brand',
        paddingY: 'md',
        alignment: 'center',
        showSubtitle: true,
      },
    },
  },
  {
    type: 'programs',
    name: 'Program Keahlian & Jurusan',
    category: 'Akademik',
    description: 'Grid visual program keahlian lengkap dengan deskripsi, icon, badge kejuruan, dan prospek karir.',
    icon: BookOpen,
    previewGradient: 'from-amber-500 to-orange-600',
    defaultData: {
      type: 'programs',
      title: 'Program Keahlian Unggulan',
      subtitle: 'Kurikulum dirancang bersama industri untuk memastikan relevansi kompetensi.',
      content: {
        programs: [
          {
            id: `prog-${Date.now()}-1`,
            name: 'Rekayasa Perangkat Lunak (RPL)',
            code: 'RPL',
            description: 'Pemrograman web modern, aplikasi Android/iOS, cloud computing, dan kecerdasan buatan.',
            icon: 'Code',
            image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80',
            tags: ['Web Dev', 'Mobile', 'AI'],
          },
          {
            id: `prog-${Date.now()}-2`,
            name: 'Teknik Jaringan Komputer & Telekomunikasi',
            code: 'TKJ',
            description: 'Konfigurasi infrastruktur jaringan, server data center, mikrotik, dan cyber security.',
            icon: 'Network',
            image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&auto=format&fit=crop&q=80',
            tags: ['Cisco', 'Mikrotik', 'Cloud'],
          },
          {
            id: `prog-${Date.now()}-3`,
            name: 'Desain Komunikasi Visual & Multimedia',
            code: 'DKV',
            description: 'UI/UX design, motion graphics, 3D modelling, fotografi periklanan, dan konten digital.',
            icon: 'Palette',
            image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&auto=format&fit=crop&q=80',
            tags: ['UI/UX', 'Motion', 'Design'],
          },
        ],
      },
      settings: {
        bgStyle: 'white',
        paddingY: 'lg',
        alignment: 'center',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Konsentrasi Jurusan',
      },
    },
  },
  {
    type: 'teachers',
    name: 'Dewan Guru & Tenaga Ahli',
    category: 'Akademik',
    description: 'Kartu profil para pendidik profesional dan instruktur tamu dari praktisi industri.',
    icon: Users,
    previewGradient: 'from-violet-500 to-purple-600',
    defaultData: {
      type: 'teachers',
      title: 'Pendidik & Praktisi Industri',
      subtitle: 'Dididik langsung oleh guru bersertifikasi dan praktisi berpengalaman.',
      content: {
        teachers: [
          {
            name: 'Ahmad Fauzi, S.Kom., M.T.I.',
            role: 'Kaprog RPL & Lead Architect',
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
            experience: '12 Thn Pengalaman Software',
          },
          {
            name: 'Siti Rahmawati, S.Pd., M.Sn.',
            role: 'Kaprog DKV & Creative Director',
            image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
            experience: 'Praktisi Brand Design',
          },
          {
            name: 'Budi Santoso, S.T., CCNP',
            role: 'Instruktur Senior Jaringan',
            image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
            experience: 'Certified Cisco Professional',
          },
        ],
      },
      settings: {
        bgStyle: 'muted',
        paddingY: 'lg',
        alignment: 'center',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Tenaga Pengajar',
      },
    },
  },
  {
    type: 'news',
    name: 'Berita & Pengumuman Sekolah',
    category: 'Konten & Media',
    description: 'Kumpulan artikel kegiatan sekolah, prestasi lomba, dan info pendaftaran terkini.',
    icon: Newspaper,
    previewGradient: 'from-rose-500 to-pink-600',
    defaultData: {
      type: 'news',
      title: 'Berita & Agenda Terkini',
      subtitle: 'Ikuti perkembangan terbaru dan kebanggaan prestasi siswa kami.',
      content: {
        articles: [
          {
            title: 'Siswa RPL Meraih Medali Emas LKS Tingkat Nasional',
            date: '10 Agustus 2026',
            category: 'Prestasi',
            excerpt: 'Inovasi aplikasi smart education karya tim sekolah berhasil menjadi juara pertama.',
            image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&auto=format&fit=crop&q=80',
          },
          {
            title: 'Kunjungan Industri & MoU Kerjasama dengan Startup EdTech',
            date: '05 Agustus 2026',
            category: 'Kerjasama',
            excerpt: 'Membuka kesempatan internship dan rekrutmen jalur prioritas bagi lulusan.',
            image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
          },
        ],
      },
      settings: {
        bgStyle: 'white',
        paddingY: 'lg',
        alignment: 'center',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Kabar Sekolah',
      },
    },
  },
  {
    type: 'gallery',
    name: 'Galeri Fasilitas & Kegiatan',
    category: 'Konten & Media',
    description: 'Showcase visual fasilitas modern seperti lab komputer, workshop teknik, lapangan olahraga, dan perpustakaan.',
    icon: ImageIcon,
    previewGradient: 'from-cyan-500 to-blue-600',
    defaultData: {
      type: 'gallery',
      title: 'Fasilitas Belajar Modern',
      subtitle: 'Sarana dan prasarana lengkap berstandar industri demi kenyamanan belajar siswa.',
      content: {
        images: [
          {
            title: 'Studio Apple iMac & Creative Lab',
            category: 'Fasilitas',
            url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
          },
          {
            title: 'Server Room & Lab Cyber Security',
            category: 'Fasilitas',
            url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&auto=format&fit=crop&q=80',
          },
          {
            title: 'Lab Robotika & Internet of Things',
            category: 'Praktik',
            url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80',
          },
        ],
      },
      settings: {
        bgStyle: 'muted',
        paddingY: 'lg',
        alignment: 'center',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Dokumentasi',
      },
    },
  },
  {
    type: 'testimonials',
    name: 'Testimoni Alumni & Industri',
    category: 'Sosial & Bukti',
    description: 'Kutipan apresiasi dari lulusan yang telah berkarir sukses serta mitra perusahaan penyerap tenaga kerja.',
    icon: MessageSquareQuote,
    previewGradient: 'from-fuchsia-500 to-rose-600',
    defaultData: {
      type: 'testimonials',
      title: 'Cerita Sukses Alumni Kami',
      subtitle: 'Dukungan nyata dan pengalaman positif dari mereka yang telah lulus.',
      content: {
        testimonials: [
          {
            quote: 'Kurikulum berbasis proyek membuat saya sangat percaya diri saat memasuki dunia kerja software engineering.',
            name: 'Rian Pratama',
            role: 'Alumni 2024 • Frontend Engineer di Fintech',
            avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
          },
          {
            quote: 'Siswa magang dari sekolah ini selalu menunjukkan integritas tinggi dan kesiapan teknis yang matang.',
            name: 'Ir. Hendro Wijaya',
            role: 'VP Infrastructure PT Telko Integra',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80',
          },
        ],
      },
      settings: {
        bgStyle: 'white',
        paddingY: 'lg',
        alignment: 'center',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Ulasan & Testimoni',
      },
    },
  },
  {
    type: 'cta',
    name: 'Banner Ajakan PPDB / Pendaftaran',
    category: 'Konversi & Aksi',
    description: 'Banner warna kontras dengan tombol daftar langsung online dan tombol WhatsApp bantuan panitia.',
    icon: Megaphone,
    previewGradient: 'from-indigo-600 to-sky-600',
    defaultData: {
      type: 'cta',
      title: 'Daftarkan Diri Anda di Gelombang PPDB 2026/2027',
      subtitle: 'Dapatkan beasiswa prestasi dan potongan biaya pendaftaran bagi 50 pendaftar pertama.',
      content: {
        primaryBtnText: 'Isi Formulir Online',
        primaryBtnUrl: '#contact',
        secondaryBtnText: 'Konsultasi via WhatsApp',
        secondaryBtnUrl: 'https://wa.me/6281234567890',
        helpText: 'Punya pertanyaan seputar biaya & beasiswa? Tim kami siap menjawab.',
      },
      settings: {
        bgStyle: 'gradient',
        paddingY: 'lg',
        alignment: 'center',
        showSubtitle: true,
      },
    },
  },
  {
    type: 'contact',
    name: 'Kontak, Alamat & Peta Lokasi',
    category: 'Kontak & Footer',
    description: 'Informasi alamat lengkap sekolah, nomor telepon, WhatsApp, email, dan jam pelayanan operasional.',
    icon: PhoneCall,
    previewGradient: 'from-slate-700 to-slate-900',
    defaultData: {
      type: 'contact',
      title: 'Lokasi Kampus & Kontak Layanan',
      subtitle: 'Kunjungi kampus kami atau hubungi helpdesk pelayanan terpadu sekolah.',
      content: {
        address: 'Jl. Merdeka Belajar No. 45, Kebayoran Baru, Jakarta Selatan',
        phone: '(021) 8765-4321',
        email: 'info@smksobat.sch.id',
        whatsapp: '+62 812-3456-7890',
        operationalHours: 'Senin - Jumat: 07.30 - 16.00 WIB',
      },
      settings: {
        bgStyle: 'white',
        paddingY: 'lg',
        alignment: 'left',
        showSubtitle: true,
        showBadge: true,
        badgeText: 'Hubungi Kami',
      },
    },
  },
  {
    type: 'footer',
    name: 'Footer Website Sekolah',
    category: 'Kontak & Footer',
    description: 'Bagian bawah website dengan identitas sekolah, tagline, tautan cepat, dan hak cipta resmi.',
    icon: PanelBottom,
    previewGradient: 'from-slate-900 to-slate-950',
    defaultData: {
      type: 'footer',
      title: 'Footer',
      content: {
        schoolName: 'SMK Sobat Teknologi',
        tagline: 'Membangun Karakter, Menguasai Teknologi, Berdaya Saing Global.',
        copyright: '© 2026 SMK Sobat Teknologi. Dilindungi Undang-Undang.',
      },
      settings: {
        bgStyle: 'dark',
        paddingY: 'md',
        alignment: 'left',
      },
    },
  },
];

export const AddSectionModal: React.FC = () => {
  const { isAddSectionModalOpen, setIsAddSectionModalOpen, addSection } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  if (!isAddSectionModalOpen) return null;

  const categories = ['Semua', 'Header & Banner', 'Informasi Sekolah', 'Akademik', 'Konten & Media', 'Konversi & Aksi', 'Kontak & Footer'];

  const filteredPresets = SECTION_PRESETS.filter((preset) => {
    if (selectedCategory === 'Semua') return true;
    return preset.category === selectedCategory;
  });

  const handleAddPreset = (preset: SectionPreset) => {
    const newSection: SectionItem = {
      ...preset.defaultData,
      id: `sec-${preset.type}-${Date.now()}`,
    };
    addSection(newSection);
    setIsAddSectionModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-semibold text-lg text-slate-900 flex items-center gap-2">
              <Plus className="w-5 h-5 text-sky-600" />
              Tambah Section ke Website
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Pilih blok tata letak siap pakai yang sesuai dengan konten sekolah Anda
            </p>
          </div>
          <button
            onClick={() => setIsAddSectionModalOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="px-6 py-3 border-b border-slate-100 bg-white flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Preset Cards Grid */}
        <div className="flex-1 p-6 overflow-y-auto max-h-[60vh]">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filteredPresets.map((preset) => {
              const Icon = preset.icon;
              return (
                <div
                  key={preset.type + preset.name}
                  onClick={() => handleAddPreset(preset)}
                  className="group relative rounded-2xl border border-slate-200 hover:border-sky-500 hover:shadow-md transition-all duration-200 overflow-hidden bg-white cursor-pointer flex flex-col text-left"
                >
                  {/* Visual Header Banner */}
                  <div className={`h-24 bg-gradient-to-br ${preset.previewGradient} p-4 flex items-center justify-between text-white relative overflow-hidden`}>
                    <div className="z-10 flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-xs font-medium uppercase tracking-wider text-white/80">
                        {preset.type}
                      </span>
                    </div>
                    {/* Decorative badge */}
                    <span className="text-[10px] bg-black/20 text-white px-2 py-0.5 rounded-md font-medium">
                      {preset.category}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-semibold text-sm text-slate-900 group-hover:text-sky-600 transition-colors">
                        {preset.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                        {preset.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-sky-600 group-hover:translate-x-0.5 transition-transform">
                      <span>Sisipkan ke Halaman</span>
                      <Plus className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-end text-xs">
          <button
            onClick={() => setIsAddSectionModalOpen(false)}
            className="px-4 py-2 text-slate-600 hover:text-slate-900 font-medium rounded-xl hover:bg-slate-200 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
