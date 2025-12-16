import React from 'react';
import { useStreaming } from '../context/StreamingContext';

const COLORS = {
  primary: '#8F5CFF',
  green: '#22c55e',
  red: '#ef4444',
  yellow: '#facc15',
  text: '#1e293b',
  subtext: '#64748b',
  border: '#e5e7eb',
  bg: '#f8fafc',
  white: '#fff',
};

const StreamingStatus: React.FC = () => {
  const { streamingState, stopStream, stopRecording, cancelUpload } = useStreaming();

  if (!streamingState.isStreaming && !streamingState.isRecording && !streamingState.isScreenRecording) {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      background: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderRadius: '12px',
      padding: '16px',
      boxShadow: '0 4px 24px rgba(143,92,255,0.15)',
      zIndex: 1000,
      minWidth: '280px',
      maxWidth: '320px'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '12px'
      }}>
        <div style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: streamingState.isStreaming ? COLORS.red : COLORS.yellow,
          animation: 'pulse 2s infinite'
        }} />
        <span style={{
          fontSize: '14px',
          fontWeight: '600',
          color: COLORS.text
        }}>
          {streamingState.isStreaming ? 'Live Streaming Aktif' : 
           streamingState.isRecording ? 'Recording Kamera Aktif' :
           streamingState.isScreenRecording ? 'Screen Recording Aktif' : 'Aktif'}
        </span>
      </div>

      <div style={{
        fontSize: '12px',
        color: COLORS.subtext,
        marginBottom: '8px'
      }}>
        <div>Kelas: {streamingState.selectedKelas}</div>
        <div>Mapel: {streamingState.selectedMapel}</div>
        {streamingState.isStreaming && <div>Room: {streamingState.roomId}</div>}
      </div>

      {/* Camera Preview for Recording */}
      {(streamingState.isRecording || streamingState.isScreenRecording) && streamingState.recordingStream && (
        <div style={{
          marginBottom: '12px',
          borderRadius: '8px',
          overflow: 'hidden',
          border: `2px solid ${COLORS.yellow}`,
          background: '#000'
        }}>
          <div style={{
            padding: '4px 8px',
            background: COLORS.yellow,
            color: COLORS.text,
            fontSize: '10px',
            fontWeight: '600',
            textAlign: 'center',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>📹 PREVIEW {streamingState.isRecording ? 'KAMERA' : 'LAYAR'}</span>
            <span style={{ fontSize: '9px' }}>
              {Math.floor(streamingState.recordingDuration / 60)}:{(streamingState.recordingDuration % 60).toString().padStart(2, '0')}
            </span>
          </div>
          <video
            autoPlay
            muted
            style={{
              width: '100%',
              height: '120px',
              objectFit: 'cover',
              display: 'block'
            }}
            ref={(video) => {
              if (video && streamingState.recordingStream) {
                video.srcObject = streamingState.recordingStream;
              }
            }}
          />
        </div>
      )}

      <div style={{
        fontSize: '11px',
        color: COLORS.subtext,
        marginBottom: '12px',
        padding: '8px',
        background: COLORS.bg,
        borderRadius: '6px'
      }}>
        Status: {streamingState.status}
      </div>

      <div style={{ display: 'flex', gap: '6px' }}>
        <button
          onClick={streamingState.isStreaming ? stopStream : stopRecording}
          style={{
            flex: 1,
            padding: '8px 12px',
            background: streamingState.isStreaming ? COLORS.red : COLORS.yellow,
            color: COLORS.white,
            border: 'none',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = streamingState.isStreaming ? '#dc2626' : '#eab308';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = streamingState.isStreaming ? COLORS.red : COLORS.yellow;
          }}
        >
          {streamingState.isStreaming ? '⏹️ Hentikan Streaming' : '⏹️ Hentikan Recording'}
        </button>
        {streamingState.videoBlob && (
          <button
            onClick={cancelUpload}
            style={{
              padding: '8px 12px',
              background: COLORS.red,
              color: COLORS.white,
              border: 'none',
              borderRadius: '6px',
              fontSize: '12px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s',
              minWidth: '80px'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = '#dc2626';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = COLORS.red;
            }}
          >
            ❌ Batal
          </button>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default StreamingStatus; 