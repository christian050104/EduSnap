import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import io from "socket.io-client";
import * as mediasoupClient from "mediasoup-client";
import ModalNotifikasi from "../components/ModalNotifikasi";

// 🎨 Warna & gaya global
const COLORS = {
  primary: "#8F5CFF",
  primaryDark: "#6C3FCF",
  accent: "#ef4444",
  accentDark: "#dc2626",
  text: "#1e293b",
  subtext: "#64748b",
  border: "#e5e7eb",
  bg: "#f9fafb",
  white: "#fff",
  green: "#22c55e",
  red: "#ef4444",
  redDark: "#dc2626",
};

const CARD_RADIUS = 18;
const SHADOW = "0 6px 24px rgba(143,92,255,0.08)";
const FONT_FAMILY = "Poppins, Inter, Segoe UI, Arial, sans-serif";

function OrangTuaLivePage() {
  const { id: roomId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [status, setStatus] = useState("Menghubungkan ke siaran langsung...");
  const [isConnected, setIsConnected] = useState(false);
  const [streamInfo, setStreamInfo] = useState<any>({});
  const [viewerCount, setViewerCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [showExitModal, setShowExitModal] = useState(false);

  const socketApp = useRef(
    io("http://localhost:4000", { transports: ["websocket"] })
  ).current;
  const socketMedia = useRef(
    io("http://localhost:8000", { transports: ["websocket"] })
  ).current;

  const deviceRef = useRef<any>(null);
  const consumerTransportRef = useRef<any>(null);

  // 🧠 Helper untuk matikan stream
  const stopVideoStream = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  // 🟢 Join Room & dengarkan event socket
  useEffect(() => {
    if (!roomId) return;

    socketApp.emit("joinRoom", { roomId });
    console.log(`[Socket] joinRoom emitted for: ${roomId}`);

    // Event: Guru stop live
    const handleStreamStopped = (data: any) => {
      console.log("🟥 [Socket] Stream stopped received:", data);
      stopVideoStream();
      setStatus("Live streaming telah berakhir oleh guru.");
      setIsConnected(false);
      setShowModal(true);
      let timeLeft = 3;
      setCountdown(timeLeft);
      const timer = setInterval(() => {
        timeLeft--;
        setCountdown(timeLeft);
        if (timeLeft <= 0) {
          clearInterval(timer);
          navigate("/orangtua", { replace: true });
        }
      }, 1000);
    };

    // Event: update viewer
    const handleViewerUpdate = (data: any) => {
      if (data.streamId === roomId) setViewerCount(data.viewers);
    };

    socketApp.on("streamStopped", handleStreamStopped);
    socketApp.on("viewerCountUpdate", handleViewerUpdate);

    return () => {
      socketApp.off("streamStopped", handleStreamStopped);
      socketApp.off("viewerCountUpdate", handleViewerUpdate);
      socketApp.emit("leaveStream", { streamId: roomId });
      socketApp.disconnect();
    };
  }, [roomId, navigate]);

  // 📶 Hubungkan ke MediaSoup server
  useEffect(() => {
    const connectToStream = async () => {
      setStatus("Menghubungkan ke server MediaSoup...");
      try {
        const rtpCapabilities = await new Promise<any>((resolve) =>
          socketMedia.emit("getRtpCapabilities", null, resolve)
        );
        const device = new mediasoupClient.Device();
        await device.load({ routerRtpCapabilities: rtpCapabilities });
        deviceRef.current = device;

        const consumerTransportParams = await new Promise<any>((resolve) =>
          socketMedia.emit("createConsumerTransport", null, resolve)
        );
        const consumerTransport = device.createRecvTransport(
          consumerTransportParams
        );
        consumerTransportRef.current = consumerTransport;

        consumerTransport.on(
          "connect",
          ({ dtlsParameters }: any, callback: any) => {
            socketMedia.emit(
              "connectConsumerTransport",
              { transportId: consumerTransport.id, dtlsParameters },
              callback
            );
          }
        );

        const consumeResult = await new Promise<any>((resolve) =>
          socketMedia.emit(
            "consume",
            {
              transportId: consumerTransport.id,
              rtpCapabilities: device.rtpCapabilities,
              roomId,
            },
            resolve
          )
        );

        if (consumeResult.error) {
          setStatus("Belum ada siaran live. Menunggu guru memulai...");
          return;
        }

        const tracks = [];
        for (const c of consumeResult.consumers || []) {
          const consumer = await consumerTransport.consume({
            id: c.id,
            producerId: c.id,
            kind: c.kind,
            rtpParameters: c.rtpParameters,
          });
          tracks.push(consumer.track);
        }

        const stream = new MediaStream(tracks);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.muted = false;
          videoRef.current.volume = 1;
          await videoRef.current.play().catch(() => {});
        }

        setIsConnected(true);
        setStatus("Siaran langsung aktif!");
        await fetchStreamInfo();
        await fetchViewerCount();
      } catch (err) {
        console.error("Media connection error:", err);
        setStatus("Gagal menghubungkan ke siaran live.");
      }
    };

    connectToStream();
    return () => stopVideoStream();
  }, [roomId]);

  // 🔁 Fetch info dan viewer
  const fetchViewerCount = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/livestream/viewers/${roomId}`
      );
      if (res.ok) setViewerCount((await res.json()).viewers || 0);
    } catch {}
  };

  const fetchStreamInfo = async () => {
    try {
      const res = await fetch(
        `http://localhost:4000/api/livestream/info/${roomId}`
      );
      if (res.ok) setStreamInfo(await res.json());
    } catch {}
  };

  // 🟥 Keluar manual
  const handleLeaveStreamConfirm = async () => {
    socketApp.emit("leaveStream", { streamId: roomId });
    await new Promise((r) => setTimeout(r, 400));
    socketApp.disconnect();
    stopVideoStream();
    navigate("/orangtua", { replace: true });
  };

  const handleOpenExitModal = () => setShowExitModal(true);
  const handleCancelExit = () => setShowExitModal(false);

  // 🕒 Format waktu
  const formatTime = (t: string) =>
    new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

  // 💻 Responsif
  const isMobile = window.innerWidth < 768;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: COLORS.bg,
        fontFamily: FONT_FAMILY,
        padding: isMobile ? "16px" : "32px",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <h1 style={{ fontSize: "32px", fontWeight: 800, color: COLORS.text }}>
          Live Stream
        </h1>
      </div>

      {/* Layout utama */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "2fr 1fr",
          gap: "28px",
          maxWidth: "1200px",
          margin: "0 auto",
        }}
      >
        {/* 🎥 Video Section */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS,
            boxShadow: SHADOW,
            border: `1px solid ${COLORS.border}`,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <div style={{ position: "relative" }}>
            <video
              ref={videoRef}
              controls
              autoPlay
              muted={false}
              style={{
                width: "100%",
                height: isMobile ? "220px" : "420px",
                objectFit: "cover",
                background: "#000",
              }}
            />

            {/* 🔴 Live & 👁️ Viewer Count */}
            {isConnected && (
              <>
                <div
                  style={{
                    position: "absolute",
                    top: "14px",
                    right: "14px",
                    background: COLORS.red,
                    color: COLORS.white,
                    padding: "5px 10px",
                    borderRadius: "6px",
                    fontSize: "13px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                  }}
                >
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: "white",
                    }}
                  ></span>
                  LIVE
                </div>

                <div
                  style={{
                    position: "absolute",
                    top: "14px",
                    right: "90px",
                    background: "rgba(0,0,0,0.7)",
                    color: COLORS.white,
                    padding: "5px 10px",
                    borderRadius: "6px",
                    fontSize: "13px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    backdropFilter: "blur(10px)",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                  }}
                >
                  <span style={{ fontSize: "15px" }}>👁️</span>
                  {viewerCount}
                </div>
              </>
            )}
          </div>

          {/* Status */}
          <div
            style={{
              padding: "16px",
              textAlign: "center",
              borderTop: `1px solid ${COLORS.border}`,
              background: isConnected ? "#f0fdf4" : "#fef2f2",
            }}
          >
            <p
              style={{
                color: isConnected ? COLORS.green : COLORS.red,
                fontWeight: 600,
                marginBottom: "8px",
              }}
            >
              {status}
            </p>
            {isConnected && (
              <button
                onClick={handleOpenExitModal}
                style={{
                  background: COLORS.red,
                  color: COLORS.white,
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px 20px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = COLORS.redDark)
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = COLORS.red)
                }
              >
                🚪 Keluar dari Live
              </button>
            )}
          </div>
        </div>

        {/* 📋 Informasi Siaran + Tips */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: CARD_RADIUS,
            boxShadow: SHADOW,
            padding: "24px",
            border: `1px solid ${COLORS.border}`,
          }}
        >
          <h3 style={{ fontSize: "18px", fontWeight: 700, color: COLORS.text }}>
            📺 Informasi Siaran
          </h3>
          <hr style={{ margin: "10px 0", borderColor: COLORS.border }} />
          {streamInfo.guru ? (
            <div style={{ fontSize: "14px", color: COLORS.subtext, marginBottom: "18px" }}>
              <p><strong>Guru:</strong> {streamInfo.guru}</p>
              <p><strong>Mata Pelajaran:</strong> {streamInfo.mapel}</p>
              <p><strong>Kelas:</strong> {streamInfo.kelas}</p>
              <p><strong>Mulai:</strong> {formatTime(streamInfo.startTime)}</p>
            </div>
          ) : (
            <p style={{ textAlign: "center", color: COLORS.subtext }}>
              Menunggu informasi siaran...
            </p>
          )}

          {/* 💡 Tips Menonton */}
          <h3 style={{ fontSize: "16px", fontWeight: 700, color: COLORS.text }}>
            💡 Tips Menonton
          </h3>
          <div style={{ fontSize: "13px", color: COLORS.subtext, lineHeight: "1.6", marginTop: "8px" }}>
            <div style={{ marginBottom: "8px" }}>
              <strong>🎧 Audio:</strong> Pastikan volume tidak terlalu keras
            </div>
            <div style={{ marginBottom: "8px" }}>
              <strong>📱 Perangkat:</strong> Gunakan headphone untuk kualitas audio terbaik
            </div>
            <div style={{ marginBottom: "8px" }}>
              <strong>🌐 Internet:</strong> Pastikan koneksi internet stabil
            </div>
            <div>
              <strong>⏸️ Kontrol:</strong> Gunakan tombol play/pause untuk mengontrol video
            </div>
          </div>
        </div>
      </div>

      {/* Modal notifikasi */}
      {showModal && (
        <ModalNotifikasi
          isOpen={showModal}
          title="Live Telah Berakhir"
          message={`Guru telah menghentikan live streaming. Anda akan dialihkan ke panel orang tua dalam ${countdown} detik.`}
          type="info"
          onConfirm={() => navigate("/orangtua", { replace: true })}
          onCancel={() => navigate("/orangtua", { replace: true })}
          confirmText="Kembali ke Panel Orang Tua"
        />
      )}

      {showExitModal && (
        <ModalNotifikasi
          isOpen={showExitModal}
          title="Konfirmasi Keluar"
          message="Apakah Anda yakin ingin keluar dari siaran langsung ini?"
          type="warning"
          confirmText="Ya, Keluar"
          cancelText="Batal"
          onConfirm={handleLeaveStreamConfirm}
          onCancel={handleCancelExit}
        />
      )}
    </div>
  );
}

export default OrangTuaLivePage;
