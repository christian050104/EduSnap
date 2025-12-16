import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import io from 'socket.io-client';
import * as mediasoupClient from 'mediasoup-client';
import { useAuth } from './AuthContext';

interface StreamingState {
  isStreaming: boolean;
  isRecording: boolean;
  isScreenRecording: boolean;
  roomId: string | null;
  localStream: MediaStream | null;
  recordingStream: MediaStream | null;
  mediaRecorder: MediaRecorder | null;
  videoBlob: Blob | null;
  videoUrl: string | null;
  status: string;
  selectedKelas: string;
  selectedMapel: string;
  recordingStartTime: number | null;
  recordingDuration: number;
}

interface StreamingContextType {
  streamingState: StreamingState;
  startStream: (kelas: string, mapel: string) => Promise<MediaStream | undefined>; // ✅ ubah ke MediaStream
  stopStream: () => Promise<void>;
  startCameraRecording: (kelas: string, mapel: string) => Promise<void>;
  // ✅ urutan diperbaiki: kelas, mapel, stream
  startScreenRecording: (kelas: string, mapel: string, stream: MediaStream) => Promise<void>;
  stopRecording: () => void;
  uploadRecording: () => Promise<void>;
  cancelUpload: () => void;
  updateStatus: (status: string) => void;
  setSelectedKelas: (kelas: string) => void;
  setSelectedMapel: (mapel: string) => void;
}

const StreamingContext = createContext<StreamingContextType | undefined>(undefined);

export const useStreaming = () => {
  const context = useContext(StreamingContext);
  if (!context) {
    throw new Error('useStreaming must be used within a StreamingProvider');
  }
  return context;
};

export const StreamingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [streamingState, setStreamingState] = useState<StreamingState>({
    isStreaming: false,
    isRecording: false,
    isScreenRecording: false,
    roomId: null,
    localStream: null,
    recordingStream: null,
    mediaRecorder: null,
    videoBlob: null,
    videoUrl: null,
    status: 'Siap untuk memulai siaran.',
    selectedKelas: localStorage.getItem('selectedKelas') || '',
    selectedMapel: localStorage.getItem('selectedMapel') || '',
    recordingStartTime: null,
    recordingDuration: 0
  });

  // MediaSoup refs
  const socket = useRef<any>(null);
  const deviceRef = useRef<any>(null);
  const producerTransportRef = useRef<any>(null);
  const videoProducerRef = useRef<any>(null);
  const audioProducerRef = useRef<any>(null);

  // Initialize socket connection
  useEffect(() => {
    try {
      socket.current = io('http://localhost:8000');
      console.log('Socket connected to localhost:8000');
    } catch (error) {
      console.warn('Failed to connect to socket:', error);
    }
    
    return () => {
      if (socket.current) {
        socket.current.disconnect();
      }
    };
  }, []);

  const updateStatus = (status: string) => {
    setStreamingState(prev => ({ ...prev, status }));
  };

  const setSelectedKelas = (kelas: string) => {
    setStreamingState(prev => ({ ...prev, selectedKelas: kelas }));
    // Persist to localStorage
    localStorage.setItem('selectedKelas', kelas);
  };

  const setSelectedMapel = (mapel: string) => {
    setStreamingState(prev => ({ ...prev, selectedMapel: mapel }));
    // Persist to localStorage
    localStorage.setItem('selectedMapel', mapel);
  };

  const startStream = async (kelas: string, mapel: string) => {
  const roomId = `${kelas}_${mapel}`;

  // 🛑 Cegah double start
  if (streamingState.isStreaming) {
    console.log("Stream sudah berjalan, abaikan start ulang.");
    return;
  }

  updateStatus("🔧 Mengaktifkan kamera dan mikrofon...");

  try {
    // 🧹 Pastikan kamera sebelumnya dilepas dulu (jika ada)
    if (streamingState.localStream) {
      streamingState.localStream.getTracks().forEach((track) => track.stop());
    }

    // 🎥 Ambil akses kamera + mic
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });

    if (!stream) {
      throw new Error("Tidak bisa mengakses kamera atau mikrofon.");
    }

    console.log("[Frontend] Kamera & mic aktif:", stream.getTracks().length);

    // 1️⃣ Ambil RTP Capabilities dari server
    const rtpCapabilities = await new Promise<any>((resolve) => {
      socket.current.emit("getRtpCapabilities", null, resolve);
    });

    // 2️⃣ Load device Mediasoup
    const device = new mediasoupClient.Device();
    await device.load({ routerRtpCapabilities: rtpCapabilities });
    deviceRef.current = device;
// 🧹 Hentikan transport lama sebelum buat baru
if (producerTransportRef.current) {
  try {
    console.log("🔄 Menutup producerTransport lama sebelum membuat yang baru...");
    producerTransportRef.current.close();
  } catch (err) {
    console.warn("Producer transport lama gagal ditutup:", err);
  }
  producerTransportRef.current = null;
}

