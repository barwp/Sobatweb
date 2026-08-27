export interface BlueprintSection {
  type: string
  title: string
  subtitle?: string
  content: Record<string, unknown>
  settings?: Record<string, unknown>
}
export interface BlueprintPage { name: string; slug: string; isHome?: boolean; sections: BlueprintSection[] }

const settings = { bgStyle: 'white', paddingY: 'lg', alignment: 'center' }
const card = (name: string, description: string) => ({ id: crypto.randomUUID(), name, description, image: '' })
export function createTemplatePages(organizationName: string): BlueprintPage[] {
  return [
    { name: 'Beranda', slug: 'beranda', isHome: true, sections: [
      { type: 'hero', title: organizationName, subtitle: 'Solusi terbaik untuk masa depan yang lebih baik.', content: { eyebrow: 'Selamat datang', headline: organizationName, description: 'Kami menghadirkan layanan dan pengalaman terbaik untuk setiap pelanggan.', image: '', primaryButton: { text: 'Lihat Layanan', url: '/program' }, secondaryButton: { text: 'Tentang Kami', url: '/tentang' } }, settings: { ...settings, bgStyle: 'gradient' } },
      { type: 'about', title: 'Tentang Kami', subtitle: 'Mengenal lebih dekat', content: { label: 'Tentang organisasi', heading: 'Bertumbuh bersama inovasi', description: 'Kami adalah organisasi yang berkomitmen menghadirkan kualitas, inovasi, dan pelayanan terbaik.', image: '', buttonText: 'Pelajari Selengkapnya', buttonUrl: '/tentang', statistics: [{ id: crypto.randomUUID(), value: '10+', label: 'Tahun pengalaman' }, { id: crypto.randomUUID(), value: '250+', label: 'Klien terpercaya' }] }, settings },
      { type: 'statistics', title: 'Pencapaian Kami', content: { items: [{ id: crypto.randomUUID(), value: '1.200+', label: 'Pelanggan' }, { id: crypto.randomUUID(), value: '85', label: 'Tim ahli' }, { id: crypto.randomUUID(), value: '25+', label: 'Mitra' }, { id: crypto.randomUUID(), value: '99%', label: 'Kepuasan' }] }, settings: { ...settings, bgStyle: 'muted' } },
      { type: 'programs', title: 'Layanan Unggulan', subtitle: 'Solusi yang kami siapkan untuk Anda', content: { items: [card('Konsultasi Profesional', 'Strategi yang tepat untuk kebutuhan bisnis Anda.'), card('Solusi Digital', 'Transformasi digital yang mudah dan terukur.'), card('Pendampingan', 'Tim kami selalu siap mendampingi setiap langkah Anda.')] }, settings },
      { type: 'teachers', title: 'Tim Kami', subtitle: 'Orang-orang di balik karya terbaik kami', content: { items: [{ id: crypto.randomUUID(), name: 'Nama Tim Utama', position: 'Direktur', department: 'Manajemen', image: '' }, { id: crypto.randomUUID(), name: 'Nama Tim Kedua', position: 'Konsultan', department: 'Operasional', image: '' }, { id: crypto.randomUUID(), name: 'Nama Tim Ketiga', position: 'Spesialis', department: 'Kreatif', image: '' }] }, settings: { ...settings, bgStyle: 'muted' } },
      { type: 'news', title: 'Kabar Terbaru', subtitle: 'Informasi dan wawasan dari kami', content: { items: [card('Inovasi untuk Masa Depan', 'Temukan pembaruan terbaru dari organisasi kami.'), card('Kolaborasi Baru', 'Membuka peluang melalui kemitraan strategis.'), card('Cerita Pelanggan', 'Kisah sukses dari orang-orang yang bertumbuh bersama kami.')] }, settings },
      { type: 'gallery', title: 'Galeri Aktivitas', subtitle: 'Momen dan karya terbaik kami', content: { items: [{ id: crypto.randomUUID(), image: '', caption: 'Aktivitas pertama' }, { id: crypto.randomUUID(), image: '', caption: 'Aktivitas kedua' }, { id: crypto.randomUUID(), image: '', caption: 'Aktivitas ketiga' }] }, settings: { ...settings, bgStyle: 'muted' } },
      { type: 'cta', title: 'Mari Mulai Kolaborasi', subtitle: 'Hubungi kami untuk membahas kebutuhan Anda.', content: { buttonText: 'Hubungi Kami', buttonUrl: '/kontak', image: '' }, settings: { ...settings, bgStyle: 'gradient' } },
      { type: 'contact', title: 'Hubungi Kami', subtitle: 'Kami siap membantu Anda', content: { address: 'Alamat organisasi', phone: '+62 000 0000 0000', email: 'halo@organisasi.id', whatsapp: '+62 000 0000 0000', mapEmbedUrl: '', instagram: '', youtube: '' }, settings },
      { type: 'footer', title: organizationName, content: { schoolName: organizationName, description: 'Membangun hubungan dan karya yang bermakna.', copyright: `© ${new Date().getFullYear()} ${organizationName}.` }, settings: { ...settings, bgStyle: 'dark' } },
    ] },
    { name: 'Tentang', slug: 'tentang', sections: [{ type: 'about', title: 'Tentang Kami', subtitle: 'Cerita dan nilai organisasi kami', content: { label: 'Profil', heading: `Mengenal ${organizationName}`, description: 'Ceritakan perjalanan, visi, dan nilai organisasi Anda di sini.', image: '', buttonText: '', buttonUrl: '' }, settings }] },
    { name: 'Layanan', slug: 'program', sections: [{ type: 'programs', title: 'Layanan', subtitle: 'Layanan yang kami berikan', content: { items: [card('Layanan Utama', 'Deskripsi layanan Anda.'), card('Layanan Tambahan', 'Deskripsi layanan kedua.')] }, settings }] },
    { name: 'Tim', slug: 'tim', sections: [{ type: 'teachers', title: 'Tim Kami', subtitle: 'Profesional yang siap membantu', content: { items: [] }, settings }] },
    { name: 'Berita', slug: 'berita', sections: [{ type: 'news', title: 'Berita', subtitle: 'Kabar terbaru', content: { items: [] }, settings }] },
    { name: 'Galeri', slug: 'galeri', sections: [{ type: 'gallery', title: 'Galeri', subtitle: 'Dokumentasi kami', content: { items: [] }, settings }] },
    { name: 'Kontak', slug: 'kontak', sections: [{ type: 'contact', title: 'Kontak', subtitle: 'Mari terhubung', content: { address: '', phone: '', email: '', whatsapp: '', mapEmbedUrl: '' }, settings }] },
  ]
}
