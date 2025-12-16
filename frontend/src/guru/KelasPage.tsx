import React, { useState, useEffect } from 'react';
import GuruSidebar from './GuruSidebar';
import { useNavigate } from 'react-router-dom';
import { FaPlus } from 'react-icons/fa';
import ModalNotifikasi from '../components/ModalNotifikasi';
import ProfileTopBar from '../components/ProfileTopBar';

interface Mapel {
  id: number;
  nama: string;
  kelas: string;
  tahun_ajaran: string;
}

// Ganti COLORS dan style agar konsisten dengan SiswaPage
const VIBRANT_BLUE = '#2563EB';
const VIBRANT_PURPLE = VIBRANT_BLUE; // Alias for compatibility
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

const Header: React.FC<{ searchTerm: string; setSearchTerm: (v: string) => void }> = ({ searchTerm, setSearchTerm }) => (
  <header style={{
    position: 'sticky', top: 0, zIndex: 20, background: COLORS.bg, borderBottom: `1.5px solid ${COLORS.border}`,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', height: 68, boxShadow: '0 2px 8px #0001',
  }}>
    <div style={{ fontWeight: 800, fontSize: 32, color: COLORS.text, letterSpacing: '-1px', margin: '0 0 8px 0' }}>Kelas & Mapel</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <input
        type="text"
        placeholder="Cari mapel..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        style={{ padding: '9px 16px', borderRadius: 8, border: `1.5px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.text, fontSize: 15, outlineColor: COLORS.primary, minWidth: 220, transition: 'border 0.18s', boxShadow: '0 1px 4px #0001' }}
      />
    </div>
  </header>
);

const KelasPage: React.FC = () => {
  const [mapel, setMapel] = useState<Mapel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingMapel, setEditingMapel] = useState<Mapel | null>(null);
  const [formData, setFormData] = useState({
    nama: '',
    kelas: '',
    tahun_ajaran: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  // Responsiveness
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const isMobile = windowWidth < 700;

  // Filtering & Pagination
  const [filterKelas, setFilterKelas] = useState('');
  const [filterTahun, setFilterTahun] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'success' | 'error' | 'warning' | 'info'>('info');
  // Unique kelas/tahun
  const kelasOptions = Array.from(new Set(mapel.map(m => m.kelas).filter(Boolean)));
  const tahunOptions = Array.from(new Set(mapel.map(m => m.tahun_ajaran).filter(Boolean)));

  // Filter
  const filteredMapel = mapel.filter(m =>
    m.nama.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterKelas ? m.kelas === filterKelas : true) &&
    (filterTahun ? m.tahun_ajaran === filterTahun : true)
  );
  // Pagination
  const totalPages = Math.ceil(filteredMapel.length / rowsPerPage);
  const paginatedMapel = filteredMapel.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
  useEffect(() => { setCurrentPage(1); }, [searchTerm, filterKelas, filterTahun]);

  const fetchMapel = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/mapel');
      if (res.ok) {
        setMapel(await res.json());
      } else {
        setMapel([]);
      }
    } catch {
      setMapel([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMapel(); }, []);

  const showAlert = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlertModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingMapel
      ? `http://localhost:4000/api/mapel/${editingMapel.id}`
      : 'http://localhost:4000/api/mapel';
    const method = editingMapel ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        showAlert(editingMapel ? 'Data berhasil diupdate!' : 'Data berhasil ditambahkan!', 'success');
        setShowForm(false);
        setEditingMapel(null);
        setFormData({ nama: '', kelas: '', tahun_ajaran: '' });
        fetchMapel();
      } else {
        const err = await res.json();
        showAlert(err.error || 'Gagal menyimpan data', 'error');
      }
    } catch {
      showAlert('Gagal menyimpan data', 'error');
    }
  };

  const handleEdit = (m: Mapel) => {
    setEditingMapel(m);
    setFormData({ nama: m.nama, kelas: m.kelas, tahun_ajaran: m.tahun_ajaran });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    setDeleteTarget(id);
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const res = await fetch(`http://localhost:4000/api/mapel/${deleteTarget}`, { method: 'DELETE' });
      if (res.ok) {
        showAlert('Data berhasil dihapus!', 'success');
        fetchMapel();
      } else {
        showAlert('Gagal menghapus data', 'error');
      }
    } catch {
      showAlert('Gagal menghapus data', 'error');
    }
    
    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingMapel(null);
    setFormData({ nama: '', kelas: '', tahun_ajaran: '' });
  };
