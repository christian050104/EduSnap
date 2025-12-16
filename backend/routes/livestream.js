const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/liveStreamController');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { uploadLiveVideo, streamLiveVideo } = require('../controllers/liveStreamController');

router.post('/start', ctrl.startLive);
router.post('/stop', ctrl.stopLive);
router.get('/active', ctrl.getActive);
router.get('/stats', ctrl.getStats);
router.post('/viewers', ctrl.updateViewers);
router.get('/viewers/:id', ctrl.getViewerCount);
router.get('/info/:id', ctrl.getStreamInfo);
router.post('/reset-stats', ctrl.resetStats);
// Tambahkan route baru untuk mendapatkan statistik stream saat ini
router.get('/current-stats/:id', ctrl.getCurrentStreamStats);
router.get('/history/:guru', ctrl.getHistoryByGuru);
// pastikan folder ada
const STREAM_DIR = path.join(__dirname, '../uploads/stream');
if (!fs.existsSync(STREAM_DIR)) fs.mkdirSync(STREAM_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, STREAM_DIR),
  filename: (req, file, cb) => {
    // gunakan nama dari client atau fallback ke timestamp
    const clientName = req.body.fileName || `${Date.now()}.mp4`;
    cb(null, clientName);
  },
});
const upload = multer({ storage });

// upload file hasil live
router.post('/upload', upload.single('file'), uploadLiveVideo);

// stream file live untuk playback
router.get('/stream/:filename', streamLiveVideo);
// === ✅ ENDPOINT BARU UNTUK NOTIFIKASI DARI SERVER MEDIASOUP ===
router.post('/stop-notify', async (req, res) => {
  const { roomId, message } = req.body;

  console.log(`📩 [Livestream] Stop-notify diterima dari Mediasoup untuk room: ${roomId}`);

  try {
    if (global.io) {
      // Broadcast ke semua viewer di room
      global.io.to(roomId).emit('streamStopped', {
        roomId,
        message: message || 'Live streaming telah dihentikan oleh guru.',
      });

      console.log(`📡 [Socket] streamStopped emitted ke room ${roomId}`);
    } else {
      console.warn('⚠️ global.io belum diinisialisasi.');
    }

    res.json({
      success: true,
      message: 'Notifikasi stop diterima & dikirim ke viewer.',
    });
  } catch (error) {
    console.error('❌ Gagal memproses stop-notify:', error);
    res.status(500).json({
      success: false,
      message: 'Gagal memproses stop-notify',
      error: error.message,
    });
  }
});

module.exports = router;