// 🧹 Hentikan producer lama juga
if (videoProducerRef.current) {
  try {
    videoProducerRef.current.close();
  } catch (err) {}
  videoProducerRef.current = null;
}
if (audioProducerRef.current) {
  try {
    audioProducerRef.current.close();
  } catch (err) {}
  audioProducerRef.current = null;
}

    // 3️⃣ Buat transport producer
    const producerTransportParams = await new Promise<any>((resolve) => {
      socket.current.emit("createProducerTransport", null, resolve);
    });

    const producerTransport = device.createSendTransport(producerTransportParams);
    producerTransportRef.current = producerTransport;

    // 4️⃣ Hubungkan transport ke server
    producerTransport.on("connect", ({ dtlsParameters }: any, callback: any, errback: any) => {
      socket.current.emit("connectProducerTransport", { dtlsParameters }, (response: any) => {
        if (response?.error) {
          console.error("❌ Gagal connect producer transport:", response.error);
          errback(response.error);
        } else {
          callback();
        }
      });
    });

    // 5️⃣ Event untuk produksi audio & video
    producerTransport.on("produce", ({ kind, rtpParameters }: any, callback: any, errback: any) => {
      socket.current.emit("produce", { kind, rtpParameters, roomId }, (response: any) => {
        if (response?.error) {
          console.error("❌ Gagal produce:", response.error);
          errback(response.error);
        } else {
          callback({ id: response.id });
        }
      });
    });

    // 6️⃣ Ambil track dari kamera
    const videoTrack = stream.getVideoTracks()[0];
    const audioTrack = stream.getAudioTracks()[0];

    if (!videoTrack) throw new Error("Tidak ada kamera ditemukan.");

    videoProducerRef.current = await producerTransport.produce({ track: videoTrack });
    if (audioTrack) {
      audioProducerRef.current = await producerTransport.produce({ track: audioTrack });
    }

    // 🔵 Update state lokal streaming
    setStreamingState((prev) => ({
      ...prev,
      isStreaming: true,
      roomId,
      localStream: stream,
      status: "✅ Live streaming aktif!",
      selectedKelas: kelas,
      selectedMapel: mapel,
    }));

    // 7️⃣ Simpan ke database (backend)
    const guruName = user?.name || "Guru";
    console.log(`[Frontend] Memulai live stream ${roomId} untuk ${guruName}`);

    const response = await fetch("http://localhost:4000/api/livestream/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guru: guruName, mapel, kelas, id: roomId }),
    });

    const result = await response.json();

    if (result.success && result.streamKey) {
      localStorage.setItem("currentStreamKey", result.streamKey);
      console.log(`[Frontend] Stream dimulai dengan key: ${result.streamKey}`);
    } else {
      console.error("[Frontend] startLive tidak mengembalikan streamKey:", result);
      updateStatus("⚠️ Gagal mendapatkan streamKey dari server.");
    }
    return stream;  // <--- ini yang penting

  } catch (error: any) {
    // 🔴 Tangani error dengan pesan yang lebih jelas
    console.error("Error starting stream:", error);

    if (error.name === "NotAllowedError") {
      updateStatus("❌ Izin kamera/mikrofon ditolak oleh pengguna.");
    } else if (error.name === "NotFoundError") {
      updateStatus("❌ Tidak ditemukan perangkat kamera/mikrofon.");
    } else if (error.name === "NotReadableError") {
      updateStatus("❌ Kamera sedang digunakan oleh aplikasi lain.");
    } else {
      updateStatus("⚠️ Gagal memulai live streaming. Periksa perangkat Anda.");
    }

    // Jika gagal di tengah, pastikan resource dilepas
    if (streamingState.localStream) {
      streamingState.localStream.getTracks().forEach((track) => track.stop());
    }
    
  }
};


