import { initDB, runAsync, allAsync } from './init.js';
import { v4 as uuidv4 } from 'uuid';

async function migrate() {
  try {
    await initDB();
    console.log('Starting database migration...');

    // Create schools table
    await runAsync(`
      CREATE TABLE IF NOT EXISTS schools (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        province TEXT NOT NULL,
        menu TEXT,
        nutritionScore REAL DEFAULT 96,
        distribution_status TEXT DEFAULT 'Active',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Schools table created');

    // Create feedback table
    await runAsync(`
      CREATE TABLE IF NOT EXISTS feedbacks (
        id TEXT PRIMARY KEY,
        nama TEXT NOT NULL,
        peran TEXT NOT NULL,
        sekolah TEXT NOT NULL,
        rating INTEGER NOT NULL,
        komentar TEXT NOT NULL,
        foto TEXT,
        balasan TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Feedbacks table created');

    // Create SPPG locations table
    await runAsync(`
      CREATE TABLE IF NOT EXISTS sppg_locations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        province TEXT NOT NULL,
        lat REAL NOT NULL,
        lng REAL NOT NULL,
        status TEXT DEFAULT 'Active',
        packages_distributed INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ SPPG Locations table created');

    // Create notifications table
    await runAsync(`
      CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        icon TEXT,
        isRead BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Notifications table created');

    // Create users table
    await runAsync(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        role TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Users table created');

    // Create analytics table
    await runAsync(`
      CREATE TABLE IF NOT EXISTS analytics (
        id TEXT PRIMARY KEY,
        metric_name TEXT NOT NULL,
        metric_value REAL NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✓ Analytics table created');

    // Seed data - Schools
    const existingSchools = await allAsync('SELECT COUNT(*) as count FROM schools');
    if (existingSchools[0].count === 0) {
      const schoolsData = [
        { name: 'SDN Manggarai 01', province: 'DKI Jakarta', menu: 'Nasi + Lauk + Sayur', status: 'Active' },
        { name: 'SDN Ciracas 02', province: 'DKI Jakarta', menu: 'Bubur + Telur + Buah', status: 'Active' },
        { name: 'SDN Bandung 05', province: 'Jawa Barat', menu: 'Nasi + Ayam + Brokoli', status: 'Active' },
        { name: 'SDN Surabaya 10', province: 'Jawa Timur', menu: 'Nasi + Ikan + Wortel', status: 'Inactive' },
        { name: 'SDN Medan 03', province: 'Sumatera Utara', menu: 'Nasi + Daging + Kacang', status: 'Active' },
        { name: 'SDN Yogya 07', province: 'DI Yogyakarta', menu: 'Nasi + Tempe + Daun Bayam', status: 'Active' },
        { name: 'SDN Makassar 04', province: 'Sulawesi Selatan', menu: 'Nasi + Tuna + Timun', status: 'Active' },
        { name: 'SDN Palembang 06', province: 'Sumatera Selatan', menu: 'Bubur Ayam + Sayuran', status: 'Active' },
      ];

      for (const school of schoolsData) {
        await runAsync(
          `INSERT INTO schools (id, name, province, menu, distribution_status) VALUES (?, ?, ?, ?, ?)`,
          [uuidv4(), school.name, school.province, school.menu, school.status]
        );
      }
      console.log('✓ Seeded 8 schools');
    }

    // Seed data - Feedbacks
    const existingFeedbacks = await allAsync('SELECT COUNT(*) as count FROM feedbacks');
    if (existingFeedbacks[0].count === 0) {
      const feedbacksData = [
        {
          nama: 'Ibu Siti Nurhaliza',
          peran: 'Orang Tua Siswa',
          sekolah: 'SDN Manggarai 01',
          rating: 5,
          komentar: 'Program makan bergizi ini sangat membantu anak saya. Kualitas makanannya terjaga dan bergizi.',
          foto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&auto=format',
          balasan: 'Terima kasih atas testimoni positifnya! Kami terus meningkatkan kualitas layanan.'
        },
        {
          nama: 'Pak Budi Santoso',
          peran: 'Guru Kelas',
          sekolah: 'SDN Ciracas 02',
          rating: 4,
          komentar: 'Sistem monitoring yang baik, tapi perlu perbaikan dalam koordinasi dengan supplier.',
          foto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&auto=format',
          balasan: null
        },
        {
          nama: 'Kepala Sekolah Ani',
          peran: 'Kepala Sekolah',
          sekolah: 'SDN Bandung 05',
          rating: 5,
          komentar: 'Platform SIPMBG sangat transparan dan mudah digunakan untuk monitoring.',
          foto: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&h=120&fit=crop&auto=format',
          balasan: 'Senang mendengar bahwa SIPMBG membantu transparansi di sekolah Anda.'
        }
      ];

      for (const feedback of feedbacksData) {
        await runAsync(
          `INSERT INTO feedbacks (id, nama, peran, sekolah, rating, komentar, foto, balasan) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [uuidv4(), feedback.nama, feedback.peran, feedback.sekolah, feedback.rating, feedback.komentar, feedback.foto, feedback.balasan]
        );
      }
      console.log('✓ Seeded 3 feedbacks');
    }

    // Seed data - SPPG Locations
    const existingLocations = await allAsync('SELECT COUNT(*) as count FROM sppg_locations');
    if (existingLocations[0].count === 0) {
      const locationsData = [
        { name: 'SPPG Jakarta Pusat', province: 'DKI Jakarta', lat: -6.1751, lng: 106.8274, packages: 18500 },
        { name: 'SPPG Jakarta Timur', province: 'DKI Jakarta', lat: -6.2349, lng: 106.8853, packages: 22000 },
        { name: 'SPPG Jakarta Barat', province: 'DKI Jakarta', lat: -6.1411, lng: 106.7509, packages: 19000 },
        { name: 'SPPG Bandung', province: 'Jawa Barat', lat: -6.9271, lng: 107.6064, packages: 15000 },
        { name: 'SPPG Surabaya', province: 'Jawa Timur', lat: -7.2575, lng: 112.7521, packages: 16500 },
        { name: 'SPPG Medan', province: 'Sumatera Utara', lat: 3.5952, lng: 98.6722, packages: 12000 },
        { name: 'SPPG Yogyakarta', province: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695, packages: 11000 },
        { name: 'SPPG Makassar', province: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327, packages: 13500 },
        { name: 'SPPG Palembang', province: 'Sumatera Selatan', lat: -2.9761, lng: 104.7553, packages: 10000 },
        { name: 'SPPG Semarang', province: 'Jawa Tengah', lat: -6.9664, lng: 110.4167, packages: 14000 },
      ];

      for (const location of locationsData) {
        await runAsync(
          `INSERT INTO sppg_locations (id, name, province, lat, lng, packages_distributed) VALUES (?, ?, ?, ?, ?, ?)`,
          [uuidv4(), location.name, location.province, location.lat, location.lng, location.packages]
        );
      }
      console.log('✓ Seeded 10 SPPG locations');
    }

    // Seed data - Notifications
    const existingNotifications = await allAsync('SELECT COUNT(*) as count FROM notifications');
    if (existingNotifications[0].count === 0) {
      const notificationsData = [
        { type: 'success', title: 'Paket Terdistribusi', message: 'SDN Manggarai 01 menerima 245 paket makanan hari ini', icon: '📦' },
        { type: 'warning', title: 'Anomali Terdeteksi', message: '3 sekolah menunjukkan pola aneh pada quality scores', icon: '⚠️' },
        { type: 'info', title: 'Laporan Bulanan', message: 'Laporan Mei 2024 sudah siap untuk diunduh', icon: 'ℹ️' },
        { type: 'error', title: 'Pengaduan Baru', message: 'Pengaduan dari wali murid di SDN Ciracas 02 menunggu respons', icon: '❌' },
      ];

      for (const notif of notificationsData) {
        await runAsync(
          `INSERT INTO notifications (id, type, title, message, icon) VALUES (?, ?, ?, ?, ?)`,
          [uuidv4(), notif.type, notif.title, notif.message, notif.icon]
        );
      }
      console.log('✓ Seeded 4 notifications');
    }

    console.log('\n✅ Database migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration error:', error);
    process.exit(1);
  }
}

migrate();
