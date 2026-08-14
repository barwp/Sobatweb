import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Globe,
  ArrowLeft,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  Sparkles,
  ExternalLink,
  Code,
  Award,
  Users,
  Building,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Menu,
  X,
} from 'lucide-react';
import { SectionItem } from '../../types';

export const PublicSchoolSite: React.FC = () => {
  const { website, navigate } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedGalleryImage, setSelectedGalleryImage] = useState<string | null>(null);

  const getBgClass = (bgStyle: SectionItem['settings']['bgStyle']) => {
    switch (bgStyle) {
      case 'muted':
        return 'bg-slate-50 text-slate-900';
      case 'brand':
        return 'bg-sky-600 text-white';
      case 'dark':
        return 'bg-slate-900 text-white';
      case 'gradient':
        return 'bg-gradient-to-r from-sky-600 to-indigo-700 text-white';
      case 'white':
      default:
        return 'bg-white text-slate-900';
    }
  };

  const getPaddingClass = (paddingY: SectionItem['settings']['paddingY']) => {
    switch (paddingY) {
      case 'sm':
        return 'py-10 px-4 sm:px-8';
      case 'lg':
        return 'py-24 px-4 sm:px-12';
      case 'md':
      default:
        return 'py-16 px-4 sm:px-10';
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800 antialiased selection:bg-sky-500 selection:text-white">
      {/* Sticky Top simulation bar */}
      <div className="bg-slate-950 text-slate-300 text-xs px-4 py-2 flex items-center justify-between border-b border-slate-800 z-50 sticky top-0">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-white font-semibold">https://{website.fullDomain}</span>
          <span className="hidden sm:inline-block text-slate-500">•</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
            <ShieldCheck className="w-3 h-3" /> Live Public View
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/editor/${website.id}`)}
            className="px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded-md font-medium text-xs transition-colors flex items-center gap-1"
          >
            <span>Edit Website Ini</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md font-medium text-xs transition-colors"
          >
            Dashboard
          </button>
        </div>
      </div>

      {/* Public School Header & Navigation */}
      <header className="sticky top-8.5 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 transition-all shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm">
              ST
            </div>
            <div>
              <h1 className="font-extrabold text-base sm:text-lg text-slate-900 leading-tight tracking-tight">
                {website.schoolName}
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                Pusat Keunggulan Vokasi & Teknologi
              </p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            {website.navigation.map((item) => (
              <a
                key={item.id}
                href={item.url}
                className="hover:text-sky-600 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-3">
            <a
              href="#contact"
              className="px-5 py-2.5 bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Daftar PPDB Online</span>
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
            {website.navigation.map((item) => (
              <a
                key={item.id}
                href={item.url}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-semibold text-slate-700 hover:text-sky-600 border-b border-slate-50"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2">
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 bg-sky-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                Daftar PPDB Online
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Website Sections Stack */}
      <main>
        {website.sections.map((section) => {
          const { type, content, settings } = section;
          const isBrandOrDark =
            settings.bgStyle === 'brand' ||
            settings.bgStyle === 'dark' ||
            settings.bgStyle === 'gradient';

          return (
            <section
              key={section.id}
              id={section.type}
              className={`${getBgClass(settings.bgStyle)} ${getPaddingClass(
                settings.paddingY
              )}`}
            >
              <div className="max-w-7xl mx-auto">
                {/* Hero Section */}
                {type === 'hero' && (
                  <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
                    <div className={`flex-1 ${settings.alignment === 'center' ? 'text-center' : 'text-left'}`}>
                      {settings.showBadge && (
                        <div
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold mb-4 ${
                            isBrandOrDark
                              ? 'bg-white/20 text-white border border-white/30'
                              : 'bg-sky-100 text-sky-800 border border-sky-200'
                          }`}
                        >
                          {content.badge || '✨ Penerimaan Peserta Didik Baru Telah Dibuka'}
                        </div>
                      )}

                      <h1
                        className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-5 ${
                          isBrandOrDark ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {section.title}
                      </h1>

                      {settings.showSubtitle && (
                        <p
                          className={`text-base sm:text-lg mb-8 leading-relaxed max-w-2xl ${
                            isBrandOrDark ? 'text-slate-200' : 'text-slate-600'
                          }`}
                        >
                          {section.subtitle}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3.5">
                        <a
                          href={content.primaryBtnUrl || '#contact'}
                          className="px-6 py-3.5 rounded-xl font-bold text-sm bg-sky-600 hover:bg-sky-700 text-white shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                        >
                          <span>{content.primaryBtnText || 'Daftar PPDB Online'}</span>
                          <ChevronRight className="w-4 h-4" />
                        </a>
                        <a
                          href={content.secondaryBtnUrl || '#programs'}
                          className={`px-6 py-3.5 rounded-xl font-semibold text-sm border transition-all ${
                            isBrandOrDark
                              ? 'border-white/40 text-white hover:bg-white/10'
                              : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {content.secondaryBtnText || 'Jelajahi Jurusan'}
                        </a>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-slate-200/50">
                        <div>
                          <span className={`block font-extrabold text-2xl sm:text-3xl ${isBrandOrDark ? 'text-white' : 'text-sky-600'}`}>
                            {content.stat1Number || '98.4%'}
                          </span>
                          <span className={`text-xs font-medium ${isBrandOrDark ? 'text-slate-300' : 'text-slate-500'}`}>
                            {content.stat1Label || 'Terserap Industri'}
                          </span>
                        </div>
                        <div>
                          <span className={`block font-extrabold text-2xl sm:text-3xl ${isBrandOrDark ? 'text-white' : 'text-sky-600'}`}>
                            {content.stat2Number || '42+'}
                          </span>
                          <span className={`text-xs font-medium ${isBrandOrDark ? 'text-slate-300' : 'text-slate-500'}`}>
                            {content.stat2Label || 'Mitra Global'}
                          </span>
                        </div>
                        <div>
                          <span className={`block font-extrabold text-2xl sm:text-3xl ${isBrandOrDark ? 'text-white' : 'text-sky-600'}`}>
                            {content.stat3Number || '1.250+'}
                          </span>
                          <span className={`text-xs font-medium ${isBrandOrDark ? 'text-slate-300' : 'text-slate-500'}`}>
                            {content.stat3Label || 'Siswa Aktif'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 w-full">
                      <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-16/10">
                        <img
                          src={content.heroImage || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80'}
                          alt="Campus"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* About Section */}
                {type === 'about' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-5">
                      <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200">
                        <img
                          src={content.principalImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'}
                          alt="Principal"
                          className="w-full h-80 object-cover object-top"
                        />
                      </div>
                      <div className="mt-3 text-center">
                        <h4 className="font-bold text-base text-slate-900">{content.principalName}</h4>
                        <p className="text-xs text-slate-500">{content.principalTitle}</p>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4 text-left">
                      {settings.showBadge && (
                        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-md bg-sky-100 text-sky-800">
                          {settings.badgeText || 'Profil Sekolah'}
                        </span>
                      )}
                      <h2 className="text-2xl sm:text-4xl font-bold text-slate-900">{section.title}</h2>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed italic border-l-4 border-sky-500 pl-4 py-1">
                        "{content.principalQuote}"
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                          <h5 className="font-bold text-sm text-sky-700 mb-1.5">Visi Utama</h5>
                          <p className="text-xs text-slate-600 leading-relaxed">{content.vision}</p>
                        </div>
                        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                          <h5 className="font-bold text-sm text-sky-700 mb-1.5">Akreditasi & Berdiri</h5>
                          <p className="text-xs text-slate-700 font-bold">{content.accreditationScore}</p>
                          <p className="text-xs text-slate-400 mt-1">{content.establishedYear}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Statistics */}
                {type === 'statistics' && (
                  <div className="text-center">
                    <h2 className="text-2xl sm:text-4xl font-extrabold mb-2">{section.title}</h2>
                    {settings.showSubtitle && <p className="text-sm sm:text-base opacity-90 mb-10 max-w-2xl mx-auto">{section.subtitle}</p>}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                      {(content.items || []).map((item: any, i: number) => (
                        <div key={i} className="p-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-center">
                          <span className="text-3xl sm:text-4xl font-black block mb-2">{item.value}</span>
                          <span className="text-sm font-semibold block">{item.label}</span>
                          <span className="text-xs opacity-75 mt-1 block">{item.change}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Programs */}
                {type === 'programs' && (
                  <div>
                    <div className="text-center max-w-2xl mx-auto mb-12">
                      {settings.showBadge && (
                        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                          {settings.badgeText || 'Program Keahlian'}
                        </span>
                      )}
                      <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">{section.title}</h2>
                      {settings.showSubtitle && <p className="text-sm sm:text-base text-slate-500 mt-2">{section.subtitle}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {(content.programs || []).map((prog: any, idx: number) => (
                        <div key={prog.id || idx} className="rounded-2xl border border-slate-200 overflow-hidden bg-white hover:shadow-xl transition-all duration-300 flex flex-col group">
                          <div className="h-44 bg-slate-100 relative overflow-hidden">
                            <img src={prog.image} alt={prog.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                            <span className="absolute top-3 right-3 px-2.5 py-1 bg-slate-900/80 backdrop-blur-xs text-white rounded-lg text-xs font-bold font-mono">
                              {prog.code}
                            </span>
                          </div>
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <h4 className="font-bold text-base text-slate-900 mb-2 group-hover:text-sky-600 transition-colors">{prog.name}</h4>
                              <p className="text-xs text-slate-500 leading-relaxed">{prog.description}</p>
                            </div>
                            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                              {(prog.tags || []).map((tag: string) => (
                                <span key={tag} className="text-[11px] font-medium px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Teachers */}
                {type === 'teachers' && (
                  <div>
                    <div className="text-center max-w-2xl mx-auto mb-12">
                      {settings.showBadge && (
                        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                          {settings.badgeText || 'Pendidik'}
                        </span>
                      )}
                      <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">{section.title}</h2>
                      {settings.showSubtitle && <p className="text-sm sm:text-base text-slate-500 mt-2">{section.subtitle}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      {(content.teachers || []).map((t: any, i: number) => (
                        <div key={i} className="p-6 rounded-2xl border border-slate-200 bg-white text-center hover:shadow-md transition-shadow">
                          <img src={t.image} alt={t.name} className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-sky-100 mb-4 shadow-xs" />
                          <h4 className="font-bold text-sm text-slate-900">{t.name}</h4>
                          <p className="text-xs text-sky-600 font-semibold mt-1">{t.role}</p>
                          <p className="text-xs text-slate-400 mt-1">{t.experience}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* News */}
                {type === 'news' && (
                  <div>
                    <div className="text-center max-w-2xl mx-auto mb-12">
                      {settings.showBadge && (
                        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                          {settings.badgeText || 'Berita'}
                        </span>
                      )}
                      <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">{section.title}</h2>
                      {settings.showSubtitle && <p className="text-sm sm:text-base text-slate-500 mt-2">{section.subtitle}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {(content.articles || []).map((art: any, i: number) => (
                        <div key={i} className="rounded-2xl border border-slate-200 overflow-hidden bg-white hover:shadow-xl transition-all duration-300 flex flex-col group">
                          <div className="h-48 overflow-hidden">
                            <img src={art.image} alt={art.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                          <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                                <span className="px-2.5 py-0.5 bg-sky-50 text-sky-700 font-semibold rounded-md text-[11px]">{art.category}</span>
                                <span>{art.date}</span>
                              </div>
                              <h4 className="font-bold text-base text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-2">{art.title}</h4>
                              <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">{art.excerpt}</p>
                            </div>
                            <span className="text-xs font-bold text-sky-600 mt-4 flex items-center gap-1">
                              Baca Berita Lengkap <ChevronRight className="w-4 h-4" />
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Gallery */}
                {type === 'gallery' && (
                  <div>
                    <div className="text-center max-w-2xl mx-auto mb-12">
                      {settings.showBadge && (
                        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                          {settings.badgeText || 'Galeri'}
                        </span>
                      )}
                      <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">{section.title}</h2>
                      {settings.showSubtitle && <p className="text-sm sm:text-base text-slate-500 mt-2">{section.subtitle}</p>}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {(content.images || []).map((img: any, i: number) => (
                        <div
                          key={i}
                          onClick={() => setSelectedGalleryImage(img.url)}
                          className="rounded-2xl overflow-hidden aspect-4/3 relative group cursor-pointer shadow-xs"
                        >
                          <img src={img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4 text-white">
                            <span className="text-xs font-medium truncate">{img.title}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Testimonials */}
                {type === 'testimonials' && (
                  <div>
                    <div className="text-center max-w-2xl mx-auto mb-12">
                      <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">{section.title}</h2>
                      {settings.showSubtitle && <p className="text-sm sm:text-base text-slate-500 mt-2">{section.subtitle}</p>}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {(content.testimonials || []).map((t: any, i: number) => (
                        <div key={i} className="p-6 sm:p-8 rounded-3xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
                          <p className="text-sm sm:text-base text-slate-700 italic leading-relaxed">
                            "{t.quote}"
                          </p>
                          <div className="flex items-center gap-3.5 mt-6 pt-4 border-t border-slate-100">
                            <img src={t.avatar} alt={t.name} className="w-12 h-12 rounded-full object-cover" />
                            <div>
                              <h5 className="font-bold text-sm text-slate-900">{t.name}</h5>
                              <p className="text-xs text-slate-500">{t.role}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CTA */}
                {type === 'cta' && (
                  <div className="text-center max-w-3xl mx-auto py-8">
                    <h2 className="text-3xl sm:text-5xl font-black mb-4 leading-tight">{section.title}</h2>
                    <p className="text-sm sm:text-lg opacity-90 mb-8 leading-relaxed max-w-2xl mx-auto">{section.subtitle}</p>

                    <div className="flex flex-wrap items-center justify-center gap-4">
                      <a
                        href={content.primaryBtnUrl || '#contact'}
                        className="px-8 py-4 rounded-xl bg-white text-sky-700 font-extrabold text-sm sm:text-base shadow-xl hover:shadow-2xl hover:bg-sky-50 transition-all"
                      >
                        {content.primaryBtnText || 'Daftar Sekarang Secara Online'}
                      </a>
                      <a
                        href={content.secondaryBtnUrl || 'https://wa.me/6281234567890'}
                        target="_blank"
                        rel="noreferrer"
                        className="px-8 py-4 rounded-xl border-2 border-white/50 text-white font-bold text-sm sm:text-base hover:bg-white/10 transition-all"
                      >
                        {content.secondaryBtnText || 'WhatsApp Helpdesk'}
                      </a>
                    </div>
                  </div>
                )}

                {/* Contact */}
                {type === 'contact' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center text-left">
                    <div className="lg:col-span-6 space-y-4">
                      {settings.showBadge && (
                        <span className="inline-block text-xs font-semibold px-3 py-1 rounded-md bg-sky-100 text-sky-800">
                          {settings.badgeText || 'Kontak'}
                        </span>
                      )}
                      <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">{section.title}</h2>
                      <p className="text-sm sm:text-base text-slate-500 leading-relaxed">{section.subtitle}</p>

                      <div className="space-y-3.5 pt-2">
                        <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <MapPin className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-sm text-slate-900 block font-bold">Alamat Kampus:</strong>
                            <span className="text-xs text-slate-600 leading-relaxed">{content.address}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <Phone className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-sm text-slate-900 block font-bold">Telepon & WhatsApp:</strong>
                            <span className="text-xs text-slate-600">{content.phone} • {content.whatsapp}</span>
                          </div>
                        </div>

                        <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                          <Clock className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                          <div>
                            <strong className="text-sm text-slate-900 block font-bold">Jam Layanan Pelayanan Terpadu:</strong>
                            <span className="text-xs text-slate-600">{content.operationalHours}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Form */}
                    <div className="lg:col-span-6 p-8 rounded-3xl border border-slate-200 bg-white shadow-lg space-y-4">
                      <h4 className="font-bold text-lg text-slate-900">Formulir Pertanyaan & Kunjungan</h4>
                      <p className="text-xs text-slate-500">Tinggalkan pesan Anda, staf humas kami akan merespons dalam 1x24 jam.</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 block mb-1">Nama Lengkap</label>
                          <input type="text" placeholder="Nama Anda" className="w-full p-2.5 border border-slate-200 rounded-xl text-xs" />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 block mb-1">No. WhatsApp</label>
                          <input type="text" placeholder="08xxxxxxxxxx" className="w-full p-2.5 border border-slate-200 rounded-xl text-xs" />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-slate-700 block mb-1">Email</label>
                        <input type="email" placeholder="email@domain.com" className="w-full p-2.5 border border-slate-200 rounded-xl text-xs" />
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-slate-700 block mb-1">Pesan / Pertanyaan</label>
                        <textarea rows={3} placeholder="Tuliskan pertanyaan seputar pendaftaran..." className="w-full p-2.5 border border-slate-200 rounded-xl text-xs resize-none" />
                      </div>

                      <button
                        onClick={() => alert('Pesan demo terkirim! Tim humas sekolah akan segera menghubungi Anda.')}
                        className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>Kirim Pesan Sekarang</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Footer */}
                {type === 'footer' && (
                  <div className="text-left space-y-6">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-800 pb-8">
                      <div>
                        <h3 className="font-extrabold text-xl text-white tracking-tight">{content.schoolName}</h3>
                        <p className="text-slate-400 text-xs sm:text-sm mt-1">{content.tagline}</p>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-slate-400 font-medium">
                        <span className="hover:text-white cursor-pointer">Instagram Official</span>
                        <span>•</span>
                        <span className="hover:text-white cursor-pointer">YouTube Channel</span>
                        <span>•</span>
                        <span className="hover:text-white cursor-pointer">Facebook Fanpage</span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{content.copyright}</span>
                      <span>Platform didukung oleh Edusite Multi-tenant Engine</span>
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </main>

      {/* Lightbox Modal for Gallery */}
      {selectedGalleryImage && (
        <div
          onClick={() => setSelectedGalleryImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
        >
          <img src={selectedGalleryImage} alt="Enlarged" className="max-w-4xl max-h-[85vh] rounded-2xl shadow-2xl object-contain" />
        </div>
      )}
    </div>
  );
};
