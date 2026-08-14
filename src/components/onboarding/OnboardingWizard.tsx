import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  Layout,
  Globe,
  Palette,
  Check,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Eye,
  X,
  Smartphone,
  Tablet,
  Monitor,
  ArrowRight,
  Server,
  Lock,
} from 'lucide-react';
import { TemplateItem } from '../../types';
import { MOCK_TEMPLATES } from '../../data/mockData';

// Preset Logo Badges for instant selection
const LOGO_PRESETS = [
  { id: 'logo-1', label: 'Garuda Tech', url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=200&auto=format&fit=crop&q=80' },
  { id: 'logo-2', label: 'Buku & Obor', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80' },
  { id: 'logo-3', label: 'Perisai Biru', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=200&auto=format&fit=crop&q=80' },
  { id: 'logo-4', label: 'Islamic Boarding', url: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=200&auto=format&fit=crop&q=80' },
  { id: 'logo-5', label: 'Akademik Hijau', url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=200&auto=format&fit=crop&q=80' },
];

// Color Theme Presets
const COLOR_PRESETS = [
  { name: 'Biru Kemendikbud', primary: '#0284c7', primaryDark: '#0369a1', accent: '#f59e0b' },
  { name: 'Hijau Kemenag/Islami', primary: '#059669', primaryDark: '#047857', accent: '#d97706' },
  { name: 'Merah Telkom & Vokasi', primary: '#e11d48', primaryDark: '#be123c', accent: '#3b82f6' },
  { name: 'Navy Royal Unggulan', primary: '#1e3a8a', primaryDark: '#172554', accent: '#f59e0b' },
  { name: 'Ungu Kreatif Digital', primary: '#7c3aed', primaryDark: '#6d28d9', accent: '#ec4899' },
  { name: 'Slate Modern Minimalist', primary: '#334155', primaryDark: '#1e293b', accent: '#0284c7' },
];

// Font Pairings
const FONT_PRESETS = [
  { id: 'inter', name: 'Inter & Plus Jakarta (Modern Standar Industri)', family: 'Inter, sans-serif' },
  { id: 'outfit', name: 'Outfit & Poppins (Kreatif & Dinamis)', family: 'Outfit, sans-serif' },
  { id: 'serif', name: 'Playfair & Merriweather (Formal & Prestisius)', family: 'Playfair Display, serif' },
  { id: 'tech', name: 'Space Grotesk & Roboto (Vokasi & IT)', family: 'Space Grotesk, sans-serif' },
];

export const OnboardingWizard: React.FC = () => {
  const { allTemplates, setCurrentSchool, setWebsite, navigate, addToast, currentSchool, website } = useApp();

  const [currentStep, setCurrentStep] = useState(1);

  // Step 1 State: School Profile
  const [name, setName] = useState('SMK Sobat Teknologi');
  const [level, setLevel] = useState<'smk' | 'sma' | 'smp' | 'sd' | 'pesantren'>('smk');
  const [schoolType, setSchoolType] = useState<'Negeri' | 'Swasta'>('Swasta');
  const [npsn, setNpsn] = useState('20109988');
  const [accreditation, setAccreditation] = useState('A (Unggul)');
  const [city, setCity] = useState('Jakarta Selatan, DKI Jakarta');
  const [address, setAddress] = useState('Jl. Merdeka Belajar No. 45, Kebayoran Baru');
  const [principalName, setPrincipalName] = useState('Drs. H. Bambang Hartono, M.T.');
  const [pic, setPic] = useState('Ahmad Fauzi, S.Kom.');
  const [email, setEmail] = useState('info@smksobat.sch.id');
  const [phone, setPhone] = useState('021-87654321');
  const [whatsapp, setWhatsapp] = useState('081234567890');
  const [motto, setMotto] = useState('Membangun Generasi Digital Berkeahlian Industri Global');
  const [selectedLogo, setSelectedLogo] = useState(LOGO_PRESETS[0].url);

  // Step 2 State: Template Choice
  const [selectedTemplateId, setSelectedTemplateId] = useState('tpl-modern-school');
  const [templateCategoryFilter, setTemplateCategoryFilter] = useState<string>('Semua');
  const [templateSearch, setTemplateSearch] = useState('');
  const [previewTemplateModal, setPreviewTemplateModal] = useState<TemplateItem | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Step 3 State: Subdomain & Domain
  const [subdomain, setSubdomain] = useState('sobat');
  const [domainSuffix, setDomainSuffix] = useState('.smktelkom.com');
  const [isCheckingSubdomain, setIsCheckingSubdomain] = useState(false);
  const [isSubdomainAvailable, setIsSubdomainAvailable] = useState(true);

  // Step 4 State: Brand, Typography & Features
  const [selectedColorPreset, setSelectedColorPreset] = useState(0);
  const [primaryColor, setPrimaryColor] = useState('#0284c7');
  const [accentColor, setAccentColor] = useState('#f59e0b');
  const [fontFamily, setFontFamily] = useState('Inter, sans-serif');
  const [instagram, setInstagram] = useState('@smksobattek');
  const [youtube, setYoutube] = useState('SMK Sobat Teknologi Official');

  // Feature Toggles
  const [enablePpdb, setEnablePpdb] = useState(true);
  const [enableNews, setEnableNews] = useState(true);
  const [enableGallery, setEnableGallery] = useState(true);
  const [enableTeachers, setEnableTeachers] = useState(true);
  const [enableWhatsAppChat, setEnableWhatsAppChat] = useState(true);

  // Launching Sequence Modal
  const [isLaunching, setIsLaunching] = useState(false);
  const [launchProgress, setLaunchProgress] = useState(0);
  const [launchStepText, setLaunchStepText] = useState('Menyiapkan server & database...');

  // Subdomain recommendations based on School Name
  const generateSubdomainSuggestions = () => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    const shortSlug = slug.replace(/^(smk|sma|smp|sd)-/, '');

    return [
      shortSlug || 'sekolah',
      `${shortSlug}-official`,
      `smk-${shortSlug}`,
      `${shortSlug}-jakarta`,
    ].slice(0, 4);
  };

  const handleSubdomainChange = (val: string) => {
    const cleaned = val.toLowerCase().replace(/[^a-z0-9-]/g, '');
    setSubdomain(cleaned);
    setIsCheckingSubdomain(true);
    setTimeout(() => {
      setIsCheckingSubdomain(false);
      setIsSubdomainAvailable(cleaned.length >= 3);
    }, 250);
  };

  const handleColorPresetChange = (index: number) => {
    setSelectedColorPreset(index);
    setPrimaryColor(COLOR_PRESETS[index].primary);
    setAccentColor(COLOR_PRESETS[index].accent);
  };

  // Safe Template Source
  const templatesList = (allTemplates && allTemplates.length > 0) ? allTemplates : MOCK_TEMPLATES;

  // Filter templates
  const filteredTemplates = templatesList.filter((tpl) => {
    const matchCategory =
      templateCategoryFilter === 'Semua' ||
      tpl.category?.toLowerCase() === templateCategoryFilter.toLowerCase() ||
      (templateCategoryFilter === 'Vokasi' && tpl.category === 'Vocational');
    const matchSearch =
      (tpl.name || '').toLowerCase().includes(templateSearch.toLowerCase()) ||
      (tpl.description || '').toLowerCase().includes(templateSearch.toLowerCase());
    return matchCategory && matchSearch;
  });

  const selectedTemplate = templatesList.find((t) => t.id === selectedTemplateId) || templatesList[0] || {
    id: 'tpl-modern-school',
    name: 'Modern Futuristic School',
    category: 'Modern',
    description: 'Desain bersih berteknologi tinggi dengan fokus visual multimedia dan interaktif.',
    thumbnail: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&auto=format&fit=crop&q=80',
    features: ['PPDB Online', 'Berita & Artikel', 'Galeri Sekolah', 'Tenaga Pendidik'],
    colorPreview: ['#0284c7', '#0369a1', '#f59e0b'],
    userCount: 120,
    defaultSections: [],
  };

  const handleLaunch = () => {
    setIsLaunching(true);
    setLaunchProgress(15);
    setLaunchStepText('Menginisialisasi basis data sekolah & tenant...');

    setTimeout(() => {
      setLaunchProgress(45);
      setLaunchStepText('Menerapkan template desain & palet warna brand...');
    }, 600);

    setTimeout(() => {
      setLaunchProgress(75);
      setLaunchStepText('Mengonfigurasi subdomain DNS & menerbitkan sertifikat SSL HTTPS...');
    }, 1200);

    setTimeout(() => {
      setLaunchProgress(100);
      setLaunchStepText('Website siap! Mengalihkan ke Visual Editor...');
    }, 1800);

    setTimeout(() => {
      // Save all context
      setCurrentSchool({
        ...currentSchool,
        name,
        principalName,
        personInCharge: pic,
        email,
        phone,
        whatsapp,
        instagram,
        youtube,
        logo: selectedLogo,
        description: motto,
        address,
        city,
        npsn,
        accreditation,
        status: 'active',
      });

      const fullDomain = `${subdomain}${domainSuffix}`;

      setWebsite({
        ...website,
        schoolName: name,
        subdomain,
        fullDomain,
        templateId: selectedTemplate.id,
        templateName: selectedTemplate.name,
        status: 'published',
        theme: {
          ...website.theme,
          primaryColor,
          accentColor,
          fontFamily,
        },
        seo: {
          ...website.seo,
          title: `${name} - Official School Website`,
          description: motto,
        },
      });

      addToast({
        type: 'success',
        title: '🎉 Website Sekolah Berhasil Diluncurkan!',
        message: `Website "${name}" telah aktif di https://${fullDomain}`,
      });

      setIsLaunching(false);
      navigate(`/editor/${website.id}`);
    }, 2200);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans py-8 px-4 sm:px-6 relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-sky-500/10 via-indigo-500/5 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto w-full space-y-6 relative z-10">
        {/* Top Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-400 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Wizard Setup Website Sekolah Multi-Tenant</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
            Bangun & Luncurkan Website Sekolah
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
            Konfigurasi profil sekolah, pilih template desain modern, tentukan subdomain instan, dan terbitkan website resmi dalam hitungan detik.
          </p>
        </div>

        {/* 4-Step Progress Indicator */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {[
            { step: 1, title: '1. Informasi Sekolah', subtitle: 'Profil, NPSN & Kontak', icon: Building2 },
            { step: 2, title: '2. Pilih Template', subtitle: 'Layout & Fitur Desain', icon: Layout },
            { step: 3, title: '3. Pilih Subdomain', subtitle: 'Alamat Domain & SSL', icon: Globe },
            { step: 4, title: '4. Identitas & Luncurkan', subtitle: 'Warna Brand & Publish', icon: Palette },
          ].map((s) => {
            const isCompleted = currentStep > s.step;
            const isCurrent = currentStep === s.step;
            const Icon = s.icon;

            return (
              <button
                key={s.step}
                type="button"
                onClick={() => {
                  if (s.step < currentStep) setCurrentStep(s.step);
                }}
                className={`p-3.5 rounded-2xl border transition-all text-left flex flex-col justify-between gap-2.5 ${
                  isCurrent
                    ? 'bg-slate-900 border-sky-500 shadow-lg shadow-sky-500/15 ring-1 ring-sky-500/50 text-white'
                    : isCompleted
                    ? 'bg-slate-900/60 border-emerald-500/40 text-emerald-400 hover:border-emerald-500/70 cursor-pointer'
                    : 'bg-slate-900/30 border-slate-800/80 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-sky-500 text-white shadow-md shadow-sky-500/40'
                        : isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.step}
                  </span>
                  <Icon className={`w-4 h-4 ${isCurrent ? 'text-sky-400' : isCompleted ? 'text-emerald-400' : 'text-slate-600'}`} />
                </div>
                <div>
                  <h4 className="font-bold text-xs sm:text-sm truncate text-slate-100">{s.title}</h4>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{s.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Step Card Container */}
        <div className="bg-slate-900/90 border border-slate-800/90 rounded-3xl p-5 sm:p-8 shadow-2xl backdrop-blur-xl">
          {/* ================= STEP 1: INFORMASI SEKOLAH ================= */}
          {currentStep === 1 && (
            <div className="space-y-6 text-xs animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-sky-400" />
                    Langkah 1: Identitas & Profil Resmi Sekolah
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Data profil ini akan otomatis ditampilkan pada banner header, footer, dan modul profil website.
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 text-[11px] font-semibold border border-slate-700 w-fit">
                  Wajib Diisi
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column: Form Details */}
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">
                      Nama Resmi Sekolah <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Contoh: SMK Sobat Teknologi Jakarta"
                      className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-sky-500/30 text-xs font-semibold"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Jenjang Sekolah</label>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      >
                        <option value="smk">SMK (Vokasi / Kejuruan)</option>
                        <option value="sma">SMA (Sains / Humaniora)</option>
                        <option value="smp">SMP (Menengah Pertama)</option>
                        <option value="sd">SD / Madrasah Ibtidaiyah</option>
                        <option value="pesantren">Pesantren & Islamic Boarding</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Status Lembaga</label>
                      <select
                        value={schoolType}
                        onChange={(e) => setSchoolType(e.target.value as any)}
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      >
                        <option value="Negeri">Negeri (Pemerintah)</option>
                        <option value="Swasta">Swasta (Yayasan)</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Akreditasi</label>
                      <select
                        value={accreditation}
                        onChange={(e) => setAccreditation(e.target.value)}
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs font-medium"
                      >
                        <option value="A (Unggul)">A (Unggul)</option>
                        <option value="B (Baik Sekali)">B (Baik Sekali)</option>
                        <option value="C (Baik)">C (Baik)</option>
                        <option value="Belum Terakreditasi">Belum Terakreditasi</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">
                        NPSN (Nomor Pokok Sekolah Nasional)
                      </label>
                      <input
                        type="text"
                        value={npsn}
                        onChange={(e) => setNpsn(e.target.value)}
                        placeholder="Contoh: 20109988"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Kota & Provinsi</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Contoh: Kota Bandung, Jawa Barat"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">Alamat Lengkap Kampus / Gedung</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Contoh: Jl. Merdeka Belajar No. 45, Kebayoran Baru"
                      className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Nama Kepala Sekolah / Pimpinan</label>
                      <input
                        type="text"
                        value={principalName}
                        onChange={(e) => setPrincipalName(e.target.value)}
                        placeholder="Nama lengkap & gelar"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Penanggung Jawab Web / Humas</label>
                      <input
                        type="text"
                        value={pic}
                        onChange={(e) => setPic(e.target.value)}
                        placeholder="Nama staf IT / Humas"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Email Resmi</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@sekolah.sch.id"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">No. Telepon Kantor</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="021-xxxxxxxx"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">WhatsApp PPDB / Humas</label>
                      <input
                        type="text"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-300 block mb-1">Motto / Slogan Sekolah</label>
                    <input
                      type="text"
                      value={motto}
                      onChange={(e) => setMotto(e.target.value)}
                      placeholder="Motto singkat sekolah yang menginspirasi..."
                      className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                    />
                  </div>
                </div>

                {/* Right Column: Logo Selector & Preview Card */}
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <label className="font-bold text-slate-200 block text-xs">
                      Logo Resmi Sekolah
                    </label>
                    <div className="flex items-center gap-3">
                      <img
                        src={selectedLogo}
                        alt="Preview Logo"
                        className="w-14 h-14 rounded-xl object-cover bg-slate-800 border border-slate-700 p-1"
                      />
                      <div className="text-[11px] text-slate-400">
                        <span className="font-semibold text-slate-200 block">Format PNG / SVG</span>
                        Rekomendasi rasio 1:1 transparan
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-800">
                      <span className="text-[11px] text-slate-400 font-medium block">Pilih Preset Logo Cepat:</span>
                      <div className="grid grid-cols-5 gap-1.5">
                        {LOGO_PRESETS.map((lp) => (
                          <button
                            key={lp.id}
                            type="button"
                            onClick={() => setSelectedLogo(lp.url)}
                            className={`p-1 rounded-lg border transition-all ${
                              selectedLogo === lp.url
                                ? 'border-sky-500 bg-sky-500/20 ring-1 ring-sky-500'
                                : 'border-slate-800 hover:border-slate-700 bg-slate-900'
                            }`}
                          >
                            <img src={lp.url} alt={lp.label} className="w-full h-8 object-cover rounded" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Preview Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-sky-500/20 space-y-2.5">
                    <div className="flex items-center gap-2 text-sky-400 font-bold text-[11px]">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Preview Live Card</span>
                    </div>
                    <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <img src={selectedLogo} className="w-7 h-7 rounded-md object-cover" />
                        <div className="overflow-hidden">
                          <h5 className="font-bold text-white text-xs truncate">{name || 'Nama Sekolah'}</h5>
                          <p className="text-[10px] text-sky-400 font-mono">NPSN: {npsn || '-'}</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300 italic line-clamp-2">
                        "{motto || 'Motto sekolah'}"
                      </p>
                      <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400">
                        <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          Akreditasi {accreditation}
                        </span>
                        <span className="truncate">{city}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 2: PILIH TEMPLATE ================= */}
          {currentStep === 2 && (
            <div className="space-y-6 text-xs animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Layout className="w-5 h-5 text-sky-400" />
                    Langkah 2: Pilih Desain Template Sekolah
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Semua template sudah dilengkapi modul PPDB Online, Berita, Jurusan, Guru, Galeri, dan Responsif Mobile.
                  </p>
                </div>

                {/* Search & Counter */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Cari template..."
                    value={templateSearch}
                    onChange={(e) => setTemplateSearch(e.target.value)}
                    className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs placeholder:text-slate-500 w-40 sm:w-48"
                  />
                  <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-sky-400 text-[11px] font-mono font-bold">
                    {filteredTemplates.length} Desain
                  </span>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {['Semua', 'Modern', 'Academic', 'Creative', 'Vokasi', 'Minimal'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTemplateCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-xl font-semibold text-xs whitespace-nowrap transition-all ${
                      templateCategoryFilter === cat
                        ? 'bg-sky-600 text-white shadow-sm shadow-sky-600/30'
                        : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Template Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map((tpl) => {
                  const isSelected = selectedTemplateId === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`group relative rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                        isSelected
                          ? 'bg-slate-900 border-sky-500 shadow-xl shadow-sky-500/20 ring-1 ring-sky-500'
                          : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {/* Image Thumbnail with Overlay Preview Button */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                        <img
                          src={tpl.thumbnail}
                          alt={tpl.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80" />

                        {/* Top Category Badge */}
                        <div className="absolute top-2.5 left-2.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-slate-900/90 text-sky-400 border border-slate-700/80 backdrop-blur-xs">
                            {tpl.category}
                          </span>
                        </div>

                        {/* Live Preview Button */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewTemplateModal(tpl);
                          }}
                          className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-900/90 hover:bg-sky-600 text-white text-[10px] font-bold flex items-center gap-1 border border-slate-700/80 backdrop-blur-xs transition-colors"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Preview</span>
                        </button>

                        {/* Color Palette Preview Dots */}
                        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1">
                          {tpl.colorPreview.map((c, i) => (
                            <span
                              key={i}
                              className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-xs"
                              style={{ backgroundColor: c }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Content Info */}
                      <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-sm text-white group-hover:text-sky-300 transition-colors">
                              {tpl.name}
                            </h4>
                            <span className="text-[10px] text-slate-500 font-medium">
                              {tpl.userCount} Sekolah Memakai
                            </span>
                          </div>
                          <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-2 mt-1">
                            {tpl.description}
                          </p>
                        </div>

                        {/* Features Tags */}
                        <div className="space-y-2 pt-2 border-t border-slate-800">
                          <div className="flex flex-wrap gap-1">
                            {tpl.features.slice(0, 3).map((feat, idx) => (
                              <span
                                key={idx}
                                className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 text-[9.5px] border border-slate-800"
                              >
                                ✓ {feat}
                              </span>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[10px] text-slate-400 font-mono">
                              8 Modul Standar
                            </span>
                            <div
                              className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                                isSelected
                                  ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/50'
                                  : 'border border-slate-700 bg-slate-900'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3" />}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= STEP 3: PILIH SUBDOMAIN ================= */}
          {currentStep === 3 && (
            <div className="space-y-6 text-xs animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-sky-400" />
                    Langkah 3: Tentukan Alamat Subdomain Sekolah
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Website sekolah akan langsung dapat diakses publik melalui subdomain instan berkecepatan tinggi dengan sertifikat SSL gratis.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-full border border-emerald-500/30 text-[11px] font-semibold w-fit">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Wildcard SSL TLS 1.3 Aktif</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Form: Subdomain input & Suggestions */}
                <div className="lg:col-span-2 space-y-5">
                  <div className="space-y-2">
                    <label className="font-bold text-slate-200 block text-xs">
                      Pilih Prefix Subdomain
                    </label>
                    <div className="flex items-center rounded-2xl border border-slate-700 bg-slate-950 overflow-hidden focus-within:ring-2 focus-within:ring-sky-500/30 focus-within:border-sky-500 transition-all p-1">
                      <span className="pl-3 pr-1 text-slate-500 font-mono text-xs select-none">
                        https://
                      </span>
                      <input
                        type="text"
                        value={subdomain}
                        onChange={(e) => handleSubdomainChange(e.target.value)}
                        placeholder="nama-sekolah"
                        className="py-2.5 px-2 bg-transparent text-white font-bold font-mono text-sm flex-1 outline-none"
                      />
                      <select
                        value={domainSuffix}
                        onChange={(e) => setDomainSuffix(e.target.value)}
                        className="px-3 py-2 bg-slate-900 border-l border-slate-800 text-sky-400 font-semibold font-mono text-xs rounded-xl outline-none cursor-pointer"
                      >
                        <option value=".smktelkom.com">.smktelkom.com</option>
                        <option value=".sch.id">.sch.id (Custom)</option>
                        <option value=".sekolahku.id">.sekolahku.id</option>
                        <option value=".madrasah.id">.madrasah.id</option>
                      </select>
                    </div>

                    {/* Subdomain Verification Feedback */}
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        {isCheckingSubdomain ? (
                          <span className="text-slate-400 text-[11px] flex items-center gap-1.5">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-400" />
                            Memeriksa ketersediaan alamat di server DNS...
                          </span>
                        ) : isSubdomainAvailable ? (
                          <span className="text-emerald-400 text-[11px] font-bold flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            Subdomain <strong>{subdomain}{domainSuffix}</strong> tersedia & siap digunakan!
                          </span>
                        ) : (
                          <span className="text-rose-400 text-[11px] font-semibold">
                            Subdomain minimal 3 karakter tanpa spasi.
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Latency: 14ms (JKT-Edge)
                      </span>
                    </div>
                  </div>

                  {/* Subdomain Suggestions */}
                  <div className="space-y-2 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                    <span className="font-semibold text-slate-300 text-xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Rekomendasi Berdasarkan Profil Sekolah:
                    </span>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {generateSubdomainSuggestions().map((sug, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleSubdomainChange(sug)}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-300 font-mono text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <span>{sug}{domainSuffix}</span>
                          <Check className="w-3 h-3 opacity-60" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* DNS Record Simulation */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                        <Server className="w-4 h-4 text-indigo-400" />
                        Status DNS Routing & CNAME Target
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
                        DNS PROV-OK
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-[11px] text-left text-slate-300 font-mono">
                        <thead className="text-[10px] text-slate-500 uppercase border-b border-slate-800">
                          <tr>
                            <th className="py-1">Type</th>
                            <th className="py-1">Host</th>
                            <th className="py-1">Target / Value</th>
                            <th className="py-1">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-900">
                          <tr>
                            <td className="py-1.5 text-sky-400 font-bold">CNAME</td>
                            <td className="py-1.5">{subdomain}</td>
                            <td className="py-1.5 text-slate-400">cname.smktelkom.com</td>
                            <td className="py-1.5 text-emerald-400 font-semibold">Terkoneksi</td>
                          </tr>
                          <tr>
                            <td className="py-1.5 text-amber-400 font-bold">A Record</td>
                            <td className="py-1.5">@</td>
                            <td className="py-1.5 text-slate-400">103.148.12.89 (Anycast)</td>
                            <td className="py-1.5 text-emerald-400 font-semibold">Auto-Route</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Right: Security & Specs Card */}
                <div className="space-y-4">
                  <div className="p-5 rounded-2xl bg-gradient-to-b from-sky-950/40 to-slate-950 border border-sky-500/20 space-y-3.5">
                    <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                      <Lock className="w-4 h-4" />
                      <span>Keamanan & Infrastruktur Cloud</span>
                    </div>

                    <ul className="space-y-2.5 text-[11px] text-slate-300">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          <strong>Sertifikat SSL Let's Encrypt</strong> otomatis terpasang dengan pembaruan berkala gratis.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          <strong>Cloudflare Edge CDN</strong> di Indonesia untuk waktu muat halaman di bawah 0.5 detik.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          <strong>Perlindungan Anti-DDoS Layer 7</strong> untuk mengamankan data sekolah & ujian online.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          Dapat dihubungkan dengan <strong>Domain Kustom .sch.id</strong> kapan saja melalui pengaturan.
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Summary Box */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-[10px] text-slate-500 font-medium">Domain Aktif Anda Nanti:</span>
                    <p className="font-mono font-bold text-sky-400 text-xs truncate">
                      https://{subdomain}{domainSuffix}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 4: IDENTITAS, BRAND & LUNCURKAN ================= */}
          {currentStep === 4 && (
            <div className="space-y-6 text-xs animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Palette className="w-5 h-5 text-sky-400" />
                    Langkah 4: Konfigurasi Identitas Brand & Luncurkan
                  </h3>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Sesuaikan warna tema, tipografi, dan modul aktif sebelum mempublikasikan website sekolah ke publik.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Siap Terbit 100%</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Options (7 cols) */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Theme Color Palette */}
                  <div className="space-y-2.5">
                    <label className="font-bold text-slate-200 block text-xs">
                      Pilihan Palet Warna Tema Sekolah
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {COLOR_PRESETS.map((cp, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleColorPresetChange(idx)}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all ${
                            selectedColorPreset === idx
                              ? 'bg-slate-900 border-sky-500 ring-1 ring-sky-500 text-white'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-300'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full shrink-0 shadow-xs border border-white/20"
                            style={{ backgroundColor: cp.primary }}
                          />
                          <div className="overflow-hidden">
                            <span className="font-bold text-[11px] block truncate">{cp.name}</span>
                            <span className="font-mono text-[9px] text-slate-500">{cp.primary}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom Color Pickers */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">
                        Warna Primer (Navbar & Tombol)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 cursor-pointer p-0.5"
                        />
                        <input
                          type="text"
                          value={primaryColor}
                          onChange={(e) => setPrimaryColor(e.target.value)}
                          className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">
                        Warna Aksen (Badge & Sorotan)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={accentColor}
                          onChange={(e) => setAccentColor(e.target.value)}
                          className="w-9 h-9 rounded-lg border border-slate-700 bg-slate-900 cursor-pointer p-0.5"
                        />
                        <input
                          type="text"
                          value={accentColor}
                          onChange={(e) => setAccentColor(e.target.value)}
                          className="w-full p-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Typography Font Pairing */}
                  <div className="space-y-2">
                    <label className="font-bold text-slate-200 block text-xs">
                      Gaya Tipografi Font
                    </label>
                    <select
                      value={fontFamily}
                      onChange={(e) => setFontFamily(e.target.value)}
                      className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                    >
                      {FONT_PRESETS.map((fp) => (
                        <option key={fp.id} value={fp.family}>
                          {fp.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Social Media Links */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Instagram Resmi</label>
                      <input
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder="@username_sekolah"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-300 block mb-1">Kanal YouTube</label>
                      <input
                        type="text"
                        value={youtube}
                        onChange={(e) => setYoutube(e.target.value)}
                        placeholder="Nama Channel YouTube"
                        className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs"
                      />
                    </div>
                  </div>

                  {/* Feature Toggles */}
                  <div className="space-y-2 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                    <span className="font-bold text-slate-200 text-xs block">
                      Fitur Interaktif Bawaan Website
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {[
                        { label: 'Formulir PPDB Online 2026', state: enablePpdb, setter: setEnablePpdb },
                        { label: 'Portal Berita & Pengumuman', state: enableNews, setter: setEnableNews },
                        { label: 'Galeri Foto & Video Kegiatan', state: enableGallery, setter: setEnableGallery },
                        { label: 'Daftar Guru & Staf Pengajar', state: enableTeachers, setter: setEnableTeachers },
                        { label: 'Tombol Floating WhatsApp PPDB', state: enableWhatsAppChat, setter: setEnableWhatsAppChat },
                      ].map((item, idx) => (
                        <label
                          key={idx}
                          className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 cursor-pointer hover:bg-slate-900"
                        >
                          <input
                            type="checkbox"
                            checked={item.state}
                            onChange={(e) => item.setter(e.target.checked)}
                            className="rounded text-sky-600 focus:ring-sky-500 bg-slate-800 border-slate-700 w-3.5 h-3.5"
                          />
                          <span className="text-slate-300 text-[11px]">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Interactive Mockup (5 cols) */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="space-y-2">
                    <span className="font-bold text-slate-200 text-xs flex items-center justify-between">
                      <span>Live Preview Tampilan Website</span>
                      <span className="text-[10px] text-sky-400 font-mono">Real-time Mockup</span>
                    </span>

                    {/* Mini Browser Frame */}
                    <div className="rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">
                      {/* Browser Top Bar */}
                      <div className="px-3 py-2 bg-slate-950 border-b border-slate-800 flex items-center gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                        </div>
                        <div className="flex-1 bg-slate-900 rounded-lg px-2.5 py-1 text-[10px] font-mono text-slate-400 text-center truncate border border-slate-800">
                          https://{subdomain}{domainSuffix}
                        </div>
                      </div>

                      {/* Mockup Header Navigation */}
                      <div
                        className="px-4 py-3 flex items-center justify-between text-white border-b"
                        style={{ backgroundColor: primaryColor }}
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={selectedLogo}
                            alt="Logo"
                            className="w-6 h-6 rounded-md object-cover bg-white/10 p-0.5"
                          />
                          <span className="font-bold text-xs tracking-tight truncate max-w-[140px]">
                            {name || 'Nama Sekolah'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[9px] opacity-90">
                          <span>Beranda</span>
                          <span>Jurusan</span>
                          <span>PPDB</span>
                        </div>
                      </div>

                      {/* Mockup Hero Body */}
                      <div className="p-5 bg-slate-950 space-y-3 text-center">
                        <span
                          className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold"
                          style={{ backgroundColor: `${accentColor}25`, color: accentColor }}
                        >
                          ✨ PPDB 2026/2027 Telah Dibuka
                        </span>

                        <h4 className="font-black text-sm text-white leading-snug">
                          {name || 'Nama Sekolah'}
                        </h4>

                        <p className="text-[10px] text-slate-400 line-clamp-2 px-2">
                          "{motto || 'Membangun generasi unggul dan berakhlak mulia'}"
                        </p>

                        <div className="flex items-center justify-center gap-2 pt-1">
                          <span
                            className="px-3 py-1.5 rounded-lg text-white font-bold text-[10px] shadow-sm"
                            style={{ backgroundColor: primaryColor }}
                          >
                            Daftar PPDB
                          </span>
                          <span className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 font-semibold text-[10px] border border-slate-700">
                            Profil Sekolah
                          </span>
                        </div>

                        {/* Mock Stats */}
                        <div className="grid grid-cols-3 gap-1.5 pt-3 border-t border-slate-900 text-center">
                          <div className="p-1.5 bg-slate-900/60 rounded-lg">
                            <span className="font-bold text-sky-400 text-xs block">98.4%</span>
                            <span className="text-[8px] text-slate-500">Lulus Kerja</span>
                          </div>
                          <div className="p-1.5 bg-slate-900/60 rounded-lg">
                            <span className="font-bold text-amber-400 text-xs block">A</span>
                            <span className="text-[8px] text-slate-500">Akreditasi</span>
                          </div>
                          <div className="p-1.5 bg-slate-900/60 rounded-lg">
                            <span className="font-bold text-emerald-400 text-xs block">45+</span>
                            <span className="text-[8px] text-slate-500">Mitra Industri</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Summary Launch Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 to-teal-950/40 border border-emerald-500/30 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Template Dipilih:</span>
                      <span className="font-bold text-white">{selectedTemplate.name}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Subdomain:</span>
                      <span className="font-mono font-bold text-emerald-400">{subdomain}{domainSuffix}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Keamanan:</span>
                      <span className="text-slate-200">Wildcard TLS 1.3 HTTPS</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Navigation Actions Footer */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-800 mt-8">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep - 1)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 border border-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>
            ) : (
              <div />
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep + 1)}
                className="px-6 py-2.5 bg-sky-600 hover:bg-sky-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-sky-600/30 transition-all flex items-center gap-2"
              >
                <span>Langkah Selanjutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLaunch}
                className="px-7 py-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-600 hover:from-emerald-600 hover:to-sky-700 text-white rounded-xl text-xs sm:text-sm font-black shadow-xl shadow-emerald-500/20 hover:shadow-2xl transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 animate-spin" />
                <span>Luncurkan Website & Buka Visual Editor</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ================= MODAL PREVIEW TEMPLATE ================= */}
      {previewTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl h-[88vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold">
                  <Layout className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    {previewTemplateModal.name}
                    <span className="px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold bg-slate-800 text-sky-400 border border-slate-700">
                      {previewTemplateModal.category}
                    </span>
                  </h3>
                  <p className="text-slate-400 text-xs">{previewTemplateModal.description}</p>
                </div>
              </div>

              {/* Device View Switcher */}
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('desktop')}
                    className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                      previewDevice === 'desktop' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('tablet')}
                    className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                      previewDevice === 'tablet' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span>Tablet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice('mobile')}
                    className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                      previewDevice === 'mobile' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewTemplateModal(null)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Mock Website Layout Canvas */}
            <div className="flex-1 bg-slate-950 p-4 sm:p-6 overflow-y-auto flex items-start justify-center">
              <div
                className={`bg-white rounded-2xl shadow-2xl transition-all duration-300 overflow-hidden border border-slate-800 ${
                  previewDevice === 'desktop'
                    ? 'w-full max-w-4xl'
                    : previewDevice === 'tablet'
                    ? 'w-[640px]'
                    : 'w-[360px]'
                }`}
              >
                {/* Mock Live Site Content */}
                <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded bg-sky-600 flex items-center justify-center font-bold text-xs">
                      S
                    </div>
                    <span className="font-bold text-sm">{name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <span>Beranda</span>
                    <span>Profil</span>
                    <span>Jurusan</span>
                    <span className="px-3 py-1 rounded-full bg-sky-600 text-white font-bold text-[11px]">
                      PPDB Online
                    </span>
                  </div>
                </div>

                {/* Hero Section */}
                <div className="relative py-12 px-6 sm:px-10 bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950 text-white text-center space-y-4">
                  <span className="inline-block px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold border border-sky-500/30">
                    ✨ Template Preview: {previewTemplateModal.name}
                  </span>
                  <h1 className="text-xl sm:text-3xl font-black tracking-tight max-w-xl mx-auto">
                    Membangun Generasi Digital Berkeahlian Industri Masa Depan
                  </h1>
                  <p className="text-slate-300 text-xs max-w-md mx-auto">
                    {previewTemplateModal.description}
                  </p>
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <button className="px-4 py-2 bg-sky-600 text-white rounded-xl font-bold text-xs shadow-md">
                      Daftar PPDB 2026
                    </button>
                    <button className="px-4 py-2 bg-slate-800 text-slate-200 rounded-xl font-semibold text-xs border border-slate-700">
                      Jelajahi Jurusan
                    </button>
                  </div>
                </div>

                {/* Programs Showcase */}
                <div className="p-6 bg-slate-50 text-slate-900 space-y-4">
                  <div className="text-center space-y-1">
                    <h3 className="font-extrabold text-base">Program Keahlian Unggulan</h3>
                    <p className="text-xs text-slate-500">Diselaraskan dengan standar industri global</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {['Rekayasa Perangkat Lunak', 'Teknik Jaringan & Siber', 'Desain Komunikasi Visual'].map(
                      (prog, idx) => (
                        <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs space-y-1.5">
                          <span className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xs">
                            {idx + 1}
                          </span>
                          <h4 className="font-bold text-xs text-slate-800">{prog}</h4>
                          <p className="text-[10px] text-slate-500">
                            Kurikulum industri, sertifikasi internasional & magang terpadu.
                          </p>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Fitur bawaan: {previewTemplateModal.features.join(', ')}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewTemplateModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Tutup Preview
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTemplateId(previewTemplateModal.id);
                    setPreviewTemplateModal(null);
                    addToast({
                      type: 'success',
                      title: 'Template Dipilih',
                      message: `Template "${previewTemplateModal.name}" siap digunakan.`,
                    });
                  }}
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold shadow-md flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Pilih Template Ini</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= LAUNCHING SEQUENCE MODAL ================= */}
      {isLaunching && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-sky-500 to-emerald-500 text-white flex items-center justify-center mx-auto shadow-xl shadow-sky-500/30 animate-pulse">
              <Sparkles className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-white">Menerbitkan Website Sekolah...</h3>
              <p className="text-xs text-slate-400 font-mono">{launchStepText}</p>
            </div>

            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="bg-gradient-to-r from-sky-500 via-teal-400 to-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${launchProgress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                <span>https://{subdomain}{domainSuffix}</span>
                <span>{launchProgress}% Selesai</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