const stopStream = async () => {
  try {
    updateStatus("Menghentikan live streaming...");

    // 🚫 Tutup koneksi media
    if (videoProducerRef.current) videoProducerRef.current.close();
    if (audioProducerRef.current) audioProducerRef.current.close();
    if (producerTransportRef.current) producerTransportRef.current.close();

    if (streamingState.localStream) {
      streamingState.localStream.getTracks().forEach((track) => track.stop());
    }

    // Ambil streamKey dari localStorage
    const streamKey = localStorage.getItem("currentStreamKey");

    // Reset state
    setStreamingState((prev) => ({
      ...prev,
      isStreaming: false,
      roomId: null,
      localStream: null,
      status: "Live streaming dihentikan.",
    }));

    // 🔴 Kirim permintaan stop ke backend
    if (streamKey) {
      const response = await fetch("http://localhost:4000/api/livestream/stop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ streamKey }),
      });

      const result = await response.json();
      console.log("[Frontend] stopLive API result:", result);
      localStorage.removeItem("currentStreamKey");
    } else {
      console.warn("streamKey tidak ditemukan di localStorage.");
    }

    // ✅ Beri notifikasi real-time via socket ke semua viewer
    if (socket.current) {
      socket.current.emit("stopStream", { roomId: streamingState.roomId });
    }
  } catch (error) {
    console.error("Error stopping stream:", error);
    updateStatus("Gagal menghentikan live streaming.");
  }
};

  const startCameraRecording = async (kelas: string, mapel: string) => {
    try {
      updateStatus("Memulai recording kamera...");
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        setStreamingState(prev => ({
          ...prev,
          videoBlob: blob,
          videoUrl: URL.createObjectURL(blob),
          recordingStream: null,
          mediaRecorder: null,
          isRecording: false,
          isScreenRecording: false,
          recordingStartTime: null,
          recordingDuration: 0,
          status: "Recording selesai. Siap untuk upload."
        }));
        stream.getTracks().forEach(track => track.stop());
      };
      
      setStreamingState(prev => ({
        ...prev,
        mediaRecorder: recorder,
        recordingStream: stream,
        isRecording: true,
        isScreenRecording: false,
        selectedKelas: kelas,
        selectedMapel: mapel,
        recordingStartTime: Date.now(),
        recordingDuration: 0,
        status: "Recording kamera..."
      }));
      
      recorder.start();
    } catch (error) {
      console.error("Error starting camera recording:", error);
      updateStatus("Gagal memulai recording kamera.");
    }
  };

  const startScreenRecording = async (kelas: string, mapel: string, stream: MediaStream) => {
  try {
    if (!(stream instanceof MediaStream)) throw new Error('Stream bukan MediaStream');

    updateStatus('Memulai screen recording...');

    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => chunks.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      setStreamingState(prev => ({
        ...prev,
        videoBlob: blob,
        videoUrl: URL.createObjectURL(blob),
        recordingStream: null,
        mediaRecorder: null,
        isRecording: false,
        isScreenRecording: false,
        recordingStartTime: null,
        recordingDuration: 0,
        status: 'Screen recording selesai. Siap upload.'
      }));
      stream.getTracks().forEach(t => t.stop());
    };

    setStreamingState(prev => ({
      ...prev,
      mediaRecorder: recorder,
      recordingStream: stream,
      isRecording: false,
      isScreenRecording: true,
      selectedKelas: kelas,
      selectedMapel: mapel,
      recordingStartTime: Date.now(),
      recordingDuration: 0,
      status: 'Screen recording...'
    }));

    recorder.start();
  } catch (e) {
    console.error('Error starting screen recording:', e);
    updateStatus('Gagal memulai screen recording.');
  }
};


  const stopRecording = () => {
    if (streamingState.mediaRecorder) {
      streamingState.mediaRecorder.stop();
    }
  };

  const uploadRecording = async () => {
    if (!streamingState.videoBlob || !streamingState.selectedKelas || !streamingState.selectedMapel) {
      updateStatus("Rekam video terlebih dahulu!");
      return;
    }

    try {
      updateStatus("Uploading...");
      const formData = new FormData();
      formData.append('recording', streamingState.videoBlob, 'recording.webm');
      formData.append('guru', 'guru@gmail.com');
      formData.append('mapel', streamingState.selectedMapel);
      formData.append('kelas', streamingState.selectedKelas);
      
      const res = await fetch('http://localhost:4000/api/recording/upload', {
        method: 'POST',
        body: formData,
      });
      
      const data = await res.json();
      if (res.ok && data.success) {
        setStreamingState(prev => ({
          ...prev,
          videoUrl: null,
          videoBlob: null,
          selectedMapel: '',
          selectedKelas: '',
          status: "Upload berhasil!"
        }));
      } else {
        updateStatus('Upload gagal: ' + (data.error || 'Unknown error'));
        console.error('Upload error:', data);
      }
    } catch (error) {
      console.error("Error uploading recording:", error);
      updateStatus("Gagal upload recording.");
    }
  };

  const cancelUpload = () => {
    setStreamingState(prev => ({
      ...prev,
      videoUrl: null,
      videoBlob: null,
      status: "Upload dibatalkan. Siap untuk recording baru."
    }));
  };

  // Timer untuk update durasi recording
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (streamingState.isRecording || streamingState.isScreenRecording) {
      interval = setInterval(() => {
        if (streamingState.recordingStartTime) {
          const duration = Math.floor((Date.now() - streamingState.recordingStartTime) / 1000);
          setStreamingState(prev => ({ ...prev, recordingDuration: duration }));
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [streamingState.isRecording, streamingState.isScreenRecording, streamingState.recordingStartTime]);

  useEffect(() => {
    return () => {
      if (streamingState.isStreaming) {
        stopStream();
      }
    };
  }, []);

  const value: StreamingContextType = {
    streamingState,
    startStream,
    stopStream,
    startCameraRecording,
    startScreenRecording,
    stopRecording,
    uploadRecording,
    cancelUpload,
    updateStatus,
    setSelectedKelas,
    setSelectedMapel
  };

  return (
    <StreamingContext.Provider value={value}>
      {children}
    </StreamingContext.Provider>
  );
};
