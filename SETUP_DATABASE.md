# SIPMBG dengan SQLite Database - Setup Guide

Panduan lengkap untuk menjalankan aplikasi SIPMBG dengan backend Node.js dan SQLite database.

## 🚀 Quick Start

### Terminal 1: Setup & Run Backend Server

```bash
# Navigasi ke folder server
cd server

# Install dependencies
npm install

# Setup database (create tables & seed data)
npm run migrate

# Start server dalam development mode
npm run dev
```

Backend akan berjalan di `http://localhost:5000`

### Terminal 2: Run Frontend Development Server

```bash
# Navigasi ke root folder
cd ..

# Build sudah dilakukan, tinggal run server Vite
pnpm dev
```

Frontend akan berjalan di `http://localhost:5173`

## 📊 Database Schema

Database SQLite otomatis dibuat di `server/src/db/sipmbg.db` dengan 6 table:

### 1. Schools (Monitoring Data)
- ID sekolah, nama, provinsi, menu harian, nutrition score, status distribusi

### 2. Feedbacks (Pengaduan & Testimoni)
- Nama pengirim, peran, sekolah asal, rating, komentar, foto, dan balasan admin

### 3. SPPG Locations (Pusat Distribusi)
- Lokasi geografis (lat/lng), status operasional, jumlah paket terdistribusi

### 4. Notifications (Notifikasi)
- Tipe, judul, pesan, ikon, status baca

### 5. Users (Untuk Future Use)
- Info pengguna sistem

### 6. Analytics (Untuk Future Use)
- Data historis metrik sistem

## 🔌 API Endpoints

Semua endpoint tersedia di `http://localhost:5000/api/`

### Schools
```
GET    /api/schools              # Daftar semua sekolah
GET    /api/schools/:id          # Detail sekolah
POST   /api/schools              # Tambah sekolah
PUT    /api/schools/:id          # Update sekolah
DELETE /api/schools/:id          # Hapus sekolah
```

### Feedbacks
```
GET    /api/feedbacks            # Daftar feedback
GET    /api/feedbacks/:id        # Detail feedback
POST   /api/feedbacks            # Submit feedback baru
PUT    /api/feedbacks/:id        # Update balasan
DELETE /api/feedbacks/:id        # Hapus feedback
```

### Locations
```
GET    /api/locations            # Daftar pusat distribusi
GET    /api/locations/:id        # Detail lokasi
POST   /api/locations            # Tambah lokasi
PUT    /api/locations/:id        # Update lokasi
DELETE /api/locations/:id        # Hapus lokasi
```

### Notifications
```
GET    /api/notifications        # Daftar notifikasi
GET    /api/notifications/:id    # Detail notifikasi
POST   /api/notifications        # Buat notifikasi
PUT    /api/notifications/:id/read  # Mark as read
DELETE /api/notifications/:id    # Hapus notifikasi
```

### Analytics & Stats
```
GET    /api/analytics/stats           # Dashboard stats
GET    /api/analytics/schools-by-province  # Distribusi sekolah
GET    /api/analytics/feedback-ratings    # Rating distribution
GET    /api/analytics/distribution-trend  # Trend distribusi
GET    /api/analytics/budget              # Budget analytics
```

### Health Check
```
GET    /api/health               # Status server
```

## 🎯 Fitur yang Sudah Terhubung ke Database

### Dashboard (/)
- ✅ School Monitoring Table - fetch dari database
- ✅ SPPG Location Map - lokasi dari database
- ✅ Dashboard Stats - aggregasi data dari database
- ✅ Notifications - notifikasi real-time dari database
- ✅ Feedback Display - testimonial dari database

### Feedback Page (/feedback)
- ✅ Submit Feedback - disimpan ke database
- ✅ Display Public Feedbacks - fetch dari database
- ✅ Rating Distribution - analytics dari database

### Account Page (/account)
- ⚠️ User Settings - siap untuk integrasi (form local state)
- ⚠️ Preferences - siap untuk integrasi (form local state)

## 📝 Contoh Request

### Get semua sekolah
```bash
curl http://localhost:5000/api/schools
```

### Submit feedback baru
```bash
curl -X POST http://localhost:5000/api/feedbacks \
  -H "Content-Type: application/json" \
  -d '{
    "nama": "Budi Santoso",
    "peran": "Orang Tua Siswa",
    "sekolah": "SDN Manggarai 01",
    "rating": 5,
    "komentar": "Makanannya enak dan bergizi!",
    "foto": "https://..."
  }'
```

### Get dashboard stats
```bash
curl http://localhost:5000/api/analytics/stats
```

## 🛠️ Troubleshooting

### Port sudah digunakan
```bash
# Ubah port di server/.env
PORT=5001  # Atau port lain yang tersedia
```

### Database error
```bash
# Reset database
rm server/src/db/sipmbg.db
npm run migrate
```

### CORS error di frontend
Pastikan backend running di port 5000. Frontend dikonfigurasi untuk connect ke `http://localhost:5000`

## 📂 File Structure

```
SIPMBG/
├── server/                    # Backend Node.js + Express
│   ├── src/
│   │   ├── db/
│   │   │   ├── init.js       # Database initialization
│   │   │   └── migrate.js    # Schema & seed data
│   │   ├── routes/
│   │   │   ├── schools.js
│   │   │   ├── feedbacks.js
│   │   │   ├── locations.js
│   │   │   ├── notifications.js
│   │   │   └── analytics.js
│   │   └── index.js          # Main server file
│   ├── .env
│   ├── package.json
│   └── README.md
│
├── src/                       # Frontend React + Vite
│   ├── app/
│   │   ├── services/
│   │   │   └── api.ts        # API client
│   │   ├── pages/
│   │   ├── components/
│   │   └── App.tsx
│   └── main.tsx
│
├── pnpm-workspace.yaml       # Workspace config
└── README.md
```

## 🚀 Next Steps

1. ✅ Setup sudah selesai dengan semua fitur terhubung database
2. 📊 Jalankan kedua terminal (backend & frontend) sesuai Quick Start
3. 🧪 Test semua fitur di aplikasi
4. 📱 Deploy ke production (Vercel frontend, Railway/Heroku backend)

Semua fitur SIPMBG sekarang menggunakan SQLite database yang persisten!
