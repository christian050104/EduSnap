import React, { useState, useEffect } from 'react';
import GuruSidebar from './GuruSidebar';
import { FaSearch, FaPlus, FaUserCircle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import ModalNotifikasi from '../components/ModalNotifikasi';
import ProfileTopBar from '../components/ProfileTopBar';

interface Siswa {
  id: number;
  nisn: string;
  kelasId: number;
  kelas?: {
    id: number;
    nama: string;
    tahun_ajaran: string;
    wali_kelas?: string;
  };
}

interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  siswa?: Siswa;
}

// Color palette dan style konsisten dengan GuruPanel
const VIBRANT_BLUE = '#2563EB';
const VIBRANT_PURPLE = VIBRANT_BLUE; // Alias for compatibility
const SOFT_BLUE = '#DBEAFE';
const WHITE = '#fff';
const GRAY_TEXT = '#64748b';
const CARD_RADIUS = 18;
const SHADOW = '0 4px 24px rgba(37,99,235,0.08)';
const LIGHT_GRAY = '#f5f5f5';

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

const SiswaPage: React.FC = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    nisn: '',
    kelas: 'X'
  });
  const [searchTerm, setSearchTerm] = useState('');

  // State for filtering and pagination
  const [filterKelas, setFilterKelas] = useState('');
  const [filterNisn, setFilterNisn] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState<'success' | 'error' | 'warning' | 'info'>('info');
  
  React.useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Responsive helper
  const isMobile = windowWidth < 700;

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Jika user adalah guru, ambil siswa berdasarkan wali kelas
      if (user && user.role === 'guru') {
        const response = await fetch(`http://localhost:4000/api/siswa/wali-kelas/${user.name}`);
        if (response.ok) {
          const data = await response.json();
          // Transform data untuk menyesuaikan dengan interface User
          const transformedData = data.map((siswa: any) => ({
            id: siswa.user.id,
            name: siswa.user.name,
            email: siswa.user.email,
            password: siswa.user.password,
            role: siswa.user.role,
            createdAt: siswa.user.createdAt,
            updatedAt: siswa.user.updatedAt,
            siswa: {
              id: siswa.id,
              nisn: siswa.nisn,
              kelasId: siswa.kelasId,
              kelas: siswa.kelas
            }
          }));
          setUsers(transformedData);
        } else {
          console.error('Failed to fetch wali kelas students');
          setUsers([]);
        }
      } else {
        // Fallback ke API lama jika bukan guru
        const response = await fetch('http://localhost:4000/api/users/siswa');
        if (response.ok) {
          const data = await response.json();
          setUsers(data);
        } else {
          console.error('Failed to fetch users');
          setUsers([]);
        }
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [user]);

  useEffect(() => {
    setCurrentPage(1); // Reset to first page when filter/search changes
  }, [searchTerm, filterKelas, filterNisn]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const url = editingUser 
        ? `http://localhost:4000/api/users/${editingUser.id}`
        : 'http://localhost:4000/api/users';
      
      const method = editingUser ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          role: 'siswa'
        }),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingUser(null);
        setFormData({ name: '', email: '', password: '', nisn: '', kelas: 'X' });
        fetchUsers();
      } else {
        const errorData = await response.json();
        console.error('Failed to save user:', errorData.error);
        showAlert(errorData.error || 'Failed to save user', 'error');
      }
    } catch (error) {
      console.error('Error saving user:', error);
      showAlert('Error saving user', 'error');
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: user.password,
      nisn: user.siswa?.nisn || '',
      kelas: user.siswa?.kelas?.nama || 'X'
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    setDeleteTarget(id);
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const response = await fetch(`http://localhost:4000/api/users/${deleteTarget}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        showAlert('Siswa berhasil dihapus!', 'success');
        fetchUsers();
      } else {
        showAlert('Gagal menghapus siswa', 'error');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      showAlert('Error menghapus siswa', 'error');
    }
    
    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  const showAlert = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlertModal(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', nisn: '', kelas: 'X' });
  };

  // Get unique kelas for dropdown
  const kelasOptions = Array.from(new Set(users.map(u => u.siswa?.kelas?.nama).filter(Boolean)));

  // Filter users by searchTerm, kelas, and NISN
  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (filterKelas ? u.siswa?.kelas?.nama === filterKelas : true) &&
    (filterNisn ? u.siswa?.nisn?.includes(filterNisn) : true)
  );

  // Pagination logic
  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  // Header component (simple, classic)
  const Header: React.FC<{ searchTerm: string; setSearchTerm: (v: string) => void }> = ({ searchTerm, setSearchTerm }) => (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 20,
      background: COLORS.white,
      borderBottom: `1px solid ${COLORS.border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 28px',
      height: 60,
      boxShadow: 'none',
    }}>
      <div style={{ fontWeight: 700, fontSize: 26, color: COLORS.text, margin: 0, letterSpacing: '-0.5px' }}>Data Siswa</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: COLORS.bg, borderRadius: 8, border: `1px solid ${COLORS.border}` }}>
        <span style={{ marginLeft: 12, color: COLORS.subtext, fontSize: 16 }}><FaSearch /></span>
        <input
          type="text"
          placeholder="Cari nama siswa..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', padding: '10px 14px', fontSize: 15, color: COLORS.text, borderRadius: 8 }}
        />
      </div>
    </header>
  );

  const SiswaCard: React.FC<{ user: User; onEdit: (u: User) => void; onDelete: (id: number) => void }> = ({ user, onEdit, onDelete }) => (
    <div style={{
      background: COLORS.white,
      borderRadius: 18,
      boxShadow: '0 2px 12px #0001',
      border: `1.5px solid ${COLORS.border}`,
      padding: 24,
      display: 'flex', flexDirection: 'column', gap: 10,
      minWidth: 0,
      marginBottom: 8,
      fontFamily: 'Inter, Segoe UI, Poppins, Arial, sans-serif',
      transition: 'box-shadow 0.18s',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <FaUserCircle size={38} color={COLORS.primary} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 17, color: COLORS.text }}>{user.name}</div>
          <div style={{ fontSize: 14, color: COLORS.subtext }}>{user.email}</div>
        </div>
        <span style={{ background: COLORS.green, color: COLORS.white, padding: '4px 12px', borderRadius: 8, fontSize: 13, fontWeight: 700, letterSpacing: '0.2px' }}>{user.role}</span>
      </div>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', marginTop: 6 }}>
        <div style={{ fontSize: 14, color: COLORS.text, background: COLORS.bg, borderRadius: 8, padding: '6px 14px', fontWeight: 600 }}>NISN: {user.siswa?.nisn || '-'}</div>
        <div style={{ fontSize: 14, color: COLORS.text, background: COLORS.bg, borderRadius: 8, padding: '6px 14px', fontWeight: 600 }}>Kelas: {user.siswa?.kelas?.nama || '-'}</div>
        <div style={{ fontSize: 13, color: COLORS.subtext, marginLeft: 'auto' }}>Dibuat: {new Date(user.createdAt).toLocaleDateString('id-ID')}</div>
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
        <button
          onClick={() => onEdit(user)}
          style={{
            background: COLORS.yellow,
            color: COLORS.white,
            border: 'none',
            padding: '10px 22px',
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
          onMouseOver={e => e.currentTarget.style.background = COLORS.yellowDark}
          onMouseOut={e => e.currentTarget.style.background = COLORS.yellow}
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(user.id)}
          style={{
            background: COLORS.red,
            color: COLORS.white,
            border: 'none',
            padding: '10px 22px',
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
          onMouseOver={e => e.currentTarget.style.background = COLORS.redDark}
          onMouseOut={e => e.currentTarget.style.background = COLORS.red}
        >
          Hapus
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: LIGHT_GRAY, fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif', overflowX: 'hidden', maxWidth: '100vw' }}>
      <div style={{ display: 'flex', flex: 1, overflowX: 'hidden', maxWidth: '100%' }}>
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
            padding: isMobile ? '24px 16px' : '32px',
            fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif', 
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
            overflowY: 'auto',
            overflowX: 'hidden',
            marginTop: '80px'
          }}>
        {/* Header */}
        <div style={{ 
          display: isMobile ? 'block' : 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: isMobile ? 18 : 32, 
          maxWidth: '100%', 
          overflowX: 'hidden'
        }}>
          <div style={{ fontSize: 32, fontWeight: 800, margin: '0 0 8px 0', wordWrap: 'break-word' }}>
            Data Siswa {user?.role === 'guru' ? '(Anak Wali)' : ''}
          </div>
          <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', gap: isMobile ? 8 : 16, width: isMobile ? '100%' : 'auto', maxWidth: '100%', flexWrap: 'wrap' }}>
            <div style={{ background: WHITE, borderRadius: 18, boxShadow: SHADOW, display: 'flex', alignItems: 'center', padding: isMobile ? '8px 10px' : '10px 18px', gap: 10, width: isMobile ? '100%' : 'auto' }}>
              <FaSearch color={GRAY_TEXT} size={18} />
              <input
                type="text"
                placeholder="Cari nama siswa..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ border: 'none', outline: 'none', background: 'transparent', fontSize: 16, color: GRAY_TEXT, width: isMobile ? '100%' : 220 }}
              />
            </div>
            
          </div>
        </div>
        {/* Card info jumlah siswa */}
        <div style={{ background: VIBRANT_BLUE, color: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '16px 14px' : '28px 32px', marginBottom: isMobile ? 18 : 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: isMobile ? 60 : 100, boxSizing: 'border-box', maxWidth: '100%' }}>
          <div>
            <div style={{ fontSize: isMobile ? 14 : 18, fontWeight: 700, marginBottom: 6 }}>
              {user?.role === 'guru' ? 'Jumlah Anak Wali' : 'Jumlah Siswa'}
            </div>
            <div style={{ fontSize: isMobile ? 22 : 32, fontWeight: 800 }}>{users.length}</div>
          </div>
          <span style={{ opacity: 0.25 }}><FaUserCircle size={isMobile ? 32 : 54} color={WHITE} /></span>
        </div>
        {/* Filtering controls */}
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 8 : 16, marginBottom: isMobile ? 10 : 18, alignItems: isMobile ? 'stretch' : 'center', width: isMobile ? '100%' : 'auto', maxWidth: '100%', flexWrap: 'wrap', overflowX: 'hidden' }}>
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
            <label style={{ fontWeight: 600, color: GRAY_TEXT, fontSize: 15 }}>NISN:</label>
            <input
              type="text"
              value={filterNisn}
              onChange={e => setFilterNisn(e.target.value)}
              placeholder="Cari NISN..."
              style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 15, width: isMobile ? '100%' : 'auto' }}
            />
          </div>
        </div>
        {/* Tabel siswa modern */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: GRAY_TEXT }}>
            Loading...
          </div>
        ) : (
          <div style={{ background: WHITE, borderRadius: CARD_RADIUS, boxShadow: SHADOW, padding: isMobile ? '0 0 12px 0' : '0 0 24px 0', marginBottom: 8, overflowX: 'hidden', maxWidth: '100%', boxSizing: 'border-box' }}>
            <table style={{ width: '100%', maxWidth: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: isMobile ? 13 : 15, tableLayout: 'auto' }}>
                             <thead>
                 <tr style={{ 
                   background: VIBRANT_BLUE, 
                   color: '#ffffff', 
                   fontWeight: 800, 
                   fontSize: isMobile ? 14 : 16,
                   borderRadius: CARD_RADIUS,
                   boxShadow: SHADOW,
                   minHeight: 60
                 }}>
                   <th style={{ 
                     padding: isMobile ? '12px 8px' : '16px 12px', 
                     textAlign: 'left', 
                     borderBottom: '2px solid #e5e7eb', 
                     letterSpacing: '0.5px',
                     borderRadius: '18px 0 0 0'
                   }}>Nama</th>
                   <th style={{ 
                     padding: isMobile ? '12px 8px' : '16px 12px', 
                     textAlign: 'left', 
                     borderBottom: '2px solid #e5e7eb' 
                   }}>Email</th>
                   <th style={{ 
                     padding: isMobile ? '12px 8px' : '16px 12px', 
                     textAlign: 'left', 
                     borderBottom: '2px solid #e5e7eb' 
                   }}>NISN</th>
                   <th style={{ 
                     padding: isMobile ? '12px 8px' : '16px 12px', 
                     textAlign: 'left', 
                     borderBottom: '2px solid #e5e7eb' 
                   }}>Kelas</th>
                   <th style={{ 
                     padding: isMobile ? '12px 8px' : '16px 12px', 
                     textAlign: 'left', 
                     borderBottom: '2px solid #e5e7eb' 
                   }}>Role</th>
                   <th style={{ 
                     padding: isMobile ? '12px 8px' : '16px 12px', 
                     textAlign: 'left', 
                     borderBottom: '2px solid #e5e7eb' 
                   }}>Tanggal Buat</th>
                 </tr>
               </thead>
              <tbody>
                {paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: GRAY_TEXT, fontWeight: 500, fontSize: 16, padding: '32px 0' }}>
                      {user?.role === 'guru' ? 'Tidak ada anak wali' : 'Tidak ada data siswa'}
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user, idx) => (
                    <tr
                      key={user.id}
                      style={{
                        borderBottom: '1px solid #e5e7eb',
                        background: idx % 2 === 0 ? '#fff' : '#f9fafb',
                        transition: 'background 0.18s',
                        cursor: 'pointer',
                      }}
                      onMouseOver={e => (e.currentTarget.style.background = '#f1f5f9')}
                      onMouseOut={e => (e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#f9fafb')}
                    >
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: COLORS.text, fontWeight: 600 }}>{user.name}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{user.email}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{user.siswa?.nisn || '-'}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{user.siswa?.kelas?.nama || '-'}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: VIBRANT_BLUE, fontWeight: 700 }}>{user.role}</td>
                      <td style={{ padding: isMobile ? '8px 6px' : '14px 12px', color: GRAY_TEXT }}>{new Date(user.createdAt).toLocaleDateString('id-ID')}</td>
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
                {editingUser ? 'Edit Siswa' : 'Tambah Siswa Baru'}
              </h2>
              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                    style={{
                      width: isMobile ? '100%' : '60%',
                      maxWidth: 400,
                      boxSizing: 'border-box',
                      padding: isMobile ? '10px 12px' : '12px 16px',
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      outline: 'none',
                    }}
                    placeholder="Masukkan nama lengkap"
                  />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                    style={{
                      width: isMobile ? '100%' : '60%',
                      maxWidth: 400,
                      boxSizing: 'border-box',
                      padding: isMobile ? '10px 12px' : '12px 16px',
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      outline: 'none',
                    }}
                    placeholder="Masukkan email"
                  />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    Password
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    required
                    style={{
                      width: isMobile ? '100%' : '60%',
                      maxWidth: 400,
                      boxSizing: 'border-box',
                      padding: isMobile ? '10px 12px' : '12px 16px',
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      outline: 'none',
                    }}
                    placeholder="Masukkan password"
                  />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    NISN (10 digit)
                  </label>
                  <input
                    type="text"
                    value={formData.nisn}
                    onChange={(e) => setFormData({...formData, nisn: e.target.value})}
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
                    placeholder="Masukkan NISN"
                  />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: 'block', marginBottom: 8, fontWeight: 600, color: GRAY_TEXT }}>
                    Kelas
                  </label>
                  <input
                    type="text"
                    value={formData.kelas}
                    onChange={(e) => setFormData({...formData, kelas: e.target.value})}
                    required
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: isMobile ? '10px 12px' : '12px 16px',
                      border: `1px solid ${COLORS.border}`,
                      borderRadius: 8,
                      fontSize: isMobile ? 13 : 14,
                      outline: 'none',
                      background: WHITE,
                    }}
                    placeholder="Masukkan kelas (contoh: X, XI, XII, atau lainnya)"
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
                    {editingUser ? 'Update' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Notifikasi */}
        <ModalNotifikasi
          isOpen={showConfirmModal}
          title="Konfirmasi Hapus"
          message="Apakah Anda yakin ingin menghapus siswa ini? Tindakan ini tidak dapat dibatalkan."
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
          </main>
        </div>
      </div>
    </div>
  );
};

export default SiswaPage; 