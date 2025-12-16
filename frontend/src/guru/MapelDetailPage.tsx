import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import GuruSidebar from './GuruSidebar';
import { FaArrowLeft, FaTrash, FaUsers, FaBook, FaCalendar, FaPlus, FaSearch, FaGraduationCap, FaLayerGroup } from 'react-icons/fa';
import ProfileTopBar from '../components/ProfileTopBar';
import useModalNotifikasi from '../hooks/useModalNotifikasi';

interface Siswa {
  id: number;
  nisn: string;
  kelas: string;
  user: { name: string; email: string };
}
interface Mapel {
  id: number;
  nama: string;
  kelas: string;
  tahunAjaran: string;
}

// Consistent theme colors with other guru pages
const VIBRANT_BLUE = '#2563EB';
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
const FONT_FAMILY = 'Poppins, Inter, Segoe UI, Arial, sans-serif';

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
  blue: '#3b82f6',
  blueDark: '#2563eb',
};

const Header: React.FC<{ title: string; onBack?: () => void }> = ({ title, onBack }) => (
  <header style={{
    position: 'sticky', top: 0, zIndex: 20, background: COLORS.bg, borderBottom: `1.5px solid ${COLORS.border}`,
    display: 'flex', alignItems: 'center', padding: '0 32px', height: 68, boxShadow: '0 2px 8px #0001',
    marginBottom: 0, fontFamily: FONT_FAMILY,
  }}>
    {onBack && (
      <button
        onClick={onBack}
        style={{
          background: COLORS.white,
          border: 'none',
          borderRadius: 12,
          padding: '10px',
          marginRight: 16,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: COLORS.primary,
          boxShadow: SHADOW,
          transition: 'all 0.2s ease',
        }}
        onMouseOver={e => e.currentTarget.style.transform = 'translateX(-2px)'}
        onMouseOut={e => e.currentTarget.style.transform = 'translateX(0)'}
      >
        <FaArrowLeft size={16} />
      </button>
    )}
    <div style={{ fontWeight: 800, fontSize: 32, color: COLORS.text, letterSpacing: '-1px', margin: '0 0 8px 0' }}>{title}</div>
  </header>
);

const MapelDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mapel, setMapel] = useState<Mapel | null>(null);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [allSiswa, setAllSiswa] = useState<Siswa[]>([]);
  const [selectedSiswa, setSelectedSiswa] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showBulkAdd, setShowBulkAdd] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState('');
  const { showModal, modalElement } = useModalNotifikasi();

  // Fetch mapel info
  const fetchMapel = async () => {
    const res = await fetch(`http://localhost:4000/api/mapel/${id}`);
    if (res.ok) setMapel(await res.json());
  };
  // Fetch siswa terdaftar di mapel
  const fetchSiswaList = async () => {
    setLoading(true);
    const res = await fetch(`http://localhost:4000/api/mapel/${id}/siswa`);
    if (res.ok) setSiswaList(await res.json());
    setLoading(false);
  };
  // Fetch semua siswa
  const fetchAllSiswa = async () => {
    const res = await fetch('http://localhost:4000/api/users/siswa');
    if (res.ok) {
      const users = await res.json();
      // mapping: ambil data siswa dari user.siswa
      const siswaArr = users
        .filter((u: any) => u.siswa)
        .map((u: any) => ({
          id: u.siswa.id,
          nisn: u.siswa.nisn,
          kelas: u.siswa.kelas,
          user: { name: u.name, email: u.email }
        }));  
      setAllSiswa(siswaArr);
    }
  };

  useEffect(() => {
    fetchMapel();
    fetchSiswaList();
    fetchAllSiswa();
    // eslint-disable-next-line
  }, [id]);

  const handleAddSiswa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiswa) return;
    const res = await fetch(`http://localhost:4000/api/mapel/${id}/siswa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siswaId: selectedSiswa }),
    });
    if (res.ok) {
      setSelectedSiswa('');
      fetchSiswaList();
    } else {
      const err = await res.json();
      showModal({
        title: 'Terjadi Kesalahan',
        message: err.error || 'Gagal menambah siswa',
        type: 'error',
      });
    }
  };

  const handleBulkAddByKelas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKelas) return;
    
    // Get all students from the selected class that are not already in the mapel
    const siswaToAdd = allSiswa.filter(s => 
      s.kelas === selectedKelas && 
      !siswaList.some(ss => ss.id === s.id)
    );

    if (siswaToAdd.length === 0) {
      showModal({
        title: 'Peringatan',
        message: 'Tidak ada siswa dari kelas tersebut yang belum terdaftar',
        type: 'warning',
      });
      return;
    }

    // Add all students from the class
    let successCount = 0;
    let errorCount = 0;

    for (const siswa of siswaToAdd) {
      try {
        const res = await fetch(`http://localhost:4000/api/mapel/${id}/siswa`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siswaId: siswa.id }),
        });
        if (res.ok) {
          successCount++;
        } else {
          errorCount++;
        }
      } catch {
        errorCount++;
      }
    }

    // Refresh the list and show results
    fetchSiswaList();
    setSelectedKelas('');
    setShowBulkAdd(false);
    
    if (successCount > 0) {
      showModal({
        title: 'Berhasil',
        message: `Berhasil menambahkan ${successCount} siswa dari kelas ${selectedKelas}${errorCount > 0 ? `\n${errorCount} siswa gagal ditambahkan` : ''}`,
        type: errorCount > 0 ? 'warning' : 'success',
      });
    } else {
      showModal({
        title: 'Terjadi Kesalahan',
        message: 'Gagal menambahkan siswa',
        type: 'error',
      });
    }
  };

  const handleRemoveSiswa = (siswaId: number) => {
    showModal({
      title: 'Konfirmasi',
      message: 'Keluarkan siswa dari mapel ini?',
      type: 'warning',
      confirmText: 'Keluarkan',
      cancelText: 'Batal',
      onConfirm: async () => {
        const res = await fetch(`http://localhost:4000/api/mapel/${id}/siswa/${siswaId}`, { method: 'DELETE' });
        if (res.ok) {
          fetchSiswaList();
          showModal({
            title: 'Berhasil',
            message: 'Siswa telah dikeluarkan dari mapel.',
            type: 'success',
          });
        } else {
          showModal({
            title: 'Terjadi Kesalahan',
            message: 'Gagal menghapus siswa',
            type: 'error',
          });
        }
      },
    });
  };

  // Filter siswa based on search term
  const filteredSiswa = siswaList.filter(siswa =>
    siswa.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    siswa.nisn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    siswa.user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get available siswa for dropdown
  const availableSiswa = allSiswa.filter(s => !siswaList.some(ss => ss.id === s.id));

  // Get unique kelas options for bulk add
  const kelasOptions = Array.from(new Set(availableSiswa.map(s => s.kelas))).sort();

  return (
    <>
      {modalElement}
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: COLORS.bg, fontFamily: FONT_FAMILY }}>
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
          <div style={{ flex: 1, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header title="Detail Mata Pelajaran" onBack={() => navigate('/guru/kelas')} />
            <main style={{ flex: 1, maxWidth: 1200, margin: '0 auto', padding: '32px', width: '100%', overflowY: 'auto' }}>
          
          {/* Mapel Info Card */}
          {mapel && (
            <div style={{ 
              background: COLORS.primary, 
              borderRadius: CARD_RADIUS, 
              color: COLORS.white, 
              padding: '32px 40px',
              marginBottom: 32,
              boxShadow: SHADOW,
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ position: 'absolute', top: -20, right: -20, opacity: 0.1 }}>
                <FaBook size={120} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>{mapel.nama}</div>
              <div style={{ fontSize: 16, opacity: 0.9, marginBottom: 24 }}>Mata Pelajaran Detail</div>
              
              <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    borderRadius: 12, 
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <FaGraduationCap size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, opacity: 0.8 }}>Kelas</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{mapel.kelas}</div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    borderRadius: 12, 
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <FaCalendar size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, opacity: 0.8 }}>Tahun Ajaran</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{mapel.tahunAjaran}</div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ 
                    background: 'rgba(255,255,255,0.2)', 
                    borderRadius: 12, 
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <FaUsers size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, opacity: 0.8 }}>Total Siswa</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{siswaList.length} Siswa</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Add Student Section */}
          <div style={{ 
            background: COLORS.white, 
            borderRadius: CARD_RADIUS, 
            boxShadow: SHADOW, 
            border: `1.5px solid ${COLORS.border}`, 
            padding: '24px 32px', 
            marginBottom: 32 
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 16 }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text, display: 'flex', alignItems: 'center', gap: 12 }}>
                <FaPlus size={20} color={COLORS.primary} />
                Tambah Siswa ke Mapel
              </div>
              <button
                onClick={() => setShowBulkAdd(!showBulkAdd)}
                style={{ 
                  background: COLORS.blue, 
                  color: COLORS.white, 
                  border: 'none', 
                  borderRadius: 12, 
                  padding: '10px 20px', 
                  fontWeight: 700, 
                  fontSize: 14, 
                  cursor: 'pointer', 
                  boxShadow: SHADOW,
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: FONT_FAMILY
                }}
                onMouseOver={e => e.currentTarget.style.background = COLORS.blueDark}
                onMouseOut={e => e.currentTarget.style.background = COLORS.blue}
              >
                <FaLayerGroup size={14} />
                {showBulkAdd ? 'Tambah Satu' : 'Tambah Per Kelas'}
              </button>
            </div>
            
            {showBulkAdd ? (
              // Bulk Add by Class Form
              <form onSubmit={handleBulkAddByKelas} style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 300 }}>
                  <select
                    value={selectedKelas}
                    onChange={e => setSelectedKelas(e.target.value)}
                    required
                    style={{ 
                      width: '100%',
                      padding: '14px 20px', 
                      borderRadius: 12, 
                      border: `2px solid ${COLORS.border}`, 
                      fontSize: 15,
                      background: COLORS.white,
                      color: COLORS.text,
                      outline: 'none',
                      transition: 'all 0.2s ease',
                      fontFamily: FONT_FAMILY
                    }}
                    onFocus={e => e.target.style.borderColor = COLORS.primary}
                    onBlur={e => e.target.style.borderColor = COLORS.border}
                  >
                    <option value="">Pilih kelas untuk ditambahkan...</option>
                    {kelasOptions.map(kelas => {
                      const siswaCount = availableSiswa.filter(s => s.kelas === kelas).length;
                      return (
                        <option key={kelas} value={kelas}>
                          {kelas} ({siswaCount} siswa tersedia)
                        </option>
                      );
                    })}
                  </select>
                </div>
                <button 
                  type="submit" 
                  style={{ 
                    background: COLORS.blue, 
                    color: COLORS.white, 
                    border: 'none', 
                    borderRadius: 12, 
                    padding: '14px 28px', 
                    fontWeight: 700, 
                    fontSize: 15, 
                    cursor: 'pointer', 
                    boxShadow: SHADOW,
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: FONT_FAMILY
                  }}
                  onMouseOver={e => e.currentTarget.style.background = COLORS.blueDark}
                  onMouseOut={e => e.currentTarget.style.background = COLORS.blue}
                >
                  <FaLayerGroup size={14} />
                  Tambah Semua Siswa Kelas
                </button>
              </form>
            ) : (
              // Individual Add Form
              <form onSubmit={handleAddSiswa} style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 300 }}>
                  <select
                    value={selectedSiswa}
                    onChange={e => setSelectedSiswa(e.target.value)}
                    required
                    style={{ 
                      width: '100%',
                      padding: '14px 20px', 
                      borderRadius: 12, 
                      border: `2px solid ${COLORS.border}`, 
                      fontSize: 15,
                      background: COLORS.white,
                      color: COLORS.text,
                      outline: 'none',
                      transition: 'all 0.2s ease',
                      fontFamily: FONT_FAMILY
                    }}
                    onFocus={e => e.target.style.borderColor = COLORS.primary}
                    onBlur={e => e.target.style.borderColor = COLORS.border}
                  >
                    <option value="">Pilih siswa untuk ditambahkan...</option>
                    {availableSiswa.map(s => (
                      <option key={s.id} value={s.id}>{s.user?.name} ({s.nisn}) - {s.kelas}</option>
                    ))}
                  </select>
                </div>
                <button 
                  type="submit" 
                  style={{ 
                    background: COLORS.primary, 
                    color: COLORS.white, 
                    border: 'none', 
                    borderRadius: 12, 
                    padding: '14px 28px', 
                    fontWeight: 700, 
                    fontSize: 15, 
                    cursor: 'pointer', 
                    boxShadow: SHADOW,
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontFamily: FONT_FAMILY
                  }}
                  onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
                  onMouseOut={e => e.currentTarget.style.background = COLORS.primary}
                >
                  <FaPlus size={14} />
                  Tambah Siswa
                </button>
              </form>
            )}
          </div>

          {/* Students List Section */}
          <div style={{ 
            background: COLORS.white, 
            borderRadius: CARD_RADIUS, 
            boxShadow: SHADOW, 
            border: `1.5px solid ${COLORS.border}`, 
            padding: '24px 32px',
            overflow: 'hidden'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: COLORS.text, display: 'flex', alignItems: 'center', gap: 12 }}>
                <FaUsers size={20} color={COLORS.primary} />
                Daftar Siswa ({siswaList.length})
              </div>
              
              {/* Search Bar */}
              <div style={{ position: 'relative', minWidth: 300 }}>
                <div style={{ 
                  position: 'absolute', 
                  left: 16, 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  color: COLORS.subtext,
                  zIndex: 1
                }}>
                  <FaSearch size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Cari siswa..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px 12px 44px',
                    borderRadius: 12,
                    border: `2px solid ${COLORS.border}`,
                    fontSize: 15,
                    background: COLORS.white,
                    color: COLORS.text,
                    outline: 'none',
                    transition: 'all 0.2s ease',
                    fontFamily: FONT_FAMILY
                  }}
                  onFocus={e => e.target.style.borderColor = COLORS.primary}
                  onBlur={e => e.target.style.borderColor = COLORS.border}
                />
              </div>
            </div>

            {/* Students Table */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: 60, color: COLORS.subtext }}>
                <div style={{ fontSize: 16, marginBottom: 8 }}>Memuat data siswa...</div>
                <div style={{ fontSize: 14, opacity: 0.7 }}>Mohon tunggu sebentar</div>
              </div>
            ) : (
              <div style={{ 
                borderRadius: 12, 
                overflow: 'hidden', 
                border: `1px solid ${COLORS.border}`,
                background: COLORS.white
              }}>
                <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: 15 }}>
                  <thead>
                    <tr style={{ background: COLORS.bg }}>
                      <th style={{ padding: '18px 20px', textAlign: 'left', fontWeight: 700, color: COLORS.text, borderBottom: `1px solid ${COLORS.border}` }}>Nama Siswa</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left', fontWeight: 700, color: COLORS.text, borderBottom: `1px solid ${COLORS.border}` }}>Email</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left', fontWeight: 700, color: COLORS.text, borderBottom: `1px solid ${COLORS.border}` }}>NISN</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left', fontWeight: 700, color: COLORS.text, borderBottom: `1px solid ${COLORS.border}` }}>Kelas</th>
                      <th style={{ padding: '18px 20px', textAlign: 'center', fontWeight: 700, color: COLORS.text, borderBottom: `1px solid ${COLORS.border}` }}>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSiswa.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: 60, textAlign: 'center', color: COLORS.subtext }}>
                          {searchTerm ? 'Tidak ada siswa yang cocok dengan pencarian' : 'Belum ada siswa terdaftar'}
                        </td>
                      </tr>
                    ) : (
                      filteredSiswa.map((s, index) => (
                        <tr 
                          key={s.id} 
                          style={{ 
                            borderBottom: `1px solid ${COLORS.border}`, 
                            transition: 'all 0.2s ease',
                            background: index % 2 === 0 ? COLORS.white : '#fafbfc'
                          }}
                          onMouseOver={e => e.currentTarget.style.background = '#f3f6fa'}
                          onMouseOut={e => e.currentTarget.style.background = index % 2 === 0 ? COLORS.white : '#fafbfc'}
                        >
                          <td style={{ padding: '18px 20px', color: COLORS.text, fontWeight: 600 }}>{s.user?.name}</td>
                          <td style={{ padding: '18px 20px', color: COLORS.text }}>{s.user?.email}</td>
                          <td style={{ padding: '18px 20px', color: COLORS.text, fontFamily: 'monospace', fontSize: 14 }}>{s.nisn}</td>
                          <td style={{ padding: '18px 20px' }}>
                            <span style={{ 
                              background: COLORS.primary, 
                              color: COLORS.white, 
                              padding: '6px 12px', 
                              borderRadius: 8, 
                              fontWeight: 700, 
                              fontSize: 13 
                            }}>
                              {s.kelas}
                            </span>
                          </td>
                          <td style={{ padding: '18px 20px', textAlign: 'center' }}>
                            <button
                              onClick={() => handleRemoveSiswa(s.id)}
                              style={{ 
                                background: COLORS.red, 
                                color: COLORS.white, 
                                border: 'none', 
                                borderRadius: 8, 
                                padding: '8px 16px', 
                                fontWeight: 600, 
                                fontSize: 14, 
                                cursor: 'pointer', 
                                transition: 'all 0.2s ease', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: 6,
                                margin: '0 auto'
                              }}
                              onMouseOver={e => e.currentTarget.style.background = COLORS.redDark}
                              onMouseOut={e => e.currentTarget.style.background = COLORS.red}
                            >
                              <FaTrash size={12} /> 
                              Keluarkan
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
            </main>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default MapelDetailPage; 