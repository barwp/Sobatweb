import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Menu as MenuIcon,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Edit2,
  ExternalLink,
  Save,
  Check,
  X,
  Sparkles,
} from 'lucide-react';
import { NavigationItem } from '../../types';

export const NavigationManager: React.FC = () => {
  const { website, updateNavigation, addToast } = useApp();
  const [navItems, setNavItems] = useState<NavigationItem[]>(website.navigation);

  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= navItems.length) return;

    const updated = [...navItems];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    setNavItems(updated);
    updateNavigation(updated);
    addToast({
      type: 'info',
      title: 'Urutan Diperbarui',
      message: 'Urutan menu navigasi telah disesuaikan.',
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim() || !newUrl.trim()) return;

    const newItem: NavigationItem = {
      id: `nav-${Date.now()}`,
      label: newLabel.trim(),
      url: newUrl.trim(),
      target: '_self',
      order: navItems.length + 1,
    };

    const updated = [...navItems, newItem];
    setNavItems(updated);
    updateNavigation(updated);

    setNewLabel('');
    setNewUrl('');
    addToast({
      type: 'success',
      title: 'Menu Berhasil Ditambahkan',
      message: `Menu item "${newItem.label}" telah ditambahkan.`,
    });
  };

  const handleDelete = (id: string) => {
    const updated = navItems.filter((item) => item.id !== id);
    setNavItems(updated);
    updateNavigation(updated);
    addToast({
      type: 'info',
      title: 'Menu Dihapus',
      message: 'Item menu telah dihapus dari daftar.',
    });
  };

  const startEdit = (item: NavigationItem) => {
    setEditingId(item.id);
    setEditLabel(item.label);
    setEditUrl(item.url);
  };

  const saveEdit = (id: string) => {
    const updated = navItems.map((item) =>
      item.id === id ? { ...item, label: editLabel, url: editUrl } : item
    );
    setNavItems(updated);
    updateNavigation(updated);
    setEditingId(null);
    addToast({
      type: 'success',
      title: 'Perubahan Menu Disimpan',
      message: 'Item menu berhasil diperbarui.',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Pengaturan Navigasi Menu
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Atur susunan menu tautan yang tampil di header website sekolah Anda.
        </p>
      </div>

      {/* Live Preview Navbar Card */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
          Pratinjau Live Header Menu
        </span>
        <div className="p-3 bg-slate-900 rounded-xl flex items-center justify-between text-white text-xs overflow-x-auto">
          <span className="font-extrabold text-sky-400">SMK Sobat Teknologi</span>
          <div className="flex items-center gap-4 text-slate-300 font-medium">
            {navItems.map((item) => (
              <span key={item.id} className="hover:text-white whitespace-nowrap">
                {item.label}
              </span>
            ))}
          </div>
          <span className="px-2.5 py-1 bg-sky-600 rounded-lg text-[11px] font-semibold text-white whitespace-nowrap">
            Daftar PPDB
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Menu Items List (Reorder & Edit) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <MenuIcon className="w-4 h-4 text-sky-600" />
            Daftar Item Menu ({navItems.length})
          </h3>

          <div className="space-y-2.5">
            {navItems.map((item, index) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3 text-xs"
              >
                {editingId === item.id ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={editLabel}
                      onChange={(e) => setEditLabel(e.target.value)}
                      className="p-1.5 bg-white border border-slate-300 rounded-lg text-xs flex-1"
                    />
                    <input
                      type="text"
                      value={editUrl}
                      onChange={(e) => setEditUrl(e.target.value)}
                      className="p-1.5 bg-white border border-slate-300 rounded-lg text-xs flex-1 font-mono"
                    />
                    <button
                      onClick={() => saveEdit(item.id)}
                      className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="p-1.5 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-[10px]">
                        {index + 1}
                      </span>
                      <div>
                        <span className="font-bold text-slate-900 block">
                          {item.label}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {item.url}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        disabled={index === 0}
                        onClick={() => handleMove(index, 'up')}
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                        title="Pindah ke Atas"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        disabled={index === navItems.length - 1}
                        onClick={() => handleMove(index, 'down')}
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                        title="Pindah ke Bawah"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => startEdit(item)}
                        className="p-1.5 text-slate-500 hover:text-sky-600 rounded-lg hover:bg-sky-50"
                        title="Ubah Nama & Tautan"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                        title="Hapus Menu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Add New Menu Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-sky-600" />
            Tambah Menu Baru
          </h3>

          <form onSubmit={handleAdd} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Label Teks Menu
              </label>
              <input
                type="text"
                placeholder="Contoh: Ekstrakurikuler"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Tautan / Anchor URL
              </label>
              <input
                type="text"
                placeholder="Contoh: #programs atau /ekskul"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl font-mono text-xs"
                required
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Gunakan awalan # (seperti #contact) untuk scroll ke section di beranda.
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Tambahkan ke Menu</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
