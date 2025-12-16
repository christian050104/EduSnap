import React, { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';
import { FaCamera, FaUpload, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

interface FaceCaptureProps {
  onFaceDetected: (descriptor: string) => void;
  onError: (error: string) => void;
  label?: string;
}

const FaceCapture: React.FC<FaceCaptureProps> = ({ onFaceDetected, onError, label = "Foto Wajah" }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Load Face-API models
  useEffect(() => {
    const loadModels = async () => {
      try {
        console.log('Loading Face-API models...');
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri('/weights'),
          faceapi.nets.faceRecognitionNet.loadFromUri('/weights'),
          faceapi.nets.faceLandmark68Net.loadFromUri('/weights')
        ]);
        console.log('Face-API models loaded successfully');
        setIsModelLoaded(true);
      } catch (error) {
        console.error('Error loading Face-API models:', error);
        onError('Gagal memuat model face recognition. Pastikan file model sudah tersedia.');
      }
    };

    loadModels();
  }, [onError]);

  // Cleanup stream on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // Ensure video plays when stream is available
  useEffect(() => {
    if (stream && videoRef.current && isCapturing) {
      const video = videoRef.current;
      
      console.log('🔄 useEffect: Stream available, ensuring video plays...', {
        hasSrcObject: !!video.srcObject,
        srcObjectMatches: video.srcObject === stream,
        paused: video.paused,
        readyState: video.readyState,
        videoWidth: video.videoWidth,
        videoHeight: video.videoHeight
      });
      
      // Ensure stream is assigned
      if (video.srcObject !== stream) {
        console.log('📹 Assigning stream to video element in useEffect...');
        video.srcObject = stream;
      }
      
      // Monitor video state and ensure it plays
      const ensurePlaying = () => {
        if (video.paused && video.readyState >= 1) {
          console.log('▶️ Video is paused but ready, attempting to play...');
          video.play()
            .then(() => console.log('✅ Video started playing via ensurePlaying'))
            .catch(e => console.warn('⚠️ Play attempt failed:', e));
        }
      };
      
      // Check immediately
      ensurePlaying();
      
      // Check periodically
      const interval = setInterval(ensurePlaying, 1000);
      
      // Listen for video events
      const handleCanPlay = () => {
        console.log('✅ canplay event in useEffect');
        ensurePlaying();
      };
      
      const handleLoadedData = () => {
        console.log('✅ loadeddata event in useEffect');
        ensurePlaying();
      };
      
      video.addEventListener('canplay', handleCanPlay);
      video.addEventListener('loadeddata', handleLoadedData);
      
      return () => {
        clearInterval(interval);
        video.removeEventListener('canplay', handleCanPlay);
        video.removeEventListener('loadeddata', handleLoadedData);
      };
    }
  }, [stream, isCapturing]);

  const startCamera = async (retryCount = 0) => {
    const maxRetries = 3;
    
    try {
      // Set isCapturing to true FIRST so video element gets rendered
      setIsCapturing(true);
      
      // Wait for React to render the video element
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Wait for video element to be available in DOM
      let attempts = 0;
      while (!videoRef.current && attempts < 20) {
        await new Promise(resolve => setTimeout(resolve, 50));
        attempts++;
      }
      
      if (!videoRef.current) {
        setIsCapturing(false);
        throw new Error('Video element tidak ditemukan setelah render. Pastikan video element ada di DOM.');
      }
      
      // Stop any existing stream first
      if (stream) {
        console.log('Stopping existing stream before starting new one...');
        stream.getTracks().forEach(track => {
          track.stop();
          track.enabled = false;
        });
        setStream(null);
        // Wait a bit for the stream to fully release
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      
      // Also check videoRef for any existing stream
      if (videoRef.current && videoRef.current.srcObject) {
        const existingStream = videoRef.current.srcObject as MediaStream;
        existingStream.getTracks().forEach(track => {
          track.stop();
          track.enabled = false;
        });
        videoRef.current.srcObject = null;
        await new Promise(resolve => setTimeout(resolve, 200));
      }

      // Check if mediaDevices is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setIsCapturing(false);
        throw new Error('Browser tidak mendukung akses kamera. Pastikan menggunakan HTTPS atau localhost.');
      }

      console.log(`Requesting camera access (attempt ${retryCount + 1}/${maxRetries + 1})...`);
      
      // Request camera access with better constraints
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      });
      
      if (!mediaStream || mediaStream.getVideoTracks().length === 0) {
        setIsCapturing(false);
        throw new Error('Tidak ada video track yang tersedia');
      }

      // Enable all video tracks
      mediaStream.getVideoTracks().forEach(track => {
        track.enabled = true;
        console.log('Video track enabled:', {
          label: track.label,
          enabled: track.enabled,
          readyState: track.readyState,
          muted: track.muted
        });
      });
      
      setStream(mediaStream);
      
      // Double check video element is still available
      if (!videoRef.current) {
        mediaStream.getTracks().forEach(track => track.stop());
        setStream(null);
        setIsCapturing(false);
        throw new Error('Video element hilang setelah mendapatkan stream');
      }
      
      const videoElement = videoRef.current;
      
      // Clear any existing stream first
      if (videoElement.srcObject) {
        const oldStream = videoElement.srcObject as MediaStream;
        oldStream.getTracks().forEach(track => track.stop());
        videoElement.srcObject = null;
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      
      // Set video properties
      videoElement.muted = true;
      videoElement.autoplay = true;
      videoElement.playsInline = true;
      videoElement.setAttribute('playsinline', 'true');
      videoElement.setAttribute('webkit-playsinline', 'true');
      
      // Assign stream
      console.log('Assigning stream to video element...');
      videoElement.srcObject = mediaStream;
      
      // Wait for metadata and then play
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          console.warn('Metadata loading timeout, but continuing...');
          resolve(); // Continue anyway
        }, 5000);
        
        const handleLoadedMetadata = () => {
          clearTimeout(timeout);
          console.log('Video metadata loaded:', {
            videoWidth: videoElement.videoWidth,
            videoHeight: videoElement.videoHeight,
            readyState: videoElement.readyState,
            paused: videoElement.paused,
            currentTime: videoElement.currentTime
          });
          resolve();
        };
        
        if (videoElement.readyState >= 1) {
          // Already has some data
          handleLoadedMetadata();
        } else {
          videoElement.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });
        }
        
        videoElement.addEventListener('error', (e) => {
          clearTimeout(timeout);
          console.error('Video element error:', e);
          reject(new Error('Video element error'));
        }, { once: true });
      });
      
      // Force play
      console.log('Attempting to play video...');
      try {
        await videoElement.play();
        console.log('✅ Video play() successful!', {
          paused: videoElement.paused,
          readyState: videoElement.readyState,
          videoWidth: videoElement.videoWidth,
          videoHeight: videoElement.videoHeight
        });
      } catch (playError: any) {
        console.warn('⚠️ Autoplay prevented:', playError.name, playError.message);
        // Set up retry mechanism
        const retryPlay = async () => {
          try {
            console.log('Retrying video play()...');
            await videoElement.play();
            console.log('✅ Video play() successful on retry!');
          } catch (retryError) {
            console.error('❌ Video play() failed on retry:', retryError);
          }
        };
        
        // Retry after short delay
        setTimeout(retryPlay, 500);
        
        // Also retry when user interacts with the page
        const handleUserInteraction = () => {
          retryPlay();
          document.removeEventListener('click', handleUserInteraction);
          document.removeEventListener('touchstart', handleUserInteraction);
        };
        document.addEventListener('click', handleUserInteraction, { once: true });
        document.addEventListener('touchstart', handleUserInteraction, { once: true });
      }
      
      // Verify video is actually playing
      setTimeout(() => {
        console.log('Video state check:', {
          paused: videoElement.paused,
          readyState: videoElement.readyState,
          videoWidth: videoElement.videoWidth,
          videoHeight: videoElement.videoHeight,
          srcObject: videoElement.srcObject ? 'set' : 'null',
          hasVideoTracks: mediaStream.getVideoTracks().length > 0,
          videoTrackEnabled: mediaStream.getVideoTracks()[0]?.enabled,
          videoTrackReadyState: mediaStream.getVideoTracks()[0]?.readyState
        });
      }, 1000);
      
      console.log('Camera started successfully');
    } catch (error: any) {
      console.error('Error accessing camera:', error);
      
      // Cleanup on error
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setIsCapturing(false);
      
      // Retry logic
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
      
      onError(errorMessage);
    }
  };

  const stopCamera = async () => {
    console.log('Stopping camera...');
    
    // Stop stream tracks
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      setStream(null);
    }
    
    // Also stop any stream attached to video element
    if (videoRef.current && videoRef.current.srcObject) {
      const videoStream = videoRef.current.srcObject as MediaStream;
      videoStream.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      videoRef.current.srcObject = null;
      videoRef.current.pause();
    }
    
    setIsCapturing(false);
    
    // Wait a bit to ensure resources are released
    await new Promise(resolve => setTimeout(resolve, 200));
    console.log('Camera stopped');
  };

  const captureFromCamera = async () => {
    if (!videoRef.current || !canvasRef.current || !isModelLoaded) return;

    setIsProcessing(true);
    try {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        onError('Failed to get canvas context');
        return;
      }
      
      ctx.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      setCapturedImage(imageData);
      
      // Detect face and get descriptor
      await processFaceImage(imageData);
      stopCamera();
    } catch (error) {
      console.error('Error capturing image:', error);
      onError('Gagal mengambil foto dari kamera');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const imageData = e.target?.result as string;
        setCapturedImage(imageData);
        await processFaceImage(imageData);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error reading file:', error);
      onError('Gagal membaca file foto');
    } finally {
      setIsProcessing(false);
    }
  };

  const processFaceImage = async (imageData: string) => {
    if (!isModelLoaded) {
      onError('Model face recognition belum dimuat');
      return;
    }

    try {
      console.log('Processing face image...');
      const img = new Image();
      img.src = imageData;

      await new Promise((resolve, reject) => {
        img.onload = () => {
          console.log('Image loaded successfully:', img.width, 'x', img.height);
          resolve(null);
        };
        img.onerror = (err) => {
          console.error('Image load error:', err);
          reject(err);
        };
      });

      // Detect face
      console.log('Detecting face...');
      const detection = await faceapi
        .detectSingleFace(img)
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (!detection) {
        console.log('No face detected');
        onError('Tidak ada wajah yang terdeteksi. Pastikan foto wajah terlihat jelas.');
        return;
      }

      console.log('Face detected successfully');
      // Convert descriptor to JSON string
      const descriptor = JSON.stringify(Array.from(detection.descriptor));
      console.log('Face descriptor generated, length:', descriptor.length);
      onFaceDetected(descriptor);
      setIsSuccess(true);
    } catch (error) {
      console.error('Error processing face:', error);
      setIsSuccess(false);
      onError('Gagal memproses wajah. Pastikan foto wajah terlihat jelas.');
    }
  };

  const clearCapture = () => {
    setCapturedImage(null);
    setIsSuccess(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!isModelLoaded) {
    return (
      <div style={{ 
        padding: '20px', 
        textAlign: 'center', 
        color: '#64748b',
        border: '1px dashed #d1d5db',
        borderRadius: '10px'
      }}>
        Memuat model face recognition...
      </div>
    );
  }

  return (
    <div>
      <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
        {label}
      </label>
      
      {/* Preview captured image */}
      {capturedImage && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ position: 'relative', marginBottom: 8 }}>
            <img 
              src={capturedImage} 
              alt="Captured face" 
              style={{ 
                width: '100%', 
                maxWidth: 300, 
                borderRadius: 10, 
                border: `2px solid ${isSuccess ? '#22c55e' : '#d1d5db'}` 
              }} 
            />
          </div>
          {isSuccess && (
            <div style={{
              padding: '8px 12px',
              background: '#d1fae5',
              color: '#065f46',
              borderRadius: 8,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              border: '1px solid #a7f3d0'
            }}>
              <FaCheckCircle size={16} />
              <span>Face descriptor berhasil diambil!</span>
            </div>
          )}
          {isProcessing && !isSuccess && (
            <div style={{
              padding: '8px 12px',
              background: '#fef3c7',
              color: '#92400e',
              borderRadius: 8,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <span>Memproses wajah...</span>
            </div>
          )}
        </div>
      )}

      {/* Camera view */}
      {isCapturing && (
        <div style={{ marginBottom: 12, position: 'relative' }}>
          <div style={{
            width: '100%',
            maxWidth: 300,
            borderRadius: 10,
            overflow: 'hidden',
            background: '#000',
            position: 'relative',
            aspectRatio: '4/3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <video 
              key={stream ? 'stream-active' : 'no-stream'}
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted
              style={{ 
                width: '100%',
                height: '100%',
                minWidth: '100%',
                minHeight: '100%',
                objectFit: 'cover',
                transform: 'scaleX(-1)', // Mirror for better UX
                background: '#000',
                display: 'block',
                visibility: stream ? 'visible' : 'hidden'
              }} 
              onLoadedMetadata={() => {
                console.log('✅ Video onLoadedMetadata fired', {
                  width: videoRef.current?.videoWidth,
                  height: videoRef.current?.videoHeight,
                  readyState: videoRef.current?.readyState
                });
                if (videoRef.current) {
                  videoRef.current.play()
                    .then(() => console.log('✅ Play successful in onLoadedMetadata'))
                    .catch(e => console.warn('⚠️ Play error in onLoadedMetadata:', e));
                }
              }}
              onLoadedData={() => {
                console.log('✅ Video onLoadedData fired');
                if (videoRef.current && videoRef.current.paused) {
                  videoRef.current.play()
                    .then(() => console.log('✅ Play successful in onLoadedData'))
                    .catch(e => console.warn('⚠️ Play error in onLoadedData:', e));
                }
              }}
              onPlaying={() => {
                console.log('✅ Video onPlaying fired - video is NOW PLAYING!');
              }}
              onPlay={() => {
                console.log('✅ Video onPlay fired');
              }}
              onCanPlay={() => {
                console.log('✅ Video onCanPlay fired');
                if (videoRef.current && videoRef.current.paused) {
                  videoRef.current.play()
                    .then(() => console.log('✅ Play successful in onCanPlay'))
                    .catch(e => console.warn('⚠️ Play error in onCanPlay:', e));
                }
              }}
              onWaiting={() => {
                console.log('⏳ Video is waiting for data...');
              }}
              onStalled={() => {
                console.warn('⚠️ Video stalled');
              }}
              onSuspend={() => {
                console.warn('⚠️ Video suspended');
              }}
            />
            {!stream && (
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: '#fff',
                fontSize: 14,
                textAlign: 'center',
                zIndex: 10
              }}>
                Memuat kamera...
              </div>
            )}
          </div>
          <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
            <button
              onClick={captureFromCamera}
              disabled={isProcessing}
              style={{
                flex: 1,
                padding: '10px 16px',
                background: '#22c55e',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                cursor: isProcessing ? 'not-allowed' : 'pointer',
                fontWeight: 700,
                opacity: isProcessing ? 0.6 : 1
              }}
            >
              {isProcessing ? 'Memproses...' : 'Ambil Foto'}
            </button>
            <button
              onClick={stopCamera}
              style={{
                padding: '10px 16px',
                background: '#64748b',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                cursor: 'pointer',
                fontWeight: 700
              }}
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {/* Buttons */}
      {!isCapturing && !capturedImage && (
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            onClick={() => startCamera()}
            disabled={isProcessing}
            style={{
              flex: 1,
              padding: '12px 16px',
              background: '#2563EB',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              opacity: isProcessing ? 0.6 : 1
            }}
          >
            <FaCamera size={16} /> Ambil dari Kamera
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            style={{
              flex: 1,
              padding: '12px 16px',
              background: '#64748b',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              opacity: isProcessing ? 0.6 : 1
            }}
          >
            <FaUpload size={16} /> Upload Foto
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default FaceCapture;

