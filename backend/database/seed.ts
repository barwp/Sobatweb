import { pool } from '../config/database'
import { hashPassword } from '../utils/password'
import { env } from '../config/env'
import { slugify } from '../utils/slug'
if (env.APP_ENV === 'production') {
  console.log('Production seed: default development credentials skipped')
  await pool.end()
  process.exit(0)
}
const theme = {
  primaryColor: '#0284c7',
  primaryDark: '#0369a1',
  accentColor: '#f59e0b',
  fontFamily: 'Inter, sans-serif',
  borderRadius: 'md',
  colorMode: 'light',
}
const seo = {
  title: 'SMK Sobat Teknologi',
  description: 'Sekolah vokasi teknologi unggulan',
  keywords: 'smk,teknologi,sekolah',
  ogImage: '',
}
const templates = [
  [
    'Luma Akademi',
    'Referensi Luma 1',
    'https://images.unsplash.com/photo-1562774053-701939374585?w=800',
    'Template akademi biru modern dari luma_interaktif_1.netlify.app.',
    ['Hero modern', 'Program', 'Berita'],
    ['#0F4C81', '#08345B', '#F6C453'],
  ],
  [
    'Luma Madrasah',
    'Referensi Luma 2',
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800',
    'Template madrasah profesional dari luma_interaktif_2.netlify.app.',
    ['Profil', 'Prestasi', 'Guru'],
    ['#1A4B8A', '#0F3566', '#D4A017'],
  ],
  [
    'Luma Al-Hikmah',
    'Referensi Luma 3',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
    'Template sekolah editorial burgundy-krem dari luma_interaktif_3.netlify.app.',
    ['Galeri', 'Testimoni', 'CTA'],
    ['#8B1E3F', '#5F1027', '#D8C3A5'],
  ],
  [
    'Minimal Company',
    'Minimal',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800',
    'Company profile ringkas, bersih, dan cepat dibaca',
    ['Minimal', 'Cepat', 'Responsif'],
    ['#0f766e', '#115e59', '#f59e0b'],
  ],
  [
    'Industrial Tech',
    'Technology',
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800',
    'Tampilan tegas untuk teknologi, manufaktur, dan B2B',
    ['Jurusan', 'Mitra industri', 'Karier'],
    ['#ea580c', '#c2410c', '#0f172a'],
  ],
].slice(0, 3)
const conn = await pool.getConnection()
try {
  await conn.beginTransaction()
  for (const t of templates)
    await conn.execute(
      'INSERT INTO templates(name,slug,category,thumbnail,description,features,color_preview,default_theme) VALUES(?,?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name),slug=VALUES(slug)',
      [
        t[0],
        slugify(String(t[0])),
        t[1],
        t[2],
        t[3],
        JSON.stringify(t[4]),
        JSON.stringify(t[5]),
        JSON.stringify({
          ...theme,
          primaryColor: (t[5] as string[])[0],
          primaryDark: (t[5] as string[])[1],
          accentColor: (t[5] as string[])[2],
          fontFamily: t[0] === 'Luma Al-Hikmah' ? 'Georgia, serif' : 'Plus Jakarta Sans, sans-serif',
          templateVariant: t[0] === 'Luma Akademi' ? 'luma-academy' : t[0] === 'Luma Madrasah' ? 'luma-madrasah' : 'luma-alhikmah',
        }),
      ],
    )
  await conn.execute(
    "INSERT INTO users(name,email,password,role,status,email_verified_at) VALUES(?,?,?,?,?,NOW()) ON DUPLICATE KEY UPDATE password=VALUES(password),role='admin',status='active'",
    ['Super Admin', 'superadmin@edusite.id', await hashPassword('adminsecret'), 'admin', 'active'],
  )
  await conn.execute(
    "INSERT INTO schools(name,principal_name,person_in_charge,email,phone,whatsapp,instagram,youtube,logo,description,address,city,province,npsn,accreditation,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'active') ON DUPLICATE KEY UPDATE name=VALUES(name)",
    [
      'SMK Sobat Teknologi',
      'Drs. H. Bambang Hartono, M.T.',
      'Ahmad Fauzi, S.Kom.',
      'info@smksobat.sch.id',
      '021-87654321',
      '081234567890',
      '@smksobattek',
      'SMK Sobat Teknologi Official',
      'https://api.dicebear.com/9.x/initials/svg?seed=ST',
      'Membangun generasi digital berkeahlian industri global',
      'Jl. Merdeka Belajar No. 45',
      'Jakarta Selatan',
      'DKI Jakarta',
      '20109988',
      'A',
    ],
  )
  const [schools] = await conn.execute<any[]>('SELECT id FROM schools WHERE npsn=?', ['20109988'])
  const sid = schools[0].id
  await conn.execute(
    "INSERT INTO users(school_id,name,email,password,role,status,email_verified_at) VALUES(?,?,?,?,?,?,NOW()) ON DUPLICATE KEY UPDATE school_id=VALUES(school_id),password=VALUES(password),status='active'",
    [
      sid,
      'Ahmad Fauzi, S.Kom.',
      'admin@smksobat.sch.id',
      await hashPassword('password123'),
      'school',
      'active',
    ],
  )
  const [tpl] = await conn.execute<any[]>('SELECT id FROM templates ORDER BY id LIMIT 1')
  await conn.execute(
    "INSERT INTO websites(school_id,template_id,name,subdomain,full_domain,status,theme,seo,published_at) VALUES(?,?,?,?,?,'published',?,?,NOW()) ON DUPLICATE KEY UPDATE school_id=VALUES(school_id)",
    [
      sid,
      tpl[0].id,
      'Website SMK Sobat Teknologi',
      'smktelkom',
      'smktelkom.sobat.com',
      JSON.stringify(theme),
      JSON.stringify(seo),
    ],
  )
  const [web] = await conn.execute<any[]>('SELECT id FROM websites WHERE subdomain=?', ['smktelkom'])
  const wid = web[0].id
  await conn.execute(
    "INSERT INTO pages(website_id,name,slug,status,is_home,sort_order) SELECT ?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM pages WHERE website_id=? AND slug='beranda')",
    [wid, 'Beranda', 'beranda', 'published', true, 1, wid],
  )
  for (const [name, slug, order] of [
    ['Profil', 'profil', 2],
    ['Program Keahlian', 'program-keahlian', 3],
  ] as const)
    await conn.execute(
      'INSERT INTO pages(website_id,name,slug,title,status,is_home,sort_order) SELECT ?,?,?,?,\'published\',false,? WHERE NOT EXISTS(SELECT 1 FROM pages WHERE website_id=? AND slug=?)',
      [wid, name, slug, name, order, wid, slug],
    )
  const [pages] = await conn.execute<any[]>('SELECT id FROM pages WHERE website_id=? AND slug=?', [
    wid,
    'beranda',
  ])
  const pid = pages[0].id
  const sections = [
    [
      'hero',
      'Selamat Datang di SMK Sobat Teknologi',
      'Sekolah vokasi masa depan',
      {
        headline: 'Membangun Generasi Digital',
        buttonText: 'Jelajahi Program',
        backgroundImage: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600',
      },
    ],
    [
      'about',
      'Tentang Kami',
      'Sekolah unggulan',
      { description: 'Kami menyiapkan siswa dengan kompetensi industri dan karakter unggul.' },
    ],
    [
      'statistics',
      'Sobat dalam Angka',
      null,
      {
        items: [
          { label: 'Siswa', value: '1.250+' },
          { label: 'Guru', value: '85' },
          { label: 'Program Keahlian', value: '6' },
        ],
      },
    ],
    [
      'programs',
      'Program Keahlian',
      null,
      { items: [{ title: 'Rekayasa Perangkat Lunak' }, { title: 'Teknik Jaringan Komputer' }] },
    ],
    ['gallery', 'Galeri Sekolah', null, { items: [] }],
    [
      'contact',
      'Hubungi Kami',
      null,
      { address: 'Jl. Merdeka Belajar No. 45', whatsapp: '081234567890' },
    ],
    ['footer', 'SMK Sobat Teknologi', null, { copyright: '© 2026 SMK Sobat Teknologi' }],
  ]
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i]
    await conn.execute(
      'INSERT INTO website_sections(website_id,page_id,type,anchor,title,subtitle,content,settings,sort_order) SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM website_sections WHERE website_id=? AND type=?)',
      [
        wid,
        pid,
        s[0],
        String(s[0]).replaceAll('_', '-'),
        s[1],
        s[2],
        JSON.stringify(s[3]),
        JSON.stringify({
          bgStyle: 'white',
          paddingY: 'lg',
          alignment: 'center',
          showSubtitle: true,
        }),
        i + 1,
        wid,
        s[0],
      ],
    )
  }
  for (const [i, n] of [
    ['Beranda', '/'],
    ['Profil', '/#about'],
    ['Program', '/#programs'],
    ['Galeri', '/#gallery'],
    ['Kontak', '/#contact'],
  ].entries())
    await conn.execute(
      'INSERT INTO navigation_items(website_id,label,url,sort_order,is_system) SELECT ?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM navigation_items WHERE website_id=? AND label=?)',
      [wid, n[0], n[1], i + 1, true, wid, n[0]],
    )
  await conn.execute(
    "INSERT INTO subdomains(school_id,website_id,subdomain,full_domain,status,ssl_active) VALUES(?,?,?,?,'active',false) ON DUPLICATE KEY UPDATE school_id=VALUES(school_id),subdomain=VALUES(subdomain),full_domain=VALUES(full_domain)",
    [sid, wid, 'smktelkom', 'smktelkom.sobat.com'],
  )
  const [usr] = await conn.execute<any[]>('SELECT id FROM users WHERE email=?', [
    'admin@smksobat.sch.id',
  ])
  await conn.execute(
    'INSERT INTO activity_logs(user_id,school_id,website_id,actor,actor_email,role,action,type,details) SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM activity_logs WHERE school_id=? LIMIT 1)',
    [
      usr[0].id,
      sid,
      wid,
      'Ahmad Fauzi, S.Kom.',
      'admin@smksobat.sch.id',
      'school',
      'Website demo dipublish',
      'publish',
      'Data awal Sobatweb',
      sid,
    ],
  )
  await conn.commit()
  console.log('Seed completed successfully.\n')
  console.log('Development accounts\n')
  console.log('ADMIN')
  console.log('Email    : superadmin@edusite.id')
  console.log('Password : adminsecret\n')
  console.log('SCHOOL')
  console.log('Email    : admin@smksobat.sch.id')
  console.log('Password : password123')
} catch (e) {
  await conn.rollback()
  throw e
} finally {
  conn.release()
  await pool.end()
}
