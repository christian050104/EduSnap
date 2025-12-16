import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaPlus, FaUserCircle } from 'react-icons/fa';

interface Kelas {
  id: number;
  nama: string;
  tahun_ajaran: string;
  wali_kelas?: string;
  jumlahSiswa: number;
}

interface Guru {
  id: number;
  name: string;
  email: string;
}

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

const AdminSiswaPage: React.FC = () => {
  const navigate = useNavigate();
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);

  // Add kelas modal
  const [showAddKelasForm, setShowAddKelasForm] = useState(false);
  const [kelasFormData, setKelasFormData] = useState({
    nama: '',
    tahun_ajaran: '',
    wali_kelas: ''
  });

  // Edit kelas modal
  const [showEditKelasForm, setShowEditKelasForm] = useState(false);
  const [editKelasData, setEditKelasData] = useState<Kelas | null>(null);

// --- STATE ---
const [deleteKelasTarget, setDeleteKelasTarget] = useState<{ id: number, nama: string } | null>(null);
const [showDeleteKelasModal, setShowDeleteKelasModal] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  React.useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Responsive helper
  const isMobile = windowWidth < 700;

  useEffect(() => {
    fetchKelas();
    fetchGuru();
  }, []);

  useEffect(() => {
    setCurrentPage(1); // Reset to first page when search changes
  }, [searchTerm]);

  const fetchKelas = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/kelas');
      if (res.ok) {
        const data = await res.json();
        setKelasList(data);
      } else {
        setError('Gagal mengambil data kelas');
      }
    } catch (error) {
      console.error('Error fetching kelas:', error);
      setError('Gagal mengambil data kelas');
    }
    setLoading(false);
  };

  const fetchGuru = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/users');
      if (res.ok) {
        const data = await res.json();
        const guruData = data.filter((user: any) => user.role === 'guru');
        setGuruList(guruData);
      }
    } catch (error) {
      console.error('Error fetching guru:', error);
    }
  };

  const handleKelasInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setKelasFormData({
      ...kelasFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddKelas = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!kelasFormData.nama || !kelasFormData.tahun_ajaran) {
      setError('Nama kelas dan tahun ajaran wajib diisi');
      return;
    }

    try {
      const res = await fetch('http://localhost:4000/api/kelas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(kelasFormData),
      });

      if (res.ok) {
        const newKelas = await res.json();
        setSuccess('Kelas berhasil ditambahkan!');
        setKelasFormData({ nama: '', tahun_ajaran: '', wali_kelas: '' });
        setShowAddKelasForm(false);
        fetchKelas(); // refresh list
        // Bisa juga langsung navigate ke detail
        // navigate(`/admin/dashboard/siswa/kelas/${newKelas.id}`);
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Gagal menambahkan kelas');
      }
    } catch (error) {
      console.error('Error adding kelas:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleKelasClick = (kelas: Kelas) => {
    navigate(`/admin/dashboard/siswa/kelas/${kelas.id}`);
  };

  // --- HANDLE CLICK HAPUS (tampilkan modal) ---
const handleDeleteKelas = async (kelas: Kelas) => {
  // Cek apakah ada siswa di kelas ini
  if (kelas.jumlahSiswa > 0) {
    setError(`⚠️ PERINGATAN: Tidak dapat menghapus kelas "${kelas.nama}". Kelas ini masih memiliki ${kelas.jumlahSiswa} siswa. Silakan pindahkan semua siswa ke kelas lain terlebih dahulu sebelum menghapus kelas ini.`);
    return;
  }
  
  setDeleteKelasTarget({ id: kelas.id, nama: kelas.nama });
  setShowDeleteKelasModal(true);
};
// --- KONFIRMASI HAPUS ---
const confirmDeleteKelas = async () => {
  if (!deleteKelasTarget) return;

  try {
    const res = await fetch(`http://localhost:4000/api/kelas/${deleteKelasTarget.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSuccess(`Kelas ${deleteKelasTarget.nama} berhasil dihapus`);
      setError("");
      setKelasList(prev => prev.filter(k => k.id !== deleteKelasTarget.id));
    } else {
      const errData = await res.json();
      setError(errData.error || "Gagal menghapus kelas");
    }
  } catch (err) {
    console.error("Error deleting kelas:", err);
    setError("Terjadi kesalahan pada server");
  }
  setShowDeleteKelasModal(false);
  setDeleteKelasTarget(null);
};

  const handleEditKelasChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!editKelasData) return;
    setEditKelasData({ ...editKelasData, [e.target.name]: e.target.value });
  };

  const handleUpdateKelas = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editKelasData) return;

    try {
      const res = await fetch(`http://localhost:4000/api/kelas/${editKelasData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editKelasData),
      });

      if (res.ok) {
        const updated = await res.json();
        setKelasList(prev => prev.map(k => (k.id === updated.id ? updated : k)));
        setSuccess("Kelas berhasil diperbarui");
        setError('');
        setShowEditKelasForm(false);
        setEditKelasData(null);
      } else {
        const errData = await res.json();
        setError(errData.error || "Gagal update kelas");
      }
    } catch (err) {
      console.error("Error updating kelas:", err);
      setError("Terjadi kesalahan pada server");
    }
  };

  const getKelasColor = (nama: string) => {
    const colors: { [key: string]: string } = {
      'X': '#3b82f6',
      'XI': '#10b981',
      'XII': '#f59e0b'
    };
    return colors[nama] || '#8b5cf6';
  };

  // Filter kelas by searchTerm
  const filteredKelas = kelasList.filter(kelas =>
    kelas.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    kelas.tahun_ajaran.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (kelas.wali_kelas && kelas.wali_kelas.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredKelas.length / rowsPerPage);
  const paginatedKelas = filteredKelas.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  if (loading) {
    return (
      <div style={{ 
        padding: isMobile ? '24px 16px' : '32px', 
        textAlign: 'center', 
        fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        background: '#f6f8fa'
      }}>
        <div style={{ fontSize: '18px', color: GRAY_TEXT }}>Loading...</div>
      </div>
    );
  }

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
      <div style={{ display: isMobile ? 'block' : 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isMobile ? 18 : 32 }}>
        <div style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px 0' }}>
          Manajemen Siswa
        </div>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', gap: isMobile ? 8 : 16, width: isMobile ? '100%' : 'auto' }}>
          <div style={{ background: WHITE, borderRadius: 18, boxShadow: SHADOW, display: 'flex', alignItems: 'center', padding: isMobile ? '8px 10px' : '10px 18px', gap: 10, width: isMobile ? '100%' : 'auto' }}>
            <FaSearch color={GRAY_TEXT} size={18} />
            <input
              type="text"
              placeholder="Cari kelas..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 16, color: GRAY_TEXT, width: isMobile ? '100%' : 220 }}
            />
          </div>
          <button
            onClick={() => {
              setShowAddKelasForm(true);
              // Jangan reset error di sini karena kita ingin error tetap muncul di halaman utama
            }}
            style={{ background: VIBRANT_BLUE, color: WHITE, border: 'none', borderRadius: 12, fontWeight: 700, fontSize: isMobile ? 14 : 16, padding: isMobile ? '10px 18px' : '14px 32px', boxShadow: SHADOW, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, width: isMobile ? '100%' : 'auto' }}
            onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
            onMouseOut={e => e.currentTarget.style.background = VIBRANT_BLUE}
          >
            <FaPlus size={18} color="white" /> Tambah Kelas
          </button>
        </div>
      </div>

      {/* Success Messages - Only show on main page */}
      {success && (
        <div style={{
          background: '#d1fae5',
          color: '#065f46',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px',
          fontSize: '14px',
          border: '1px solid #a7f3d0'
        }}>
          {success}
        </div>
      )}

      {/* Error Messages - Show on main page for delete warnings */}
      {error && (
        <div style={{
          background: '#fef2f2',
          color: '#dc2626',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px',
          fontSize: '14px',
          border: '1px solid #fecaca'
        }}>
          {error}
        </div>
      )}

      {/* Card info jumlah kelas */}
      <div style={{ background: VIBRANT_BLUE, color: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '16px 14px' : '28px 40px', marginBottom: isMobile ? 18 : 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: isMobile ? 60 : 100 }}>
        <div>
          <div style={{ fontSize: isMobile ? 14 : 18, fontWeight: 700, marginBottom: 6 }}>
            Jumlah Kelas
          </div>
          <div style={{ fontSize: isMobile ? 22 : 32, fontWeight: 800 }}>{kelasList.length}</div>
        </div>
        <span style={{ opacity: 0.25 }}><FaUserCircle size={isMobile ? 32 : 54} color={WHITE} /></span>
      </div>

      {/* Kelas List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: GRAY_TEXT }}>
          Loading...
        </div>
      ) : (
        <div style={{ background: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '0 0 12px 0' : '0 0 24px 0', marginBottom: 8, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, minWidth: isMobile ? 600 : 900, fontSize: isMobile ? 13 : 15 }}>
            <thead>
              <tr style={{ background: VIBRANT_BLUE, color: WHITE, fontWeight: 800, fontSize: isMobile ? 14 : 16 }}>
                <th style={{ padding: '14px 12px', textAlign: 'left' }}>No</th>
                <th style={{ padding: '14px 12px', textAlign: 'left' }}>Kelas</th>
                <th style={{ padding: '14px 12px', textAlign: 'left' }}>Tahun Ajaran</th>
                <th style={{ padding: '14px 12px', textAlign: 'left' }}>Wali Kelas</th>
                <th style={{ padding: '14px 12px', textAlign: 'left' }}>Jumlah Siswa</th>
                <th style={{ padding: '14px 12px', textAlign: 'center' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedKelas.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: GRAY_TEXT, fontWeight: 500, fontSize: 16, padding: '32px 0' }}>
                    Tidak ada data kelas
                  </td>
                </tr>
              ) : (
                paginatedKelas.map((kelas, idx) => (
                  <tr key={kelas.id}
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      background: idx % 2 === 0 ? '#fff' : '#f9fafb',
                      transition: 'background 0.18s',
                      cursor: 'pointer',
                    }}
                    onMouseOver={e => (e.currentTarget.style.background = '#f1f5f9')}
                    onMouseOut={e => (e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#f9fafb')}
                  >
                    <td style={{ padding: '12px', color: GRAY_TEXT }}>{(currentPage - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: '12px', color: COLORS.text, fontWeight: 600 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 32, height: 32, background: getKelasColor(kelas.nama),
                          borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontSize: 14, fontWeight: 700
                        }}>
                          {kelas.nama}
                        </div>
                        Kelas {kelas.nama}
                      </div>
                    </td>
                    <td style={{ padding: '12px', color: GRAY_TEXT }}>{kelas.tahun_ajaran}</td>
                    <td style={{ padding: '12px', color: GRAY_TEXT }}>{kelas.wali_kelas || '-'}</td>
                    <td style={{ padding: '12px', color: VIBRANT_BLUE, fontWeight: 700 }}>{kelas.jumlahSiswa}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                        <button onClick={() => handleKelasClick(kelas)}
                          style={{ background: COLORS.yellow, color: WHITE, border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer' }}>
                          Lihat Detail
                        </button>
                        <button onClick={() => {
                          setEditKelasData(kelas);
                          setShowEditKelasForm(true);
                          setError(''); // Reset error when opening edit modal
                        }}
                          style={{ background: COLORS.primary, color: WHITE, border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer' }}>
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteKelas(kelas)}
                          style={{
                            background: COLORS.red,
                            color: WHITE,
                            border: "none",
                            borderRadius: 8,
                            padding: "6px 12px",
                            cursor: "pointer",
                          }}
                        >
                          Hapus
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
      {/* Pagination controls */}
    <div style={{
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      justifyContent: 'flex-end',
      alignItems: isMobile ? 'stretch' : 'center',
      gap: isMobile ? 6 : 16,
      marginTop: isMobile ? 10 : 18,
      paddingRight: isMobile ? 0 : 8,
      width: isMobile ? '100%' : 'auto'
    }}>
      <button
        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
        disabled={currentPage === 1}
        style={{
          padding: isMobile ? '7px 12px' : '8px 18px',
          borderRadius: 8,
          border: `1px solid ${COLORS.border}`,
          background: currentPage === 1 ? '#f3f4f6' : WHITE,
          color: currentPage === 1 ? '#cbd5e1' : COLORS.text,
          fontWeight: 600,
          fontSize: isMobile ? 12 : 14,
          cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          width: isMobile ? '100%' : 'auto'
        }}
      >Previous</button>
      <span style={{ fontWeight: 600, color: COLORS.text, fontSize: isMobile ? 13 : 15 }}>
        Page {currentPage} of {totalPages || 1}
      </span>
      <button
        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
        disabled={currentPage === totalPages || totalPages === 0}
        style={{
          padding: isMobile ? '7px 12px' : '8px 18px',
          borderRadius: 8,
          border: `1px solid ${COLORS.border}`,
          background: (currentPage === totalPages || totalPages === 0) ? '#f3f4f6' : WHITE,
          color: (currentPage === totalPages || totalPages === 0) ? '#cbd5e1' : COLORS.text,
          fontWeight: 600,
          fontSize: isMobile ? 12 : 14,
          cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer',
          width: isMobile ? '100%' : 'auto'
        }}
      >Next</button>
    </div>
  </div>
)}

      {/* Modal Tambah Kelas */}
      {showAddKelasForm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: 'white', borderRadius: 16, padding: isMobile ? 16 : 32,
            width: '100%', maxWidth: isMobile ? 320 : 420, margin: '0 16px',
            maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontSize: isMobile ? 18 : 24, fontWeight: 700, color: VIBRANT_BLUE }}>Tambah Kelas Baru</h2>
              <button
                onClick={() => {
                  setShowAddKelasForm(false);
                  setKelasFormData({ nama: '', tahun_ajaran: '', wali_kelas: '' });
                  // Jangan reset error di sini karena kita ingin error tetap muncul di halaman utama
                }}
                style={{ background: 'transparent', border: 'none', fontSize: 24, cursor: 'pointer', color: '#64748b' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddKelas}>
              {/* Error Message in Modal */}
              {error && (
                <div style={{
                  background: '#fef2f2',
                  color: '#dc2626',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontSize: '14px',
                  border: '1px solid #fecaca'
                }}>
                  {error}
                </div>
              )}
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label>Nama Kelas</label>
                  <input type="text" name="nama" value={kelasFormData.nama}
                    onChange={handleKelasInputChange}
                    placeholder="Contoh: X, XI, XII"
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label>Tahun Ajaran</label>
                  <input type="text" name="tahun_ajaran" value={kelasFormData.tahun_ajaran}
                    onChange={handleKelasInputChange}
                    placeholder="Contoh: 2024/2025"
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label>Wali Kelas</label>
                  <select name="wali_kelas" value={kelasFormData.wali_kelas}
                    onChange={handleKelasInputChange}
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' }}>
                    <option value="">Pilih Wali Kelas</option>
                    {guruList.map((guru) => (
                      <option key={guru.id} value={guru.name}>
                        {guru.name} ({guru.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 18 }}>
                  <button type="button"
                    onClick={() => {
                      setShowAddKelasForm(false);
                      setKelasFormData({ nama: '', tahun_ajaran: '', wali_kelas: '' });
                      setError(''); // Reset error when closing modal
                    }}
                    style={{ padding: '10px 16px', border: `1px solid ${COLORS.border}`, borderRadius: 8 }}>
                    Batal
                  </button>
                  <button type="submit"
                    style={{ padding: '10px 16px', background: VIBRANT_BLUE, color: WHITE, border: 'none', borderRadius: 8 }}>
                    Tambah Kelas
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Kelas */}
      {showEditKelasForm && editKelasData && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center',
          justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: 'white', borderRadius: 16, padding: isMobile ? 16 : 32,
            width: '100%', maxWidth: isMobile ? 320 : 420, margin: '0 16px',
            maxHeight: '90vh', overflowY: 'auto', boxSizing: 'border-box'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
              <h2 style={{ fontSize: isMobile ? 18 : 24, fontWeight: 700, color: VIBRANT_BLUE }}>Edit Kelas</h2>
              <button
                onClick={() => {
                  setShowEditKelasForm(false);
                  setEditKelasData(null);
                  setError(''); // Reset error when closing modal
                }}
                style={{ background: 'transparent', border: 'none', fontSize: 24, cursor: 'pointer', color: '#64748b' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleUpdateKelas}>
              {/* Error Message in Modal */}
              {error && (
                <div style={{
                  background: '#fef2f2',
                  color: '#dc2626',
                  padding: '12px 16px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontSize: '14px',
                  border: '1px solid #fecaca'
                }}>
                  {error}
                </div>
              )}
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label>Nama Kelas</label>
                  <input type="text" name="nama" value={editKelasData.nama}
                    onChange={handleEditKelasChange}
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label>Tahun Ajaran</label>
                  <input type="text" name="tahun_ajaran" value={editKelasData.tahun_ajaran}
                    onChange={handleEditKelasChange}
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label>Wali Kelas</label>
                  <select name="wali_kelas" value={editKelasData.wali_kelas || ''}
                    onChange={handleEditKelasChange}
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: 8, boxSizing: 'border-box' }}>
                    <option value="">Pilih Wali Kelas</option>
                    {guruList.map((guru) => (
                      <option key={guru.id} value={guru.name}>
                        {guru.name} ({guru.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 18 }}>
                  <button type="button"
                    onClick={() => {
                      setShowEditKelasForm(false);
                      setEditKelasData(null);
                      setError(''); // Reset error when closing modal
                    }}
                    style={{ padding: '10px 16px', border: `1px solid ${COLORS.border}`, borderRadius: 8 }}>
                    Batal
                  </button>
                  <button type="submit"
                    style={{ padding: '10px 16px', background: VIBRANT_BLUE, color: WHITE, border: 'none', borderRadius: 8 }}>
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Hapus Kelas */}
{showDeleteKelasModal && deleteKelasTarget && (
  <div
    style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0,0,0,0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1000,
    }}
  >
    <div
      style={{
        background: "white",
        borderRadius: 16,
        padding: 24,
        width: "100%",
        maxWidth: 420,
        margin: "0 16px",
      }}
    >
      <h2 style={{ fontSize: 20, fontWeight: 700, color: COLORS.red }}>
        Konfirmasi Hapus
      </h2>
      <p style={{ margin: "16px 0", fontSize: 15 }}>
        Apakah Anda yakin ingin menghapus kelas{" "}
        <b>{deleteKelasTarget.nama}</b>?
      </p>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
        <button
          onClick={() => {
            setShowDeleteKelasModal(false);
            setDeleteKelasTarget(null);
          }}
          style={{
            padding: "10px 16px",
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
          }}
        >
          Batal
        </button>
        <button
          onClick={confirmDeleteKelas}
          style={{
            padding: "10px 16px",
            background: COLORS.red,
            color: WHITE,
            border: "none",
            borderRadius: 8,
          }}
        >
          Hapus
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default AdminSiswaPage;
