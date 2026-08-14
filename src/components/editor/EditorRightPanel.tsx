import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sliders,
  Type,
  Image as ImageIcon,
  ExternalLink,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sparkles,
  Layers,
  HelpCircle,
  X,
  Palette,
} from 'lucide-react';

export const EditorRightPanel: React.FC = () => {
  const {
    website,
    selectedElement,
    setSelectedElement,
    updateSection,
    openMediaPicker,
    addToast,
  } = useApp();

  const currentSection = selectedElement
    ? website.sections.find((s) => s.id === selectedElement.sectionId)
    : null;

  return (
    <div className="w-80 bg-white border-l border-slate-200 flex flex-col h-[calc(100vh-3.5rem)] select-none shrink-0 z-20 overflow-y-auto">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-sky-600" />
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            {selectedElement ? 'Pengaturan Elemen' : 'Panel Properti'}
          </h4>
        </div>
        {selectedElement && (
          <button
            onClick={() => setSelectedElement(null)}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-200"
            title="Tutup Seleksi"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-4 space-y-5 text-xs">
        {/* ================= CASE 1: SECTION SELECTED ================= */}
        {selectedElement?.type === 'section' && currentSection && (
          <div className="space-y-4">
            <div className="p-3 bg-sky-50/50 rounded-xl border border-sky-100 flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-sky-600 shrink-0" />
              <div>
                <span className="font-semibold text-slate-900 block capitalize">
                  Section {currentSection.type}
                </span>
                <span className="text-[10px] text-slate-500">
                  ID: {currentSection.id}
                </span>
              </div>
            </div>

            {/* Section Title */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Judul Section (Heading)
              </label>
              <input
                type="text"
                value={currentSection.title}
                onChange={(e) =>
                  updateSection(currentSection.id, { title: e.target.value })
                }
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>

            {/* Section Subtitle */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Subjudul / Penjelasan
              </label>
              <textarea
                rows={2}
                value={currentSection.subtitle || ''}
                onChange={(e) =>
                  updateSection(currentSection.id, { subtitle: e.target.value })
                }
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs resize-none"
              />
            </div>

            {/* Section Badge */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Teks Badge / Label Kategori
              </label>
              <input
                type="text"
                value={currentSection.settings.badgeText || ''}
                placeholder="Contoh: Profil Sekolah"
                onChange={(e) =>
                  updateSection(currentSection.id, {
                    settings: {
                      ...currentSection.settings,
                      badgeText: e.target.value,
                    },
                  })
                }
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>

            {/* Background Style */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                Warna Latar Belakang (Background)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'white', label: 'Putih Bersih' },
                    { id: 'muted', label: 'Abu Lembut' },
                    { id: 'brand', label: 'Warna Brand' },
                    { id: 'dark', label: 'Gelap Modern' },
                    { id: 'gradient', label: 'Gradasi' },
                  ] as const
                ).map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() =>
                      updateSection(currentSection.id, {
                        settings: { ...currentSection.settings, bgStyle: bg.id },
                      })
                    }
                    className={`p-2 rounded-lg border text-[11px] font-medium transition-all ${
                      currentSection.settings.bgStyle === bg.id
                        ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Alignment */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                Perataan Konten
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    onClick={() =>
                      updateSection(currentSection.id, {
                        settings: {
                          ...currentSection.settings,
                          alignment: align,
                        },
                      })
                    }
                    className={`py-1.5 rounded-lg border flex items-center justify-center gap-1 capitalize font-medium ${
                      currentSection.settings.alignment === align
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {align === 'left' && <AlignLeft className="w-3.5 h-3.5" />}
                    {align === 'center' && <AlignCenter className="w-3.5 h-3.5" />}
                    {align === 'right' && <AlignRight className="w-3.5 h-3.5" />}
                    <span>{align}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Padding Vertical */}
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                Jarak Spasi Atas & Bawah
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['sm', 'md', 'lg'] as const).map((pad) => (
                  <button
                    key={pad}
                    onClick={() =>
                      updateSection(currentSection.id, {
                        settings: { ...currentSection.settings, paddingY: pad },
                      })
                    }
                    className={`py-1.5 rounded-lg border text-center font-medium uppercase ${
                      currentSection.settings.paddingY === pad
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {pad}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= CASE 2: TEXT ELEMENT SELECTED ================= */}
        {selectedElement?.type === 'text' && currentSection && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center gap-2">
              <Type className="w-4 h-4 text-amber-600 shrink-0" />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Edit Teks Inline
                </span>
                <span className="text-[10px] text-slate-500">
                  Klik langsung di kanvas atau ubah di bawah
                </span>
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Isi Teks / Konten
              </label>
              <textarea
                rows={4}
                value={
                  selectedElement.elementKey
                    ? currentSection.content[selectedElement.elementKey] || ''
                    : currentSection.title
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (selectedElement.elementKey) {
                    updateSection(currentSection.id, {
                      content: {
                        ...currentSection.content,
                        [selectedElement.elementKey]: val,
                      },
                    });
                  } else {
                    updateSection(currentSection.id, { title: val });
                  }
                }}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs leading-relaxed focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-500 space-y-1">
              <span className="font-semibold text-slate-700 block">💡 Tips Editor Teks:</span>
              <p>Anda juga dapat langsung mengklik dan mengetik pada teks di kanvas website secara interaktif.</p>
            </div>
          </div>
        )}

        {/* ================= CASE 3: IMAGE SELECTED ================= */}
        {selectedElement?.type === 'image' && currentSection && (
          <div className="space-y-4">
            <div className="p-3 bg-sky-50 rounded-xl border border-sky-100 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-sky-600 shrink-0" />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Pengaturan Gambar
                </span>
                <span className="text-[10px] text-slate-500">
                  {selectedElement.elementKey || 'Foto Utama'}
                </span>
              </div>
            </div>

            {/* Image Preview */}
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <img
                src={
                  selectedElement.elementKey
                    ? currentSection.content[selectedElement.elementKey]
                    : currentSection.content.heroImage || currentSection.content.principalImage
                }
                alt="Preview"
                className="w-full h-36 object-cover"
              />
            </div>

            <button
              onClick={() =>
                openMediaPicker((url) => {
                  if (selectedElement.elementKey) {
                    updateSection(currentSection.id, {
                      content: {
                        ...currentSection.content,
                        [selectedElement.elementKey]: url,
                      },
                    });
                  }
                })
              }
              className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Ganti dari Media Library</span>
            </button>
          </div>
        )}

        {/* ================= CASE 4: BUTTON SELECTED ================= */}
        {selectedElement?.type === 'button' && currentSection && (
          <div className="space-y-4">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="font-semibold text-slate-900 block">
                  Pengaturan Tombol (CTA)
                </span>
                <span className="text-[10px] text-slate-500">
                  Teks tombol dan target aksi
                </span>
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Teks Label Tombol
              </label>
              <input
                type="text"
                value={
                  selectedElement.elementKey
                    ? currentSection.content[selectedElement.elementKey] || ''
                    : 'Daftar Sekarang'
                }
                onChange={(e) => {
                  if (selectedElement.elementKey) {
                    updateSection(currentSection.id, {
                      content: {
                        ...currentSection.content,
                        [selectedElement.elementKey]: e.target.value,
                      },
                    });
                  }
                }}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Tautan Tujuan (URL / Anchor)
              </label>
              <input
                type="text"
                value={
                  selectedElement.elementKey === 'primaryBtnText'
                    ? currentSection.content.primaryBtnUrl || '#contact'
                    : currentSection.content.secondaryBtnUrl || '#programs'
                }
                onChange={(e) => {
                  const key =
                    selectedElement.elementKey === 'primaryBtnText'
                      ? 'primaryBtnUrl'
                      : 'secondaryBtnUrl';
                  updateSection(currentSection.id, {
                    content: {
                      ...currentSection.content,
                      [key]: e.target.value,
                    },
                  });
                }}
                placeholder="Contoh: #contact atau https://wa.me/..."
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
              />
            </div>
          </div>
        )}

        {/* ================= CASE 5: NO ELEMENT SELECTED (DEFAULT GUIDE) ================= */}
        {!selectedElement && (
          <div className="space-y-4 text-slate-600">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-sky-50 to-indigo-50/50 border border-sky-100 text-center">
              <Sparkles className="w-8 h-8 text-sky-600 mx-auto mb-2" />
              <h5 className="font-semibold text-slate-900 text-sm">
                Visual Inline Editor
              </h5>
              <p className="text-slate-500 text-[11px] mt-1 leading-relaxed">
                Klik elemen apa pun pada kanvas di tengah (judul, teks paragraf, gambar, atau tombol) untuk langsung mengeditnya.
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wider block">
                Petunjuk Interaksi:
              </span>

              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  1
                </span>
                <p className="text-[11px] text-slate-600">
                  <strong className="text-slate-800">Edit Teks:</strong> Klik teks pada kanvas untuk mulai mengetik langsung.
                </p>
              </div>

              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  2
                </span>
                <p className="text-[11px] text-slate-600">
                  <strong className="text-slate-800">Ganti Gambar:</strong> Klik gambar untuk membuka modal Media Library.
                </p>
              </div>

              <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/50 flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                  3
                </span>
                <p className="text-[11px] text-slate-600">
                  <strong className="text-slate-800">Atur Section:</strong> Arahkan kursor ke section untuk memindahkan posisi (↑ / ↓) atau menduplikasi.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
