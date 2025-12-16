const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const mediasoup = require('mediasoup');
const { MEDIA_PORT } = require('./config');
const db = require('./models');
const { Streaming } = db;
const axios = require("axios");

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// =============================
// 🔧 STATE VARIABLES
// =============================
const viewers = {}; // { roomId: count }
const producers = {}; // { roomId: { video, audio } }
const clientTransports = {}; // { socketId: { producer, consumers: [] } }

let worker, router;

// =============================
// 🧠 INITIALIZE MEDIASOUP WORKER
// =============================
(async () => {
  try {
    worker = await mediasoup.createWorker();
    worker.on('died', () => {
      console.error('❌ Mediasoup worker has died, restarting in 2 seconds...');
      setTimeout(() => process.exit(1), 2000);
    });

    router = await worker.createRouter({
      mediaCodecs: [
        {
          kind: 'audio',
          mimeType: 'audio/opus',
          clockRate: 48000,
          channels: 2,
        },
        {
          kind: 'video',
          mimeType: 'video/VP8',
          clockRate: 90000,
        },
      ],
    });

    console.log('✅ Mediasoup worker & router created successfully');
  } catch (err) {
    console.error('❌ Failed to initialize mediasoup worker:', err);
  }
})();

// =============================
// 🔌 SOCKET.IO CONNECTION HANDLER
// =============================
io.on('connection', (socket) => {
  console.log(`🔌 [Mediasoup] Client connected: ${socket.id}`);

  // === JOIN ROOM ===
  socket.on('joinRoom', ({ roomId }) => {
    if (!roomId) return;
    socket.join(roomId);
    console.log(`👥 ${socket.id} joined room: ${roomId}`);
  });

  // Init client data
  clientTransports[socket.id] = { producer: null, consumers: [] };

  // === RTP Capabilities ===
  socket.on('getRtpCapabilities', (_, cb) => {
    cb(router.rtpCapabilities);
  });

  // === CREATE PRODUCER TRANSPORT ===
  socket.on('createProducerTransport', async (_, cb) => {
    try {
      const transport = await router.createWebRtcTransport({
        listenIps: [{ ip: '127.0.0.1', announcedIp: null }],
        enableUdp: true,
        enableTcp: true,
        preferUdp: true,
      });

      clientTransports[socket.id].producer = transport;

      cb({
        id: transport.id,
        iceParameters: transport.iceParameters,
        iceCandidates: transport.iceCandidates,
        dtlsParameters: transport.dtlsParameters,
      });
    } catch (err) {
      console.error('❌ Error creating producer transport:', err);
      cb({ error: err.message });
    }
  });

  // === CONNECT PRODUCER TRANSPORT ===
  socket.on('connectProducerTransport', async ({ dtlsParameters }, cb) => {
    try {
      const transport = clientTransports[socket.id].producer;
      if (!transport) return cb({ error: 'Producer transport not found' });
      await transport.connect({ dtlsParameters });
      cb();
    } catch (err) {
      console.error('❌ Error connecting producer transport:', err);
      cb({ error: err.message });
    }
  });

  // === PRODUCE TRACK ===
  socket.on('produce', async ({ kind, rtpParameters, roomId }, cb) => {
    try {
      const transport = clientTransports[socket.id].producer;
      if (!transport) return cb({ error: 'Producer transport not found' });

      if (!producers[roomId]) producers[roomId] = {};

      const producer = await transport.produce({ kind, rtpParameters });
      producers[roomId][kind] = producer;

      cb({ id: producer.id });
      socket.broadcast.emit('newProducer', { roomId, kind });

      console.log(`🎥 Producer created: ${kind} (${producer.id}) for room ${roomId}`);
    } catch (err) {
      console.error('❌ Error producing track:', err);
      cb({ error: err.message });
    }
  });

  // === CREATE CONSUMER TRANSPORT ===
  socket.on('createConsumerTransport', async (_, cb) => {
    try {
      const transport = await router.createWebRtcTransport({
        listenIps: [{ ip: '127.0.0.1', announcedIp: null }],
        enableUdp: true,
        enableTcp: true,
        preferUdp: true,
      });

      clientTransports[socket.id].consumers.push(transport);

      cb({
        id: transport.id,
        iceParameters: transport.iceParameters,
        iceCandidates: transport.iceCandidates,
        dtlsParameters: transport.dtlsParameters,
      });
    } catch (err) {
      console.error('❌ Error creating consumer transport:', err);
      cb({ error: err.message });
    }
  });

  // === CONNECT CONSUMER TRANSPORT ===
  socket.on('connectConsumerTransport', async ({ transportId, dtlsParameters }, cb) => {
    try {
      const transport = clientTransports[socket.id].consumers.find(t => t.id === transportId);
      if (!transport) return cb({ error: 'Consumer transport not found' });
      await transport.connect({ dtlsParameters });
      cb();
    } catch (err) {
      console.error('❌ Error connecting consumer transport:', err);
      cb({ error: err.message });
    }
  });

  // === CONSUME TRACK ===
  socket.on('consume', async ({ transportId, rtpCapabilities, roomId }, cb) => {
    try {
      const transport = clientTransports[socket.id].consumers.find(t => t.id === transportId);
      if (!transport) return cb({ error: 'Consumer transport not found' });

      const roomProducers = producers[roomId] || {};
      const consumers = [];

      for (const kind of ['video', 'audio']) {
        const prod = roomProducers[kind];
        if (prod && router.canConsume({ producerId: prod.id, rtpCapabilities })) {
          const consumer = await transport.consume({
            producerId: prod.id,
            rtpCapabilities,
            paused: false,
          });
          consumers.push({
            id: consumer.id,
            kind: consumer.kind,
            rtpParameters: consumer.rtpParameters,
          });
          console.log(`✅ Consumer created: ${kind} (${consumer.id}) in ${roomId}`);
        }
      }

      if (consumers.length === 0) return cb({ error: 'No suitable producer' });
      cb({ consumers });
    } catch (err) {
      console.error('❌ Error consuming track:', err);
      cb({ error: err.message });
    }
  });

  // === STOP STREAM (Guru Menutup Live) ===
  socket.on('stopStream', async ({ roomId }) => {
    console.log(`🟥 [STOP STREAM] Guru menghentikan live di room: ${roomId}`);
    try {
      const stream = await Streaming.findOne({ where: { id: roomId, status: 'aktif' } });
      if (stream) {
        await stream.update({ status: 'selesai', viewers: 0 });
        console.log(`[DB] Stream ${roomId} ditandai selesai`);
      }

      // Broadcast ke viewer
      io.to(roomId).emit('streamStopped', {
        message: 'Live streaming telah berakhir.',
        roomId,
      });

      delete viewers[roomId];
      delete producers[roomId];

      // 🔹 Kirim notifikasi juga ke server utama (port 4000)
      await axios.post("http://localhost:4000/api/livestream/stop-notify", {
        roomId,
        message: "Live streaming telah dihentikan oleh guru.",
      });

    } catch (err) {
      console.error('❌ Gagal menghentikan stream:', err);
    }
  });

  // === DISCONNECT ===
  socket.on('disconnect', () => {
    console.log(`❌ [DISCONNECT] Client ${socket.id} disconnected`);

    const clientData = clientTransports[socket.id];
    if (clientData) {
      if (clientData.producer) clientData.producer.close();
      clientData.consumers.forEach(t => t.close());
      delete clientTransports[socket.id];
    }
  });
});

// =============================
// ✅ ENDPOINT UNTUK NOTIFIKASI DARI SERVER UTAMA
// =============================
app.post("/api/notify-stop", (req, res) => {
  const { roomId, message } = req.body;
  console.log(`📢 [Mediasoup] Notifikasi stop stream diterima untuk room: ${roomId}`);

  io.to(roomId).emit("streamStopped", {
    roomId,
    message: message || "Live streaming telah berakhir oleh guru.",
  });

  res.json({ success: true, message: "Notifikasi dikirim ke viewer" });
});

// =============================
// 🚀 START SERVER
// =============================
const PORT = MEDIA_PORT || 8000;
server.listen(PORT, () => {
  console.log(`🎥 Mediasoup server running on http://localhost:${PORT}`);
});
