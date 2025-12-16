import React, { useState, useEffect } from 'react';
import { FaSearch, FaPlus, FaUserCircle, FaEdit, FaTrash } from 'react-icons/fa';
import ModalNotifikasi from '../components/ModalNotifikasi';

interface Guru {
  id: number;
  name: string;
  email: string;
  role: string;
}

// Modern Color Palette
const COLORS = {
  primary: '#2563EB',
  primaryDark: '#1E3A8A',
  primaryLight: '#3B82F6',
  secondary: '#8B5CF6',
  accent: '#10B981',
  accentDark: '#059669',
  warning: '#F59E0B',
  warningDark: '#D97706',
  danger: '#EF4444',
  dangerDark: '#DC2626',
  text: '#1E293B',
  textLight: '#64748B',
  border: '#E2E8F0',
  bg: '#F8FAFC',
  bgCard: '#FFFFFF',
  shadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  shadowLg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  shadowXl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
};

const AdminGuruPage: React.FC = () => {
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{id: number, name: string} | null>(null);
  const [editingGuru, setEditingGuru] = useState<Guru | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  
  React.useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 768;

  useEffect(() => {
    fetchGuru();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const fetchGuru = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:4000/api/users');
      const data = await response.json();
      const guruData = data.filter((user: any) => user.role === 'guru');
      setGuruList(guruData);
    } catch (error) {
      console.error('Error fetching guru:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target. name]: e.target.value
    });
  };

  const handleAddGuru = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData. name || !formData.email || !formData.password) {
      setError('Semua field harus diisi');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    try {
      const response = await fetch('http://localhost:4000/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData. email,
          password: formData.password,
          role: 'guru'
        }),
      });

      if (response.ok) {
        setSuccess('✅ Guru berhasil ditambahkan! ');
        setFormData({ name: '', email: '', password: '' });
        setShowAddForm(false);
        fetchGuru();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response. json();
        setError(errorData.error || 'Gagal menambahkan guru');
      }
    } catch (error) {
      console.error('Error adding guru:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleEditGuru = (guru: Guru) => {
    setEditingGuru(guru);
    setFormData({
      name: guru.name,
      email: guru.email,
      password: ''
    });
    setError('');
    setShowEditForm(true);
  };

  const handleUpdateGuru = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!editingGuru) return;

    if (!formData.name || ! formData.email) {
      setError('Nama dan email harus diisi');
      return;
    }

    if (formData.password && formData.password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    try {
      const updateData:  any = {
        name: formData.name,
        email: formData.email
      };

      if (formData.password) {
        updateData.password = formData.password;
      }

      const response = await fetch(`http://localhost:4000/api/users/${editingGuru.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body:  JSON.stringify(updateData),
      });

      if (response. ok) {
        setSuccess('✅ Guru berhasil diupdate!');
        setFormData({ name: '', email: '', password: '' });
        setShowEditForm(false);
        setEditingGuru(null);
        fetchGuru();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await response.json();
        setError(errorData. error || 'Gagal mengupdate guru');
      }
    } catch (error) {
      console.error('Error updating guru:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleDeleteGuru = async (id: number, name: string) => {
    setDeleteTarget({id, name});
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const response = await fetch(`http://localhost:4000/api/users/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (response. ok) {
        setSuccess('✅ Guru berhasil dihapus!');
        fetchGuru();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('❌ Gagal menghapus guru');
      }
    } catch (error) {
      console.error('Error deleting guru:', error);
      setError('❌ Terjadi kesalahan pada server');
    }
    
    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  const filteredGuru = guruList. filter(guru =>
    guru. name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    guru.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredGuru.length / rowsPerPage);
  const paginatedGuru = filteredGuru.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  return (
    <div style={{ 
      padding: isMobile ? '20px 16px' : '40px 48px', 
      fontFamily: "'Inter', 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      width: '100%',
      maxWidth:  '100%',
      boxSizing: 'border-box',
      overflowX: 'hidden',
      background: COLORS.bg,
      minHeight: '100vh'
    }}>
      {/* Header Section with Gradient */}
      <div style={{ 
        marginBottom: isMobile ? 24 : 40,
        animation: 'fadeInDown 0.6s ease-out'
      }}>
        <div style={{
          background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
          borderRadius: 20,
          padding: isMobile ? '24px 20px' : '32px 40px',
          boxShadow: COLORS.shadowXl,
          marginBottom: 24
        }}>
          <div style={{ 
            display: isMobile ? 'block' : 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center'
          }}>
            <div>
              <h1 style={{ 
                fontSize: isMobile ? 28 : 36, 
                fontWeight: 800, 
                margin: 0,
                color:  COLORS.bgCard,
                letterSpacing: '-0.5px',
                marginBottom: 8
              }}>
                🎓 Manajemen Guru
              </h1>
              <p style={{
                fontSize: isMobile ?  14 : 16,
                color: 'rgba(255, 255, 255, 0.9)',
                margin: 0,
                fontWeight: 500
              }}>
                Kelola data guru dengan mudah dan efisien
              </p>
            </div>
          </div>
        </div>

        {/* Search and Add Button */}
        <div style={{ 
          display: isMobile ? 'flex' : 'flex',
          flexDirection: isMobile ? 'column' :  'row',
          gap:  16,
          alignItems: 'stretch'
        }}>
          {/* Search Bar */}
          <div style={{ 
            flex:  1,
            position: 'relative'
          }}>
            <div style={{
              background: COLORS.bgCard,
              borderRadius: 16,
              boxShadow: COLORS.shadow,
              display: 'flex',
              alignItems: 'center',
              padding: '14px 20px',
              border: `2px solid ${COLORS.border}`,
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = COLORS.primary;
              e.currentTarget.style.boxShadow = COLORS.shadowLg;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = COLORS.border;
              e.currentTarget. style.boxShadow = COLORS.shadow;
            }}>
              <FaSearch color={COLORS.textLight} size={18} />
              <input
                type="text"
                placeholder="Cari nama atau email guru..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ 
                  border: 'none', 
                  outline: 'none', 
                  background: 'transparent', 
                  fontSize: 15, 
                  color: COLORS.text,
                  fontWeight: 500,
                  width: '100%',
                  marginLeft: 12,
                  fontFamily: 'inherit'
                }}
              />
            </div>
          </div>

          {/* Add Button */}
          <button
            onClick={() => {
              setShowAddForm(true);
              setError('');
            }}
            style={{ 
              background: `linear-gradient(135deg, ${COLORS.accent} 0%, ${COLORS. accentDark} 100%)`,
              color: COLORS.bgCard,
              border: 'none', 
              borderRadius: 16, 
              fontWeight: 700, 
              fontSize: isMobile ? 15 : 16, 
              padding: isMobile ? '14px 24px' : '14px 32px',
              boxShadow: COLORS.shadowLg,
              cursor: 'pointer', 
              display: 'flex', 
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              transition: 'all 0.3s ease',
              fontFamily: 'inherit',
              whiteSpace: 'nowrap'
            }}
            onMouseOver={e => {
              e. currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = COLORS.shadowXl;
            }}
            onMouseOut={e => {
              e.currentTarget.style. transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = COLORS.shadowLg;
            }}
          >
            <FaPlus size={16} /> Tambah Guru
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div style={{
          background: 'linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)',
          color: '#065F46',
          padding: '16px 20px',
          borderRadius: '12px',
          marginBottom: '24px',
          fontSize: '15px',
          fontWeight: 600,
          border: '2px solid #6EE7B7',
          boxShadow:  COLORS.shadow,
          animation: 'slideInRight 0.4s ease-out'
        }}>
          {success}
        </div>
      )}

      {/* Statistics Card */}
      <div style={{ 
        background: `linear-gradient(135deg, ${COLORS.secondary} 0%, ${COLORS. primary} 100%)`,
        color: COLORS.bgCard,
        borderRadius: 20,
        boxShadow: COLORS.shadowXl,
        padding: isMobile ? '24px' : '32px 40px',
        marginBottom: isMobile ? 24 : 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        transition: 'all 0.3s ease',
        cursor: 'pointer'
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.25)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style. transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = COLORS.shadowXl;
      }}>
        <div>
          <div style={{ 
            fontSize: isMobile ? 14 : 16, 
            fontWeight: 600,
            marginBottom: 8,
            opacity: 0.95
          }}>
            Total Guru Terdaftar
          </div>
          <div style={{ 
            fontSize: isMobile ? 36 : 48, 
            fontWeight: 900,
            letterSpacing: '-1px'
          }}>
            {guruList.length}
          </div>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '50%',
          padding: isMobile ? 16 : 20,
          backdropFilter: 'blur(10px)'
        }}>
          <FaUserCircle size={isMobile ? 40 : 56} color="rgba(255, 255, 255, 0.9)" />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ 
          textAlign: 'center', 
          padding: 60,
          background: COLORS.bgCard,
          borderRadius: 20,
          boxShadow: COLORS.shadow
        }}>
          <div style={{
            width: 50,
            height: 50,
            border: `4px solid ${COLORS.border}`,
            borderTop: `4px solid ${COLORS.primary}`,
            borderRadius: '50%',
            margin: '0 auto 20px',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ color: COLORS.textLight, fontSize: 16, fontWeight: 500 }}>
            Memuat data... 
          </p>
        </div>
      ) : (
        <div style={{ 
          background: COLORS.bgCard,
          borderRadius: 20,
          boxShadow: COLORS.shadowLg,
          overflow: 'hidden',
          border: `1px solid ${COLORS.border}`
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ 
              width: '100%',
              borderCollapse: 'separate',
              borderSpacing: 0,
              minWidth: isMobile ? 700 : 900
            }}>
              <thead>
                <tr style={{ 
                  background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryDark} 100%)`,
                  color: COLORS.bgCard
                }}>
                  <th style={{ 
                    padding:  isMobile ? '16px 12px' : '20px 24px',
                    textAlign: 'left',
                    fontWeight: 700,
                    fontSize: isMobile ? 14 : 15,
                    letterSpacing: '0.5px'
                  }}>No</th>
                  <th style={{ 
                    padding:  isMobile ? '16px 12px' : '20px 24px',
                    textAlign: 'left',
                    fontWeight: 700,
                    fontSize: isMobile ? 14 : 15
                  }}>Nama Lengkap</th>
                  <th style={{ 
                    padding: isMobile ? '16px 12px' : '20px 24px',
                    textAlign: 'left',
                    fontWeight: 700,
                    fontSize: isMobile ? 14 : 15
                  }}>Email</th>
                  <th style={{ 
                    padding: isMobile ? '16px 12px' : '20px 24px',
                    textAlign: 'left',
                    fontWeight:  700,
                    fontSize:  isMobile ? 14 :  15
                  }}>Role</th>
                  <th style={{ 
                    padding:  isMobile ? '16px 12px' : '20px 24px',
                    textAlign: 'center',
                    fontWeight: 700,
                    fontSize: isMobile ? 14 : 15
                  }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginatedGuru.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ 
                      textAlign: 'center',
                      color:  COLORS.textLight,
                      fontWeight: 500,
                      fontSize: 16,
                      padding: '48px 24px'
                    }}>
                      <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
                      {searchTerm ? 'Tidak ada hasil pencarian' : 'Belum ada data guru'}
                    </td>
                  </tr>
                ) : (
                  paginatedGuru.map((guru, idx) => (
                    <tr
                      key={guru.id}
                      style={{
                        borderBottom: `1px solid ${COLORS.border}`,
                        background: idx % 2 === 0 ? COLORS.bgCard : '#FAFBFC',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = '#F1F5F9';
                        e.currentTarget.style.transform = 'scale(1.01)';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = idx % 2 === 0 ?  COLORS.bgCard : '#FAFBFC';
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      <td style={{ 
                        padding: isMobile ?  '16px 12px' :  '20px 24px',
                        color: COLORS.textLight,
                        fontWeight: 600,
                        fontSize: isMobile ? 13 : 14
                      }}>
                        {(currentPage - 1) * rowsPerPage + idx + 1}
                      </td>
                      <td style={{ 
                        padding: isMobile ?  '16px 12px' :  '20px 24px',
                        color: COLORS.text,
                        fontWeight: 600,
                        fontSize: isMobile ? 14 : 15
                      }}>
                        <div style={{ display: 'flex', alignItems:  'center', gap: 10 }}>
                          <div style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.secondary} 100%)`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: COLORS. bgCard,
                            fontWeight: 700,
                            fontSize: 14
                          }}>
                            {guru.name.charAt(0).toUpperCase()}
                          </div>
                          {guru.name}
                        </div>
                      </td>
                      <td style={{ 
                        padding: isMobile ? '16px 12px' : '20px 24px',
                        color: COLORS. textLight,
                        fontSize: isMobile ? 13 : 14
                      }}>
                        {guru.email}
                      </td>
                      <td style={{ 
                        padding: isMobile ? '16px 12px' : '20px 24px'
                      }}>
                        <span style={{
                          background: `linear-gradient(135deg, ${COLORS.primary}15 0%, ${COLORS.primary}25 100%)`,
                          color: COLORS.primary,
                          padding: '6px 14px',
                          borderRadius:  20,
                          fontWeight: 700,
                          fontSize: isMobile ? 12 : 13,
                          border: `1.5px solid ${COLORS.primary}40`
                        }}>
                          {guru.role}
                        </span>
                      </td>
                      <td style={{ 
                        padding: isMobile ? '16px 12px' : '20px 24px',
                        textAlign:  'center'
                      }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                          <button
                            onClick={() => handleEditGuru(guru)}
                            style={{
                              background: `linear-gradient(135deg, ${COLORS.warning} 0%, ${COLORS.warningDark} 100%)`,
                              color: COLORS. bgCard,
                              border:  'none',
                              borderRadius: 10,
                              fontWeight: 700,
                              fontSize: isMobile ? 12 : 13,
                              padding: isMobile ? '8px 14px' : '10px 18px',
                              cursor: 'pointer',
                              transition:  'all 0.2s ease',
                              display: 'flex',
                              alignItems: 'center',
                              gap:  6,
                              fontFamily: 'inherit'
                            }}
                            onMouseEnter={e => {
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = COLORS.shadow;
                            }}
                            onMouseLeave={e => {
                              e.currentTarget. style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                          >
                            <FaEdit size={13} /> Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteGuru(guru.id, guru.name)}
                            style={{
                              background: `linear-gradient(135deg, ${COLORS.danger} 0%, ${COLORS. dangerDark} 100%)`,
                              color: COLORS.bgCard,
                              border: 'none',
                              borderRadius: 10,
                              fontWeight: 700,
                              fontSize: isMobile ?  12 : 13,
                              padding: isMobile ?  '8px 14px' :  '10px 18px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 6,
                              fontFamily:  'inherit'
                            }}
                            onMouseEnter={e => {
                              e. currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget. style.boxShadow = COLORS.shadow;
                            }}
                            onMouseLeave={e => {
                              e. currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                          >
                            <FaTrash size={12} /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {paginatedGuru.length > 0 && (
            <div style={{ 
              display:  'flex',
              flexDirection: isMobile ? 'column' :  'row',
              justifyContent: 'space-between',
              alignItems:  'center',
              padding:  isMobile ? '20px 16px' : '24px 32px',
              background: '#FAFBFC',
              gap: 16
            }}>
              <div style={{
                color: COLORS.textLight,
                fontSize: 14,
                fontWeight: 500
              }}>
                Menampilkan {(currentPage - 1) * rowsPerPage + 1} - {Math.min(currentPage * rowsPerPage, filteredGuru.length)} dari {filteredGuru.length} data
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 10,
                    border: `2px solid ${COLORS.border}`,
                    background: currentPage === 1 ? '#F3F4F6' : COLORS.bgCard,
                    color: currentPage === 1 ? '#CBD5E1' : COLORS. text,
                    fontWeight:  600,
                    fontSize: 14,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={e => {
                    if (currentPage !== 1) {
                      e.currentTarget.style.background = COLORS.primary;
                      e.currentTarget.style.color = COLORS.bgCard;
                      e.currentTarget.style.borderColor = COLORS.primary;
                    }
                  }}
                  onMouseLeave={e => {
                    if (currentPage !== 1) {
                      e.currentTarget.style. background = COLORS.bgCard;
                      e.currentTarget. style.color = COLORS.text;
                      e.currentTarget.style.borderColor = COLORS.border;
                    }
                  }}
                >
                  ← Previous
                </button>
                <span style={{
                  fontWeight: 700,
                  color:  COLORS.text,
                  fontSize: 15,
                  padding: '0 12px'
                }}>
                  {currentPage} / {totalPages || 1}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages || totalPages === 0}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 10,
                    border: `2px solid ${COLORS.border}`,
                    background: (currentPage === totalPages || totalPages === 0) ? '#F3F4F6' : COLORS.bgCard,
                    color: (currentPage === totalPages || totalPages === 0) ? '#CBD5E1' : COLORS.text,
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: (currentPage === totalPages || totalPages === 0) ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s ease',
                    fontFamily: 'inherit'
                  }}
                  onMouseEnter={e => {
                    if (currentPage !== totalPages && totalPages !== 0) {
                      e.currentTarget.style.background = COLORS.primary;
                      e.currentTarget.style.color = COLORS.bgCard;
                      e.currentTarget.style.borderColor = COLORS.primary;
                    }
                  }}
                  onMouseLeave={e => {
                    if (currentPage !== totalPages && totalPages !== 0) {
                      e.currentTarget.style. background = COLORS.bgCard;
                      e.currentTarget. style.color = COLORS.text;
                      e.currentTarget.style.borderColor = COLORS.border;
                    }
                  }}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Guru Modal */}
      {showAddForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom:  0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{
            background:  COLORS.bgCard,
            borderRadius: 24,
            padding: isMobile ? 24 : 40,
            width: '100%',
            maxWidth: 480,
            boxShadow:  COLORS.shadowXl,
            animation: 'scaleIn 0.3s ease-out',
            border: `1px solid ${COLORS.border}`
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 28
            }}>
              <h2 style={{
                fontSize: isMobile ? 22 : 26,
                fontWeight: 800,
                margin: 0,
                color:  COLORS.text,
                letterSpacing: '-0.5px'
              }}>
                ➕ Tambah Guru Baru
              </h2>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setError('');
                }}
                style={{
                  background: '#F1F5F9',
                  border: 'none',
                  width: 40,
                  height: 40,
                  borderRadius:  '50%',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: COLORS.textLight,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = COLORS.danger;
                  e.currentTarget.style.color = COLORS.bgCard;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#F1F5F9';
                  e.currentTarget.style.color = COLORS.textLight;
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddGuru}>
              {error && (
                <div style={{
                  background: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)',
                  color: '#991B1B',
                  padding: '14px 18px',
                  borderRadius:  '12px',
                  marginBottom: '20px',
                  fontSize:  '14px',
                  fontWeight: 600,
                  border: '2px solid #FCA5A5'
                }}>
                  ⚠️ {error}
                </div>
              )}
              
              <div style={{ display: 'flex', flexDirection:  'column', gap: 20 }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '700',
                    color: COLORS.text,
                    marginBottom: '10px'
                  }}>
                    👤 Nama Lengkap
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Masukkan nama lengkap"
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      border: `2px solid ${COLORS.border}`,
                      borderRadius: '12px',
                      fontSize: 15,
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                      fontWeight: 500
                    }}
                    onFocus={e => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = `0 0 0 3px ${COLORS.primary}20`;
                    }}
                    onBlur={e => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display:  'block',
                    fontSize: '14px',
                    fontWeight: '700',
                    color: COLORS.text,
                    marginBottom: '10px'
                  }}>
                    📧 Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Masukkan email"
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      border:  `2px solid ${COLORS.border}`,
                      borderRadius: '12px',
                      fontSize: 15,
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                      fontWeight: 500
                    }}
                    onFocus={e => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = `0 0 0 3px ${COLORS. primary}20`;
                    }}
                    onBlur={e => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight:  '700',
                    color:  COLORS.text,
                    marginBottom: '10px'
                  }}>
                    🔒 Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Masukkan password (min 6 karakter)"
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      border: `2px solid ${COLORS.border}`,
                      borderRadius: '12px',
                      fontSize: 15,
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                      fontWeight: 500
                    }}
                    onFocus={e => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = `0 0 0 3px ${COLORS.primary}20`;
                    }}
                    onBlur={e => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div style={{ 
                  display: 'flex',
                  gap: 12,
                  marginTop: 8,
                  flexDirection: isMobile ? 'column-reverse' : 'row'
                }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setError('');
                    }}
                    style={{
                      flex: 1,
                      padding: '14px 24px',
                      border: `2px solid ${COLORS.border}`,
                      background: COLORS.bgCard,
                      color: COLORS.textLight,
                      borderRadius:  12,
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      fontFamily: 'inherit'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = '#F1F5F9';
                      e.currentTarget.style. borderColor = COLORS.textLight;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = COLORS. bgCard;
                      e. currentTarget.style.borderColor = COLORS.border;
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '14px 24px',
                      background: `linear-gradient(135deg, ${COLORS.accent} 0%, ${COLORS.accentDark} 100%)`,
                      color: COLORS.bgCard,
                      border: 'none',
                      borderRadius: 12,
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      fontFamily: 'inherit',
                      boxShadow:  COLORS.shadow
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = COLORS.shadowLg;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = COLORS.shadow;
                    }}
                  >
                    ✓ Tambah Guru
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Guru Modal */}
      {showEditForm && editingGuru && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent:  'center',
          zIndex: 1000,
          padding: '20px',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{
            background: COLORS.bgCard,
            borderRadius: 24,
            padding: isMobile ? 24 : 40,
            width: '100%',
            maxWidth: 480,
            boxShadow:  COLORS.shadowXl,
            animation: 'scaleIn 0.3s ease-out',
            border: `1px solid ${COLORS.border}`
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 28
            }}>
              <h2 style={{
                fontSize: isMobile ? 22 : 26,
                fontWeight: 800,
                margin: 0,
                color: COLORS.text,
                letterSpacing: '-0.5px'
              }}>
                ✏️ Edit Data Guru
              </h2>
              <button
                onClick={() => {
                  setShowEditForm(false);
                  setEditingGuru(null);
                  setFormData({ name: '', email: '', password:  '' });
                  setError('');
                }}
                style={{
                  background:  '#F1F5F9',
                  border: 'none',
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  fontSize:  '24px',
                  cursor: 'pointer',
                  color: COLORS.textLight,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = COLORS.danger;
                  e. currentTarget.style.color = COLORS.bgCard;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#F1F5F9';
                  e.currentTarget.style. color = COLORS.textLight;
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdateGuru}>
              {error && (
                <div style={{
                  background: 'linear-gradient(135deg, #FEF2F2 0%, #FEE2E2 100%)',
                  color: '#991B1B',
                  padding: '14px 18px',
                  borderRadius: '12px',
                  marginBottom: '20px',
                  fontSize: '14px',
                  fontWeight: 600,
                  border: '2px solid #FCA5A5'
                }}>
                  ⚠️ {error}
                </div>
              )}
              
              <div style={{ display: 'flex', flexDirection:  'column', gap: 20 }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '700',
                    color:  COLORS.text,
                    marginBottom: '10px'
                  }}>
                    👤 Nama Lengkap
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData. name}
                    onChange={handleInputChange}
                    placeholder="Masukkan nama lengkap"
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      border:  `2px solid ${COLORS.border}`,
                      borderRadius: '12px',
                      fontSize: 15,
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                      fontWeight: 500
                    }}
                    onFocus={e => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = `0 0 0 3px ${COLORS. primary}20`;
                    }}
                    onBlur={e => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight:  '700',
                    color:  COLORS.text,
                    marginBottom: '10px'
                  }}>
                    📧 Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="Masukkan email"
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      border: `2px solid ${COLORS.border}`,
                      borderRadius: '12px',
                      fontSize: 15,
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing:  'border-box',
                      transition: 'all 0.2s ease',
                      fontWeight: 500
                    }}
                    onFocus={e => {
                      e. currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = `0 0 0 3px ${COLORS.primary}20`;
                    }}
                    onBlur={e => {
                      e. currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '700',
                    color: COLORS.text,
                    marginBottom: '10px'
                  }}>
                    🔒 Password Baru (Opsional)
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Kosongkan jika tidak ingin mengubah"
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      border: `2px solid ${COLORS.border}`,
                      borderRadius: '12px',
                      fontSize: 15,
                      fontFamily: 'inherit',
                      outline: 'none',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease',
                      fontWeight: 500
                    }}
                    onFocus={e => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e. currentTarget.style.boxShadow = `0 0 0 3px ${COLORS.primary}20`;
                    }}
                    onBlur={e => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e. currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>

                <div style={{ 
                  display: 'flex',
                  gap:  12,
                  marginTop: 8,
                  flexDirection: isMobile ? 'column-reverse' : 'row'
                }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditForm(false);
                      setEditingGuru(null);
                      setFormData({ name: '', email: '', password: '' });
                      setError('');
                    }}
                    style={{
                      flex: 1,
                      padding: '14px 24px',
                      border: `2px solid ${COLORS.border}`,
                      background: COLORS.bgCard,
                      color: COLORS.textLight,
                      borderRadius: 12,
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition:  'all 0.2s ease',
                      fontFamily:  'inherit'
                    }}
                    onMouseEnter={e => {
                      e. currentTarget.style.background = '#F1F5F9';
                      e.currentTarget.style.borderColor = COLORS.textLight;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = COLORS. bgCard;
                      e. currentTarget.style.borderColor = COLORS.border;
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      padding: '14px 24px',
                      background: `linear-gradient(135deg, ${COLORS.warning} 0%, ${COLORS. warningDark} 100%)`,
                      color: COLORS.bgCard,
                      border: 'none',
                      borderRadius: 12,
                      fontSize: 15,
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      fontFamily: 'inherit',
                      boxShadow: COLORS.shadow
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = COLORS.shadowLg;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style. transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = COLORS.shadow;
                    }}
                  >
                    ✓ Update Guru
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      <ModalNotifikasi
        isOpen={showConfirmModal}
        title="Konfirmasi Hapus"
        message={`Yakin ingin menghapus guru "${deleteTarget?. name}"?`}
        type="warning"
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowConfirmModal(false);
          setDeleteTarget(null);
        }}
        confirmText="Ya, Hapus"
        cancelText="Batal"
      />

      {/* Add CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes slideInRight {
          from {
            opacity: 0;
            transform:  translateX(30px);
          }
          to {
            opacity: 1;
            transform:  translateX(0);
          }
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AdminGuruPage;