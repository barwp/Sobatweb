import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Building2,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Share2,
} from 'lucide-react';

export const SchoolSettingsView: React.FC = () => {
  const { currentSchool, setCurrentSchool, openMediaPicker, addToast } = useApp();

  const [name, setName] = useState(currentSchool.name);
  const [npsn, setNpsn] = useState(currentSchool.npsn);
  const [pic, setPic] = useState(currentSchool.personInCharge);
  const [email, setEmail] = useState(currentSchool.email);
  const [phone, setPhone] = useState(currentSchool.phone);
  const [address, setAddress] = useState(currentSchool.address);
  const [logo, setLogo] = useState(currentSchool.logo);

  const [instagram, setInstagram] = useState('@smksobattelkom');
  const [youtube, setYoutube] = useState('SMK Sobat Teknologi Official');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentSchool({
      ...currentSchool,
      name,
      npsn,
      personInCharge: pic,
      email,
      phone,
      address,
      logo,
    });
    addToast('Pengaturan profil sekolah berhasil disimpan!', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          Pengaturan Profil Sekolah
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Informasi identitas sekolah, logo institusi, kontak resmi, dan akun media sosial.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Card 1: Logo & General Info */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-5">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-600" />
            Identitas Utama Sekolah
          </h3>

          {/* Logo preview & change */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <img
              src={logo}
              alt="Logo Preview"
              className="w-16 h-16 rounded-2xl object-cover border border-slate-300 bg-white shadow-xs"
            />
            <div className="space-y-1">
              <span className="font-bold text-xs text-slate-800 block">Logo Sekolah (Favicon & Header)</span>
              <p className="text-[11px] text-slate-400">Format PNG/JPG transparan dengan rasio 1:1, minimal 256x256 piksel.</p>
              <button
                type="button"
                onClick={() => openMediaPicker((url) => setLogo(url))}
                className="mt-1 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg font-semibold text-xs transition-colors flex items-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                <span>Ganti Logo dari Media Library</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Nama Resmi Sekolah
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Nomor Pokok Sekolah Nasional (NPSN)
              </label>
              <input
                type="text"
                value={npsn}
                onChange={(e) => setNpsn(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl font-mono"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Nama Penanggung Jawab / Kepala Humas
              </label>
              <input
                type="text"
                value={pic}
                onChange={(e) => setPic(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Email Resmi Sekolah
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                No. Telepon & WhatsApp Layanan
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                required
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Alamat Kampus Sekolah
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
                required
              />
            </div>
          </div>
        </div>

        {/* Card 2: Social Media */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Share2 className="w-4 h-4 text-sky-600" />
            Akun Media Sosial
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Instagram Official
              </label>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                YouTube Channel
              </label>
              <input
                type="text"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-xl"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <button
            type="submit"
            className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold text-xs shadow-md transition-colors flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Semua Pengaturan</span>
          </button>
        </div>
      </form>
    </div>
  );
};
