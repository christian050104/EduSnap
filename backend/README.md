# Recording App Backend

Backend server untuk aplikasi perekaman kelas dengan Node.js, Express, dan MySQL.

## 🏗️ Arsitektur

```
Aplikasi Mobile/Web
      |
      v
   [API Upload] ----> [Server] ----> [Folder Penyimpanan Video]
      |
      v
   [API List/Akses] ----> [Database] (metadata video)
```

## 🚀 Teknologi

- **Server**: Node.js/Express
- **Database**: PostgreSQL
- **Storage**: Local file system
- **File Upload**: Multer
- **CORS**: Enabled for cross-origin requests

## 📋 Prerequisites

- Node.js (v14+)
- PostgreSQL Server
- pgAdmin (untuk development, optional)

## ⚙️ Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup
1. Buat database PostgreSQL:
```sql
CREATE DATABASE recording_app;
```

2. Database akan otomatis dibuat saat server pertama kali dijalankan.

### 3. Environment Configuration
Buat file `.env` di root backend:
```env
# Server Configuration
PORT=3001
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=password
DB_NAME=recording_app
DB_PORT=5432

# File Upload Configuration
MAX_FILE_SIZE=104857600
UPLOAD_PATH=./uploads

# Security
JWT_SECRET=your-secret-key-here
ACCESS_TOKEN_EXPIRY=30
```

### 4. Start Server
```bash
node server.js
```

Server akan berjalan di `http://localhost:3001`

## 📚 API Documentation

### 1. Upload Recording
**POST** `/api/upload-recording`

Upload file rekaman ke server.

**Request:**
- Content-Type: `multipart/form-data`
- Body:
  - `recording`: File video (webm, mp4, etc.)
  - `timestamp`: ISO timestamp (optional)
  - `type`: Recording type - 'ifp', 'siswa', 'live' (default: 'ifp')

**Response:**
```json
{
  "success": true,
  "id": 1,
  "url": "http://localhost:3001/uploads/recording_1234567890.webm",
  "parentUrl": "http://localhost:3001/api/parent-access/abc123def456",
  "filename": "recording_1234567890.webm",
  "size": 1024000,
  "message": "Recording uploaded successfully"
}
```

### 2. List Recordings
**GET** `/api/recordings`

Mendapatkan daftar rekaman.

**Query Parameters:**
- `type`: Filter by recording type (optional)
- `limit`: Number of records (default: 50)
- `offset`: Pagination offset (default: 0)

**Response:**
```json
{
  "success": true,
  "recordings": [
    {
      "id": 1,
      "filename": "recording_1234567890.webm",
      "originalName": "rekaman-ifp.webm",
      "fileSize": 1024000,
      "recordingType": "ifp",
      "uploadTimestamp": "2024-01-15T10:30:00.000Z",
      "serverUrl": "http://localhost:3001/uploads/recording_1234567890.webm",
      "parentUrl": "http://localhost:3001/api/parent-access/abc123def456",
      "status": "completed",
      "metadata": {
        "timestamp": "2024-01-15T10:30:00.000Z",
        "uploadTime": "2024-01-15T10:30:00.000Z",
        "contentType": "video/webm"
      }
    }
  ]
}
```

### 3. Parent Access
**GET** `/api/parent-access/:token`

Halaman khusus untuk orang tua mengakses rekaman.

**Response:**
HTML page dengan video player dan download link.

### 4. Delete Recording
**DELETE** `/api/recordings/:id`

Hapus rekaman dari server dan database.

**Response:**
```json
{
  "success": true,
  "message": "Recording deleted successfully"
}
```

### 5. Health Check
**GET** `/api/health`

Cek status server.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600
}
```

## 🗄️ Database Schema

### Table: `recordings`
```sql
CREATE TABLE recordings (
  id SERIAL PRIMARY KEY,
  filename VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size BIGINT NOT NULL,
  duration INTEGER,
  recording_type VARCHAR(10) DEFAULT 'ifp' CHECK (recording_type IN ('ifp', 'siswa', 'live')),
  upload_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  parent_url VARCHAR(500),
  server_url VARCHAR(500),
  status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('uploading', 'completed', 'failed')),
  metadata JSONB,
  CONSTRAINT idx_timestamp_created (upload_timestamp),
  CONSTRAINT idx_type_created (recording_type)
);
```

### Table: `parent_access`
```sql
CREATE TABLE parent_access (
  id SERIAL PRIMARY KEY,
  recording_id INTEGER NOT NULL,
  access_token VARCHAR(255) UNIQUE NOT NULL,
  parent_email VARCHAR(255),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recording_id) REFERENCES recordings(id) ON DELETE CASCADE,
  CONSTRAINT idx_token_created (access_token),
  CONSTRAINT idx_expires_created (expires_at)
);
```

## 📁 File Structure

```
backend/
├── server.js          # Main server file
├── config.js          # Configuration
├── package.json       # Dependencies
├── uploads/           # Video storage directory
└── README.md         # This file
```

## 🔧 Features

- ✅ File upload dengan validasi
- ✅ Database storage dengan metadata
- ✅ Parent access dengan token
- ✅ File management (delete)
- ✅ CORS enabled
- ✅ Error handling
- ✅ Health check endpoint
- ✅ Automatic database initialization
- ✅ File size limits (100MB)
- ✅ Video file validation

## 🚨 Security

- File type validation (video only)
- File size limits
- Access tokens for parent links
- Token expiration (30 days)
- CORS configuration
- Input validation

## 🔄 Development

### Hot Reload (Optional)
Install nodemon for development:
```bash
npm install -g nodemon
nodemon server.js
```

### Database Reset
```sql
DROP DATABASE recording_app;
CREATE DATABASE recording_app;
```

## 📞 Support

Untuk bantuan atau pertanyaan, silakan hubungi tim development. 