const { Recording } = require('../models');
const { logActivity } = require('./activityLogController');
const path = require('path');
const fs = require('fs');

// Upload recording
exports.uploadRecording = async (req, res) => {
  try {
    const { guru, mapel, kelas, judul } = req.body;

    console.log('Upload body:', req.body); // ✅ cek apa yg dikirim frontend

    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    if (!guru || !mapel || !kelas) {
      return res.status(400).json({ error: 'Guru, mapel, dan kelas wajib diisi' });
    }

    const filename = req.file.filename;
    await Recording.create({ 
      filename, 
      guru, 
      mapel, 
      kelas, 
      judul: judul || `Rekaman ${mapel} - ${kelas}`,
      uploadedAt: new Date() 
    });

    res.json({ success: true, filename });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: 'Gagal upload recording' });
  }
};


// List recordings
exports.listRecordings = async (req, res) => {
  try {
    // Optional limit via query string
    const limit = req.query && req.query.limit ? parseInt(req.query.limit) : undefined;
    const recordings = await Recording.findAll({ 
      order: [['uploadedAt', 'DESC']],
      ...(limit ? { limit } : {})
    });
    // Add URL for each recording
    // Gunakan host dari request agar port/origin sesuai (hindari hardcode 3000)
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const recordingsWithUrl = recordings.map(rec => {
      // Ensure uploadedAt is a Date object
      const uploadedDate = new Date(rec.uploadedAt);
      
      return {
        id: rec.id,
        filename: rec.filename,
        guru: rec.guru,
        mapel: rec.mapel,
        kelas: rec.kelas,
        uploadedAt: rec.uploadedAt,
        judul: `Rekaman ${rec.mapel} - ${rec.kelas}`,
        url: `${baseUrl}/api/recording/stream/${rec.filename}`,
        tanggal: uploadedDate.toLocaleDateString('id-ID', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      };
    });
    res.json(recordingsWithUrl);
  } catch (err) {
    console.error('Error in listRecordings:', err);
    res.status(500).json({ error: 'Gagal mengambil data recording' });
  }
};

// Get unique kelas values
exports.getKelasList = async (req, res) => {
  try {
    const recordings = await Recording.findAll({
      attributes: ['kelas'],
      group: ['kelas'],
      order: [['kelas', 'ASC']]
    });
    const kelasList = recordings.map(rec => ({ id: rec.kelas, nama: rec.kelas }));
    res.json(kelasList);
  } catch (err) {
    res.status(500).json({ error: 'Gagal mengambil data kelas' });
  }
};

// Download recording
// Download recording dengan nama file rapi
exports.downloadRecording = async (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(__dirname, '../uploads', filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File tidak ditemukan' });
  }

  // Cari record di DB biar dapat info mapel & kelas
  const record = await Recording.findOne({ where: { filename } });
  if (!record) {
    return res.status(404).json({ error: 'Recording metadata tidak ditemukan' });
  }

  // Tentukan nama file untuk user, misalnya "Agama-11.mp4"
  const downloadName = `${record.mapel || 'recording'}-${record.kelas || ''}.mp4`;

  res.download(filePath, downloadName);  // <-- ini kuncinya
};


// Stream recording (for video playback)
exports.streamRecording = (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(__dirname, '../uploads', filename);
  
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File tidak ditemukan' });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  // Set CORS headers for video streaming
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD');
  res.setHeader('Access-Control-Allow-Headers', 'Range');
  res.setHeader('Accept-Ranges', 'bytes');

  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunksize = (end - start) + 1;
    const file = fs.createReadStream(filePath, { start, end });
    const head = {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunksize,
      'Content-Type': 'video/mp4',
      'Cache-Control': 'no-cache',
    };
    res.writeHead(206, head);
    file.pipe(res);
  } else {
    const head = {
      'Content-Length': fileSize,
      'Content-Type': 'video/mp4',
      'Cache-Control': 'no-cache',
    };
    res.writeHead(200, head);
    fs.createReadStream(filePath).pipe(res);
  }
};