//<h1 style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px 0' }}>Live Stream (Guru)</h1>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: '#E9D8FD', fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif' }}>
      <div style={{ display: 'flex', flex: 1 }}>
        <GuruSidebar />
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column',
          marginLeft: 'var(--guru-sidebar-width, 280px)', // Match sidebar width
          transition: 'margin-left 0.3s ease',
          minHeight: '100vh',
          overflowX: 'hidden',
          maxWidth: 'calc(100vw - var(--guru-sidebar-width, 280px))',
          boxSizing: 'border-box',
          position: 'relative'
        }}>
          <div style={{
            position: 'fixed',
            top: 0,
            left: isMobile ? 0 : 'var(--guru-sidebar-width, 280px)',
            right: 0,
            width: isMobile ? '100vw' : 'calc(100vw - var(--guru-sidebar-width, 280px))',
            zIndex: 999,
            transition: 'left 0.3s ease, width 0.3s ease'
          }}>
            <ProfileTopBar settingsPath="/guru/pengaturan" />
          </div>
          <main style={{ 
            flex: 1, 
            padding: '32px 32px 32px 32px', 
            fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif', 
            width: '100%',
            overflowY: 'auto',
            overflowX: 'hidden',
            marginTop: '80px'
          }}>
      {/* Header */}
        <div style={{ 
          display: isMobile ? 'block' : 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: isMobile ? 18 : 32
        }}>
        <div style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px 0' }}>Data Mata Pelajaran</div>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', gap: isMobile ? 8 : 16, width: isMobile ? '100%' : 'auto' }}>
            <div style={{ background: WHITE, borderRadius: 18, boxShadow: SHADOW, display: 'flex', alignItems: 'center', padding: isMobile ? '8px 10px' : '10px 18px', gap: 10, width: isMobile ? '100%' : 'auto' }}>
              <input
                type="text"
                placeholder="Cari mapel..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 16, color: GRAY_TEXT, width: isMobile ? '100%' : 220 }}
              />
            </div>
            <button
              onClick={() => setShowForm(true)}
              style={{ background: VIBRANT_BLUE, color: WHITE, border: 'none', borderRadius: 12, fontWeight: 700, fontSize: isMobile ? 14 : 16, padding: isMobile ? '10px 18px' : '14px 32px', boxShadow: SHADOW, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, width: isMobile ? '100%' : 'auto' }}
              onMouseOver={e => e.currentTarget.style.background = '#1E40AF'}
              onMouseOut={e => e.currentTarget.style.background = VIBRANT_BLUE}
            >
              <FaPlus size={18} color="white" /> Tambah Mapel
            </button>
          </div>
        </div>
        {/* Card info jumlah mapel */}
        <div style={{ background: VIBRANT_BLUE, color: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '16px 14px' : '28px 40px', marginBottom: isMobile ? 18 : 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: isMobile ? 60 : 100 }}>
          <div>
            <div style={{ fontSize: isMobile ? 14 : 18, fontWeight: 700, marginBottom: 6 }}>Jumlah Mapel</div>
            <div style={{ fontSize: isMobile ? 22 : 32, fontWeight: 800 }}>{mapel.length}</div>
          </div>
        </div>
        {/* Filtering controls */}
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 8 : 16, marginBottom: isMobile ? 10 : 18, alignItems: isMobile ? 'stretch' : 'center', width: isMobile ? '100%' : 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ fontWeight: 600, color: GRAY_TEXT, fontSize: 15 }}>Kelas:</label>
            <select
              value={filterKelas}
              onChange={e => setFilterKelas(e.target.value)}
              style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 15 }}
            >
              <option value="">Semua</option>
              {kelasOptions.map(kls => (
                <option key={kls} value={kls}>{kls}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <label style={{ fontWeight: 600, color: GRAY_TEXT, fontSize: 15 }}>Tahun:</label>
            <select
              value={filterTahun}
              onChange={e => setFilterTahun(e.target.value)}
              style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 15 }}
            >
              <option value="">Semua</option>
              {tahunOptions.map(thn => (
                <option key={thn} value={thn}>{thn}</option>
              ))}
            </select>
          </div>
        </div>
        {/* Table modern & responsive */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: GRAY_TEXT }}>Loading...</div>
        ) : (
          <div style={{ background: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '0 0 12px 0' : '0 0 24px 0', marginBottom: 8, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, minWidth: isMobile ? 600 : 900, fontSize: isMobile ? 13 : 15 }}>
              <thead>
                <tr style={{ background: '#f3f4f6', color: '#22292f', fontWeight: 800, fontSize: isMobile ? 14 : 16 }}>
                  <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb', letterSpacing: '0.5px' }}>Nama</th>
                  <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Kelas</th>
                  <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'left', borderBottom: '2px solid #e5e7eb' }}>Tahun Ajaran</th>
                  <th style={{ padding: isMobile ? '10px 6px' : '18px 12px', textAlign: 'center', borderBottom: '2px solid #e5e7eb' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginatedMapel.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: GRAY_TEXT, fontWeight: 500, fontSize: 16, padding: '32px 0' }}>Tidak ada data mata pelajaran</td>
                  </tr>
                ) : (
                  paginatedMapel.map((m, idx) => (
                    <tr
                      key={m.id}
                      style={{
                        borderBottom: '1px solid #e5e7eb',
                        background: idx % 2 === 0 ? '#fff' : '#f9fafb',
                        transition: 'background 0.18s',
                      }}
                      onMouseOver={e => (e.currentTarget.style.background = '#f1f5f9')}
                      onMouseOut={e => (e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#f9fafb')}
                    >
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: COLORS.text, fontWeight: 600 }}>{m.nama}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: COLORS.text }}>{m.kelas}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: COLORS.text }}>{m.tahun_ajaran}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                          <button
                            onClick={e => { e.stopPropagation(); navigate(`/guru/mapel/${m.id}`); }}
                            style={{ background: COLORS.primary, color: COLORS.white, border: 'none', padding: isMobile ? '6px 10px' : '8px 18px', borderRadius: 8, fontSize: isMobile ? 12 : 14, fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
                            onMouseOut={e => e.currentTarget.style.background = COLORS.primary}
                          >Detail</button>
                          <button
                            onClick={e => { e.stopPropagation(); handleEdit(m); }}
                            style={{ background: COLORS.yellow, color: COLORS.white, border: 'none', padding: isMobile ? '6px 10px' : '8px 18px', borderRadius: 8, fontSize: isMobile ? 12 : 14, fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.background = COLORS.yellowDark}
                            onMouseOut={e => e.currentTarget.style.background = COLORS.yellow}
                          >Edit</button>
                          <button
                            onClick={e => { e.stopPropagation(); handleDelete(m.id); }}
                            style={{ background: COLORS.red, color: COLORS.white, border: 'none', padding: isMobile ? '6px 10px' : '8px 18px', borderRadius: 8, fontSize: isMobile ? 12 : 14, fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }}
                            onMouseOver={e => e.currentTarget.style.background = COLORS.redDark}
                            onMouseOut={e => e.currentTarget.style.background = COLORS.red}
                          >Hapus</button>
                        </div>
                      </td>
                    </tr>
                  ))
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
        {/* Modal Form */}
        {showForm && (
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
            zIndex: 1000,
          }}>
            <div style={{
              background: WHITE,
              borderRadius: 16,
              padding: isMobile ? 16 : 32,
              width: '100%',
              maxWidth: isMobile ? 320 : 420,
              minWidth: 0,
              margin: isMobile ? '0 4px' : '0 16px',
              boxShadow: '0 8px 32px rgba(143,92,255,0.10)',
              boxSizing: 'border-box',
            }}>
                              <h2 style={{ fontSize: isMobile ? 18 : 24, fontWeight: 700, margin: '0 0 24px 0', color: VIBRANT_BLUE }}>
                {editingMapel ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}
              </h2>
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    Nama Mata Pelajaran
                  </label>
                  <input
                    type="text"
                    value={formData.nama}
                    onChange={e => setFormData({ ...formData, nama: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: isMobile ? '10px 12px' : '12px 16px',
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      outline: 'none',
                    }}
                    placeholder="Contoh: Matematika"
                  />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    Kelas
                  </label>
                  <input
                    type="text"
                    value={formData.kelas}
                    onChange={e => setFormData({ ...formData, kelas: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: isMobile ? '10px 12px' : '12px 16px',
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      outline: 'none',
                    }}
                    placeholder="Contoh: X, XI, XII, 7A, dll"
                  />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    Tahun Ajaran
                  </label>
                  <input
                    type="text"
                    value={formData.tahun_ajaran}
                    onChange={e => setFormData({ ...formData, tahun_ajaran: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: isMobile ? '10px 12px' : '12px 16px',
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      outline: 'none',
                    }}
                    placeholder="Contoh: 2024/2025"
                  />
                </div>
                <div style={{ display: 'flex', gap: isMobile ? 6 : 12, justifyContent: 'flex-end', marginTop: 18, flexDirection: isMobile ? 'column' : 'row' }}>
                  <button
                    type="button"
                    onClick={resetForm}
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
                    {editingMapel ? 'Update' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
          </main>
          {/* Modal Notifikasi */}
          <ModalNotifikasi
            isOpen={showConfirmModal}
            title="Konfirmasi Hapus"
            message="Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan."
            type="warning"
            onConfirm={confirmDelete}
            onCancel={() => {
              setShowConfirmModal(false);
              setDeleteTarget(null);
            }}
            confirmText="Ya, Hapus"
            cancelText="Batal"
          />

          <ModalNotifikasi
            isOpen={showAlertModal}
            title="Pemberitahuan"
            message={alertMessage}
            type={alertType}
            onConfirm={() => setShowAlertModal(false)}
            onCancel={() => setShowAlertModal(false)}
            confirmText="OK"
            cancelText=""
          />
        </div>
      </div>
    </div>
  );
};

export default KelasPage; 