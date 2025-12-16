const { Streaming } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../models/sequelize');
const path = require('path');
const fs = require('fs');
const axios = require("axios");

let streamingStats = {
  totalStreams: 0,
  totalDuration: 0, // in hours
  totalViewers: 0,
  activeStreams: 0,
  averageViewers: 0,
  streamHistory: [] // untuk tracking history
};

// Hapus mock data statis dan gunakan data dinamis sepenuhnya
// const mockStats = {
//   totalStreams: 12,
//   totalDuration: 48,
//   totalViewers: 156,
//   activeStreams: 0,
//   averageViewers: 13
// };

exports.startLive = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { guru, mapel, kelas, id } = req.body;
    console.log(`[API] startLive called by ${guru} (${mapel}-${kelas})`);

    const existingActive = await Streaming.findOne({
      where: { guru, mapel, kelas, status: 'aktif' },
      transaction,
    });

    if (existingActive) {
      console.log(`[Database] Menonaktifkan stream lama (${existingActive.streamKey})...`);
      await existingActive.update({
        status: 'non_aktif',
        endTime: new Date(),
      }, { transaction });
    }

    const newStream = await Streaming.create({
      id,
      guru,
      mapel,
      kelas,
      status: 'aktif',
      startTime: new Date(),
      viewers: 0,
    }, { transaction });

    console.log(`[Database] Stream baru dibuat dengan key: ${newStream.streamKey}`);

    await transaction.commit();
    return res.json({ success: true, streamKey: newStream.streamKey });
  } catch (error) {
    await transaction.rollback();
    console.error('❌ Error starting live stream:', error.message, error.stack);
    return res.status(500).json({
      success: false,
      error: 'Failed to start live stream',
      details: error.message,
    });
  }
};

exports.uploadLiveVideo = async (req, res) => {
  try {
    const { id, streamKey } = req.body;

    if (!req.file) {
      console.error("❌ uploadLiveVideo: Tidak ada file diterima.");
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    console.log("📦 uploadLiveVideo body:", { id, streamKey, filename: req.file.filename });

    let stream = null;

    // 1️⃣ Prioritas: cari berdasarkan streamKey
    if (streamKey) {
      stream = await Streaming.findOne({ where: { streamKey } });
    }

    // 2️⃣ Jika tidak ketemu, fallback ke id + status aktif
    if (!stream && id) {
      stream = await Streaming.findOne({ where: { id, status: "aktif" } });
    }

    // 3️⃣ Jika masih tidak ketemu, ambil record terbaru berdasarkan id
    if (!stream && id) {
      stream = await Streaming.findOne({
        where: { id },
        order: [["createdAt", "DESC"]],
      });
    }

    // 4️⃣ Jika tetap tidak ketemu, error
    if (!stream) {
      console.error("❌ Stream tidak ditemukan:", { id, streamKey });
      try {
        fs.unlinkSync(req.file.path);
      } catch {}
      return res.status(404).json({ success: false, error: "Stream not found" });
    }

    // Buat path relatif
    const relPath = `uploads/stream/${req.file.filename}`;

    // Update stream dengan path video
    await stream.update({
      videoPath: relPath,
      status: "non_aktif",
      endTime: new Date(),
    });

    console.log(`✅ Upload OK untuk ${stream.streamKey} → ${relPath}`);

    return res.json({
      success: true,
      message: "Live video uploaded & saved",
      videoPath: relPath,
      url: `http://localhost:4000/${relPath}`,
    });
  } catch (err) {
    console.error("❌ uploadLiveVideo error:", err);
    return res.status(500).json({ success: false, error: "Failed to upload live video" });
  }
};




exports.streamLiveVideo = (req, res) => {
  const { filename } = req.params;
  const filePath = path.join(__dirname, '../uploads/stream', filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File tidak ditemukan' });
  }

  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const range = req.headers.range;

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD');
  res.setHeader('Access-Control-Allow-Headers', 'Range');
  res.setHeader('Accept-Ranges', 'bytes');

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunksize = (end - start) + 1;
    const file = fs.createReadStream(filePath, { start, end });
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunksize,
      'Content-Type': 'video/mp4',
      'Cache-Control': 'no-cache',
    });
    file.pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': fileSize,
      'Content-Type': 'video/mp4',
      'Cache-Control': 'no-cache',
    });
    fs.createReadStream(filePath).pipe(res);
  }
};

exports.getHistoryByGuru = async (req, res) => {
  try {
    const { guru } = req.params;

    const history = await Streaming.findAll({
      where: { guru, status: 'non_aktif' },
      order: [['endTime', 'DESC']],
      attributes: ['id', 'mapel', 'kelas', 'startTime', 'endTime', 'viewers', 'duration', 'videoPath'],
    });

    const formatted = history.map(item => ({
      id: item.id,
      mapel: item.mapel,
      kelas: item.kelas,
      startTime: item.startTime,
      endTime: item.endTime,
      viewers: item.viewers,
      duration: item.duration,
      videoUrl: item.videoPath
        ? `http://localhost:4000/${item.videoPath}` // ✅ gunakan path dari DB
        : null,
    }));

    return res.json({ success: true, data: formatted });
  } catch (error) {
    console.error('❌ Error fetching live stream history:', error);
    return res.status(500).json({ success: false, error: 'Failed to fetch history' });
  }
};



