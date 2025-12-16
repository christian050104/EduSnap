import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import SiswaSidebar from './SiswaSidebar';
import ProfileTopBar from '../components/ProfileTopBar';

const COLORS = {
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  accent: '#EF4444',
  accentDark: '#DC2626',
  text: '#1E293B',
  subtext: '#64748B',
  border: '#E5E7EB',
  bg: '#DBEAFE',
  white: '#fff',
};

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

interface Jadwal {
  id: number;
  kelas: string;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  mapel: string;
}

interface SiswaData {
  id: number;
  nisn: string;
  kelasId: number;
  kelas?: {
    id: number;
    nama: string;
    tahun_ajaran: string;
    wali_kelas?: string;
  };
  user: {
    id: number;
    name: string;
    email: string;
  };
}

const SiswaJadwalPage: React.FC = () => {
  const [jadwal, setJadwal] = useState<Jadwal[]>([]);
  const [siswaData, setSiswaData] = useState<SiswaData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        // Ambil data siswa untuk mendapatkan kelas
        const siswaRes = await fetch(`http://localhost:4000/api/siswa/data/${user.id}`);
        if (siswaRes.ok) {
          const siswa = await siswaRes.json();
          setSiswaData(siswa);
          
          // Ambil jadwal berdasarkan kelas siswa
          const jadwalRes = await fetch(`http://localhost:4000/api/siswa/jadwal/${user.id}`);
          if (jadwalRes.ok) {
            setJadwal(await jadwalRes.json());
          } else {
            setJadwal([]);
          }
        } else {
          setJadwal([]);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setJadwal([]);
      }
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const getJadwalByHari = (hari: string) => {
    return jadwal.filter(j => j.hari === hari);
  };

  if (!user) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <div style={{ display: 'flex', flex: 1 }}>
          <SiswaSidebar />
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column',
            marginLeft: 'var(--siswa-sidebar-width, 280px)', // Match sidebar width
            transition: 'margin-left 0.3s ease',
            minHeight: '100vh'
          }}>
            <ProfileTopBar settingsPath="/siswa/profile" profilePath="/siswa/profile" />
            <main style={{ 
              flex: 1, 
              padding: '32px 24px', 
              background: COLORS.bg,
              overflowY: 'auto'
            }}>
              <div style={{ color: COLORS.subtext, padding: 40, textAlign: 'center' }}>Silakan login terlebih dahulu</div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#f6f8fa' }}>
      <div style={{ display: 'flex', flex: 1 }}>
        <SiswaSidebar />
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          marginLeft: 'var(--siswa-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh'
        }}>
          <ProfileTopBar settingsPath="/siswa/profile" profilePath="/siswa/profile" />
          <main style={{ 
            flex: 1, 
            padding: '32px 40px', 
            fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
            overflowY: 'auto'
          }}>
        {/* Header section */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: 32,
          padding: '0 8px'
        }}>
          <div>
            <h1 style={{ 
              fontSize: 36, 
              fontWeight: 800, 
              margin: '0 0 12px 0', 
              background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              Jadwal Pembelajaran
            </h1>
            <p style={{ 
              color: COLORS.subtext, 
              fontSize: 18, 
              margin: 0, 
              opacity: 0.8,
              fontWeight: 500
            }}>
              Lihat jadwal pelajaran harian Anda
            </p>
          </div>
        </div>

        {/* Header Card */}
        <div style={{
          background: COLORS.primary,
          borderRadius: 18,
          color: '#fff',
          padding: '28px 32px',
          marginBottom: 32,
          display: 'flex',
          alignItems: 'center',
          boxShadow: '0 4px 24px rgba(37,99,235,0.15)',
          gap: 24,
        }}>
          <span style={{ fontSize: 54, filter: 'drop-shadow(0 2px 12px #0002)' }}>📅</span>
          <div>
            <div style={{ fontSize: 16, opacity: 0.85, marginBottom: 6 }}>Jadwal Pembelajaran</div>
            <div style={{ fontSize: 30, fontWeight: 800, marginBottom: 4 }}>Kelas {siswaData?.kelas?.nama || '...'}</div>
            <div style={{ fontSize: 15, opacity: 0.9 }}>Lihat jadwal pelajaran harianmu di sini.</div>
          </div>
        </div>
        {/* End Header Card */}
        {loading ? (
          <div style={{ color: COLORS.subtext, padding: 40, textAlign: 'center' }}>Loading...</div>
        ) : jadwal.length === 0 ? (
          <div style={{ color: COLORS.subtext, padding: 40, textAlign: 'center' }}>
            Belum ada jadwal untuk kelas {siswaData?.kelas?.nama || 'ini'}. Silakan hubungi admin untuk mengatur jadwal.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
            {HARI.map(hari => {
              const jadwalHari = getJadwalByHari(hari);
              return (
                <div key={hari} style={{
                  background: '#fff',
                  border: '2px solid #e2e8f0',
                  borderRadius: 18,
                  boxShadow: '0 2px 16px rgba(37,99,235,0.08)',
                  padding: '28px 22px',
                  minHeight: 180,
                  display: 'flex',
                  flexDirection: 'column',
                }}>
                  <h3 style={{
                    fontSize: 20,
                    fontWeight: 800,
                    margin: '0 0 18px 0',
                    color: COLORS.primary,
                    paddingBottom: 10,
                    borderBottom: '2px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}>
                    <span>📚</span> {hari}
                  </h3>
                  {jadwalHari.length === 0 ? (
                    <div style={{ color: COLORS.subtext, fontSize: 15, textAlign: 'center', padding: '20px 0' }}>
                      <span style={{ fontSize: 28, display: 'block', marginBottom: 6 }}>📭</span>
                      Tidak ada jadwal
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                      {jadwalHari.map(j => (
                        <div key={j.id} style={{
                          padding: '14px 16px',
                          background: '#f8f9fa',
                          borderRadius: 10,
                          border: '1.5px solid #e2e8f0',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.primary }}>{j.mapel}</div>
                            <span style={{
                              background: '#fff',
                              color: COLORS.primary,
                              borderRadius: 8,
                              padding: '4px 14px',
                              fontSize: 14,
                              fontWeight: 700,
                              boxShadow: '0 1px 4px rgba(37,99,235,0.1)',
                            }}>{j.jam_mulai} - {j.jam_selesai}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SiswaJadwalPage; 