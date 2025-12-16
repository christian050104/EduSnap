import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ModalNotifikasi from '../components/ModalNotifikasi';

interface Siswa {
  id: number;
  nisn: string;
  user: {
    name: string;
    email: string;
  };
  kelas: {
    nama: string;
  };
}

interface Kelas {
  id: number;
  nama: string;
  tahun_ajaran: string;
  wali_kelas?: string;
  siswaList: Siswa[];
}

const AdminSiswaKelasPage: React.FC = () => {
  const { kelasId } = useParams<{ kelasId: string }>();
  const navigate = useNavigate();
  const [kelas, setKelas] = useState<Kelas | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{id: number, nama: string} | null>(null);

  useEffect(() => {
    fetchKelasData();
  }, [kelasId]);

  const fetchKelasData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/api/kelas/${kelasId}`);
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
    setLoading(false);
  };

  const handleDeleteSiswa = async (siswaId: number, nama: string) => {
    setDeleteTarget({id: siswaId, nama});
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`http://localhost:4000/api/users/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchKelasData();
      } else {
        setError('Gagal menghapus siswa');
      }
    } catch (error) {
      setError('Terjadi kesalahan pada server');
    }
    setShowConfirmModal(false);
    setDeleteTarget(null);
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

  if (!kelas) {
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
        <div style={{ fontSize: '18px', color: '#64748b' }}>Kelas tidak ditemukan</div>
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
        <div>
          <button 
            onClick={() => navigate('/admin/dashboard/siswa')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#64748b',
              fontSize: '14px',
              cursor: 'pointer',
              marginBottom: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            ← Kembali ke Daftar Kelas
          </button>
          <h1 style={{ 
            fontSize: '32px', 
            fontWeight: '700', 
            color: '#1e293b',
            fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
          }}>
            Siswa Kelas {kelas.nama}
          </h1>
          <div style={{ fontSize: '16px', color: '#64748b', marginTop: '8px' }}>
            Tahun Ajaran: {kelas.tahun_ajaran}
            {kelas.wali_kelas && ` • Wali Kelas: ${kelas.wali_kelas}`}
          </div>
        </div>
        <button 
          onClick={() => navigate('/admin/dashboard/siswa/tambah')}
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
          + Tambah Siswa
        </button>
      </div>

      {error && (
        <div style={{
          background: '#fef2f2',
          color: '#dc2626',
          padding: '16px',
          borderRadius: '12px',
          marginBottom: '24px',
          fontSize: '14px'
        }}>
          {error}
        </div>
      )}

      <div style={{
        background: 'white',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 4px 24px rgba(143,92,255,0.08)',
        border: '1px solid #e2e8f0'
      }}>
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #e2e8f0',
          background: '#f8fafc'
        }}>
          <h2 style={{ 
            fontSize: '18px', 
            fontWeight: '600', 
            color: '#1e293b',
            margin: 0,
            fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
          }}>
            Daftar Siswa ({kelas.siswaList.length})
          </h2>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse'
          }}>
            <thead>
              <tr style={{
                background: '#f8fafc',
                borderBottom: '1px solid #e2e8f0'
              }}>
                <th style={{
                  padding: '16px 24px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                }}>
                  No
                </th>
                <th style={{
                  padding: '16px 24px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                }}>
                  Nama
                </th>
                <th style={{
                  padding: '16px 24px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                }}>
                  NIS
                </th>
                <th style={{
                  padding: '16px 24px',
                  textAlign: 'left',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                }}>
                  Email
                </th>
                <th style={{
                  padding: '16px 24px',
                  textAlign: 'center',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#64748b',
                  fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                }}>
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {kelas.siswaList.map((siswa, index) => (
                <tr key={siswa.id} style={{
                  borderBottom: '1px solid #f1f5f9'
                }}>
                  <td style={{
                    padding: '16px 24px',
                    fontSize: '14px',
                    color: '#64748b',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}>
                    {index + 1}
                  </td>
                  <td style={{
                    padding: '16px 24px',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#1e293b',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}>
                    {siswa.user.name}
                  </td>
                  <td style={{
                    padding: '16px 24px',
                    fontSize: '14px',
                    color: '#64748b',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}>
                    {siswa.nisn}
                  </td>
                  <td style={{
                    padding: '16px 24px',
                    fontSize: '14px',
                    color: '#64748b',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}>
                    {siswa.user.email}
                  </td>
                  <td style={{
                    padding: '16px 24px',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      display: 'flex',
                      gap: '8px',
                      justifyContent: 'center'
                    }}>
                      <button style={{
                        background: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '500',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}>
                        Edit
                      </button>
                      <button 
                        onClick={() => handleDeleteSiswa(siswa.id, siswa.user.name)}
                        style={{
                          background: '#ef4444',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '8px 16px',
                          fontSize: '12px',
                          fontWeight: '500',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {kelas.siswaList.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '48px',
            color: '#64748b'
          }}>
            Belum ada siswa di kelas ini
          </div>
        )}
      </div>
      <ModalNotifikasi
        isOpen={showConfirmModal}
        title="Konfirmasi Hapus"
        message={`Yakin ingin menghapus siswa "${deleteTarget?.nama}"?`}
        type="warning"
        onConfirm={confirmDelete}
        onCancel={() => { setShowConfirmModal(false); setDeleteTarget(null); }}
        confirmText="Ya, Hapus"
        cancelText="Batal"
      />
    </div>
  );
};

export default AdminSiswaKelasPage; 