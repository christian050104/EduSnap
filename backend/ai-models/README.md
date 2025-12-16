# AI Face Recognition Models

Folder ini berisi model AI untuk face detection dan recognition menggunakan Face-API.js.

## 📁 File Files

- `ssd_mobilenetv1_model-*` - Model untuk face detection
- `face_recognition_model-*` - Model untuk face recognition (128 dimensi)
- `face_landmark_68_model-*` - Model untuk landmark facial features

## 🚀 Cara Setup

### 1. Copy models ke frontend
Models harus dicopy ke frontend untuk digunakan di browser:

```bash
# Jalankan script dari root project
node setup-face-models.js
```

Atau copy manual:
```bash
# Windows
xcopy backend\ai-models\*.* frontend\public\weights\ /Y

# Linux/Mac
cp -r backend/ai-models/* frontend/public/weights/
```

### 2. Install face-api.js di frontend
```bash
cd frontend
npm install face-api.js
```

### 3. Load models di aplikasi
```javascript
import * as faceapi from 'face-api.js';

// Load models
await Promise.all([
  faceapi.nets.ssdMobilenetv1.loadFromUri('/weights'),
  faceapi.nets.faceRecognitionNet.loadFromUri('/weights'),
  faceapi.nets.faceLandmark68Net.loadFromUri('/weights')
]);
```

## 📝 Catatan

- ✅ Models sudah di `frontend/public/weights/` dan siap digunakan
- ✅ Models di-ignore oleh `.gitignore` karena ukurannya besar
- ✅ Script `setup-face-models.js` di root project untuk copy ulang jika perlu
- ⚠️ Models ini untuk Face-API.js yang berjalan di browser/client-side

## 🔧 Update Models

Jika ingin update models:
1. Download models baru ke folder ini
2. Jalankan `node setup-face-models.js` untuk copy ke frontend
3. Rebuild frontend jika perlu

