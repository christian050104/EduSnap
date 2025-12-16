import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ModalNotifikasi from '../components/ModalNotifikasi';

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

const AdminKelasPage: React.FC = () => {
  const navigate = useNavigate();
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState<Kelas | null>(null);
  const [formData, setFormData] = useState({
    nama: '',
    tahun_ajaran: '',
    wali_kelas: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{id: number, nama: string} | null>(null);

  useEffect(() => {
    fetchKelas();
    fetchGuru();
  }, []);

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleAddKelas = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.nama || !formData.tahun_ajaran) {
      setError('Nama kelas dan tahun ajaran wajib diisi');
      return;
    }

    try {
      const res = await fetch('http://localhost:4000/api/kelas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const newKelas = await res.json();
        setSuccess('Kelas berhasil ditambahkan!');
        setFormData({ nama: '', tahun_ajaran: '', wali_kelas: '' });
        setShowAddForm(false);
        
        // Langsung navigasi ke halaman detail kelas yang baru dibuat
        navigate(`/admin/dashboard/siswa/kelas/${newKelas.id}`);
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Gagal menambahkan kelas');
      }
    } catch (error) {
      console.error('Error adding kelas:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleEditKelas = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedKelas) return;

    if (!formData.nama || !formData.tahun_ajaran) {
      setError('Nama kelas dan tahun ajaran wajib diisi');
      return;
    }

    try {
      const res = await fetch(`http://localhost:4000/api/kelas/${selectedKelas.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSuccess('Kelas berhasil diupdate!');
        setFormData({ nama: '', tahun_ajaran: '', wali_kelas: '' });
        setShowEditForm(false);
        setSelectedKelas(null);
        fetchKelas();
      } else {
        const errorData = await res.json();
        setError(errorData.error || 'Gagal mengupdate kelas');
      }
    } catch (error) {
      console.error('Error updating kelas:', error);
      setError('Terjadi kesalahan pada server');
    }
  };

  const handleDeleteKelas = async (id: number, nama: string) => {
    setDeleteTarget({id, nama});
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const response = await fetch(`http://localhost:4000/api/kelas/${deleteTarget.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setSuccess('Kelas berhasil dihapus!');
        fetchKelas();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Gagal menghapus kelas');
      }
    } catch (error) {
      console.error('Error deleting kelas:', error);
      setError('Terjadi kesalahan pada server');
    }
    
    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  const startEdit = (kelas: Kelas) => {
    setSelectedKelas(kelas);
    setFormData({
      nama: kelas.nama,
      tahun_ajaran: kelas.tahun_ajaran,
      wali_kelas: kelas.wali_kelas || ''
    });
    setShowEditForm(true);
  };

  const cancelEdit = () => {
    setShowEditForm(false);
    setSelectedKelas(null);
    setFormData({ nama: '', tahun_ajaran: '', wali_kelas: '' });
  };

  const handleKelasClick = (kelas: Kelas) => {
    navigate(`/admin/dashboard/siswa/kelas/${kelas.id}`);
  };

  const getKelasColor = (nama: string) => {
    const colors: { [key: string]: string } = {
      'X': '#3b82f6',
      'XI': '#10b981',
      'XII': '#f59e0b'
    };
    return colors[nama] || '#8b5cf6';
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '24px', 
        textAlign: 'center',
        fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        background: '#f6f8fa'
      }}>
        <div style={{ fontSize: '18px', color: '#64748b' }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '24px', 
      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflowX: 'hidden',
      background: '#f6f8fa'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '32px' 
      }}>
        <h1 style={{ 
          fontSize: '32px', 
          fontWeight: '700', 
          color: '#1e293b',
          fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
        }}>
          Manajemen Kelas
        </h1>
        <button 
          onClick={() => setShowAddForm(true)}
          style={{
            background: '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '12px 24px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease'
          }}
        >
          + Tambah Kelas
        </button>
      </div>

      {/* Success/Error Messages */}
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

      {/* Add/Edit Form Modal */}
      {(showAddForm || showEditForm) && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '16px',
            padding: '32px',
            width: '90%',
            maxWidth: '500px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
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
                fontSize: '24px',
                fontWeight: '600',
                color: '#1e293b',
                margin: 0,
                fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
              }}>
                {showAddForm ? 'Tambah Kelas Baru' : 'Edit Kelas'}
              </h2>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setShowEditForm(false);
                  setFormData({ nama: '', tahun_ajaran: '', wali_kelas: '' });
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

            <form onSubmit={showAddForm ? handleAddKelas : handleEditKelas}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Nama Kelas
                  </label>
                  <input
                    type="text"
                    name="nama"
                    value={formData.nama}
                    onChange={handleInputChange}
                    placeholder="Contoh: X, XI, XII"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Tahun Ajaran
                  </label>
                  <input
                    type="text"
                    name="tahun_ajaran"
                    value={formData.tahun_ajaran}
                    onChange={handleInputChange}
                    placeholder="Contoh: 2024/2025"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                    }}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '8px'
                  }}>
                    Wali Kelas
                  </label>
                  <select
                    name="wali_kelas"
                    value={formData.wali_kelas}
                    onChange={handleInputChange}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                    }}
                  >
                    <option value="">Pilih Wali Kelas</option>
                    {guruList.map((guru) => (
                      <option key={guru.id} value={guru.name}>
                        {guru.name} ({guru.email})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  <button
                    type="submit"
                    style={{
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      flex: 1
                    }}
                  >
                    {showAddForm ? 'Tambah Kelas' : 'Update Kelas'}
                  </button>
                  {showEditForm && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      style={{
                        background: '#64748b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '12px 24px',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer'
                      }}
                    >
                      Batal
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Kelas List */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px'
      }}>
        {kelasList.map((kelas) => (
          <div
            key={kelas.id}
            onClick={() => handleKelasClick(kelas)}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 4px 24px rgba(143,92,255,0.08)',
              border: '1px solid #e2e8f0',
              transition: 'all 0.2s ease',
              cursor: 'pointer'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                background: getKelasColor(kelas.nama),
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontSize: '20px',
                fontWeight: '700'
              }}>
                {kelas.nama}
              </div>
              <div>
                <div style={{ fontSize: '18px', fontWeight: '600', color: '#1e293b' }}>
                  Kelas {kelas.nama}
                </div>
                <div style={{ fontSize: '14px', color: '#64748b' }}>
                  {kelas.tahun_ajaran}
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#64748b', marginBottom: '4px' }}>
                  Jumlah Siswa
                </div>
                <div style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>
                  {kelas.jumlahSiswa}
                </div>
              </div>
              {kelas.wali_kelas && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Wali Kelas
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '500', color: '#1e293b' }}>
                    {kelas.wali_kelas}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  startEdit(kelas);
                }}
                style={{
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                Edit
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteKelas(kelas.id, kelas.nama);
                }}
                style={{
                  background: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: '500',
                  cursor: 'pointer',
                  flex: 1
                }}
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>

      {kelasList.length === 0 && (
        <div style={{
          textAlign: 'center',
          padding: '48px',
          color: '#64748b',
          fontSize: '16px'
        }}>
          Belum ada data kelas
        </div>
      )}

      {/* Modal Notifikasi */}
      <ModalNotifikasi
        isOpen={showConfirmModal}
        title="Konfirmasi Hapus"
        message={`Yakin ingin menghapus kelas "${deleteTarget?.nama}"?`}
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

export default AdminKelasPage; 