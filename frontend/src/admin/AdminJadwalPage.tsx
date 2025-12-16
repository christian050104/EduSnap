import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaPlus, FaSchool, FaBook } from 'react-icons/fa';

// Color palette - Blue theme to match admin login
const VIBRANT_BLUE = '#2563EB';
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';

const COLORS = {
  primary: VIBRANT_BLUE,
  primaryDark: '#1E40AF',
  accent: '#ef4444',
  accentDark: '#dc2626',
  text: '#1e293b',
  subtext: GRAY_TEXT,
  border: '#e5e7eb',
  bg: SOFT_BLUE,
  white: WHITE,
  green: '#22c55e',
  greenDark: '#16a34a',
  red: '#ef4444',
  redDark: '#dc2626',
  yellow: '#facc15',
  yellowDark: '#eab308',
};

interface Kelas {
  id: number;
  nama: string;
  tahun_ajaran: string;
  wali_kelas?: string;
}

interface Mapel {
  id: number;
  nama: string;
  kelasId: number;
}

const AdminJadwalPage: React.FC = () => {
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  
  useEffect(() => { 
    const handleResize = () => setWindowWidth(window.innerWidth); 
    window.addEventListener('resize', handleResize); 
    return () => window.removeEventListener('resize', handleResize); 
  }, []);
  
  const isMobile = windowWidth < 900;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Mengambil data kelas dan mata pelajaran
        const [kelasRes, mapelRes] = await Promise.all([
          fetch('http://localhost:4000/api/kelas'),
          fetch('http://localhost:4000/api/mapel')
        ]);

        if (kelasRes.ok && mapelRes.ok) {
          const kelasData = await kelasRes.json();
          const mapelData = await mapelRes.json();
          
          setKelasList(kelasData);
          setMapelList(mapelData);
        } else {
          setKelasList([]);
          setMapelList([]);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        setKelasList([]);
        setMapelList([]);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const getMapelByKelas = (kelasId: number) => {
    return mapelList.filter(mapel => mapel.kelasId === kelasId);
  };

  return (
    <div style={{ 
      padding: isMobile ? '24px 16px' : '32px', 
      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflowX: 'hidden',
      background: '#f6f8fa'
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '32px' 
      }}>
        <h1 style={{ 
          fontSize: '32px', 
          fontWeight: '800', 
          color: COLORS.text,
          margin: 0
        }}>
          Manajemen Jadwal
        </h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{
            background: VIBRANT_BLUE,
            color: WHITE,
            border: 'none',
            borderRadius: '12px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: '700',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: SHADOW
          }}
          onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
          onMouseOut={e => e.currentTarget.style.background = VIBRANT_BLUE}
          >
            <FaPlus size={16} /> Tambah Jadwal
          </button>
        </div>
      </div>

      {/* Welcome Card */}
      <div style={{
        background: VIBRANT_BLUE,
        borderRadius: CARD_RADIUS,
        color: WHITE,
        padding: isMobile ? '18px 12px' : '32px 40px',
        marginBottom: 32,
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: SHADOW,
        minHeight: 120,
      }}>
        <div>
          <div style={{ fontSize: 15, opacity: 0.8, marginBottom: 8 }}>
            {new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div style={{ fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Jadwal Pembelajaran</div>
          <div style={{ fontSize: 16, opacity: 0.9 }}>Kelola jadwal pembelajaran dengan mudah.</div>
        </div>
        <span style={{ 
          height: 100, 
          fontSize: 100, 
          objectFit: 'contain', 
          marginLeft: isMobile ? 0 : 32, 
          marginTop: isMobile ? 18 : 0, 
          display: 'flex', 
          alignItems: 'center', 
          filter: 'drop-shadow(0 4px 24px #0002)' 
        }}>📅</span>
      </div>

      {/* Grid 2 kolom */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr', gap: 32 }}>
        {/* Kiri: Konten utama */}
        <div>
          <div style={{ 
            background: WHITE, 
            borderRadius: CARD_RADIUS, 
            boxShadow: SHADOW, 
            padding: isMobile ? 16 : 32, 
            marginBottom: 32 
          }}>
            <h2 style={{ 
              fontSize: 22, 
              fontWeight: 700, 
              marginBottom: 18, 
              color: COLORS.text,
              fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
            }}>
              Daftar Kelas
            </h2>
            {loading ? (
              <div style={{ color: GRAY_TEXT, padding: 40 }}>Loading...</div>
            ) : kelasList.length === 0 ? (
              <div style={{ color: GRAY_TEXT, padding: 40 }}>Belum ada kelas terdaftar</div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 24,
              }}>
                {kelasList.map((kelas, idx) => {
                  const mapelInKelas = getMapelByKelas(kelas.id);
                  return (
                    <div
                      key={kelas.id}
                      style={{
                        background: ['#EFF6FF', '#F0F9FF', '#F0FDF4', '#FEF3C7'][idx % 4], // warna pastel biru/hijau/kuning
                        border: `2px solid ${VIBRANT_BLUE}`,
                        borderRadius: 18,
                        boxShadow: '0 6px 24px rgba(37,99,235,0.10)',
                        padding: '24px 20px',
                        minHeight: 160,
                        display: 'flex',
                        flexDirection: 'column',
                        cursor: 'pointer',
                        transition: 'transform 0.18s, box-shadow 0.18s',
                        position: 'relative',
                        outline: 'none',
                      }}
                      tabIndex={0}
                      onClick={() => navigate(`/admin/dashboard/jadwal/kelas/${kelas.id}`)}
                      onKeyDown={e => { if (e.key === 'Enter') navigate(`/admin/dashboard/jadwal/kelas/${kelas.id}`); }}
                      onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.02)')}
                      onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px' }}>
                        <div style={{ marginRight: '8px' }}>
                          <FaSchool size={20} color={VIBRANT_BLUE} />
                        </div>
                        <span style={{ 
                          fontSize: 18, 
                          fontWeight: 700, 
                          color: VIBRANT_BLUE 
                        }}>
                          Kelas {kelas.nama}
                        </span>
                      </div>
                      
                      <div style={{ fontSize: 14, color: GRAY_TEXT, marginBottom: '8px' }}>
                        Tahun Ajaran: {kelas.tahun_ajaran}
                      </div>
                      
                      {kelas.wali_kelas && (
                        <div style={{ fontSize: 14, color: GRAY_TEXT, marginBottom: '12px' }}>
                          Wali Kelas: {kelas.wali_kelas}
                        </div>
                      )}
                      
                      <div style={{ marginTop: 'auto' }}>
                        <div style={{ 
                          fontSize: 14, 
                          fontWeight: 600, 
                          color: VIBRANT_BLUE, 
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}>
                          <FaBook size={14} />
                          Mata Pelajaran ({mapelInKelas.length})
                        </div>
                        {mapelInKelas.length > 0 ? (
                          <div style={{ 
                            display: 'flex', 
                            flexWrap: 'wrap', 
                            gap: '4px' 
                          }}>
                            {mapelInKelas.slice(0, 3).map((mapel) => (
                              <span
                                key={mapel.id}
                                style={{
                                  background: VIBRANT_BLUE,
                                  color: 'white',
                                  padding: '2px 8px',
                                  borderRadius: '12px',
                                  fontSize: '12px',
                                  fontWeight: '500'
                                }}
                              >
                                {mapel.nama}
                              </span>
                            ))}
                            {mapelInKelas.length > 3 && (
                              <span style={{
                                background: '#f1f5f9',
                                color: GRAY_TEXT,
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: '500'
                              }}>
                                +{mapelInKelas.length - 3} lagi
                              </span>
                            )}
                          </div>
                        ) : (
                          <div style={{ 
                            fontSize: 12, 
                            color: GRAY_TEXT, 
                            fontStyle: 'italic' 
                          }}>
                            Belum ada mata pelajaran
                          </div>
                        )}
                      </div>
                      
                      <div style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        background: VIBRANT_BLUE,
                        color: 'white',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '16px',
                        fontWeight: '600'
                      }}>
                        →
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        {/* Kanan: Daily notice */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          <div style={{ 
            background: WHITE, 
            borderRadius: CARD_RADIUS, 
            boxShadow: SHADOW, 
            padding: isMobile ? 14 : 24 
          }}>
            <div style={{ 
              fontWeight: 700, 
              fontSize: 18, 
              marginBottom: 12,
              color: COLORS.text,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <FaCalendarAlt size={18} color={VIBRANT_BLUE} />
              Daily notice
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6, color: COLORS.text }}>Tips Jadwal</div>
            <div style={{ color: GRAY_TEXT, fontSize: 14, marginBottom: 8 }}>
              Pastikan jadwal sudah diupdate dan tidak bentrok dengan kelas lain.
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6, color: COLORS.text }}>Reminder</div>
            <div style={{ color: GRAY_TEXT, fontSize: 14, marginBottom: 8 }}>
              Cek jadwal setiap hari untuk menghindari keterlambatan.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminJadwalPage; 