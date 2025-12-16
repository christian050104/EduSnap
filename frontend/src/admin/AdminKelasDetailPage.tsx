import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ModalNotifikasi from '../components/ModalNotifikasi';
import FaceCapture from '../components/FaceCapture';
import { FaSearch, FaPlus, FaUserCircle, FaArrowLeft } from 'react-icons/fa';

interface Kelas {
  id: number;
  nama: string;
  tahun_ajaran: string;
  wali_kelas?: string;
}

interface Siswa {
  id: number;
  nisn: string;
  userId?: number; // ⬅️ tambahkan ini (pastikan API GET mengembalikan userId)
  faceDescriptor?: string; // ✅ Face descriptor untuk edit foto
  user: { name: string; email: string; };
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

const AdminKelasDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [kelas, setKelas] = useState<Kelas | null>(null);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddSiswaForm, setShowAddSiswaForm] = useState(false);
  const [siswaFormData, setSiswaFormData] = useState({
    nisn: '',
    name: '',
    email: '',
    password: ''
  });
  const [faceDescriptor, setFaceDescriptor] = useState<string>('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{id: number, nama: string} | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // responsive
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const isMobile = windowWidth < 700;

  // modes
  const [modeAddSiswa, setModeAddSiswa] = useState<'new' | 'edit'>('new');
const [editingSiswaId, setEditingSiswaId] = useState<number | null>(null);
const [editingUserId, setEditingUserId] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      fetchKelasDetail();
      fetchSiswaInKelas();
    }
  }, [id]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);


  const fetchKelasDetail = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/kelas/${id}`);
      if (res.ok) {
        const data = await res.json();
        setKelas(data);
      } else {
        setError('Gagal mengambil data kelas');
      }
    } catch (error) {
      console.error('Error fetching kelas:', error);
      setError('Gagal mengambil data kelas');
    }
  };

  const fetchSiswaInKelas = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/siswa?kelasId=${id}`);
      if (res.ok) {
        const data = await res.json();
        setSiswaList(data);
      } else {
        setError('Gagal mengambil data siswa');
      }
    } catch (error) {
      console.error('Error fetching siswa:', error);
      setError('Gagal mengambil data siswa');
    } finally {
      setLoading(false);
    }
  };

  const handleSiswaInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSiswaFormData({
      ...siswaFormData,
      [e.target.name]: e.target.value
    });
  };

  // CREATE siswa baru + assign ke kelas
  const handleAddSiswa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!siswaFormData.nisn || !siswaFormData.name || !siswaFormData.email || !siswaFormData.password) {
      setError('Semua field wajib diisi');
      return;
    }
    if (!id) {
      setError('ID kelas tidak valid');
      return;
    }

    try {
      const payload = {
        ...siswaFormData,
        faceDescriptor: faceDescriptor || null
      };
      console.log('Submitting student with faceDescriptor:', faceDescriptor ? 'Present' : 'NULL');
      console.log('FaceDescriptor length:', faceDescriptor?.length || 0);
      
      const res = await fetch(`http://localhost:4000/api/siswa/kelas/${id}/siswa`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && (data.success ?? true)) {
        setSuccess('Siswa berhasil ditambahkan ke kelas!');
        setSiswaFormData({ nisn: '', name: '', email: '', password: '' });
        setFaceDescriptor('');
        setShowAddSiswaForm(false);
        fetchSiswaInKelas();
      } else {
        setError(data.error || data.message || 'Gagal menambahkan siswa');
      }
    } catch (error) {
      console.error('Error adding siswa:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  // OPEN edit modal (prefill)
  const handleOpenEdit = async (s: Siswa) => {
    setModeAddSiswa('edit');
    setEditingSiswaId(s.id);
    setEditingUserId(s.userId ?? null); // ⬅️ simpan userId kalau ada
    setSiswaFormData({
      nisn: s.nisn || '',
      name: s.user?.name || '',
      email: s.user?.email || '',
      password: ''
    });
    setError(''); // Reset error when opening edit modal
    setSuccess('');
    
    // ✅ Load faceDescriptor yang sudah ada (jika ada)
    // Cek apakah faceDescriptor sudah ada di data siswa
    if (s.faceDescriptor) {
      setFaceDescriptor(s.faceDescriptor);
    } else {
      // Jika tidak ada, fetch dari API
      try {
        const res = await fetch(`http://localhost:4000/api/siswa/${s.id}`);
        if (res.ok) {
          const data = await res.json();
          setFaceDescriptor(data.faceDescriptor || '');
        } else {
          setFaceDescriptor('');
        }
      } catch (err) {
        console.error('Error loading face descriptor:', err);
        setFaceDescriptor(''); // Reset jika error
      }
    }
    
    setShowAddSiswaForm(true);
  };

  // UPDATE siswa
  const handleUpdateSiswa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!editingSiswaId) {
      setError('Siswa tidak valid');
      return;
    }
    if (!siswaFormData.nisn || !siswaFormData.name || !siswaFormData.email) {
      setError('NISN, Nama, dan Email wajib diisi');
      return;
    }

    try {
      const payload: any = {
        nisn: siswaFormData.nisn,
        name: siswaFormData.name,
        email: siswaFormData.email,
      };
      if (siswaFormData.password && siswaFormData.password.trim() !== '') {
        payload.password = siswaFormData.password;
      }
      // ✅ Kirim faceDescriptor jika ada (untuk update foto)
      if (faceDescriptor && faceDescriptor.trim() !== '') {
        payload.faceDescriptor = faceDescriptor;
      }

      const res = await fetch(`http://localhost:4000/api/siswa/${editingSiswaId}`, {
        method: 'PUT', // ganti ke 'PATCH' jika backend pakai PATCH
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && (data.success ?? true)) {
        setSuccess('Perubahan siswa berhasil disimpan!');
        setShowAddSiswaForm(false);
        setEditingSiswaId(null);
        setSiswaFormData({ nisn:'', name:'', email:'', password:'' });
        setFaceDescriptor(''); // ✅ Reset face descriptor
        fetchSiswaInKelas();
      } else {
        setError(data.error || data.message || 'Gagal menyimpan perubahan');
      }
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleDeleteSiswa = async (siswaId: number, nama: string) => {
    setDeleteTarget({id: siswaId, nama});
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`http://localhost:4000/api/siswa/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSuccess('Siswa berhasil dihapus!');
        fetchSiswaInKelas();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Gagal menghapus siswa');
      }
    } catch (error) {
      console.error('Error deleting siswa:', error);
      setError('Terjadi kesalahan pada server');
    }

    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  // filter & paginasi
  const filteredSiswa = siswaList.filter(siswa =>
    siswa.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    siswa.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    siswa.nisn.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredSiswa.length / rowsPerPage);
  const paginatedSiswa = filteredSiswa.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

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

  if (!kelas) {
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
        <div style={{ fontSize: '18px', color: '#dc2626' }}>Kelas tidak ditemukan</div>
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
        <div>
          <button
            onClick={() => navigate('/admin/dashboard/siswa')}
            style={{
              background: 'transparent',
              border: 'none',
              color: GRAY_TEXT,
              fontSize: '14px',
              cursor: 'pointer',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 600
            }}
          >
            <FaArrowLeft size={14} /> Kembali ke Manajemen Siswa
          </button>
          <div style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px 0' }}>
            Kelas {kelas.nama} - {kelas.tahun_ajaran}
          </div>
          {kelas.wali_kelas && (
            <div style={{ fontSize: '16px', color: GRAY_TEXT, marginTop: '8px' }}>
              Wali Kelas: {kelas.wali_kelas}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', gap: isMobile ? 8 : 16, width: isMobile ? '100%' : 'auto' }}>
          <div style={{ background: WHITE, borderRadius: 18, boxShadow: SHADOW, display: 'flex', alignItems: 'center', padding: isMobile ? '8px 10px' : '10px 18px', gap: 10, width: isMobile ? '100%' : 'auto' }}>
            <FaSearch color={GRAY_TEXT} size={18} />
            <input
              type="text"
              placeholder="Cari siswa..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 16, color: GRAY_TEXT, width: isMobile ? '100%' : 220 }}
            />
          </div>
          <button
            onClick={() => {
              setModeAddSiswa('new');
              setEditingSiswaId(null);
              setSiswaFormData({ nisn:'', name:'', email:'', password:'' });
              setError(''); // Reset error when opening modal
              setShowAddSiswaForm(true);
            }}
            style={{ background: VIBRANT_BLUE, color: WHITE, border: 'none', borderRadius: 12, fontWeight: 700, fontSize: isMobile ? 14 : 16, padding: isMobile ? '10px 18px' : '14px 32px', boxShadow: SHADOW, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, width: isMobile ? '100%' : 'auto' }}
            onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
            onMouseOut={e => e.currentTarget.style.background = VIBRANT_BLUE}
          >
            <FaPlus size={18} color="white" /> Tambah Siswa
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

      {/* Card info jumlah */}
      <div style={{ background: VIBRANT_BLUE, color: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '16px 14px' : '28px 40px', marginBottom: isMobile ? 18 : 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: isMobile ? 60 : 100 }}>
        <div>
          <div style={{ fontSize: isMobile ? 14 : 18, fontWeight: 700, marginBottom: 6 }}>
            Jumlah Siswa
          </div>
          <div style={{ fontSize: isMobile ? 22 : 32, fontWeight: 800 }}>{siswaList.length}</div>
        </div>
        <span style={{ opacity: 0.25 }}><FaUserCircle size={isMobile ? 32 : 54} color={WHITE} /></span>
      </div>

      {/* Tabel */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 40, color: GRAY_TEXT }}>
          Loading...
        </div>
      ) : (
        <div style={{ background: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '0 0 12px 0' : '0 0 24px 0', marginBottom: 8, overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, minWidth: isMobile ? 600 : 900, fontSize: isMobile ? 13 : 15 }}>
            <thead>
              <tr style={{ background: '#f3f4f6', color: '#22292f', fontWeight: 800, fontSize: isMobile ? 14 : 16 }}>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb', letterSpacing: '0.5px' }}>No</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Nama Siswa</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Email</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>NISN</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'center', borderBottom: '2px solid #e5e7eb' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {paginatedSiswa.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: GRAY_TEXT, fontWeight: 500, fontSize: 16, padding: '32px 0' }}>
                    {searchTerm ? 'Tidak ada siswa yang ditemukan' : 'Belum ada siswa dalam kelas ini'}
                  </td>
                </tr>
              ) : (
                paginatedSiswa.map((siswa, idx) => (
                  <tr
                    key={siswa.id}
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      background: idx % 2 === 0 ? '#fff' : '#f9fafb',
                      transition: 'background 0.18s',
                    }}
                    onMouseOver={e => (e.currentTarget.style.background = '#f1f5f9')}
                    onMouseOut={e => (e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#f9fafb')}
                  >
                    <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{(currentPage - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: COLORS.text, fontWeight: 600 }}>
                      {siswa.user.name}
                    </td>
                    <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{siswa.user.email}</td>
                    <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: VIBRANT_BLUE, fontWeight: 700 }}>{siswa.nisn}</td>
                    <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', textAlign: 'center' }}>
                      <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
                        <button
                          onClick={() => handleOpenEdit(siswa)}
                          style={{
                            background: COLORS.green,
                            color: COLORS.white,
                            border: 'none',
                            borderRadius: 8,
                            fontWeight: 700,
                            fontSize: isMobile ? 12 : 14,
                            padding: isMobile ? '6px 10px' : '8px 18px',
                            cursor: 'pointer',
                            transition: 'background 0.18s'
                          }}
                          onMouseOver={e => { e.currentTarget.style.background = COLORS.greenDark; }}
                          onMouseOut={e => { e.currentTarget.style.background = COLORS.green; }}
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteSiswa(siswa.id, siswa.user.name)}
                          style={{
                            background: COLORS.red,
                            color: COLORS.white,
                            border: 'none',
                            borderRadius: 8,
                            fontWeight: 700,
                            fontSize: isMobile ? 12 : 14,
                            padding: isMobile ? '6px 10px' : '8px 18px',
                            cursor: 'pointer',
                            transition: 'background 0.18s',
                            position: 'relative',
                            zIndex: 1
                          }}
                          onMouseOver={e => { e.currentTarget.style.background = COLORS.redDark; }}
                          onMouseOut={e => { e.currentTarget.style.background = COLORS.red; }}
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

          {/* Pagination */}
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'flex-end', alignItems: isMobile ? 'stretch' : 'center', gap: isMobile ? 6 : 16, marginTop: isMobile ? 10 : 18, paddingRight: isMobile ? 0 : 8, width: isMobile ? '100%' : 'auto' }}>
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
                transition: 'background 0.18s',
                width: isMobile ? '100%' : 'auto',
              }}
            >Previous</button>
            <span style={{ fontWeight: 600, color: COLORS.text, fontSize: isMobile ? 13 : 15, textAlign: isMobile ? 'center' : 'right' }}>Page {currentPage} of {totalPages || 1}</span>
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
                transition: 'background 0.18s',
                width: isMobile ? '100%' : 'auto',
              }}
            >Next</button>
          </div>
        </div>
      )}

      {/* Modal: Tambah / Pilih / Edit */}
      {showAddSiswaForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: 'white', borderRadius: 16, padding: isMobile ? 16 : 32,
            width: '100%', maxWidth: isMobile ? 360 : 500, margin: isMobile ? '0 6px' : '0 16px',
            boxShadow: '0 8px 32px rgba(37,99,235,0.10)', maxHeight: '90vh', overflowY: 'auto'
          }}>
            {/* Header */}
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: isMobile ? 18 : 22, fontWeight: 800, margin:0, color: VIBRANT_BLUE }}>
                {modeAddSiswa === 'edit'
                  ? `Edit Siswa — Kelas ${kelas.nama}`
                  : `Tambah Siswa — Kelas ${kelas.nama}`}
              </h2>
              <button
                onClick={() => {
                  setShowAddSiswaForm(false);
                  setSiswaFormData({ nisn:'', name:'', email:'', password:'' });
                  setFaceDescriptor('');
                  setEditingSiswaId(null);
                  setModeAddSiswa('new');
                  setError(''); // Reset error when closing modal
                }}
                style={{ background:'transparent', border:'none', fontSize:24, cursor:'pointer', color:'#64748b' }}
                aria-label="Tutup"
              >×</button>
            </div>

            {/* Toggle hanya tampil saat edit */}
            {modeAddSiswa === 'edit' ? (
              <div style={{ marginBottom: 14 }}>
                <button
                  type="button"
                  onClick={() => setModeAddSiswa('new')}
                  style={{
                    padding:'8px 12px', borderRadius:10, border:`1px solid ${COLORS.border}`,
                    background: WHITE,
                    color: COLORS.text, fontWeight:700, cursor:'pointer'
                  }}
                >Buat Siswa Baru</button>
              </div>
            ) : null}

            {/* === FORM NEW === */}
            {modeAddSiswa === 'new' && (
              <form onSubmit={handleAddSiswa}>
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
                
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>NISN</label>
                  <input type="text" name="nisn" value={siswaFormData.nisn} onChange={handleSiswaInputChange}
                    placeholder="Masukkan NISN"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>Nama Lengkap</label>
                  <input type="text" name="name" value={siswaFormData.name} onChange={handleSiswaInputChange}
                    placeholder="Masukkan nama lengkap"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>Email</label>
                  <input type="email" name="email" value={siswaFormData.email} onChange={handleSiswaInputChange}
                    placeholder="Masukkan email"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                <div style={{ marginBottom: 4 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>Password</label>
                  <input type="password" name="password" value={siswaFormData.password} onChange={handleSiswaInputChange}
                    placeholder="Masukkan password"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <FaceCapture 
                    onFaceDetected={setFaceDescriptor}
                    onError={setError}
                    label="Foto Wajah (Opsional)"
                  />
                </div>
                <div style={{ display:'flex', gap: isMobile ? 6 : 12, justifyContent:'flex-end', marginTop: 16, flexDirection: isMobile ? 'column':'row' }}>
                  <button type="button"
                    onClick={() => { 
                      setShowAddSiswaForm(false); 
                      setSiswaFormData({ nisn:'', name:'', email:'', password:'' }); 
                      setFaceDescriptor('');
                      setModeAddSiswa('new');
                      setError(''); // Reset error when closing modal
                    }}
                    style={{ padding: isMobile ? '10px 12px':'12px 22px', border:`1px solid ${COLORS.border}`, background: WHITE, color: GRAY_TEXT, borderRadius:10, fontWeight:700 }}
                  >Batal</button>
                  <button type="submit"
                    style={{ padding: isMobile ? '10px 12px':'12px 22px', background: VIBRANT_BLUE, color: WHITE, border:'none', borderRadius:10, fontWeight:800 }}
                  >Tambah Siswa</button>
                </div>
              </form>
            )}

            {/* === FORM EDIT === */}
            {modeAddSiswa === 'edit' && (
              <form onSubmit={handleUpdateSiswa}>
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
                
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>NISN</label>
                  <input
                    type="text"
                    name="nisn"
                    value={siswaFormData.nisn}
                    onChange={handleSiswaInputChange}
                    placeholder="Masukkan NISN"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>Nama Lengkap</label>
                  <input
                    type="text"
                    name="name"
                    value={siswaFormData.name}
                    onChange={handleSiswaInputChange}
                    placeholder="Masukkan nama lengkap"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={siswaFormData.email}
                    onChange={handleSiswaInputChange}
                    placeholder="Masukkan email"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                <div style={{ marginBottom: 4 }}>
                  <label style={{ display:'block', fontSize:14, fontWeight:700, color:'#374151', marginBottom:6 }}>
                    Password (kosongkan jika tidak diubah)
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={siswaFormData.password}
                    onChange={handleSiswaInputChange}
                    placeholder="Masukkan password baru (opsional)"
                    style={{ width:'100%', padding: isMobile ? '10px 12px':'12px 16px', border:'1px solid #d1d5db', borderRadius:10 }}
                  />
                </div>
                
                {/* ✅ Foto Wajah - Edit */}
                <div style={{ marginBottom: 16 }}>
                  <FaceCapture 
                    onFaceDetected={setFaceDescriptor}
                    onError={setError}
                    label="Foto Wajah (Opsional - kosongkan jika tidak diubah)"
                  />
                  {faceDescriptor && (
                    <div style={{
                      marginTop: 8,
                      padding: '8px 12px',
                      background: '#d1fae5',
                      color: '#065f46',
                      borderRadius: 8,
                      fontSize: 13,
                      border: '1px solid #a7f3d0'
                    }}>
                      ✓ Foto wajah siap untuk diupdate
                    </div>
                  )}
                </div>

                <div style={{ display:'flex', gap: isMobile ? 6 : 12, justifyContent:'flex-end', marginTop: 16, flexDirection: isMobile ? 'column':'row' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddSiswaForm(false);
                      setEditingSiswaId(null);
                      setSiswaFormData({ nisn:'', name:'', email:'', password:'' });
                      setFaceDescriptor(''); // ✅ Reset face descriptor saat cancel
                      setModeAddSiswa('new');
                    }}
                    style={{ padding: isMobile ? '10px 12px':'12px 22px', border:`1px solid ${COLORS.border}`, background: WHITE, color: GRAY_TEXT, borderRadius:10, fontWeight:700 }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    style={{ padding: isMobile ? '10px 12px':'12px 22px', background: VIBRANT_BLUE, color: WHITE, border:'none', borderRadius:10, fontWeight:800 }}
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal Notifikasi */}
      <ModalNotifikasi
        isOpen={showConfirmModal}
        title="Konfirmasi Hapus"
        message={`Yakin ingin menghapus siswa "${deleteTarget?.nama}"?`}
        type="warning"
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowConfirmModal(false);
          setDeleteTarget(null);
        }}
        confirmText="Ya, Hapus"
        cancelText="Batal"
      />
    </div>
  );
};

export default AdminKelasDetailPage;
