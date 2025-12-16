# Recording App - Electron Version

Aplikasi recording pembelajaran untuk guru dan siswa yang dikonversi ke Electron.

## 🚀 Fitur

- **Multi-role**: Admin, Guru, Siswa, Orang Tua
- **Recording Management**: Upload, stream, dan download video pembelajaran
- **Live Streaming**: Real-time video streaming dengan WebRTC
- **User Management**: Kelola user, kelas, mata pelajaran
- **Responsive Design**: UI yang modern dan responsif
- **Desktop App**: Aplikasi desktop dengan Electron

## 📋 Prerequisites

- Node.js (v16 atau lebih baru)
- npm atau yarn
- MySQL database

## 🛠️ Installation

1. **Clone repository**
```bash
git clone <repository-url>
cd recording-app
```

2. **Install dependencies**
```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

3. **Setup database**
```bash
# Masuk ke folder backend
cd backend

# Jalankan script untuk setup database
node scripts/seedAdmin.js
node scripts/seedGuru.js
node scripts/seedSiswa.js
```

4. **Configure environment**
```bash
# Copy file config
cp backend/config/config.example.js backend/config/config.js

# Edit file config sesuai database Anda
```

## 🎯 Development

### Development Mode
```bash
# Jalankan semua service (backend, frontend, electron)
npm run dev
```

### Individual Services
```bash
# Backend only
npm run dev:backend

# Frontend only  
npm run dev:frontend

# Electron only
npm run dev:electron
```

## 📦 Build & Distribution

### Build untuk Production
```bash
# Build frontend
npm run build:frontend

# Build electron app
npm run build:electron
```

### Create Installer
```bash
# Build dan buat installer
npm run dist
```

## 🏗️ Project Structure

```
recording-app/
├── electron/                 # Electron files
│   ├── main.js             # Main process
│   ├── preload.js          # Preload script
│   └── backend-server.js   # Backend integration
├── frontend/               # React frontend
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/                # Node.js backend
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── server.js
├── assets/                 # App assets
│   └── icon.svg
└── package.json
```

## 🔧 Configuration

### Database Configuration
Edit `backend/config/config.js`:
```javascript
module.exports = {
  development: {
    username: 'your_username',
    password: 'your_password',
    database: 'recording_db',
    host: 'localhost',
    dialect: 'mysql'
  }
};
```

### Electron Configuration
Edit `package.json` build section untuk custom build options.

## 🎨 Features

### Admin Panel
- Kelola user (guru, siswa)
- Kelola kelas dan mata pelajaran
- Monitoring sistem

### Guru Panel  
- Upload video pembelajaran
- Live streaming
- Kelola jadwal
- Monitoring siswa

### Siswa Panel
- Tonton video pembelajaran
- Akses live streaming
- Lihat jadwal
- Download materi

### Orang Tua Panel
- Monitor aktivitas anak
- Akses live streaming
- Lihat progress

## 🚀 Deployment

### Windows
```bash
npm run dist
# Output: dist/Recording App Setup.exe
```

### macOS
```bash
npm run dist
# Output: dist/Recording App.dmg
```

### Linux
```bash
npm run dist
# Output: dist/Recording App.AppImage
```

## 🔒 Security

- Context isolation enabled
- Node integration disabled
- Preload script untuk safe IPC
- CORS configured
- Input validation

## 🐛 Troubleshooting

### Backend tidak start
1. Cek MySQL connection
2. Pastikan database sudah dibuat
3. Cek port 3000 tidak terpakai

### Frontend tidak load
1. Cek Vite dev server (port 5173)
2. Pastikan backend sudah running
3. Cek console untuk error

### Electron tidak start
1. Pastikan backend dan frontend running
2. Cek Node.js version
3. Reinstall dependencies

## 📝 License

MIT License

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request
