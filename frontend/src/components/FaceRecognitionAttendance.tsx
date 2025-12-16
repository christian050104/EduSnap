import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as faceapi from 'face-api.js';
import { FaCamera, FaTimes, FaCheckCircle } from 'react-icons/fa';

interface SiswaWithFace {
  id: number;
  nisn: string;
  name: string;
  faceDescriptor: string | null;
}

interface AttendanceRecord {
  siswaId: number;
  name: string;
  nisn: string;
  confidence: number;
  timestamp: string;
}

interface FaceRecognitionAttendanceProps {
  kelasId: number;
  kelasNama: string;
  jadwalId: number;
  mapel: string;
  hari: string;
  jam: string;
  onClose: () => void;
  guruId: number;
}

const FaceRecognitionAttendance: React.FC<FaceRecognitionAttendanceProps> = ({
  kelasId,
  kelasNama,
  jadwalId,
  mapel,
  hari,
  jam,
  onClose,
  guruId
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectionIntervalRef = useRef<number | null>(null);
  const attendanceRecordsRef = useRef<AttendanceRecord[]>([]);

  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [siswaList, setSiswaList] = useState<SiswaWithFace[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');

  // Sync ref dengan state
  useEffect(() => {
    attendanceRecordsRef.current = attendanceRecords;
  }, [attendanceRecords]);

  // Load Face-API models
  useEffect(() => {
    const loadModels = async () => {
      try {
        console.log('Loading Face-API models for attendance...');
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri('/weights'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/weights'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/weights')
        ]);
        console.log('Face-API models loaded successfully');
        setIsModelLoaded(true);
      } catch (error) {
        console.error('Error loading Face-API models:', error);
        setError('Gagal memuat model face recognition');
      }
    };

    loadModels();
  }, []);

  // Fetch siswa dengan face descriptor dari kelas tertentu
  useEffect(() => {
    const fetchSiswa = async () => {
      try {
        const res = await fetch(`http://localhost:4000/api/absensi/siswa/${kelasId}`);
        if (res.ok) {
          const data = await res.json();
          setSiswaList(data.siswa || []);
          console.log(`Loaded ${data.siswa?.length || 0} students for class ${kelasNama}`);
        } else {
          setError('Gagal memuat daftar siswa');
        }
      } catch (error) {
        console.error('Error fetching siswa:', error);
        setError('Gagal memuat daftar siswa');
      }
    };

    if (kelasId) {
      fetchSiswa();
    }
  }, [kelasId, kelasNama]);

  // Start camera
  const startCamera = async (retryCount = 0) => {
    const maxRetries = 3;
    setIsStarting(true);
    setError('');
    
    try {
      console.log('Starting camera...');
      
      // Stop any existing stream first
      if (streamRef.current) {
        console.log('Stopping existing stream...');
        streamRef.current.getTracks().forEach(track => {
          track.stop();
          track.enabled = false;
        });
        streamRef.current = null;
      }
      
      // Also check videoRef for any existing stream
      if (videoRef.current && videoRef.current.srcObject) {
        const existingStream = videoRef.current.srcObject as MediaStream;
        existingStream.getTracks().forEach(track => {
          track.stop();
          track.enabled = false;
        });
        videoRef.current.srcObject = null;
      }
      
      // Wait a bit for the stream to fully release before requesting new one
      await new Promise(resolve => setTimeout(resolve, 300));

      // Check if mediaDevices is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const errorMsg = 'Browser tidak mendukung akses kamera. Pastikan menggunakan HTTPS atau localhost.';
        console.error(errorMsg);
        setError(errorMsg);
        setIsStarting(false);
        return;
      }

      console.log(`Requesting camera access (attempt ${retryCount + 1}/${maxRetries + 1})...`);
      
      // Request camera access
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 }, 
          facingMode: 'user' 
        },
        audio: false
      });

      console.log('Camera access granted, stream received:', stream);
      
      if (!stream || stream.getVideoTracks().length === 0) {
        throw new Error('Tidak ada video track yang tersedia');
      }
      
      // Wait a bit to ensure stream is ready
      await new Promise(resolve => setTimeout(resolve, 100));

      streamRef.current = stream;
      
      // Wait for video element to be available in DOM (React might need a moment to render)
      let video = videoRef.current;
      let retries = 0;
      while (!video && retries < 10) {
        await new Promise(resolve => setTimeout(resolve, 100));
        video = videoRef.current;
        retries++;
      }
      
      if (!video) {
        throw new Error('Video element tidak ditemukan di DOM setelah beberapa kali percobaan');
      }

      console.log('Video element found:', video);
      video.srcObject = stream;
      
      // Set video properties
      video.autoplay = true;
      video.playsInline = true;
      video.muted = true;
      
      console.log('Waiting for video to be ready...');
      
      // Wait for video to be ready
      await new Promise<void>((resolve, reject) => {
        let timeoutId: number;
        let resolved = false;

        const cleanup = () => {
          if (timeoutId) clearTimeout(timeoutId);
          video.removeEventListener('loadedmetadata', handleLoadedMetadata);
          video.removeEventListener('canplay', handleCanPlay);
          video.removeEventListener('error', handleError);
        };

        const handleLoadedMetadata = () => {
          console.log('Video metadata loaded, width:', video.videoWidth, 'height:', video.videoHeight);
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            if (!resolved) {
              resolved = true;
              cleanup();
              resolve();
            }
          }
        };

        const handleCanPlay = () => {
          console.log('Video can play');
          if (video.videoWidth > 0 && video.videoHeight > 0 && !resolved) {
            resolved = true;
            cleanup();
            resolve();
          }
        };

        const handleError = (e: Event) => {
          console.error('Video element error:', e);
          if (!resolved) {
            resolved = true;
            cleanup();
            reject(new Error('Video gagal dimuat'));
          }
        };

        video.addEventListener('loadedmetadata', handleLoadedMetadata);
        video.addEventListener('canplay', handleCanPlay);
        video.addEventListener('error', handleError);
        
        // Try to play immediately
        video.play().then(() => {
          console.log('Video play() called successfully');
        }).catch(err => {
          console.error('Error calling video.play():', err);
          // Don't reject here, wait for loadedmetadata or canplay
        });

        // Timeout after 10 seconds
        timeoutId = window.setTimeout(() => {
          if (!resolved) {
            resolved = true;
            cleanup();
            reject(new Error('Timeout: Video tidak dapat dimuat dalam 10 detik'));
          }
        }, 10000);
      });

      console.log('Video is ready, setting active state...');
      setIsActive(true);
      setIsStarting(false);
      setError('');
      console.log('Camera started successfully');
      
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      
      // Stop stream if it was created
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      
      // Retry logic for certain errors
      if (retryCount < maxRetries && 
          error.name !== 'NotAllowedError' && 
          error.name !== 'PermissionDeniedError' &&
          error.name !== 'NotFoundError') {
        console.log(`Retrying camera access in 500ms... (${retryCount + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 500));
        return startCamera(retryCount + 1);
      }
      
      // Provide specific error messages
      let errorMessage = 'Tidak dapat mengakses kamera. ';
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage += 'Izin kamera ditolak. Silakan berikan izin kamera di pengaturan browser.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMessage += 'Kamera tidak ditemukan. Pastikan kamera terhubung dan tidak digunakan aplikasi lain.';
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMessage += 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi lain yang menggunakan kamera.';
      } else if (error.name === 'OverconstrainedError' || error.name === 'ConstraintNotSatisfiedError') {
        errorMessage += 'Kamera tidak mendukung resolusi yang diminta.';
      } else {
        errorMessage += error.message || 'Terjadi kesalahan saat mengakses kamera.';
      }
      
      setError(errorMessage);
      setIsActive(false);
      setIsStarting(false);
    }
  };

  // Stop camera
  const stopCamera = async () => {
    console.log('Stopping camera...');
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      streamRef.current = null;
    }
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    if (videoRef.current) {
      // Also stop any stream attached to video element
      if (videoRef.current.srcObject) {
        const videoStream = videoRef.current.srcObject as MediaStream;
        videoStream.getTracks().forEach(track => {
          track.stop();
          track.enabled = false;
        });
      }
      videoRef.current.srcObject = null;
      videoRef.current.pause();
    }
    setIsActive(false);
    setIsStarting(false);
    
    // Wait a bit to ensure resources are released
    await new Promise(resolve => setTimeout(resolve, 200));
    console.log('Camera stopped');
  };

  // Retry camera access
  const retryCamera = () => {
    setError('');
    stopCamera();
    setTimeout(() => {
      startCamera();
    }, 500);
  };

  // Compare face descriptors
  const compareDescriptors = (desc1: number[], desc2: number[]): number => {
    if (!desc1 || !desc2 || desc1.length !== desc2.length) return 0;
    
    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;
    
    for (let i = 0; i < desc1.length; i++) {
      dotProduct += desc1[i] * desc2[i];
      magnitude1 += desc1[i] * desc1[i];
      magnitude2 += desc2[i] * desc2[i];
    }
    
    magnitude1 = Math.sqrt(magnitude1);
    magnitude2 = Math.sqrt(magnitude2);
    
    return dotProduct / (magnitude1 * magnitude2);
  };

  // Detect and match faces
  const detectFaces = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !isModelLoaded || isProcessing) return;
    
    const video = videoRef.current;
    
    // Check if video is ready
    if (video.readyState !== 4 || video.videoWidth === 0 || video.videoHeight === 0) {
      return;
    }

    try {
      setIsProcessing(true);
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.drawImage(video, 0, 0);
      
      // Detect all faces
      const detections = await faceapi
        .detectAllFaces(video)
        .withFaceLandmarks()
        .withFaceDescriptors();

      if (detections.length === 0) {
        setIsProcessing(false);
        return;
      }

      // Match each detected face with siswa
      for (const detection of detections) {
        const detectedDescriptor = Array.from(detection.descriptor);
        
        // Find best match
        let bestMatch: { siswa: SiswaWithFace; confidence: number } | null = null;
        let allMatches: Array<{ siswa: SiswaWithFace; confidence: number }> = [];
        
        for (const siswa of siswaList) {
          if (!siswa.faceDescriptor) continue;
          
          try {
            const siswaDescriptor = JSON.parse(siswa.faceDescriptor);
            const similarity = compareDescriptors(detectedDescriptor, siswaDescriptor);
            
            // Log semua similarity untuk debugging
            console.log(`[Face Recognition] Similarity dengan ${siswa.name} (NISN: ${siswa.nisn}): ${(similarity * 100).toFixed(2)}%`);
            
            // Threshold dinaikkan menjadi 0.75 (75%) untuk akurasi yang lebih baik
            if (similarity > 0.9) {
              allMatches.push({ siswa, confidence: similarity });
              if (!bestMatch || similarity > bestMatch.confidence) {
                bestMatch = {
                  siswa,
                  confidence: similarity
                };
              }
            }
          } catch (e) {
            console.error('Error parsing descriptor for siswa', siswa.id, e);
          }
        }

        // Log hasil matching
        if (bestMatch) {
          console.log(`[Face Recognition] ✅ Match ditemukan: ${bestMatch.siswa.name} dengan confidence ${(bestMatch.confidence * 100).toFixed(2)}%`);
          
          // Warning jika confidence rendah tapi tetap match
          if (bestMatch.confidence < 0.85) {
            console.warn(`[Face Recognition] ⚠️ Warning: Confidence rendah (${(bestMatch.confidence * 100).toFixed(2)}%). Pastikan ini adalah wajah yang benar!`);
          }
        } else {
          console.log(`[Face Recognition] ❌ Tidak ada match yang memenuhi threshold 0.75 (75%)`);
          if (allMatches.length > 0) {
            console.log(`[Face Recognition] Similarity tertinggi: ${(Math.max(...allMatches.map(m => m.confidence)) * 100).toFixed(2)}%`);
          }
        }

        // If match found and not already recorded
        if (bestMatch) {
          const siswaId = bestMatch.siswa.id;
          const alreadyRecorded = attendanceRecordsRef.current.some(r => r.siswaId === siswaId);
          
          if (!alreadyRecorded) {
            // Save attendance
            await saveAttendance(bestMatch.siswa, bestMatch.confidence);
            
            // Add to records
            setAttendanceRecords(prev => [...prev, {
              siswaId: bestMatch!.siswa.id,
              name: bestMatch!.siswa.name,
              nisn: bestMatch!.siswa.nisn,
              confidence: bestMatch!.confidence,
              timestamp: new Date().toLocaleTimeString('id-ID')
            }]);
          }
        }
      }
    } catch (error) {
      console.error('Error detecting faces:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [isModelLoaded, isProcessing, siswaList, kelasId, jadwalId, hari, jam, guruId]);

  // Save attendance to database
  const saveAttendance = async (siswa: SiswaWithFace, confidence: number) => {
    try {
      const today = new Date();
      const tanggal = today.toISOString().split('T')[0];
      
      const res = await fetch('http://localhost:4000/api/absensi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siswaId: siswa.id,
          kelasId: kelasId,
          jadwalId: jadwalId,
          mapelId: null, // Bisa ditambahkan jika perlu
          tanggal: tanggal,
          hari: hari,
          jam: jam,
          status: 'hadir',
          faceMatch: true,
          confidence: confidence,
          createdBy: guruId
        })
      });

      if (!res.ok) {
        console.error('Failed to save attendance');
      }
    } catch (error) {
      console.error('Error saving attendance:', error);
    }
  };

  // Start detection loop
  useEffect(() => {
    if (isActive && isModelLoaded) {
      detectionIntervalRef.current = window.setInterval(() => {
        detectFaces();
      }, 2000); // Detect every 2 seconds
    }

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, [isActive, isModelLoaded, detectFaces]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleStart = () => {
    if (!isModelLoaded) {
      setError('Model belum dimuat');
      return;
    }
    if (siswaList.length === 0) {
      setError('Tidak ada siswa dengan face descriptor di kelas ini');
      return;
    }
    startCamera();
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: 16,
        padding: 24,
        maxWidth: 1200,
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 700, margin: 0, color: '#1e293b' }}>
              Absensi Face Recognition - {kelasNama}
            </h2>
            <p style={{ color: '#64748b', margin: '4px 0 0 0', fontSize: 14 }}>
              {mapel} - {hari} {jam}
            </p>
          </div>
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: 24,
              cursor: 'pointer',
              color: '#64748b',
              padding: '4px 8px'
            }}
          >
            <FaTimes />
          </button>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2',
            color: '#dc2626',
            padding: '12px 16px',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 14,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12
          }}>
            <span>{error}</span>
            {error.includes('kamera') && (
              <button
                onClick={retryCamera}
                style={{
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: 6,
                  padding: '6px 12px',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                Coba Lagi
              </button>
            )}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div style={{
            background: '#f0f9ff',
            padding: '12px 16px',
            borderRadius: 8,
            flex: 1
          }}>
            <div style={{ fontSize: 12, color: '#64748b' }}>Total Siswa</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#2563EB' }}>{siswaList.length}</div>
          </div>
          <div style={{
            background: '#f0fdf4',
            padding: '12px 16px',
            borderRadius: 8,
            flex: 1
          }}>
            <div style={{ fontSize: 12, color: '#64748b' }}>Sudah Absen</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#22c55e' }}>{attendanceRecords.length}</div>
          </div>
          <div style={{
            background: '#fffbeb',
            padding: '12px 16px',
            borderRadius: 8,
            flex: 1
          }}>
            <div style={{ fontSize: 12, color: '#64748b' }}>Belum Absen</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#f59e0b' }}>
              {siswaList.length - attendanceRecords.length}
            </div>
          </div>
        </div>

        {/* Camera View */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <div>
            <div style={{ position: 'relative', marginBottom: 16 }}>
              {/* Video element always in DOM but hidden when not active */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  borderRadius: 12,
                  transform: 'scaleX(-1)',
                  background: '#000',
                  minHeight: '300px',
                  display: (isActive && !isStarting) ? 'block' : 'none'
                }}
                onError={(e) => {
                  console.error('Video element error:', e);
                  setError('Gagal memuat video stream. Pastikan kamera tidak digunakan aplikasi lain.');
                  setIsActive(false);
                  setIsStarting(false);
                }}
              />
              
              {/* Loading/Placeholder overlay */}
              {(!isActive || isStarting) && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: '#f3f4f6',
                  borderRadius: 12,
                  padding: '60px 20px',
                  textAlign: 'center',
                  border: '2px dashed #d1d5db',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {isStarting ? (
                    <>
                      <div style={{
                        width: 48,
                        height: 48,
                        border: '4px solid rgba(37, 99, 235, 0.2)',
                        borderTop: '4px solid #2563EB',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite',
                        marginBottom: 12
                      }} />
                      <style>{`
                        @keyframes spin {
                          0% { transform: rotate(0deg); }
                          100% { transform: rotate(360deg); }
                        }
                      `}</style>
                      <p style={{ color: '#64748b', margin: 0 }}>Mengaktifkan kamera...</p>
                    </>
                  ) : (
                    <>
                      <FaCamera size={48} color="#9ca3af" style={{ marginBottom: 12 }} />
                      <p style={{ color: '#64748b', marginBottom: 16 }}>Kamera belum diaktifkan</p>
                      <button
                        onClick={handleStart}
                        disabled={!isModelLoaded || siswaList.length === 0 || isStarting}
                        style={{
                          padding: '14px 24px',
                          background: (!isModelLoaded || siswaList.length === 0) ? '#94a3b8' : '#2563EB',
                          color: 'white',
                          border: 'none',
                          borderRadius: 12,
                          fontSize: 16,
                          fontWeight: 700,
                          cursor: (!isModelLoaded || siswaList.length === 0 || isStarting) ? 'not-allowed' : 'pointer',
                          opacity: (!isModelLoaded || siswaList.length === 0 || isStarting) ? 0.6 : 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          boxShadow: '0 4px 16px rgba(37,99,235,0.25)',
                          transition: 'all 0.2s ease',
                          minWidth: 220
                        }}
                        onMouseEnter={(e) => {
                          if (!isStarting && isModelLoaded && siswaList.length > 0) {
                            e.currentTarget.style.background = '#1e40af';
                            e.currentTarget.style.transform = 'translateY(-1px)';
                            e.currentTarget.style.boxShadow = '0 8px 20px rgba(37,99,235,0.35)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isStarting && isModelLoaded && siswaList.length > 0) {
                            e.currentTarget.style.background = '#2563EB';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.25)';
                          }
                        }}
                      >
                        <FaCamera size={18} /> Aktifkan Kamera
                      </button>
                      {(!isModelLoaded || siswaList.length === 0) && (
                        <div style={{
                          marginTop: 12,
                          padding: '8px 12px',
                          background: '#fef3c7',
                          border: '1px solid #fbbf24',
                          borderRadius: 8,
                          fontSize: 12,
                          color: '#92400e',
                          textAlign: 'center',
                          maxWidth: 260
                        }}>
                          {!isModelLoaded
                            ? '⏳ Sedang memuat model face recognition...'
                            : '⚠️ Tidak ada siswa dengan face descriptor di kelas ini'}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
              
              {/* Processing indicator */}
              {isActive && isProcessing && (
                <div style={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  background: 'rgba(0,0,0,0.7)',
                  color: 'white',
                  padding: '8px 12px',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  zIndex: 10
                }}>
                  <div style={{
                    width: 16,
                    height: 16,
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }} />
                  <style>{`
                    @keyframes spin {
                      0% { transform: rotate(0deg); }
                      100% { transform: rotate(360deg); }
                    }
                  `}</style>
                  <span>Mendeteksi...</span>
                </div>
              )}
              
              <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>
            
            {isActive ? (
              <button
                onClick={stopCamera}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: 8,
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                Stop Kamera
              </button>
            ) : null}
          </div>

          {/* Attendance List */}
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Daftar Absensi</h3>
            <div style={{
              background: '#f8fafc',
              borderRadius: 12,
              padding: 16,
              maxHeight: '400px',
              overflowY: 'auto'
            }}>
              {attendanceRecords.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                  Belum ada siswa yang terdeteksi
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {attendanceRecords.map((record, index) => (
                    <div
                      key={record.siswaId}
                      style={{
                        background: 'white',
                        padding: '12px',
                        borderRadius: 8,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        border: '1px solid #e5e7eb'
                      }}
                    >
                      <div style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        background: '#d1fae5',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#22c55e'
                      }}>
                        <FaCheckCircle />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: '#1e293b' }}>{record.name}</div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>NISN: {record.nisn}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: '#64748b' }}>{record.timestamp}</div>
                        <div style={{ fontSize: 12, color: '#22c55e', fontWeight: 600 }}>
                          {(record.confidence * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info */}
        <div style={{
          marginTop: 20,
          padding: '12px 16px',
          background: '#fef3c7',
          borderRadius: 8,
          fontSize: 13,
          color: '#92400e'
        }}>
          <strong>Info:</strong> Sistem akan mendeteksi wajah secara otomatis setiap 2 detik. 
          Hanya siswa yang ada di kelas {kelasNama} yang akan tercatat absensinya.
        </div>
      </div>
    </div>
  );
};

export default FaceRecognitionAttendance;

