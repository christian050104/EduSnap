import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaPlus, FaBook, FaGraduationCap, FaEye } from 'react-icons/fa';
import ModalNotifikasi from '../components/ModalNotifikasi';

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

interface MasterData {
  id: number;
  nama: string;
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

const AdminMapelPage: React.FC = () => {
  const navigate = useNavigate();
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [masterDataList, setMasterDataList] = useState<MasterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // State for searchable dropdown
  const [dropdownSearch, setDropdownSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedMasterData, setSelectedMasterData] = useState<MasterData | null>(null);

  const [showAddMapelForm, setShowAddMapelForm] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState<Kelas | null>(null);
  const [mapelFormData, setMapelFormData] = useState({
    nama: ''
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedKelasForDetail, setSelectedKelasForDetail] = useState<Kelas | null>(null);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{id: number, nama: string} | null>(null);

  // ⬇️ TAMBAHAN: mode form & id mapel yang diedit
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [editingMapelId, setEditingMapelId] = useState<number | null>(null);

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
    fetchKelasList();
    fetchMapelList();
    fetchMasterData();
  }, []);

  const fetchMasterData = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/master-data');
      if (res.ok) {
        const data = await res.json();
        setMasterDataList(data);
      } else {
        console.error('Gagal mengambil data master data');
      }
    } catch (error) {
      console.error('Error fetching master data:', error);
    }
  };

  useEffect(() => {
    setCurrentPage(1); // Reset to first page when search changes
  }, [searchTerm]);

  const fetchKelasList = async () => {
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
  };

  const fetchMapelList = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/mapel');
      if (res.ok) {
        const data = await res.json();
        setMapelList(data);
      } else {
        setError('Gagal mengambil data mata pelajaran');
      }
    } catch (error) {
      console.error('Error fetching mapel:', error);
      setError('Gagal mengambil data mata pelajaran');
    } finally {
      setLoading(false);
    }
  };

  const handleKelasClick = (kelas: Kelas) => {
    setSelectedKelas(kelas);
    setMode('add');                // ⬅️ pastikan kembali ke mode tambah
    setEditingMapelId(null);
    setMapelFormData({ nama: '' });
    setSelectedMasterData(null);
    setDropdownSearch('');
    setShowDropdown(false);
    setError(''); // Reset error when opening modal
    setShowAddMapelForm(true);
  };

  const handleDetailClick = (kelas: Kelas) => {
    setSelectedKelasForDetail(kelas);
    setError(''); // Reset error when opening detail modal
    setSuccess(''); // Reset success when opening detail modal
    setShowDetailModal(true);
  };

  const handleMapelInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMapelFormData({
      ...mapelFormData,
      [e.target.name]: e.target.value
    });
  };

  // Filter master data based on search
  const filteredMasterData = masterDataList.filter(md =>
    md.nama.toLowerCase().includes(dropdownSearch.toLowerCase())
  );

  const handleSelectMasterData = (masterData: MasterData) => {
    setSelectedMasterData(masterData);
    setMapelFormData({ nama: masterData.nama });
    setDropdownSearch(masterData.nama);
    setShowDropdown(false);
  };

  const handleDropdownSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setDropdownSearch(value);
    setShowDropdown(true);
    setSelectedMasterData(null);
    setMapelFormData({ nama: value });
  };

  const handleAddMapel = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!mapelFormData.nama.trim() || !selectedMasterData) {
      setError('Pilih mata pelajaran dari master data');
      return;
    }

    if (!selectedKelas) {
      setError('Kelas tidak dipilih');
      return;
    }

    // Cek duplikasi nama mata pelajaran dalam kelas yang sama
    const existingMapel = mapelList.find(mapel => 
      mapel.kelasId === selectedKelas.id && 
      mapel.nama.toLowerCase() === mapelFormData.nama.trim().toLowerCase()
    );
    
    if (existingMapel) {
      setError('Mata pelajaran sudah ada di kelas ini');
      return;
    }

    try {
      const res = await fetch('http://localhost:4000/api/mapel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nama: mapelFormData.nama,
          kelasId: selectedKelas.id
        }),
      });

      if (res.ok) {
        const newMapel = await res.json();
        setSuccess('Mata pelajaran berhasil ditambahkan!');
        setMapelFormData({ nama: '' });
        setSelectedMasterData(null);
        setDropdownSearch('');
        setShowDropdown(false);
        setShowAddMapelForm(false);
        setSelectedKelas(null);
        fetchMapelList(); // Refresh data
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Gagal menambah mata pelajaran');
      }
    } catch (error) {
      console.error('Error adding mapel:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  // ⬇️ TAMBAHAN: buka modal edit, prefill data
  const handleOpenEditMapel = (mapel: Mapel, kelas: Kelas) => {
    setMode('edit');
    setEditingMapelId(mapel.id);
    setSelectedKelas(kelas);          // tampilkan nama kelas di judul modal
    setMapelFormData({ nama: mapel.nama });
    
    // Find matching master data
    const matchedMasterData = masterDataList.find(md => md.nama === mapel.nama);
    setSelectedMasterData(matchedMasterData || null);
    setDropdownSearch(mapel.nama);
    setShowDropdown(false);
    
    setError(''); // Reset error when opening edit modal
    setSuccess('');
    setShowAddMapelForm(true);
  };

  // ⬇️ TAMBAHAN: submit perubahan
  const handleUpdateMapel = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!editingMapelId) {
      setError('Mapel tidak valid');
      return;
    }
    if (!mapelFormData.nama.trim() || !selectedMasterData) {
      setError('Pilih mata pelajaran dari master data');
      return;
    }

    if (!selectedKelas) {
      setError('Kelas tidak dipilih');
      return;
    }

    // Cek duplikasi nama mata pelajaran dalam kelas yang sama (kecuali yang sedang diedit)
    const existingMapel = mapelList.find(mapel => 
      mapel.kelasId === selectedKelas.id && 
      mapel.nama.toLowerCase() === mapelFormData.nama.trim().toLowerCase() &&
      mapel.id !== editingMapelId
    );
    
    if (existingMapel) {
      setError('Mata pelajaran sudah ada di kelas ini');
      return;
    }

    try {
      const res = await fetch(`http://localhost:4000/api/mapel/${editingMapelId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nama: mapelFormData.nama }),
      });

      if (!res.ok) {
        let msg = 'Gagal mengubah mata pelajaran';
        try {
          const err = await res.json();
          msg = err.error || err.message || msg;
        } catch {}
        setError(msg);
        return;
      }

      setSuccess('Perubahan mata pelajaran berhasil disimpan!');
      setShowAddMapelForm(false);
      setEditingMapelId(null);
      setSelectedKelas(null);
      setMapelFormData({ nama: '' });
      setSelectedMasterData(null);
      setDropdownSearch('');
      setShowDropdown(false);
      fetchMapelList(); // Refresh list
      
      // Jika modal detail terbuka, refresh data di modal detail juga
      if (showDetailModal && selectedKelasForDetail) {
        // Refresh data akan otomatis terjadi karena fetchMapelList() sudah dipanggil
      }
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleDeleteMapel = async (mapelId: number, nama: string) => {
    setDeleteTarget({id: mapelId, nama});
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const response = await fetch(`http://localhost:4000/api/mapel/${deleteTarget.id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setSuccess('Mata pelajaran berhasil dihapus!');
        fetchMapelList(); // Refresh data
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Gagal menghapus mata pelajaran');
      }
    } catch (error) {
      console.error('Error deleting mapel:', error);
      setError('Terjadi kesalahan pada server');
    }
    
    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  const getMapelByKelas = (kelasId: number) => {
    return mapelList.filter(mapel => mapel.kelasId === kelasId);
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
          Mata Pelajaran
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
        </div>
      </div>


      {/* Card info jumlah kelas */}
      <div style={{ background: VIBRANT_BLUE, color: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '16px 14px' : '28px 40px', marginBottom: isMobile ? 18 : 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: isMobile ? 60 : 100 }}>
        <div>
          <div style={{ fontSize: isMobile ? 14 : 18, fontWeight: 700, marginBottom: 6 }}>
            Jumlah Kelas
          </div>
          <div style={{ fontSize: isMobile ? 22 : 32, fontWeight: 800 }}>{kelasList.length}</div>
        </div>
        <span style={{ opacity: 0.25 }}><FaGraduationCap size={isMobile ? 32 : 54} color={WHITE} /></span>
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
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb', letterSpacing: '0.5px' }}>No</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Kelas</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Tahun Ajaran</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Wali Kelas</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Jumlah Mapel</th>
                <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'center', borderBottom: '2px solid #e5e7eb' }}>Aksi</th>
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
                paginatedKelas.map((kelas, idx) => {
                  const mapelInKelas = getMapelByKelas(kelas.id);
                  return (
                    <tr
                      key={kelas.id}
                      style={{
                        borderBottom: '1px solid #e5e7eb',
                        background: idx % 2 === 0 ? '#fff' : '#f9fafb',
                        transition: 'background 0.18s',
                        cursor: 'pointer',
                      }}
                      onMouseOver={e => (e.currentTarget.style.background = '#f1f5f9')}
                      onMouseOut={e => (e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#f9fafb')}
                      onClick={() => handleKelasClick(kelas)}
                    >
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{(currentPage - 1) * rowsPerPage + idx + 1}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: COLORS.text, fontWeight: 600 }}>
                        Kelas {kelas.nama}
                      </td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{kelas.tahun_ajaran}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{kelas.wali_kelas || '-'}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: VIBRANT_BLUE, fontWeight: 700 }}>{mapelInKelas.length}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDetailClick(kelas);
                            }}
                            style={{
                              background: VIBRANT_BLUE,
                              color: COLORS.white,
                              border: 'none',
                              borderRadius: 8,
                              fontWeight: 700,
                              fontSize: isMobile ? 11 : 12,
                              padding: isMobile ? '4px 8px' : '6px 12px',
                              cursor: 'pointer',
                              transition: 'background 0.18s',
                              position: 'relative',
                              zIndex: 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4
                            }}
                            onMouseOver={e => { e.currentTarget.style.background = COLORS.primaryDark; }}
                            onMouseOut={e => { e.currentTarget.style.background = VIBRANT_BLUE; }}
                          >
                            <FaEye size={12} /> Detail
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleKelasClick(kelas);
                            }}
                            style={{
                              background: COLORS.yellow,
                              color: COLORS.white,
                              border: 'none',
                              borderRadius: 8,
                              fontWeight: 700,
                              fontSize: isMobile ? 11 : 12,
                              padding: isMobile ? '4px 8px' : '6px 12px',
                              cursor: 'pointer',
                              transition: 'background 0.18s',
                              position: 'relative',
                              zIndex: 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 4
                            }}
                            onMouseOver={e => { e.currentTarget.style.background = COLORS.yellowDark; }}
                            onMouseOut={e => { e.currentTarget.style.background = COLORS.yellow; }}
                          >
                            <FaPlus size={12} /> Tambah
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          {/* Pagination controls */}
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

      {/* Detail Modal - List Mapel */}
      {showDetailModal && selectedKelasForDetail && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: isMobile ? 16 : 32,
            width: '100%',
            maxWidth: isMobile ? 320 : 500,
            minWidth: 0,
            margin: isMobile ? '0 4px' : '0 16px',
            boxShadow: '0 8px 32px rgba(37,99,235,0.10)',
            boxSizing: 'border-box',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h2 style={{
                fontSize: isMobile ? 18 : 24,
                fontWeight: 700,
                margin: 0,
                color: VIBRANT_BLUE,
                fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
              }}>
                Detail Mata Pelajaran - Kelas {selectedKelasForDetail.nama}
              </h2>
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  setSelectedKelasForDetail(null);
                  setError(''); // Reset error when closing detail modal
                  setSuccess(''); // Reset success when closing detail modal
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#64748b'
                }}
              >
                ×
              </button>
            </div>

            {/* Error/Success Messages in Detail Modal */}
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

            <div style={{ marginBottom: '16px' }}>
              <div style={{ fontSize: '14px', color: GRAY_TEXT, marginBottom: '8px' }}>
                Tahun Ajaran: {selectedKelasForDetail.tahun_ajaran}
              </div>
              {selectedKelasForDetail.wali_kelas && (
                <div style={{ fontSize: '14px', color: GRAY_TEXT }}>
                  Wali Kelas: {selectedKelasForDetail.wali_kelas}
                </div>
              )}
            </div>

            {(() => {
              const mapelInKelas = getMapelByKelas(selectedKelasForDetail.id);
              return (
                <div>
                  <div style={{ 
                    fontSize: '16px', 
                    fontWeight: 600, 
                    color: COLORS.text, 
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    <FaBook size={16} color={VIBRANT_BLUE} />
                    Daftar Mata Pelajaran ({mapelInKelas.length})
                  </div>
                  
                  {mapelInKelas.length === 0 ? (
                    <div style={{
                      textAlign: 'center',
                      padding: '32px 16px',
                      color: GRAY_TEXT,
                      fontSize: '14px',
                      fontStyle: 'italic'
                    }}>
                      Belum ada mata pelajaran untuk kelas ini
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {mapelInKelas.map((mapel, index) => (
                        <div
                          key={mapel.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '12px 16px',
                            background: '#f8fafc',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              background: VIBRANT_BLUE,
                              borderRadius: '8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'white',
                              fontSize: '14px',
                              fontWeight: '700'
                            }}>
                              {index + 1}
                            </div>
                            <span style={{ fontSize: '14px', fontWeight: '600', color: COLORS.text }}>
                              {mapel.nama}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {/* ⬇️ TAMBAHAN: tombol Edit */}
                            <button
                              onClick={() => handleOpenEditMapel(mapel, selectedKelasForDetail)}
                              style={{
                                background: COLORS.green,
                                color: COLORS.white,
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'background 0.18s'
                              }}
                              onMouseOver={e => { e.currentTarget.style.background = COLORS.greenDark; }}
                              onMouseOut={e => { e.currentTarget.style.background = COLORS.green; }}
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => handleDeleteMapel(mapel.id, mapel.nama)}
                              style={{
                                background: COLORS.red,
                                color: COLORS.white,
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                fontSize: '12px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                transition: 'background 0.18s'
                              }}
                              onMouseOver={e => { e.currentTarget.style.background = COLORS.redDark; }}
                              onMouseOut={e => { e.currentTarget.style.background = COLORS.red; }}
                            >
                              Hapus
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Mata Pelajaran */}
      {showAddMapelForm && selectedKelas && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: isMobile ? 16 : 32,
            width: '100%',
            maxWidth: isMobile ? 320 : 420,
            minWidth: 0,
            margin: isMobile ? '0 4px' : '0 16px',
            boxShadow: '0 8px 32px rgba(37,99,235,0.10)',
            boxSizing: 'border-box',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h2 style={{
                fontSize: isMobile ? 18 : 24,
                fontWeight: 700,
                margin: 0,
                color: VIBRANT_BLUE,
                fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
              }}>
                {mode === 'add' ? `Tambah Mata Pelajaran - ${selectedKelas.nama}` : `Edit Mata Pelajaran - ${selectedKelas.nama}`}
              </h2>
              <button
                onClick={() => {
                  setShowAddMapelForm(false);
                  setSelectedKelas(null);
                  setMapelFormData({ nama: '' });
                  setSelectedMasterData(null);
                  setDropdownSearch('');
                  setShowDropdown(false);
                  setMode('add');
                  setEditingMapelId(null);
                  setError(''); // Reset error when closing modal
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#64748b'
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={mode === 'add' ? handleAddMapel : handleUpdateMapel}>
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
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ position: 'relative' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Pilih Mata Pelajaran dari Master Data <span style={{ color: COLORS.red }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      name="nama"
                      value={dropdownSearch}
                      onChange={handleDropdownSearchChange}
                      onFocus={() => setShowDropdown(true)}
                      placeholder="Cari atau pilih mata pelajaran..."
                      style={{
                        width: '100%',
                        padding: isMobile ? '10px 12px' : '12px 16px',
                        paddingRight: '40px',
                        border: `2px solid ${selectedMasterData ? COLORS.green : '#d1d5db'}`,
                        borderRadius: '8px',
                        fontSize: isMobile ? 13 : 14,
                        fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
                        outline: 'none',
                        boxSizing: 'border-box',
                        transition: 'border-color 0.2s'
                      }}
                      onBlur={() => {
                        // Delay to allow click event on dropdown items
                        setTimeout(() => setShowDropdown(false), 200);
                      }}
                    />
                    <FaSearch 
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: GRAY_TEXT,
                        pointerEvents: 'none'
                      }}
                    />
                  </div>
                  
                  {/* Dropdown List */}
                  {showDropdown && filteredMasterData.length > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      background: WHITE,
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      marginTop: '4px',
                      maxHeight: '200px',
                      overflowY: 'auto',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      zIndex: 1000
                    }}>
                      {filteredMasterData.map((md) => (
                        <div
                          key={md.id}
                          onClick={() => handleSelectMasterData(md)}
                          style={{
                            padding: '12px 16px',
                            cursor: 'pointer',
                            borderBottom: '1px solid #f3f4f6',
                            transition: 'background 0.2s',
                            backgroundColor: selectedMasterData?.id === md.id ? SOFT_BLUE : WHITE
                          }}
                          onMouseOver={(e) => {
                            if (selectedMasterData?.id !== md.id) {
                              e.currentTarget.style.backgroundColor = '#f8fafc';
                            }
                          }}
                          onMouseOut={(e) => {
                            if (selectedMasterData?.id !== md.id) {
                              e.currentTarget.style.backgroundColor = WHITE;
                            }
                          }}
                        >
                          <div style={{
                            fontSize: '14px',
                            fontWeight: selectedMasterData?.id === md.id ? 600 : 500,
                            color: COLORS.text
                          }}>
                            {md.nama}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {showDropdown && filteredMasterData.length === 0 && dropdownSearch && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      background: WHITE,
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      marginTop: '4px',
                      padding: '12px 16px',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      zIndex: 1000,
                      color: GRAY_TEXT,
                      fontSize: '14px'
                    }}>
                      Tidak ada data yang ditemukan
                    </div>
                  )}

                  {masterDataList.length === 0 && (
                    <div style={{
                      marginTop: '8px',
                      fontSize: '12px',
                      color: COLORS.yellowDark,
                      fontStyle: 'italic'
                    }}>
                      ⚠️ Master data masih kosong. Silakan tambahkan mata pelajaran di halaman Master Data terlebih dahulu.
                    </div>
                  )}

                  {mode === 'edit' && !selectedMasterData && dropdownSearch && (
                    <div style={{
                      marginTop: '8px',
                      fontSize: '12px',
                      color: COLORS.yellowDark,
                      fontStyle: 'italic'
                    }}>
                      ⚠️ Nama mata pelajaran ini tidak ada di master data. Silakan pilih dari daftar master data di atas.
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: isMobile ? 6 : 12, justifyContent: 'flex-end', marginTop: 18, flexDirection: isMobile ? 'column' : 'row' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddMapelForm(false);
                      setSelectedKelas(null);
                      setMapelFormData({ nama: '' });
                      setMode('add');
                      setEditingMapelId(null);
                      setError(''); // Reset error when closing modal
                    }}
                    style={{
                      padding: isMobile ? '10px 12px' : '12px 24px',
                      border: `1px solid ${COLORS.border}`,
                      background: WHITE,
                      color: GRAY_TEXT,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                      width: isMobile ? '100%' : 'auto',
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: isMobile ? '10px 12px' : '12px 24px',
                      background: VIBRANT_BLUE,
                      color: WHITE,
                      border: 'none',
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                      width: isMobile ? '100%' : 'auto',
                    }}
                  >
                    {mode === 'add' ? 'Tambah Mata Pelajaran' : 'Simpan Perubahan'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Notifikasi */}
      <ModalNotifikasi
        isOpen={showConfirmModal}
        title="Konfirmasi Hapus"
        message={`Yakin ingin menghapus mata pelajaran "${deleteTarget?.nama}"?`}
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

export default AdminMapelPage;
