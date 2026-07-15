# SIPMBG Server

Backend server untuk SIPMBG menggunakan Node.js, Express, dan SQLite.

## Setup

### 1. Install dependencies
```bash
cd server
npm install
```

### 2. Run database migration
```bash
npm run migrate
```

### 3. Start server
```bash
npm run dev        # Development mode dengan auto-reload
npm start          # Production mode
```

Server akan berjalan di `http://localhost:5000`

## API Endpoints

### Schools (Monitoring Data)
- `GET /api/schools` - Get all schools
- `GET /api/schools/:id` - Get single school
- `POST /api/schools` - Create new school
- `PUT /api/schools/:id` - Update school
- `DELETE /api/schools/:id` - Delete school

### Feedbacks (Pengaduan & Testimonial)
- `GET /api/feedbacks` - Get all feedbacks
- `GET /api/feedbacks/:id` - Get single feedback
- `POST /api/feedbacks` - Create new feedback
- `PUT /api/feedbacks/:id` - Update feedback (add response)
- `DELETE /api/feedbacks/:id` - Delete feedback

### Locations (SPPG Distribution Centers)
- `GET /api/locations` - Get all locations
- `GET /api/locations/:id` - Get single location
- `POST /api/locations` - Create new location
- `PUT /api/locations/:id` - Update location
- `DELETE /api/locations/:id` - Delete location

### Notifications
- `GET /api/notifications` - Get all notifications
- `GET /api/notifications/:id` - Get single notification
- `POST /api/notifications` - Create new notification
- `PUT /api/notifications/:id/read` - Mark as read
- `DELETE /api/notifications/:id` - Delete notification

### Analytics & Dashboard Stats
- `GET /api/analytics/stats` - Get dashboard statistics
- `GET /api/analytics/schools-by-province` - Schools distribution by province
- `GET /api/analytics/feedback-ratings` - Feedback rating distribution
- `GET /api/analytics/distribution-trend` - Distribution trend data
- `GET /api/analytics/budget` - Budget analytics

### Health Check
- `GET /api/health` - Server health status

## Database Schema

### Schools
- `id` (UUID, Primary Key)
- `name` (String)
- `province` (String)
- `menu` (String)
- `nutritionScore` (Real, default: 96)
- `distribution_status` (String, default: 'Active')
- `created_at` (DateTime)

### Feedbacks
- `id` (UUID, Primary Key)
- `nama` (String)
- `peran` (String)
- `sekolah` (String)
- `rating` (Integer)
- `komentar` (String)
- `foto` (String, nullable)
- `balasan` (String, nullable)
- `created_at` (DateTime)

### SPPG Locations
- `id` (UUID, Primary Key)
- `name` (String)
- `province` (String)
- `lat` (Real)
- `lng` (Real)
- `status` (String, default: 'Active')
- `packages_distributed` (Integer)
- `created_at` (DateTime)

### Notifications
- `id` (UUID, Primary Key)
- `type` (String)
- `title` (String)
- `message` (String)
- `icon` (String)
- `isRead` (Boolean)
- `created_at` (DateTime)

## Development Notes

- Database file stored at: `server/src/db/sipmbg.db`
- CORS enabled for frontend development
- Auto-generated UUIDs for all resources
- Timestamps automatically set for all records
