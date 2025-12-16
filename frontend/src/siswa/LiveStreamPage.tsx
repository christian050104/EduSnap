import React, { useEffect, useRef } from 'react';
import io from 'socket.io-client';

const SIGNALING_SERVER_URL = 'http://localhost:5000';

const LiveStreamPage: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const socket = useRef<any>(null);

  useEffect(() => {
    socket.current = io(SIGNALING_SERVER_URL);

    socket.current.on('broadcaster', () => {
      socket.current.emit('watcher');
    });

    socket.current.on('offer', async (id: string, description: RTCSessionDescriptionInit) => {
      peerConnection.current = new RTCPeerConnection();
      await peerConnection.current.setRemoteDescription(description);
      const answer = await peerConnection.current.createAnswer();
      await peerConnection.current.setLocalDescription(answer);
      socket.current.emit('answer', id, answer);

      peerConnection.current.ontrack = (event: RTCTrackEvent) => {
        if (videoRef.current) {
          videoRef.current.srcObject = event.streams[0];
        }
      };

      peerConnection.current.onicecandidate = event => {
        if (event.candidate) {
          socket.current.emit('candidate', id, event.candidate);
        }
      };
    });

    socket.current.on('candidate', (id: string, candidate: RTCIceCandidateInit) => {
      peerConnection.current?.addIceCandidate(new RTCIceCandidate(candidate));
    });

    socket.current.on('disconnectPeer', () => {
      peerConnection.current?.close();
    });

    socket.current.emit('watcher');

    return () => {
      socket.current.close();
      peerConnection.current?.close();
    };
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: '100vh', justifyContent: 'center' }}>
      <h1>Live Stream Siswa</h1>
      <video ref={videoRef} autoPlay controls style={{ width: 600, background: '#000', borderRadius: 12 }} />
      <p>Menonton siaran langsung dari guru.</p>
    </div>
  );
};

export default LiveStreamPage; 