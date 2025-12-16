import React, { useEffect, useRef, useState } from 'react';

export default function CameraPreview({ stream, viewerCount }: { stream: MediaStream | null, viewerCount?: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current?.play();
      };
    }
  }, [stream]);

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      maxWidth: isMobile ? '100%' : isTablet ? '500px' : '600px',
      margin: '0 auto',
      borderRadius: '16px',
      overflow: 'hidden',
      boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
      background: '#000'
    }}>
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          width: '100%',
          height: isMobile ? '200px' : '300px',
          objectFit: 'cover',
          borderRadius: '16px',
          background: '#000'
        }}
      />
      {/* LIVE Badge */}
      <div style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        background: '#ef4444',
        color: 'white',
        padding: '4px 8px',
        borderRadius: '4px',
        fontSize: '12px',
        fontWeight: '600',
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'white' }}></span>
        LIVE
      </div>
      
      {/* Viewer Count Badge */}
      {viewerCount !== undefined && (
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '80px',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '12px',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          backdropFilter: 'blur(10px)'
        }}>
          <span style={{ fontSize: '14px' }}>👁️</span>
          {viewerCount}
        </div>
      )}
    </div>
  );
} 