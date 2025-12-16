import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaBook } from 'react-icons/fa';
import ModalNotifikasi from '../components/ModalNotifikasi';

interface MasterData {
  id: number;
  nama: string;
  createdAt: string;
  updatedAt: string;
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
};

const AdminMasterDataPage: React.FC = () => {
  const [masterDataList, setMasterDataList] = useState<MasterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [formData, setFormData] = useState({ nama: '' });
  const [mode, setMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showFormModal, setShowFormModal] = useState(false);

  // Delete confirmation
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; nama: string } | null>(null);

  useEffect(() => {
    fetchMasterData();
  }, []);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showFormModal && !isSubmitting) {
        handleCancel();
      }
    };

    if (showFormModal) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [showFormModal, isSubmitting]);

  const fetchMasterData = async () => {
    try {
      setLoading(true);
      const res = await fetch('http://localhost:4000/api/master-data');
      if (res.ok) {
        const data = await res.json();
        setMasterDataList(data);
      } else {
        setError('Gagal mengambil data mata pelajaran');
      }
    } catch (error) {
      console.error('Error fetching master data:', error);
      setError('Gagal mengambil data mata pelajaran');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError(''); // Clear error on input
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    if (!formData.nama.trim()) {
      setError('Nama mata pelajaran wajib diisi');
      setIsSubmitting(false);
      return;
    }

    try {
      let res;
      if (mode === 'add') {
        res = await fetch('http://localhost:4000/api/master-data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
      } else {
        if (!editingId) {
          setError('ID tidak valid');
          setIsSubmitting(false);
          return;
        }
        res = await fetch(`http://localhost:4000/api/master-data/${editingId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });
      }

      if (res.ok) {
        setSuccess(mode === 'add' ? 'Mata pelajaran berhasil ditambahkan!' : 'Mata pelajaran berhasil diupdate!');
        setFormData({ nama: '' });
        setMode('add');
        setEditingId(null);
        setShowFormModal(false);
        fetchMasterData();
        
        // Auto close success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await res.json();
        setError(errorData.error || `Gagal ${mode === 'add' ? 'menambah' : 'mengupdate'} mata pelajaran`);
      }
    } catch (error) {
      console.error(`Error ${mode === 'add' ? 'adding' : 'updating'} master data:`, error);
      setError('Terjadi kesalahan pada server');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: MasterData) => {
    setFormData({ nama: item.nama });
    setMode('edit');
    setEditingId(item.id);
    setError('');
    setSuccess('');
    setShowFormModal(true);
  };

  const handleAddNew = () => {
    setFormData({ nama: '' });
    setMode('add');
    setEditingId(null);
    setError('');
    setSuccess('');
    setShowFormModal(true);
  };

  const handleDelete = (item: MasterData) => {
    setDeleteTarget({ id: item.id, nama: item.nama });
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      const res = await fetch(`http://localhost:4000/api/master-data/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setSuccess('Mata pelajaran berhasil dihapus!');
        setShowDeleteModal(false);
        setDeleteTarget(null);
        fetchMasterData();
        
        // Auto close success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Gagal menghapus mata pelajaran');
      }
    } catch (error) {
      console.error('Error deleting master data:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleCancel = () => {
    setFormData({ nama: '' });
    setMode('add');
    setEditingId(null);
    setError('');
    setSuccess('');
    setShowFormModal(false);
  };

  const filteredData = masterDataList.filter(item =>
    item.nama.toLowerCase().includes('')
  );

  return (
    <div style={{
      padding: '24px',
      background: COLORS.bg,
      minHeight: '100vh',
      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflowX: 'hidden'
    }}>
      {/* Success/Error Messages */}
      {success && (
        <ModalNotifikasi
          type="success"
          title="Berhasil"
          message={success}
          isOpen={true}
          onConfirm={() => setSuccess('')}
          onCancel={() => setSuccess('')}
          confirmText="OK"
          cancelText=""
        />
      )}

      {error && (
        <ModalNotifikasi
          type="error"
          title="Error"
          message={error}
          isOpen={true}
          onConfirm={() => setError('')}
          onCancel={() => setError('')}
          confirmText="OK"
          cancelText=""
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && deleteTarget && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
          }}
          onClick={(e) => {
            // Close modal when clicking backdrop
            if (e.target === e.currentTarget) {
              setShowDeleteModal(false);
              setDeleteTarget(null);
            }
          }}
        >
          <div style={{
            background: WHITE,
            borderRadius: CARD_RADIUS,
            padding: '32px',
            maxWidth: '400px',
            width: '90%',
            boxShadow: SHADOW,
            position: 'relative',
          }}>
            <h3 style={{
              margin: '0 0 16px 0',
              color: COLORS.text,
              fontSize: '20px',
              fontWeight: 700,
            }}>
              Konfirmasi Hapus
            </h3>
            <p style={{
              margin: '0 0 24px 0',
              color: COLORS.subtext,
              fontSize: '14px',
            }}>
              Apakah Anda yakin ingin menghapus mata pelajaran <strong>{deleteTarget.nama}</strong>?
            </p>
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
            }}>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDeleteModal(false);
                  setDeleteTarget(null);
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: `1px solid ${COLORS.border}`,
                  background: WHITE,
                  color: COLORS.text,
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                  minWidth: '80px'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = '#f8f9fa';
                  e.currentTarget.style.borderColor = '#d1d5db';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = WHITE;
                  e.currentTarget.style.borderColor = COLORS.border;
                }}
              >
                Batal
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  confirmDelete();
                }}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  background: COLORS.red,
                  color: WHITE,
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: 600,
                  transition: 'all 0.2s',
                  minWidth: '80px'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = COLORS.redDark;
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = COLORS.red;
                }}
              >
                Ya
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div style={{
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
      }}>
        <div>
          <h1 style={{
            fontSize: '28px',
            fontWeight: 700,
            color: COLORS.text,
            margin: '0 0 8px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <FaBook style={{ color: COLORS.primary }} />
            Master Data Mata Pelajaran
          </h1>
          <p style={{
            color: COLORS.subtext,
            margin: 0,
            fontSize: '14px',
          }}>
            Kelola data mata pelajaran yang tersedia
          </p>
        </div>
        <button
          onClick={handleAddNew}
          style={{
            padding: '12px 24px',
            borderRadius: '8px',
            border: 'none',
            background: COLORS.primary,
            color: WHITE,
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.2s',
            boxShadow: `0 4px 12px ${COLORS.primary}40`,
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = COLORS.primaryDark;
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = `0 6px 16px ${COLORS.primary}50`;
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = COLORS.primary;
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = `0 4px 12px ${COLORS.primary}40`;
          }}
        >
          <FaPlus />
          Tambah Mata Pelajaran
        </button>
      </div>

      {/* Form Modal */}
      {showFormModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
          }}
          onClick={(e) => {
            // Close modal when clicking backdrop
            if (e.target === e.currentTarget && !isSubmitting) {
              handleCancel();
            }
          }}
        >
          <div style={{
            background: WHITE,
            borderRadius: CARD_RADIUS,
            padding: '32px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: SHADOW,
            position: 'relative',
            animation: 'modalSlideIn 0.3s ease-out'
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 700,
              color: COLORS.text,
              margin: '0 0 24px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              {mode === 'add' ? (
                <>
                  <FaPlus style={{ color: COLORS.primary }} />
                  Tambah Mata Pelajaran
                </>
              ) : (
                <>
                  <FaEdit style={{ color: COLORS.primary }} />
                  Edit Mata Pelajaran
                </>
              )}
            </h2>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  color: COLORS.text,
                  fontSize: '14px',
                  fontWeight: 600,
                }}>
                  Nama Mata Pelajaran <span style={{ color: COLORS.red }}>*</span>
                </label>
                <input
                  type="text"
                  name="nama"
                  value={formData.nama}
                  onChange={handleInputChange}
                  placeholder="Contoh: Matematika, Bahasa Indonesia, dll"
                  required
                  disabled={isSubmitting}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: `2px solid ${COLORS.border}`,
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'border-color 0.2s',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = COLORS.primary;
                    e.currentTarget.style.boxShadow = `0 0 0 3px ${SOFT_BLUE}`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = COLORS.border;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                />
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end',
              }}>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  style={{
                    padding: '12px 24px',
                    borderRadius: '8px',
                    border: `1px solid ${COLORS.border}`,
                    background: WHITE,
                    color: COLORS.text,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: 600,
                    transition: 'all 0.2s',
                    opacity: isSubmitting ? 0.6 : 1,
                  }}
                  onMouseOver={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.background = '#f8f9fa';
                    }
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = WHITE;
                  }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{
                    padding: '12px 24px',
                    borderRadius: '8px',
                    border: 'none',
                    background: isSubmitting ? COLORS.subtext : COLORS.primary,
                    color: WHITE,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    fontSize: '14px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.2s',
                  }}
                  onMouseOver={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.background = COLORS.primaryDark;
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isSubmitting) {
                      e.currentTarget.style.background = COLORS.primary;
                    }
                  }}
                >
                  {isSubmitting ? (
                    'Memproses...'
                  ) : mode === 'add' ? (
                    <>
                      <FaPlus />
                      Tambah
                    </>
                  ) : (
                    <>
                      <FaEdit />
                      Update
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <style>{`
            @keyframes modalSlideIn {
              from {
                opacity: 0;
                transform: translateY(-20px) scale(0.95);
              }
              to {
                opacity: 1;
                transform: translateY(0) scale(1);
              }
            }
          `}</style>
        </div>
      )}

      {/* Data List Card */}
      <div style={{
        background: WHITE,
        borderRadius: CARD_RADIUS,
        padding: '24px',
        boxShadow: SHADOW,
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: 600,
            color: COLORS.text,
            margin: 0,
          }}>
            Daftar Mata Pelajaran ({filteredData.length})
          </h2>
        </div>

        {loading ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: COLORS.subtext,
          }}>
            Memuat data...
          </div>
        ) : filteredData.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: COLORS.subtext,
          }}>
            Belum ada data mata pelajaran
          </div>
        ) : (
          <div style={{
            overflowX: 'auto',
          }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
            }}>
              <thead>
                <tr style={{
                  borderBottom: `2px solid ${COLORS.border}`,
                }}>
                  <th style={{
                    padding: '12px',
                    textAlign: 'left',
                    color: COLORS.text,
                    fontSize: '14px',
                    fontWeight: 600,
                  }}>
                    No
                  </th>
                  <th style={{
                    padding: '12px',
                    textAlign: 'left',
                    color: COLORS.text,
                    fontSize: '14px',
                    fontWeight: 600,
                  }}>
                    Nama Mata Pelajaran
                  </th>
                  <th style={{
                    padding: '12px',
                    textAlign: 'right',
                    color: COLORS.text,
                    fontSize: '14px',
                    fontWeight: 600,
                  }}>
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((item, index) => (
                  <tr
                    key={item.id}
                    style={{
                      borderBottom: `1px solid ${COLORS.border}`,
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = SOFT_BLUE;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <td style={{
                      padding: '12px',
                      color: COLORS.text,
                      fontSize: '14px',
                    }}>
                      {index + 1}
                    </td>
                    <td style={{
                      padding: '12px',
                      color: COLORS.text,
                      fontSize: '14px',
                      fontWeight: 500,
                    }}>
                      {item.nama}
                    </td>
                    <td style={{
                      padding: '12px',
                      textAlign: 'right',
                    }}>
                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        justifyContent: 'flex-end',
                      }}>
                        <button
                          onClick={() => handleEdit(item)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            background: SOFT_BLUE,
                            color: COLORS.primary,
                            cursor: 'pointer',
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'background 0.2s',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#bfdbfe';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = SOFT_BLUE;
                          }}
                        >
                          <FaEdit />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          style={{
                            padding: '8px 12px',
                            borderRadius: '6px',
                            border: 'none',
                            background: '#fee2e2',
                            color: COLORS.red,
                            cursor: 'pointer',
                            fontSize: '14px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            transition: 'background 0.2s',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#fecaca';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#fee2e2';
                          }}
                        >
                          <FaTrash />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminMasterDataPage;