// Get recordings by kelas and mapel
exports.getRecordingByKelasMapel = async (req, res) => {
  try {
    const { kelas, mapel } = req.params;
    console.log('Fetching recordings for:', { kelas, mapel });
    
    // Ambil mapping kelas secara dinamis dari database
    const { Kelas } = require('../models');
    const kelasData = await Kelas.findAll({
      attributes: ['id', 'nama']
    });
    
    // Buat mapping dinamis: nama kelas -> ID kelas
    const kelasMapping = {};
    kelasData.forEach(k => {
      kelasMapping[k.nama] = k.id.toString();
      kelasMapping[k.id.toString()] = k.id.toString(); // Juga mapping untuk ID
    });
    
    console.log('Dynamic kelas mapping:', kelasMapping);
    console.log('Using kelas mapping:', kelasMapping[kelas] || kelas);
    
    // Coba cari dengan mapping kelas terlebih dahulu
    let recordings = await Recording.findAll({
      where: { 
        kelas: kelasMapping[kelas] || kelas,
        mapel: mapel
      },
      order: [['uploadedAt', 'DESC']]
    });
    
    console.log(`First search found ${recordings.length} recordings`);
    
    // Jika tidak ditemukan, coba cari dengan nama kelas langsung
    if (recordings.length === 0) {
      console.log('No recordings found with mapping, trying direct search...');
      recordings = await Recording.findAll({
        where: { 
          kelas: kelas,
          mapel: mapel
        },
        order: [['uploadedAt', 'DESC']]
      });
      console.log(`Direct search found ${recordings.length} recordings`);
    }
    
    // Debug: cek semua recording yang ada
    const allRecordings = await Recording.findAll();
    console.log('All recordings in database:', allRecordings.map(r => ({ id: r.id, kelas: r.kelas, mapel: r.mapel })));
    
    console.log(`Found ${recordings.length} recordings for ${kelas} - ${mapel}`);
    
    // Gunakan host dari request agar port/origin sesuai (hindari hardcode 3000)
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Add URL and formatted date for each recording
    const recordingsWithUrl = recordings.map(rec => {
      // Ensure uploadedAt is a Date object
      const uploadedDate = new Date(rec.uploadedAt);
      
      return {
        id: rec.id,
        filename: rec.filename,
        guru: rec.guru,
        mapel: rec.mapel,
        kelas: rec.kelas,
        uploadedAt: rec.uploadedAt,
        judul: `Rekaman ${rec.mapel} - ${rec.kelas}`,
        url: `${baseUrl}/api/recording/stream/${rec.filename}`,
        tanggal: uploadedDate.toLocaleDateString('id-ID', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      };
    });
    
    res.json(recordingsWithUrl);
  } catch (err) {
    console.error('Error in getRecordingByKelasMapel:', err);
    res.status(500).json({ error: 'Gagal mengambil data recording untuk kelas/mapel' });
  }
};

// Get recording counts by mapel
exports.getRecordingCounts = async (req, res) => {
  try {
    const { siswaId } = req.params;
    
    // Get all recordings
    const recordings = await Recording.findAll({
      order: [['uploadedAt', 'DESC']]
    });
    
    const counts = {};
    
    // Ambil mapping kelas secara dinamis dari database
    const { Kelas } = require('../models');
    const kelasData = await Kelas.findAll({
      attributes: ['id', 'nama']
    });
    
    // Buat mapping dinamis: nama kelas -> ID kelas
    const kelasMapping = {};
    kelasData.forEach(k => {
      kelasMapping[k.nama] = k.id.toString();
      kelasMapping[k.id.toString()] = k.id.toString(); // Juga mapping untuk ID
    });
    
    recordings.forEach((rec) => {
      // Gunakan mapping kelas untuk konsistensi
      const mappedKelas = kelasMapping[rec.kelas] || rec.kelas;
      const key = `${mappedKelas}-${rec.mapel}`;
      counts[key] = (counts[key] || 0) + 1;
      
      // Juga tambahkan dengan nama kelas asli untuk kompatibilitas
      const originalKey = `${rec.kelas}-${rec.mapel}`;
      if (originalKey !== key) {
        counts[originalKey] = (counts[originalKey] || 0) + 1;
      }
    });
    
    // Add additional metadata
    const result = {
      counts,
      totalRecordings: recordings.length,
      siswaId: siswaId,
      lastUpdated: new Date().toISOString()
    };
    
    res.json(result);
  } catch (err) {
    console.error('Error in getRecordingCounts:', err);
    res.status(500).json({ error: 'Gagal mengambil jumlah rekaman' });
  }
};

 // GET /api/recording/guru/:guruName
exports.getRecordingsByGuru = async (req, res) => {
  const { guruName } = req.params;
  try {
    const recordings = await Recording.findAll({
      where: { guru: guruName },  // filter berdasarkan kolom guru
      order: [['uploadedAt', 'DESC']]
    });
    res.json(recordings);
  } catch (err) {
    console.error("Error fetching recordings by guru:", err);
    res.status(500).json({ error: "Gagal mengambil recording guru" });
  }
};