exports.stopLive = async (req, res) => {
  try {
    const { id, streamKey } = req.body;

    // Cari stream aktif
    const whereClause = streamKey ? { streamKey } : { id, status: "aktif" };
    const stream = await Streaming.findOne({ where: whereClause });

    if (!stream) {
      return res.status(404).json({ success: false, message: "Stream not found" });
    }

    // Hitung durasi & update status di DB
    const endTime = new Date();
    const durationHours = (endTime - stream.startTime) / (1000 * 60 * 60);
    // Ambil viewer dari cache global socket (kalau ada)
    const currentViewers = global.viewers?.[stream.id] || stream.viewers || 0;
    await stream.update({
      status: "non_aktif",
      endTime,
      duration: durationHours,
      viewers: currentViewers, // simpan nilai terakhir
    });

    console.log(`[Database] Stream ${stream.id} stopped successfully (${currentViewers} viewers)`);

    // =====================================================
    // 🔹 1️⃣ Kirim notifikasi realtime ke semua viewer (Socket.IO utama)
    // =====================================================
    if (global.io) {
      global.io.to(stream.id).emit("streamStopped", {
        roomId: stream.id,
        message: "Live streaming telah berakhir oleh guru.",
      });
      console.log(`📡 [Socket] streamStopped emitted to room ${stream.id}`);
    } else {
      console.warn("⚠️ global.io not defined (socket belum siap)");
    }

    // =====================================================
    // 🔹 2️⃣ Kirim notifikasi ke Mediasoup server (port 8000)
    // =====================================================
    try {
      await axios.post("http://localhost:8000/api/notify-stop", {
        roomId: stream.id,
        message: "Live streaming telah berakhir oleh guru.",
      });
      console.log(`🎥 [Mediasoup] Notifikasi stop dikirim ke server media untuk room ${stream.id}`);
    } catch (err) {
      console.error(`❌ [Mediasoup] Gagal kirim notifikasi stop:`, err.message);
    }

    // =====================================================
    // 🔹 3️⃣ Respons ke client (guru)
    // =====================================================
    res.json({
      success: true,
      message: "Stream stopped successfully",
      data: {
        id: stream.id,
        duration: durationHours.toFixed(2),
        endTime,
      },
    });
  } catch (error) {
    console.error("❌ [Controller] Error stopping live stream:", error);
    res.status(500).json({
      success: false,
      error: "Failed to stop live stream",
      details: error.message,
    });
  }
};





exports.getActive = async (req, res) => {
  try {
    // Cleanup streams yang sudah lebih dari 24 jam
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await Streaming.update(
      { status: 'non_aktif', endTime: new Date() },
      { 
        where: { 
          status: 'aktif',
          startTime: { [Op.lt]: twentyFourHoursAgo }
        }
      }
    );
    
    const activeStreams = await Streaming.findAll({
      where: { status: 'aktif' },
      order: [['startTime', 'DESC']]
    });
    
    console.log("[API] /livestream/active requested. Total active streams:", activeStreams.length);
    console.log("[API] Active streams data:", activeStreams.map(s => ({ id: s.id, status: s.status, guru: s.guru, mapel: s.mapel })));
    return res.json(activeStreams);
  } catch (error) {
    console.error('Error fetching active streams:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch active streams' });
  }
};

