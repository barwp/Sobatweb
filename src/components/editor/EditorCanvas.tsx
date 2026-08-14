import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  Sliders,
  Plus,
  Edit2,
  Image as ImageIcon,
  ExternalLink,
  Code,
  Network,
  Palette,
  BarChart3,
  Users,
  Award,
  Building,
  TrendingUp,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { SectionItem } from '../../types';

export const EditorCanvas: React.FC = () => {
  const {
    website,
    deviceViewport,
    selectedElement,
    setSelectedElement,
    updateSection,
    removeSection,
    duplicateSection,
    moveSection,
    setIsAddSectionModalOpen,
    openMediaPicker,
    isPreviewMode,
  } = useApp();

  const [hoveredSectionId, setHoveredSectionId] = useState<string | null>(null);

  // Viewport width styling
  let viewportWidthClass = 'w-full max-w-6xl';
  if (deviceViewport === 'tablet') {
    viewportWidthClass = 'w-[768px] max-w-full';
  } else if (deviceViewport === 'mobile') {
    viewportWidthClass = 'w-[390px] max-w-full';
  }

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
        return 'py-8 px-4 sm:px-8';
      case 'lg':
        return 'py-20 px-4 sm:px-12';
      case 'md':
      default:
        return 'py-14 px-4 sm:px-10';
    }
  };

  // Render individual sections
  const renderSectionContent = (section: SectionItem, isCanvas: boolean = true) => {
    const { type, content, settings } = section;
    const isBrandOrDark = settings.bgStyle === 'brand' || settings.bgStyle === 'dark' || settings.bgStyle === 'gradient';

    switch (type) {
      case 'hero':
        return (
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            <div className={`flex-1 ${settings.alignment === 'center' ? 'text-center' : 'text-left'}`}>
              {settings.showBadge && (
                <div
                  onClick={(e) => {
                    if (isCanvas) {
                      e.stopPropagation();
                      setSelectedElement({ type: 'text', sectionId: section.id, elementKey: 'badge' });
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-4 cursor-pointer transition-all ${
                    isBrandOrDark
                      ? 'bg-white/20 text-white border border-white/30'
                      : 'bg-sky-100 text-sky-800 border border-sky-200 hover:ring-2 hover:ring-sky-400'
                  }`}
                >
                  {content.badge || '✨ Pendaftaran PPDB Telah Dibuka'}
                </div>
              )}

              <h1
                onClick={(e) => {
                  if (isCanvas) {
                    e.stopPropagation();
                    setSelectedElement({ type: 'text', sectionId: section.id });
                  }
                }}
                className={`text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-4 cursor-pointer rounded-lg p-1 transition-all ${
                  isBrandOrDark ? 'text-white' : 'text-slate-900'
                } ${
                  selectedElement?.sectionId === section.id && !selectedElement.elementKey
                    ? 'ring-2 ring-sky-500 bg-sky-50/10'
                    : 'hover:outline-dashed hover:outline-1 hover:outline-sky-400'
                }`}
                contentEditable={isCanvas}
                suppressContentEditableWarning
                onBlur={(e) => {
                  if (isCanvas) {
                    updateSection(section.id, { title: e.currentTarget.innerText });
                  }
                }}
              >
                {section.title}
              </h1>

              {settings.showSubtitle && (
                <p
                  onClick={(e) => {
                    if (isCanvas) {
                      e.stopPropagation();
                      setSelectedElement({ type: 'text', sectionId: section.id, elementKey: 'subtitle' });
                    }
                  }}
                  className={`text-sm sm:text-base mb-6 leading-relaxed cursor-pointer rounded-lg p-1 transition-all ${
                    isBrandOrDark ? 'text-slate-200' : 'text-slate-600'
                  } hover:outline-dashed hover:outline-1 hover:outline-sky-400`}
                  contentEditable={isCanvas}
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    if (isCanvas) {
                      updateSection(section.id, { subtitle: e.currentTarget.innerText });
                    }
                  }}
                >
                  {section.subtitle}
                </p>
              )}

              {/* Action Buttons */}
              <div className={`flex flex-wrap items-center gap-3 ${settings.alignment === 'center' ? 'justify-center' : 'justify-start'}`}>
                <button
                  onClick={(e) => {
                    if (isCanvas) {
                      e.stopPropagation();
                      setSelectedElement({ type: 'button', sectionId: section.id, elementKey: 'primaryBtnText' });
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm bg-sky-600 hover:bg-sky-700 text-white shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>{content.primaryBtnText || 'Daftar PPDB Online'}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    if (isCanvas) {
                      e.stopPropagation();
                      setSelectedElement({ type: 'button', sectionId: section.id, elementKey: 'secondaryBtnText' });
                    }
                  }}
                  className={`px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm border transition-all cursor-pointer ${
                    isBrandOrDark
                      ? 'border-white/40 text-white hover:bg-white/10'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {content.secondaryBtnText || 'Jelajahi Jurusan'}
                </button>
              </div>

              {/* Mini Stats Banner */}
              <div className="grid grid-cols-3 gap-3 mt-8 pt-6 border-t border-slate-200/40">
                <div>
                  <span className={`block font-bold text-lg sm:text-xl ${isBrandOrDark ? 'text-white' : 'text-sky-600'}`}>
                    {content.stat1Number || '98%'}
                  </span>
                  <span className={`text-[11px] ${isBrandOrDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    {content.stat1Label || 'Terserap Industri'}
                  </span>
                </div>
                <div>
                  <span className={`block font-bold text-lg sm:text-xl ${isBrandOrDark ? 'text-white' : 'text-sky-600'}`}>
                    {content.stat2Number || '42+'}
                  </span>
                  <span className={`text-[11px] ${isBrandOrDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    {content.stat2Label || 'Mitra Industri'}
                  </span>
                </div>
                <div>
                  <span className={`block font-bold text-lg sm:text-xl ${isBrandOrDark ? 'text-white' : 'text-sky-600'}`}>
                    {content.stat3Number || '1.250+'}
                  </span>
                  <span className={`text-[11px] ${isBrandOrDark ? 'text-slate-300' : 'text-slate-500'}`}>
                    {content.stat3Label || 'Siswa Aktif'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Hero Image with click to replace */}
            <div className="flex-1 w-full relative group/img">
              <div
                onClick={(e) => {
                  if (isCanvas) {
                    e.stopPropagation();
                    setSelectedElement({ type: 'image', sectionId: section.id, elementKey: 'heroImage' });
                  }
                }}
                className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white cursor-pointer group-hover/img:ring-4 group-hover/img:ring-sky-400 transition-all aspect-16/10"
              >
                <img
                  src={content.heroImage || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80'}
                  alt="Hero Campus"
                  className="w-full h-full object-cover"
                />
                {isCanvas && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white font-medium text-xs gap-2 backdrop-blur-2xs">
                    <ImageIcon className="w-4 h-4" />
                    <span>Klik untuk Ganti Foto</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 relative group/img">
              <div
                onClick={(e) => {
                  if (isCanvas) {
                    e.stopPropagation();
                    setSelectedElement({ type: 'image', sectionId: section.id, elementKey: 'principalImage' });
                  }
                }}
                className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 relative cursor-pointer"
              >
                <img
                  src={content.principalImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80'}
                  alt="Principal"
                  className="w-full h-72 object-cover object-top"
                />
                {isCanvas && (
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white font-medium text-xs gap-2">
                    <ImageIcon className="w-4 h-4" />
                    <span>Ganti Foto Pimpinan</span>
                  </div>
                )}
              </div>

              <div className="mt-3 text-center">
                <h4 className="font-bold text-sm text-slate-900">{content.principalName}</h4>
                <p className="text-xs text-slate-500">{content.principalTitle}</p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4 text-left">
              {settings.showBadge && (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-100 text-sky-800">
                  {settings.badgeText || 'Profil Sekolah'}
                </span>
              )}

              <h2
                onClick={(e) => {
                  if (isCanvas) {
                    e.stopPropagation();
                    setSelectedElement({ type: 'text', sectionId: section.id });
                  }
                }}
                className="text-xl sm:text-3xl font-bold text-slate-900 cursor-pointer hover:outline-dashed hover:outline-1 hover:outline-sky-400 p-1 rounded"
              >
                {section.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic border-l-4 border-sky-500 pl-3">
                "{content.principalQuote}"
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <h5 className="font-bold text-xs text-sky-700 mb-1">Visi Utama</h5>
                  <p className="text-[11px] text-slate-600">{content.vision}</p>
                </div>
                <div className="p-3 bg-white rounded-xl border border-slate-200">
                  <h5 className="font-bold text-xs text-sky-700 mb-1">Akreditasi & Legalitas</h5>
                  <p className="text-[11px] text-slate-600 font-semibold">{content.accreditationScore}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{content.establishedYear}</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'statistics':
        return (
          <div className="text-center">
            <h2 className="text-xl sm:text-3xl font-bold mb-2">{section.title}</h2>
            {settings.showSubtitle && <p className="text-xs sm:text-sm opacity-90 mb-8">{section.subtitle}</p>}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(content.items || []).map((item: any, i: number) => (
                <div key={i} className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/20 text-center">
                  <span className="text-2xl sm:text-3xl font-extrabold block mb-1">{item.value}</span>
                  <span className="text-xs font-semibold block">{item.label}</span>
                  <span className="text-[10px] opacity-75 mt-1 block">{item.change}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'programs':
        return (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8">
              {settings.showBadge && (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                  {settings.badgeText || 'Program Keahlian'}
                </span>
              )}
              <h2 className="text-xl sm:text-3xl font-bold text-slate-900">{section.title}</h2>
              {settings.showSubtitle && <p className="text-xs sm:text-sm text-slate-500 mt-1">{section.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(content.programs || []).map((prog: any, idx: number) => (
                <div key={prog.id || idx} className="rounded-2xl border border-slate-200 overflow-hidden bg-white hover:shadow-md transition-all flex flex-col">
                  <div className="h-36 bg-slate-100 relative overflow-hidden">
                    <img src={prog.image} alt={prog.name} className="w-full h-full object-cover" />
                    <span className="absolute top-2 right-2 px-2 py-0.5 bg-slate-900/80 text-white rounded text-[10px] font-bold font-mono">
                      {prog.code}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 mb-1.5">{prog.name}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{prog.description}</p>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-100 flex flex-wrap gap-1">
                      {(prog.tags || []).map((tag: string) => (
                        <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'teachers':
        return (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8">
              {settings.showBadge && (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                  {settings.badgeText || 'Pendidik'}
                </span>
              )}
              <h2 className="text-xl sm:text-3xl font-bold text-slate-900">{section.title}</h2>
              {settings.showSubtitle && <p className="text-xs sm:text-sm text-slate-500 mt-1">{section.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(content.teachers || []).map((t: any, i: number) => (
                <div key={i} className="p-4 rounded-2xl border border-slate-200 bg-white text-center hover:shadow-xs transition-shadow">
                  <img src={t.image} alt={t.name} className="w-20 h-20 rounded-full mx-auto object-cover border-2 border-sky-500 mb-3" />
                  <h4 className="font-bold text-xs text-slate-900">{t.name}</h4>
                  <p className="text-[11px] text-sky-600 font-medium mt-0.5">{t.role}</p>
                  <p className="text-[10px] text-slate-400 mt-1">{t.experience}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'news':
        return (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8">
              {settings.showBadge && (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                  {settings.badgeText || 'Kabar Sekolah'}
                </span>
              )}
              <h2 className="text-xl sm:text-3xl font-bold text-slate-900">{section.title}</h2>
              {settings.showSubtitle && <p className="text-xs sm:text-sm text-slate-500 mt-1">{section.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(content.articles || []).map((art: any, i: number) => (
                <div key={i} className="rounded-2xl border border-slate-200 overflow-hidden bg-white hover:shadow-md transition-all flex flex-col">
                  <img src={art.image} alt={art.title} className="h-40 w-full object-cover" />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5">
                        <span className="px-2 py-0.5 bg-sky-50 text-sky-700 font-semibold rounded">{art.category}</span>
                        <span>{art.date}</span>
                      </div>
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-2">{art.title}</h4>
                      <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{art.excerpt}</p>
                    </div>
                    <span className="text-xs font-semibold text-sky-600 mt-3 flex items-center gap-1">
                      Baca Selengkapnya <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'gallery':
        return (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8">
              {settings.showBadge && (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                  {settings.badgeText || 'Galeri'}
                </span>
              )}
              <h2 className="text-xl sm:text-3xl font-bold text-slate-900">{section.title}</h2>
              {settings.showSubtitle && <p className="text-xs sm:text-sm text-slate-500 mt-1">{section.subtitle}</p>}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(content.images || []).map((img: any, i: number) => (
                <div key={i} className="rounded-xl overflow-hidden aspect-4/3 relative group/gal cursor-pointer">
                  <img src={img.url} alt={img.title} className="w-full h-full object-cover group-hover/gal:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-2.5 text-white">
                    <span className="text-xs font-medium truncate">{img.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'testimonials':
        return (
          <div>
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-xl sm:text-3xl font-bold text-slate-900">{section.title}</h2>
              {settings.showSubtitle && <p className="text-xs sm:text-sm text-slate-500 mt-1">{section.subtitle}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(content.testimonials || []).map((t: any, i: number) => (
                <div key={i} className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-100">
                    <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <h5 className="font-bold text-xs text-slate-900">{t.name}</h5>
                      <p className="text-[11px] text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'cta':
        return (
          <div className="text-center max-w-3xl mx-auto py-4">
            <h2 className="text-2xl sm:text-4xl font-extrabold mb-3 leading-tight">{section.title}</h2>
            <p className="text-xs sm:text-base opacity-90 mb-6 leading-relaxed">{section.subtitle}</p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button className="px-6 py-3 rounded-xl bg-white text-sky-700 font-bold text-xs sm:text-sm shadow-lg hover:shadow-xl hover:bg-sky-50 transition-all">
                {content.primaryBtnText || 'Daftar Sekarang'}
              </button>
              <button className="px-6 py-3 rounded-xl border border-white/40 text-white font-semibold text-xs sm:text-sm hover:bg-white/10 transition-all">
                {content.secondaryBtnText || 'WhatsApp Helpdesk'}
              </button>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center text-left">
            <div>
              {settings.showBadge && (
                <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-100 text-sky-800 mb-2">
                  {settings.badgeText || 'Kontak'}
                </span>
              )}
              <h2 className="text-xl sm:text-3xl font-bold text-slate-900 mb-2">{section.title}</h2>
              <p className="text-xs sm:text-sm text-slate-500 mb-6">{section.subtitle}</p>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 block">Alamat Kampus:</strong>
                    <span className="text-slate-600">{content.address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <Phone className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 block">Telepon & WhatsApp:</strong>
                    <span className="text-slate-600">{content.phone} / {content.whatsapp}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <Clock className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-slate-800 block">Jam Operasional:</strong>
                    <span className="text-slate-600">{content.operationalHours}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Interactive Contact Form */}
            <div className="p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
              <h4 className="font-bold text-sm text-slate-900">Kirim Pesan atau Pertanyaan</h4>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="Nama Lengkap" className="p-2 border border-slate-200 rounded-lg text-xs" />
                <input type="text" placeholder="No. WhatsApp" className="p-2 border border-slate-200 rounded-lg text-xs" />
              </div>
              <input type="email" placeholder="Alamat Email" className="w-full p-2 border border-slate-200 rounded-lg text-xs" />
              <textarea rows={3} placeholder="Tuliskan pertanyaan seputar PPDB / jurusan..." className="w-full p-2 border border-slate-200 rounded-lg text-xs resize-none" />
              <button className="w-full py-2 bg-sky-600 text-white rounded-lg text-xs font-semibold hover:bg-sky-700 transition-colors flex items-center justify-center gap-1.5">
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Pesan</span>
              </button>
            </div>
          </div>
        );

      case 'footer':
        return (
          <div className="text-left text-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <h3 className="font-extrabold text-base text-white">{content.schoolName}</h3>
                <p className="text-slate-400 text-xs mt-0.5">{content.tagline}</p>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <span className="hover:text-white cursor-pointer">Instagram</span>
                <span>•</span>
                <span className="hover:text-white cursor-pointer">YouTube</span>
                <span>•</span>
                <span className="hover:text-white cursor-pointer">Facebook</span>
              </div>
            </div>

            <div className="text-center text-[11px] text-slate-500 pt-2">
              {content.copyright}
            </div>
          </div>
        );

      default:
        return <div>Section {type}</div>;
    }
  };

  return (
    <div className="flex-1 bg-slate-100 overflow-y-auto p-4 sm:p-6 flex justify-center">
      <div className={`${viewportWidthClass} transition-all duration-300`}>
        {/* Canvas Frame Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 overflow-hidden relative min-h-[85vh]">
          {/* Header Preview Navbar inside canvas */}
          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-6 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold text-xs">
                ST
              </div>
              <div>
                <h4 className="font-extrabold text-xs text-slate-900 leading-tight">
                  {website.schoolName}
                </h4>
                <p className="text-[10px] text-slate-400 font-mono">
                  {website.fullDomain}
                </p>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-slate-600">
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

            <button className="px-3.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold shadow-xs">
              Daftar PPDB
            </button>
          </header>

          {/* Canvas Section Stack */}
          <main className="divide-y divide-slate-100/50">
            {website.sections.map((section, index) => {
              const isSelected = selectedElement?.sectionId === section.id && selectedElement.type === 'section';
              const isHovered = hoveredSectionId === section.id && !isPreviewMode;

              return (
                <div
                  key={section.id}
                  id={section.type}
                  onMouseEnter={() => setHoveredSectionId(section.id)}
                  onMouseLeave={() => setHoveredSectionId(null)}
                  onClick={() => {
                    if (!isPreviewMode) {
                      setSelectedElement({
                        type: 'section',
                        sectionId: section.id,
                      });
                    }
                  }}
                  className={`relative transition-all duration-150 ${getBgClass(
                    section.settings.bgStyle
                  )} ${getPaddingClass(section.settings.paddingY)} ${
                    !isPreviewMode && isSelected
                      ? 'ring-3 ring-sky-500 ring-inset z-10'
                      : !isPreviewMode && isHovered
                      ? 'ring-1 ring-sky-300 ring-inset'
                      : ''
                  }`}
                >
                  {/* Floating Action Toolbar on hover */}
                  {!isPreviewMode && isHovered && (
                    <div className="absolute top-2 right-4 z-30 flex items-center gap-1 bg-slate-900/90 text-white p-1 rounded-xl shadow-xl backdrop-blur-xs animate-in fade-in duration-100 text-xs">
                      <span className="px-2 py-0.5 text-[10px] font-mono uppercase text-slate-300 font-bold">
                        {section.type}
                      </span>
                      <div className="h-3 w-px bg-slate-700" />
                      <button
                        disabled={index === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(section.id, 'up');
                        }}
                        className="p-1 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-30"
                        title="Geser Naik"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        disabled={index === website.sections.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSection(section.id, 'down');
                        }}
                        className="p-1 hover:bg-slate-700 rounded text-slate-300 disabled:opacity-30"
                        title="Geser Turun"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateSection(section.id);
                        }}
                        className="p-1 hover:bg-slate-700 rounded text-slate-300"
                        title="Duplikat Section"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeSection(section.id);
                        }}
                        className="p-1 hover:bg-rose-900/80 rounded text-rose-300"
                        title="Hapus Section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Section Content */}
                  <div className="max-w-5xl mx-auto relative z-10">
                    {renderSectionContent(section, !isPreviewMode)}
                  </div>
                </div>
              );
            })}
          </main>

          {/* Add Section bar at bottom of canvas */}
          {!isPreviewMode && (
            <div className="p-8 bg-slate-50 border-t border-slate-200 text-center">
              <button
                onClick={() => setIsAddSectionModalOpen(true)}
                className="px-5 py-2.5 bg-white hover:bg-sky-50 border-2 border-dashed border-sky-300 hover:border-sky-500 text-sky-700 font-semibold rounded-xl text-xs inline-flex items-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tambah Section Baru di Bawah</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
