import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import GuruSidebar from './GuruSidebar';
import { FaArrowLeft, FaCalendarAlt, FaUserCheck, FaUserTimes } from 'react-icons/fa';
import ProfileTopBar from '../components/ProfileTopBar';

const LIGHT_GRAY = '#f5f5f5';
const VIBRANT_BLUE = '#2563EB';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';

interface AbsensiData {
  id: number;
  siswaId: number;
  jadwalId?: number | null;
  tanggal: string;
  hari: string;
  jam: string;
  status: string;
  confidence: number | null;
  faceMatch: boolean;
  siswa: {
    id: number;
    nisn: string;
    user: {
      name: string;
      email: string;
    };
  };
}

const AbsensiDetailPage: React.FC = () => {
  const { kelasId, jadwalId } = useParams<{ kelasId: string; jadwalId: string }>();
  const navigate = useNavigate();
  
  const [absensiData, setAbsensiData] = useState<AbsensiData[]>([]);
  const [filteredData, setFilteredData] = useState<AbsensiData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [kelasInfo, setKelasInfo] = useState<{ nama: string; mapel: string; hari: string; jam: string } | null>(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const isMobile = windowWidth < 900;

  useEffect(() => {
    if (kelasId) {
      fetchAbsensiData();
      fetchKelasInfo();
    }
  }, [kelasId, selectedDate]);

  const fetchKelasInfo = async () => {
    try {
      // Fetch kelas info
      const kelasRes = await fetch(`http://localhost:4000/api/kelas/${kelasId}`);
      if (kelasRes.ok) {
        const kelas = await kelasRes.json();
        
        // Fetch jadwal info if jadwalId exists
        let mapel = '';
        let hari = '';
        let jam = '';
        
        if (jadwalId) {
          const jadwalRes = await fetch(`http://localhost:4000/api/jadwal/id/${jadwalId}`);
          if (jadwalRes.ok) {
            const jadwal = await jadwalRes.json();
            mapel = jadwal.mapel || '';
            hari = jadwal.hari || '';
            jam = `${jadwal.jam_mulai} - ${jadwal.jam_selesai}`;
          }
        }
        
        setKelasInfo({
          nama: kelas.nama || 'Kelas Tidak Diketahui',
          mapel: mapel,
          hari: hari,
          jam: jam
        });
      }
    } catch (error) {
      console.error('Error fetching kelas info:', error);
    }
  };

  const fetchAbsensiData = async () => {
    setLoading(true);
    try {
      const url = selectedDate 
        ? `http://localhost:4000/api/absensi/kelas/${kelasId}?tanggal=${selectedDate}`
        : `http://localhost:4000/api/absensi/kelas/${kelasId}`;
      
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        let absensiList = data.data || [];
        
        // Filter by jadwalId if provided
        if (jadwalId) {
          absensiList = absensiList.filter((a: AbsensiData) => a.jadwalId === parseInt(jadwalId));
        }
        
        setAbsensiData(absensiList);
        setFilteredData(absensiList);
      } else {
        setAbsensiData([]);
        setFilteredData([]);
      }
    } catch (error) {
      console.error('Error fetching absensi:', error);
      setAbsensiData([]);
      setFilteredData([]);
    } finally {
      setLoading(false);
    }
  };

  // Group by tanggal
  const groupedByTanggal = filteredData.reduce((acc, absensi) => {
    const tanggal = absensi.tanggal;
    if (!acc[tanggal]) {
      acc[tanggal] = [];
    }
    acc[tanggal].push(absensi);
    return acc;
  }, {} as { [key: string]: AbsensiData[] });

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'hadir': '#22c55e',
      'tidak_hadir': '#ef4444',
      'izin': '#f59e0b',
      'sakit': '#8b5cf6',
      'terlambat': '#ef4444'
    };
    return colors[status] || GRAY_TEXT;
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      'hadir': 'Hadir',
      'tidak_hadir': 'Tidak Hadir',
      'izin': 'Izin',
      'sakit': 'Sakit',
      'terlambat': 'Terlambat'
    };
    return labels[status] || status;
  };

  const stats = {
    total: filteredData.length,
    hadir: filteredData.filter(a => a.status === 'hadir').length,
    tidakHadir: filteredData.filter(a => a.status === 'tidak_hadir').length,
    izin: filteredData.filter(a => a.status === 'izin').length,
    sakit: filteredData.filter(a => a.status === 'sakit').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: LIGHT_GRAY }}>
      <div style={{ display: 'flex', flex: 1 }}>
        <GuruSidebar />
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          marginLeft: 'var(--guru-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh'
        }}>
          <ProfileTopBar settingsPath="/guru/pengaturan" />
          <main style={{ 
            flex: 1, 
            padding: isMobile ? '18px 6px' : '32px 40px', 
            fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
            overflowY: 'auto'
          }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <button
            onClick={() => navigate('/guru/jadwal')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#2563EB',
              cursor: 'pointer',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
              fontWeight: 600
            }}
          >
            <FaArrowLeft /> Kembali ke Jadwal
          </button>
          
          <div style={{
            background: VIBRANT_BLUE,
            borderRadius: CARD_RADIUS,
            color: WHITE,
            padding: isMobile ? '18px 12px' : '32px 40px',
            marginBottom: 32,
            boxShadow: SHADOW
          }}>
            <h1 style={{ fontSize: isMobile ? 24 : 32, fontWeight: 800, margin: '0 0 8px 0' }}>
              Data Absensi {kelasInfo?.nama || ''}
            </h1>
            {kelasInfo?.mapel && (
              <div style={{ fontSize: 16, opacity: 0.9 }}>
                {kelasInfo.mapel} • {kelasInfo.hari} • {kelasInfo.jam}
              </div>
            )}
          </div>
        </div>

        {/* Filter Section */}
        <div style={{
          background: WHITE,
          borderRadius: CARD_RADIUS,
          boxShadow: SHADOW,
          padding: isMobile ? 16 : 24,
          marginBottom: 24,
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          alignItems: isMobile ? 'stretch' : 'center',
          gap: 16
        }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontSize: 14, fontWeight: 700, color: '#374151', marginBottom: 8 }}>
              Filter Berdasarkan Tanggal
            </label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <FaCalendarAlt color={GRAY_TEXT} />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{
                  padding: '10px 16px',
                  border: '1px solid #d1d5db',
                  borderRadius: 8,
                  fontSize: 14,
                  flex: 1,
                  maxWidth: 300
                }}
              />
              <button
                onClick={() => setSelectedDate('')}
                style={{
                  padding: '10px 16px',
                  background: '#f3f4f6',
                  border: '1px solid #d1d5db',
                  borderRadius: 8,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: 'pointer',
                  color: '#374151'
                }}
              >
                Tampilkan Semua
              </button>
            </div>
          </div>
        </div>

        {/* Absensi List */}
        {loading ? (
          <div style={{ background: WHITE, borderRadius: CARD_RADIUS, padding: 40, textAlign: 'center', color: GRAY_TEXT }}>
            Memuat data absensi...
          </div>
        ) : Object.keys(groupedByTanggal).length === 0 ? (
          <div style={{ background: WHITE, borderRadius: CARD_RADIUS, padding: 40, textAlign: 'center', color: GRAY_TEXT }}>
            Tidak ada data absensi untuk tanggal yang dipilih
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {Object.entries(groupedByTanggal)
              .sort((a, b) => b[0].localeCompare(a[0])) // Sort by date descending
              .map(([tanggal, absensiList]) => (
                <div key={tanggal} style={{
                  background: WHITE,
                  borderRadius: CARD_RADIUS,
                  boxShadow: SHADOW,
                  padding: isMobile ? 16 : 24,
                  overflow: 'hidden'
                }}>
                  <div style={{
                    background: '#f8fafc',
                    padding: '12px 16px',
                    margin: '-24px -24px 16px -24px',
                    borderBottom: '1px solid #e5e7eb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#1e293b' }}>
                        {new Date(tanggal).toLocaleDateString('id-ID', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </div>
                      <div style={{ fontSize: 12, color: GRAY_TEXT, marginTop: 4 }}>
                        {absensiList.length} siswa
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {absensiList.map((absensi) => (
                      <div
                        key={absensi.id}
                        style={{
                          padding: '12px 16px',
                          borderRadius: 8,
                          border: '1px solid #e5e7eb',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 16,
                          background: '#fafafa'
                        }}
                      >
                        <div style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          background: absensi.status === 'hadir' ? '#d1fae5' : '#fef2f2',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: getStatusColor(absensi.status)
                        }}>
                          {absensi.status === 'hadir' ? <FaUserCheck size={20} /> : <FaUserTimes size={20} />}
                        </div>
                        
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 16 }}>
                            {absensi.siswa?.user?.name || 'Unknown'}
                          </div>
                          <div style={{ fontSize: 12, color: GRAY_TEXT, marginTop: 2 }}>
                            NISN: {absensi.siswa?.nisn || '-'} • {absensi.jam} • {absensi.hari}
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                          <div style={{
                            background: getStatusColor(absensi.status),
                            color: 'white',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: 12,
                            fontWeight: 600
                          }}>
                            {getStatusLabel(absensi.status)}
                          </div>
                          {absensi.confidence && absensi.faceMatch && (
                            <div style={{ fontSize: 11, color: GRAY_TEXT }}>
                              Confidence: {(absensi.confidence * 100).toFixed(1)}%
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AbsensiDetailPage;