exports.getStats = async (req, res) => {
  try {
    // Get stats from database
    const totalStreams = await Streaming.count();
    const activeStreams = await Streaming.count({ where: { status: 'aktif' } });
    const completedStreams = await Streaming.findAll({ 
      where: { status: 'non_aktif' },
      attributes: ['viewers', 'startTime', 'endTime']
    });
    
    // Calculate total duration and viewers
    let totalDuration = 0;
    let totalViewers = 0;
    
    completedStreams.forEach(stream => {
      if (stream.endTime && stream.startTime) {
        const durationHours = (new Date(stream.endTime) - new Date(stream.startTime)) / (1000 * 60 * 60);
        totalDuration += durationHours;
        totalViewers += stream.viewers || 0;
      }
    });
    
    // Calculate average viewers
    let averageViewers = 0;
    if (completedStreams.length > 0 && totalViewers > 0) {
      averageViewers = Math.round(totalViewers / completedStreams.length);
    }
    
    const stats = {
      totalStreams: totalStreams,
      totalDuration: Math.round(totalDuration * 100) / 100, // Round to 2 decimal places
      totalViewers: totalViewers,
      activeStreams: activeStreams,
      averageViewers: averageViewers
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Error fetching streaming stats:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch streaming stats' });
  }
};

exports.updateViewers = async (req, res) => {
  try {
    const { id, viewers } = req.body;

    console.log(`[API] updateViewers called with id=${id}, viewers=${viewers}`);

    // Cari stream aktif
    const stream = await Streaming.findOne({ where: { id, status: "aktif" } });
    if (!stream) {
      return res.status(404).json({ success: false, error: "Stream not found" });
    }

    // Tambah atau kurangi viewer
    const newViewers = Math.max(0, (stream.viewers || 0) + viewers);
    await stream.update({ viewers: newViewers });

    console.log(`[Database] Updated viewers for ${id}: ${newViewers}`);

    // Broadcast ke semua client
    if (global.io) {
      global.io.emit("viewerCountUpdate", { streamId: id, viewers: newViewers });
      console.log(`[Socket] Broadcast viewerCountUpdate for ${id}: ${newViewers}`);
    }

    res.json({ success: true, viewers: newViewers });
  } catch (error) {
    console.error("Error updating viewers:", error);
    res.status(500).json({ success: false, error: "Failed to update viewers" });
  }
};


// Get current viewer count for a specific stream
exports.getViewerCount = async (req, res) => {
  try {
    const { id } = req.params;
    const stream = await Streaming.findOne({ where: { id, status: 'aktif' } });

    if (!stream) {
      return res.status(404).json({ success: false, error: 'Stream not found' });
    }

    return res.json({
      success: true,
      streamId: id,
      viewers: stream.viewers || 0,
    });
  } catch (error) {
    console.error('Error fetching viewer count:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch viewer count' });
  }
};




exports.getStreamInfo = async (req, res) => {
  try {
    const { id } = req.params; // ini "xxviii_Probstat"

    const stream = await Streaming.findOne({
      where: { id, status: 'aktif' }
    });

    if (!stream) {
      return res.status(404).json({ success: false, error: 'Stream not found' });
    }

    const startTime = new Date(stream.startTime);
    const currentTime = new Date();
    const durationHours = (currentTime - startTime) / (1000 * 60 * 60);

    return res.json({
      success: true,
      guru: stream.guru,
      mapel: stream.mapel,
      kelas: stream.kelas,
      startTime: stream.startTime,
      viewers: stream.viewers || 0,
      duration: durationHours,
      streamId: stream.id,
      status: stream.status
    });
  } catch (error) {
    console.error('Error fetching stream info:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch stream info' });
  }
};


// Tambahkan fungsi untuk mendapatkan statistik satu stream
exports.getCurrentStreamStats = async (req, res) => {
  try {
    const { id } = req.params;
    
    const stream = await Streaming.findByPk(id);
    
    if (stream) {
      // Hitung durasi stream saat ini
      const startTime = new Date(stream.startTime);
      const currentTime = new Date();
      const durationHours = (currentTime - startTime) / (1000 * 60 * 60);
      
      const stats = {
        totalStreams: 1, // Selalu 1 karena ini hanya untuk stream saat ini
        totalDuration: durationHours,
        totalViewers: stream.viewers || 0,
        activeStreams: stream.status === 'aktif' ? 1 : 0,
        averageViewers: stream.viewers || 0 // Sama dengan total viewers untuk satu stream
      };
      
      res.json(stats);
    } else {
      res.status(404).json({ error: 'Stream not found' });
    }
  } catch (error) {
    console.error('Error fetching current stream stats:', error);
    res.status(500).json({ error: 'Failed to fetch current stream stats' });
  }
};


exports.resetStats = async (req, res) => {
  try {
    // Delete all streaming records from database
    await Streaming.destroy({ where: {} });
    
    // Reset in-memory stats
    streamingStats = {
      totalStreams: 0,
      totalDuration: 0,
      totalViewers: 0,
      activeStreams: 0,
      averageViewers: 0,
      streamHistory: []
    };
    
    console.log('[Database] All streaming records deleted and stats reset.');
    res.json({ success: true, message: 'Statistik berhasil direset' });
  } catch (error) {
    console.error('Error resetting stats:', error);
    res.status(500).json({ success: false, error: 'Failed to reset stats' });
  }
};


// Tambahkan di bagian atas file, setelah deklarasi variabel

// Fungsi untuk inisialisasi data awal jika belum ada data
const initializeDefaultStats = () => {
  // Hanya inisialisasi jika belum ada data
  if (streamingStats.totalStreams === 0 && streamingStats.streamHistory.length === 0) {
    // Nilai default minimal untuk tampilan awal
    streamingStats.totalStreams = 0;
    streamingStats.totalDuration = 0;
    streamingStats.totalViewers = 0;
    streamingStats.activeStreams = 0;
    streamingStats.averageViewers = 0;
  }
};
// Ekspor agar bisa diakses untuk debugging
exports._state = { streamingStats };

// Panggil fungsi inisialisasi
initializeDefaultStats();