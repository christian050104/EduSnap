const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const session = require("express-session");
const cors = require("cors");
const path = require("path");
const config = require("./config");
const { sequelize, Streaming } = require("./models");
const axios = require("axios");

const livestreamRoutes = require("./routes/livestream");
const guruRoutes = require("./routes/guru");
const userRoutes = require("./routes/users");
const mapelRoutes = require("./routes/mapel");
const mapelSiswaRoutes = require("./routes/mapelSiswa");
const jadwalRoutes = require("./routes/jadwal");
const siswaRoutes = require("./routes/siswa");
const recordingRoutes = require("./routes/recording");
const kelasRoutes = require("./routes/kelas");
const pengumumanRoutes = require("./routes/pengumuman");
const activityLogRoutes = require("./routes/activityLog");
const assignmentRoutes = require("./routes/assignment");
const absensiRoutes = require("./routes/absensi");
const masterDataRoutes = require("./routes/masterData");
console.log("🧩 Loading siswaAssignmentRoutes...");

const siswaAssignmentRoutes = require("./routes/siswaAssignment");
const gradingRoutes = require("./routes/grading");
const scoreAnalyticsRoutes = require("./routes/scoreAnalytics");
const app = express();
require("./models");

// === STATE ===
const viewers = {}; // { [roomId]: number }
const socketRoomMap = {}; // { [socketId]: roomId }
const hasLeft = {}; // { [socketId]: boolean }

// === MIDDLEWARE ===
app.use(express.json());
app.use(
  cors({
    origin: config.CORS_ORIGIN,
    credentials: true,
  })
);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use(
  session({
    secret: "your_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false },
  })
);

// === DATABASE SYNC ===
sequelize
  .sync({ alter: false })
  .then(() => console.log("✅ Database synchronized and altered successfully."))
  .catch((err) => console.error("❌ Sync error:", err));


// === REGISTER ROUTES ===
app.use("/api/guru", guruRoutes);
app.use("/api/users", userRoutes);
app.use("/api/mapel", mapelRoutes);
app.use("/api/mapel", mapelSiswaRoutes);
app.use("/api/jadwal", jadwalRoutes);
app.use("/api/siswa", siswaRoutes);
app.use("/api/recording", recordingRoutes);
app.use("/api/recordings", recordingRoutes);
app.use("/api/livestream", livestreamRoutes);
app.use("/api/kelas", kelasRoutes);
app.use("/api/pengumuman", pengumumanRoutes);
app.use("/api/activity", activityLogRoutes);
app.use('/api/guru/assignments', assignmentRoutes);
app.use("/api/absensi", absensiRoutes);
app.use("/api/master-data", masterDataRoutes);
console.log("✅ siswaAssignmentRoutes loaded successfully.");

app.use("/api/siswa/assignments", siswaAssignmentRoutes);

app.use('/api/guru/grading', gradingRoutes);
app.use('/api/analytics', scoreAnalyticsRoutes);

// === SOCKET.IO SETUP ===
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.CORS_ORIGIN,
    methods: ["GET", "POST"],
  },
});

global.io = io;

// === SOCKET.IO EVENTS ===
io.on("connection", (socket) => {
  console.log(`🔌 [CONNECT] Socket connected: ${socket.id}`);

  // === JOIN ROOM ===
  socket.on("joinRoom", async ({ roomId }) => {
    try {
      if (!roomId) return;

      socket.join(roomId);
      socketRoomMap[socket.id] = roomId;
      hasLeft[socket.id] = false;

      viewers[roomId] = (viewers[roomId] || 0) + 1;

      const roomSockets = io.sockets.adapter.rooms.get(roomId);
      console.log(`🟢 [JOIN] ${socket.id} bergabung ke room ${roomId}`);
      console.log(`👥 Total viewer sekarang: ${viewers[roomId]}`);
      console.log(`🧩 Socket di room:`, roomSockets ? Array.from(roomSockets) : []);

      // sinkron ke DB
      const stream = await Streaming.findOne({ where: { id: roomId, status: "aktif" } });
      if (stream) await stream.update({ viewers: viewers[roomId] });

      // kirim update hanya ke room terkait
      io.emit("viewerCountUpdate", {
        streamId: roomId,
        viewers: viewers[roomId],
      });

      socket.emit("joinedRoom", { roomId, viewers: viewers[roomId] });
    } catch (err) {
      console.error("❌ [JOIN ERROR]", err);
    }
  });

  // === LEAVE STREAM ===
socket.on("leaveStream", async ({ streamId }) => {
  const roomId = streamId || socketRoomMap[socket.id];
  if (!roomId) return;

  viewers[roomId] = Math.max((viewers[roomId] || 1) - 1, 0);
  console.log(`🔴 [LEAVE] ${socket.id} keluar dari ${roomId}`);

  // 🔹 Update DB juga
  const stream = await Streaming.findOne({ where: { id: roomId, status: "aktif" } });
  if (stream) await stream.update({ viewers: viewers[roomId] });

  io.emit("viewerCountUpdate", { streamId: roomId, viewers: viewers[roomId] });
});

  // === DISCONNECT ===
  socket.on("disconnect", async () => {
    try {
      const roomId = socketRoomMap[socket.id];
      console.log(`❌ [DISCONNECT] ${socket.id} (${roomId || "no room"}) disconnected`);

      if (!roomId || hasLeft[socket.id]) {
        delete hasLeft[socket.id];
        delete socketRoomMap[socket.id];
        return;
      }

      hasLeft[socket.id] = true;
      await decreaseViewer(roomId);
      delete socketRoomMap[socket.id];

      console.table({
        action: "disconnect",
        socket_id: socket.id,
        room: roomId,
        viewers_now: viewers[roomId] || 0,
      });
    } catch (err) {
      console.error("❌ [DISCONNECT ERROR]", err);
    }
  });

  // === HELPER FUNCTION ===
  async function decreaseViewer(roomId) {
    try {
      const before = viewers[roomId] || 0;
      viewers[roomId] = Math.max(0, before - 1);

      io.to(roomId).emit("viewerCountUpdate", {
        streamId: roomId,
        viewers: viewers[roomId],
      });

      const stream = await Streaming.findOne({ where: { id: roomId, status: "aktif" } });
      if (stream) await stream.update({ viewers: viewers[roomId] });

      console.log(`🔻 [UPDATE] Viewer -1 untuk ${roomId}: ${before} → ${viewers[roomId]}`);
    } catch (err) {
      console.error(`❌ [ERROR] decreaseViewer() gagal untuk ${roomId}:`, err);
    }
  }
});

// === START SERVER ===
const PORT = 4000;
server.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`📡 Socket.IO active on the same server`);
  console.log(`🗄️  Database: ${config.DB_HOST}:${config.DB_PORT}`);
  console.log(`🌍 Environment: ${config.NODE_ENV}`);
});
