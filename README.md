# 🏫 Sobatweb / Edusite Platform

> **Multi-Tenant School Website Builder & SuperAdmin Control Center**  
> Platform pembuat dan pengelola website sekolah berbasis Visual Editor terintegrasi dengan arsitektur Multi-Tenant.

---

## 📑 Daftar Isi
1. [Tentang Project](#-tentang-project)
2. [Fitur Utama](#-fitur-utama)
3. [Tech Stack & Prasyarat](#-tech-stack--prasyarat)
4. [⚡ Cara Instalasi Paling Cepat (1-Click Setup)](#-cara-instalasi-paling-cepat-1-click-setup)
5. [📖 Alur Instalasi Manual (Step-by-Step)](#-alur-instalasi-manual-step-by-step)
6. [🔑 Kredensial Demo & URL Akses](#-kredensial-demo--url-akses)
7. [📂 Struktur Directory Project](#-struktur-directory-project)
8. [🛠️ Troubleshooting & FAQ](#-troubleshooting--faq)

---

## ℹ️ Tentang Project

**Sobatweb (Edusite Platform)** adalah platform website builder khusus sekolah yang memungkinkan setiap sekolah memiliki website resmi tersendiri (`[subdomain].sobat.com`). 

Sistem ini dilengkapi dengan:
1. **SuperAdmin Portal**: Pusat kontrol platform untuk mengelola seluruh sekolah, pengguna, subdomain, template, kuota storage, serta audit aktivitas sistem.
2. **Dashboard Sekolah & Visual Editor**: Tempat pengelola sekolah menyusun struktur halaman, mengedit teks & gambar secara *inline*, serta mempublikasikan website secara real-time.

---

## ✨ Fitur Utama

### 🛡️ 1. SuperAdmin Control Center
- **Dashboard Statistik Real-time**: Total Sekolah, Sekolah Aktif, Pending Verification, Suspended, Total Website, Published, Subdomain, & Template.
- **Manajemen Sekolah**: Buat sekolah baru, ubah status (`Active`, `Pending`, `Suspended`, `Soft Delete`), reset password, dan lihat kuota storage.
- **Mode Tenant Access**: Buka dashboard dan Visual Editor milik sekolah tertentu langsung dari portal admin tanpa merusak data tenant.
- **Katalog Template**: Duplicate, tambah, atau aktifkan/nonaktifkan template website.
- **Manajemen Subdomain**: Monitoring & pemblokiran nama subdomain khusus (*reserved names* seperti `admin`, `api`, `app`).
- **Storage & Audit Log**: Pemantauan penggunaan storage per sekolah (Peringatan 80%, Critical 90%, Full 100%) dan log audit aktivitas sistem.
- **Trash Bin**: Pemulihan data sekolah yang di-soft delete atau permanent delete.

### 🏫 2. Dashboard User Sekolah
- **Statistik Website**: Status publikasi, total halaman, file media, dan timestamp publikasi terakhir.
- **Visual Editor Canvas**:
  - Edit teks & gambar secara langsung pada canvas (*inline contenteditable editing* tanpa melompat).
  - Tambah, hapus, duplikat, urutkan (*reorder*), atau sembunyikan section.
  - Penyesuaian tema visual (palet warna, radius sudut) & metadata SEO.
  - Responsive Device Preview (Desktop, Tablet, Mobile).

### 🔒 3. Unified Authentication
- Single login portal yang secara otomatis mengenali peran pengguna (`admin` atau `school`) dan mengarahkan ke dashboard yang sesuai.

---

## 💻 Tech Stack & Prasyarat

### **Tech Stack**:
- **Frontend**: Vue 3 (`Composition API`), TypeScript, Vite, Tailwind CSS v4, Pinia, Axios, Vue Router.
- **Backend**: Bun / Node.js, Hono Framework, TypeScript, MySQL (Driver `mysql2/promise`), Zod Validation, JWT Auth.

### **Prasyarat Sistem (Prerequisites)**:
Pastikan perangkat Anda sudah terinstall:
- **Node.js** (v18.0.0 atau lebih baru)
- **Bun** (Rekomendasi) atau **npm**
- **MySQL Server** (v8.0+ atau via XAMPP / Laragon / Docker)

---

## ⚡ Cara Instalasi Paling Cepat (1-Click Setup)

Kami menyediakan script otomatisasi installer untuk mempermudah penginstalan dalam **1 kali klik/perintah**.

### 🪟 Bagi Pengguna Windows:
1. Pastikan **MySQL Server** di komputer Anda sudah aktif (misal: jalankan Apache & MySQL dari XAMPP/Laragon).
2. Double click file **`install.bat`** di root folder project.
   - Script akan otomatis menyalin `.env`, menginstall seluruh dependensi `backend` & `frontend`, serta membuat database & seeding.
3. Setelah selesai, double click file **`start.bat`** untuk menjalankan aplikasi!

### 🐧 Bagi Pengguna Linux / macOS:
Jalankan perintah berikut pada terminal:
```bash
# 1. Jalankan script setup otomatis
npm run setup

# 2. Jalankan server aplikasi
npm run dev
```

---

## 📖 Alur Instalasi Manual (Step-by-Step)

Jika Anda ingin menginstall secara manual langkah demi langkah, ikuti panduan di bawah ini:

### **Langkah 1: Clone Repository**
```bash
git clone https://github.com/barwp/Sobatweb.git
cd Sobatweb
```

### **Langkah 2: Siapkan Database MySQL**
Buat database baru bernama `sobatweb` di MySQL Anda (misal via phpMyAdmin / MySQL CLI):
```sql
CREATE DATABASE sobatweb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### **Langkah 3: Konfigurasi Environment (`.env`)**

#### A. Backend Environment (`backend/.env`)
Salin file `backend/.env.example` menjadi `backend/.env`:
```bash
# Windows PowerShell
Copy-Item backend/.env.example backend/.env

# Linux/macOS
cp backend/.env.example backend/.env
```
Isi konfigurasi `backend/.env`:
```env
PORT=8080
FRONTEND_URL=http://localhost:5180
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sobatweb
DB_USERNAME=root
DB_PASSWORD=
JWT_SECRET=change-this-secret-at-least-32-characters
```

#### B. Frontend Environment (`frontend/.env`)
Salin file `frontend/.env.example` menjadi `frontend/.env`:
```bash
# Windows PowerShell
Copy-Item frontend/.env.example frontend/.env

# Linux/macOS
cp frontend/.env.example frontend/.env
```
Isi konfigurasi `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8080/api
```

### **Langkah 4: Install Dependencies**
```bash
# Install backend dependencies
cd backend
bun install   # atau: npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### **Langkah 5: Migrasi Database & Data Seeding**
Jalankan migrasi struktur tabel & data awal (superadmin, sekolah demo, template, dsb):
```bash
cd ../backend
bun run migrate
bun run seed
```

### **Langkah 6: Jalankan Server Application**
Buka 2 jendela terminal tersendiri:

**Terminal 1 (Backend API Server)**:
```bash
cd backend
bun run dev
# Server berjalan di http://localhost:8080
```

**Terminal 2 (Frontend Dev Server)**:
```bash
cd frontend
npm run dev
# Server berjalan di http://localhost:5180
```

---

## 🔑 Kredensial Demo & URL Akses

Setelah server berjalan, Anda dapat mengakses portal melalui browser:

| Portal / Akses | URL | Email Login Demo | Password |
| :--- | :--- | :--- | :--- |
| **Halaman Utama / Login** | `http://localhost:5180/login` | - | - |
| **SuperAdmin Portal** | `http://localhost:5180/admin` | `superadmin@edusite.id` | `adminsecret` |
| **User Sekolah (SMK Sobat)** | `http://localhost:5180/dashboard` | `admin@smksobat.sch.id` | `password123` |
| **Backend REST API** | `http://localhost:8080/api` | - | - |

> 💡 **Tip Login Cepat**: Pada halaman login, Anda dapat mengklik tombol chip **[🛡️ SuperAdmin]** atau **[🔑 User Sekolah]** untuk mengisi email & password demo secara otomatis dengan 1-klik!

---

## 📂 Struktur Directory Project

```text
Sobatweb/
├── install.bat                 # Script installer 1-click Windows
├── start.bat                   # Script runner 1-click Windows
├── install.sh                  # Script installer 1-click Linux/macOS
├── start.sh                    # Script runner 1-click Linux/macOS
├── package.json                # Root monorepo configuration
├── scripts/                    # Node.js helper scripts (setup & dev launcher)
│   ├── setup.mjs
│   └── dev.mjs
├── backend/                    # SobatBE REST API (Bun/Hono/MySQL)
│   ├── config/                 # Konfigurasi Zod environment & DB pool
│   ├── controllers/            # Controller endpoints API
│   ├── database/               # File migrasi SQL & seeder MySQL
│   ├── middleware/             # Rate limiter, auth, errorHandler
│   ├── routes/                 # Handlers & Legacy Admin routes
│   └── storage/                # Folder penyimpanan file upload lokal
└── frontend/                   # Client Web App & Visual Editor (Vue 3/Vite)
    ├── src/
    │   ├── components/         # Visual Editor, Modal, Sidebar, Tenant Banner
    │   ├── layouts/            # AdminLayout, DashboardLayout, EditorLayout
    │   ├── services/           # Service API Client (Axios)
    │   ├── stores/             # Pinia stores (Auth, Editor, Section, Admin)
    │   └── views/              # View halaman Admin, Dashboard, Auth, Editor
    └── vite.config.ts          # Konfigurasi dev server port (5180) & proxy
```

---

## 🛠️ Troubleshooting & FAQ

### 1. **Kredensial SuperAdmin Gagal Login (`401 Unauthorized`)**
- Pastikan Anda menggunakan email `superadmin@edusite.id` dengan password `adminsecret`.
- Jika database belum di-seed, jalankan `bun run seed` pada folder `backend/`.

### 2. **Error `Connection Refused` pada Database MySQL**
- Pastikan service MySQL pada perangkat Anda sudah aktif (`Port 3306`).
- Pastikan nama database `sobatweb` sudah dibuat di MySQL.

### 3. **Port 5180 atau 8080 sudah digunakan oleh aplikasi lain**
- Anda dapat mengganti port backend di `backend/.env` (misal `PORT=9000`).
- Jangan lupa sesuaikan `VITE_API_BASE_URL` di `frontend/.env` dan `target` di `frontend/vite.config.ts`.

---

## 📄 Lisensi & Hak Cipta

Copyright © 2026 Vincent Luhulima. All Rights Reserved.  
*Sobatweb & Edusite Multi-Tenant Platform.*
