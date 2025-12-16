import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import GuruSidebar from './GuruSidebar';
import ProfileTopBar from '../components/ProfileTopBar';
import useModalNotifikasi from '../hooks/useModalNotifikasi';

interface Jadwal {
  id: number;
  kelas: string;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  mapel: string;
  guru: string;
}

const KelasJadwalPage: React.FC = () => {
  const { kelas } = useParams<{ kelas: string }>();
  const navigate = useNavigate();
  const [jadwal, setJadwal] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ hari: 'Senin', jam_mulai: '08:00', jam_selesai: '09:00', mapel: '' });
  const [error, setError] = useState('');
  const [mapelList, setMapelList] = useState<{ id: number; nama: string }[]>([]);
  const [editId, setEditId] = useState<number|null>(null);
  const [editForm, setEditForm] = useState({ hari: '', jam_mulai: '', jam_selesai: '', mapel: '' });
  const { showModal, modalElement } = useModalNotifikasi();

  const fetchJadwal = async () => {
    setLoading(true);
    const res = await fetch(`http://localhost:4000/api/jadwal/kelas/${kelas}`);
    if (res.ok) {
      setJadwal(await res.json());
    } else {
      setJadwal([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJadwal();
    // Ambil mapel sesuai kelas
    const fetchMapel = async () => {
      const res = await fetch(`http://localhost:4000/api/mapel`);
      if (res.ok) {
        const allMapel = await res.json();
        setMapelList(allMapel.filter((m: any) => m.kelas === kelas));
      } else {
        setMapelList([]);
      }
    };
    fetchMapel();
    // eslint-disable-next-line
  }, [kelas]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.mapel) {
      setError('Mapel wajib diisi');
      return;
    }
    const res = await fetch('http://localhost:4000/api/jadwal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, kelas }),
    });
    if (res.ok) {
      setForm({ hari: 'Senin', jam_mulai: '08:00', jam_selesai: '09:00', mapel: '' });
      fetchJadwal();
    } else {
      setError('Gagal menambah jadwal');
    }
  };

  const handleDelete = (id: number) => {
    showModal({
      title: 'Konfirmasi',
      message: 'Yakin hapus jadwal ini?',
      type: 'warning',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        const res = await fetch(`http://localhost:4000/api/jadwal/${id}`, { method: 'DELETE' });
        if (res.ok) {
          fetchJadwal();
          showModal({
            title: 'Berhasil',
            message: 'Jadwal berhasil dihapus.',
            type: 'success',
          });
        } else {
          showModal({
            title: 'Terjadi Kesalahan',
            message: 'Gagal menghapus jadwal.',
            type: 'error',
          });
        }
      },
    });
  };

  const startEdit = (j: Jadwal) => {
    setEditId(j.id);
    setEditForm({ hari: j.hari, jam_mulai: j.jam_mulai, jam_selesai: j.jam_selesai, mapel: j.mapel });
  };
  const cancelEdit = () => {
    setEditId(null);
    setEditForm({ hari: '', jam_mulai: '', jam_selesai: '', mapel: '' });
  };
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId) return;
    const res = await fetch(`http://localhost:4000/api/jadwal/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      setEditId(null);
      fetchJadwal();
    }
  };

  const getHariColor = (hari: string) => {
    const colors: { [key: string]: string } = {
      'Senin': '#2563eb',
      'Selasa': '#10b981',
      'Rabu': '#f59e0b',
      'Kamis': '#ef4444',
      'Jumat': '#1e40af',
      'Sabtu': '#06b6d4',
      'Minggu': '#84cc16'
    };
    return colors[hari] || '#64748b';
  };

  if (loading) {
    return (
      <>
        {modalElement}
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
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
              <main style={{ 
                flex: 1, 
                padding: '32px 24px', 
                background: '#f8fafc',
                overflowY: 'auto'
              }}>
                <div style={{ textAlign: 'center', padding: '40px' }}>Loading...</div>
              </main>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {modalElement}
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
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
          <main style={{ 
            flex: 1, 
            padding: '32px 24px', 
            background: '#f8fafc',
            overflowY: 'auto'
          }}>
        <div style={{ marginBottom: '24px' }}>
          <button 
            onClick={() => navigate('/guru/jadwal')}
            style={{
              background: 'none',
              border: 'none',
              color: '#6366f1',
              cursor: 'pointer',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px'
            }}
          >
            ← Kembali ke Jadwal
          </button>
          <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, color: '#1e293b' }}>
            Jadwal {kelas}
          </h1>
        </div>

        <div style={{ display: 'grid', gap: '24px', gridTemplateColumns: '1fr 1fr' }}>
          {/* Daftar Jadwal */}
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '20px', fontWeight: 600, color: '#1e293b' }}>
              Daftar Jadwal {kelas}
            </h2>
            
            {jadwal.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                Belum ada jadwal untuk kelas ini
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {jadwal.map((j) => (
                  <div key={j.id} style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '16px',
                    background: 'white'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{
                        background: getHariColor(j.hari),
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 600
                      }}>
                        {j.hari}
                      </span>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => startEdit(j)}
                          style={{
                            background: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(j.id)}
                          style={{
                            background: '#ef4444',
                            color: 'white',
                            border: 'none',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            fontSize: '12px'
                          }}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '14px', color: '#374151', marginBottom: '4px' }}>
                      {j.jam_mulai} - {j.jam_selesai}
                    </div>
                    <div style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b' }}>
                      {j.mapel}
                    </div>
                    {j.guru && (
                      <div style={{ color: '#64748b', fontSize: '12px', fontStyle: 'italic' }}>
                        Guru: {j.guru}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Form Tambah Jadwal */}
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '20px', fontWeight: 600, color: '#1e293b' }}>
              Tambah Jadwal Baru
            </h2>
            
            {error && (
              <div style={{
                background: '#fef2f2',
                color: '#dc2626',
                padding: '12px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '14px'
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                  Hari
                </label>
                <select
                  name="hari"
                  value={form.hari}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="Senin">Senin</option>
                  <option value="Selasa">Selasa</option>
                  <option value="Rabu">Rabu</option>
                  <option value="Kamis">Kamis</option>
                  <option value="Jumat">Jumat</option>
                  <option value="Sabtu">Sabtu</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                  Jam Mulai
                </label>
                <input
                  type="time"
                  name="jam_mulai"
                  value={form.jam_mulai}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                  Jam Selesai
                </label>
                <input
                  type="time"
                  name="jam_selesai"
                  value={form.jam_selesai}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500, color: '#374151' }}>
                  Mata Pelajaran
                </label>
                <select
                  name="mapel"
                  value={form.mapel}
                  onChange={handleChange}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    fontSize: '14px'
                  }}
                >
                  <option value="">Pilih Mata Pelajaran</option>
                  {mapelList.map((mapel) => (
                    <option key={mapel.id} value={mapel.nama}>
                      {mapel.nama}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                style={{
                  background: '#6366f1',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  marginTop: '8px'
                }}
              >
                Tambah Jadwal
              </button>
            </form>
          </div>
        </div>

        {/* Form Edit */}
        {editId && (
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
              padding: '24px',
              borderRadius: '12px',
              width: '400px',
              maxWidth: '90vw'
            }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 600 }}>
                Edit Jadwal
              </h3>
              
              <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
                    Hari
                  </label>
                  <select
                    name="hari"
                    value={editForm.hari}
                    onChange={handleEditChange}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="Senin">Senin</option>
                    <option value="Selasa">Selasa</option>
                    <option value="Rabu">Rabu</option>
                    <option value="Kamis">Kamis</option>
                    <option value="Jumat">Jumat</option>
                    <option value="Sabtu">Sabtu</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
                    Jam Mulai
                  </label>
                  <input
                    type="time"
                    name="jam_mulai"
                    value={editForm.jam_mulai}
                    onChange={handleEditChange}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
                    Jam Selesai
                  </label>
                  <input
                    type="time"
                    name="jam_selesai"
                    value={editForm.jam_selesai}
                    onChange={handleEditChange}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
                    Mata Pelajaran
                  </label>
                  <select
                    name="mapel"
                    value={editForm.mapel}
                    onChange={handleEditChange}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '6px',
                      fontSize: '14px'
                    }}
                  >
                    <option value="">Pilih Mata Pelajaran</option>
                    {mapelList.map((mapel) => (
                      <option key={mapel.id} value={mapel.nama}>
                        {mapel.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                  <button
                    type="submit"
                    style={{
                      flex: 1,
                      background: '#6366f1',
                      color: 'white',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Update
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    style={{
                      flex: 1,
                      background: '#6b7280',
                      color: 'white',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Batal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
          </main>
        </div>
      </div>
    </div>
    </>
  );
};

export default KelasJadwalPage; 