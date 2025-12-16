import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaRedo, FaPlus, FaEdit, FaTrash, FaClock, FaUser, FaBook } from 'react-icons/fa';
import ModalNotifikasi from '../components/ModalNotifikasi';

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

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

interface Jadwal {
  id: number;
  kelas: string;
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
  mapel: string;
  guru: string;
}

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

const AdminKelasJadwalPage: React.FC = () => {
  const { kelas } = useParams<{ kelas: string }>();
  const navigate = useNavigate();
  const [jadwal, setJadwal] = useState<Jadwal[]>([]);
  const [loading, setLoading] = useState(true);
  const [kelasData, setKelasData] = useState<Kelas | null>(null);
  const [form, setForm] = useState({ hari: 'Senin', jam_mulai: '08:00', jam_selesai: '09:00', mapel: '', guru: '' });
  const [error, setError] = useState('');
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [guruList, setGuruList] = useState<{ id: number; name: string }[]>([]);
  const [editId, setEditId] = useState<number|null>(null);
  const [editForm, setEditForm] = useState({ hari: '', jam_mulai: '', jam_selesai: '', mapel: '', guru: '' });
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  const fetchKelasData = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/kelas/${kelas}`);
      if (res.ok) {
        const data = await res.json();
        setKelasData(data);
      }
    } catch (error) {
      console.error('Error fetching kelas data:', error);
    }
  };

  const fetchJadwal = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:4000/api/jadwal/kelas/${kelas}`);
      if (res.ok) {
        setJadwal(await res.json());
      } else {
        setJadwal([]);
      }
    } catch (error) {
      console.error('Error fetching jadwal:', error);
      setJadwal([]);
    }
    setLoading(false);
  };

  const fetchMapelByKelas = async () => {
    try {
      const res = await fetch(`http://localhost:4000/api/mapel`);
      if (res.ok) {
        const allMapel = await res.json();
        // Filter mapel berdasarkan kelasId
        const mapelInKelas = allMapel.filter((m: Mapel) => m.kelasId === parseInt(kelas!));
        setMapelList(mapelInKelas);
      } else {
        setMapelList([]);
      }
    } catch (error) {
      console.error('Error fetching mapel:', error);
      setMapelList([]);
    }
  };

  const fetchGuruList = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/users');
      if (res.ok) {
        const users = await res.json();
        const guruUsers = users.filter((u: any) => u.role === 'guru');
        
        // Filter guru berdasarkan wali kelas - hanya guru yang menjadi wali kelas di kelas ini
        if (kelasData && kelasData.wali_kelas) {
          const waliKelasGuru = guruUsers.filter((guru: any) => 
            guru.name === kelasData.wali_kelas
          );
          setGuruList(waliKelasGuru);
        } else {
          // Jika tidak ada wali kelas, tampilkan semua guru
          setGuruList(guruUsers);
        }
      } else {
        setGuruList([]);
      }
    } catch (error) {
      console.error('Error fetching guru:', error);
      setGuruList([]);
    }
  };

  useEffect(() => {
    if (kelas) {
      fetchKelasData();
      fetchJadwal();
      fetchMapelByKelas();
    }
  }, [kelas]);

  // Fetch guru list setelah kelas data tersedia
  useEffect(() => {
    if (kelasData) {
      fetchGuruList();
    }
  }, [kelasData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validasi lengkap semua field wajib
    if (!form.hari) {
      setError('Hari wajib dipilih');
      return;
    }
    if (!form.jam_mulai) {
      setError('Jam mulai wajib diisi');
      return;
    }
    if (!form.jam_selesai) {
      setError('Jam selesai wajib diisi');
      return;
    }
    // Specific validation for Mata Pelajaran and Guru
    if (!form.mapel && !form.guru) {
      setError('Mata pelajaran dan guru wajib dipilih');
      return;
    }
    if (!form.mapel) {
      setError('Mata pelajaran wajib dipilih');
      return;
    }
    if (!form.guru) {
      setError('Guru wajib dipilih');
      return;
    }
    
    // Validasi jam mulai harus lebih kecil dari jam selesai
    if (form.jam_mulai >= form.jam_selesai) {
      setError('Jam mulai harus lebih kecil dari jam selesai');
      return;
    }
    
    // Validasi bentrok waktu dengan jadwal lain
    const conflict = jadwal.find(j => 
      j.hari === form.hari && 
      j.id !== editId && // Exclude current edit
      (
        (form.jam_mulai >= j.jam_mulai && form.jam_mulai < j.jam_selesai) ||
        (form.jam_selesai > j.jam_mulai && form.jam_selesai <= j.jam_selesai) ||
        (form.jam_mulai <= j.jam_mulai && form.jam_selesai >= j.jam_selesai)
      )
    );
    
    if (conflict) {
      setError(`Jadwal bentrok dengan jadwal lain pada ${conflict.hari} ${conflict.jam_mulai}-${conflict.jam_selesai} (${conflict.mapel})`);
      return;
    }
    
    // Validasi duplikasi jadwal identik
    const duplicate = jadwal.find(j => 
      j.hari === form.hari && 
      j.jam_mulai === form.jam_mulai && 
      j.jam_selesai === form.jam_selesai && 
      j.mapel === form.mapel && 
      j.guru === form.guru &&
      j.id !== editId // Exclude current edit
    );
    
    if (duplicate) {
      setError('Jadwal dengan data yang sama sudah ada');
      return;
    }
    try {
      const res = await fetch('http://localhost:4000/api/jadwal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, kelas }),
      });
      if (res.ok) {
        setForm({ hari: 'Senin', jam_mulai: '08:00', jam_selesai: '09:00', mapel: '', guru: '' });
        fetchJadwal();
      } else {
        setError('Gagal menambah jadwal');
      }
    } catch (error) {
      console.error('Error adding jadwal:', error);
      setError('Gagal menambah jadwal');
    }
  };

  const handleDelete = async (id: number) => {
    setDeleteTarget(id);
    setShowConfirmModal(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`http://localhost:4000/api/jadwal/${deleteTarget}`, { method: 'DELETE' });
      if (res.ok) fetchJadwal();
      else setError('Gagal menghapus jadwal');
    } catch {
      setError('Gagal menghapus jadwal');
    }
    setShowConfirmModal(false);
    setDeleteTarget(null);
  };

  const startEdit = (j: Jadwal) => {
    setEditId(j.id);
    setEditForm({ hari: j.hari, jam_mulai: j.jam_mulai, jam_selesai: j.jam_selesai, mapel: j.mapel, guru: j.guru });
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditForm({ hari: '', jam_mulai: '', jam_selesai: '', mapel: '', guru: '' });
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validasi lengkap semua field wajib
    if (!editForm.hari) {
      setError('Hari wajib dipilih');
      return;
    }
    if (!editForm.jam_mulai) {
      setError('Jam mulai wajib diisi');
      return;
    }
    if (!editForm.jam_selesai) {
      setError('Jam selesai wajib diisi');
      return;
    }
    // Specific validation for Mata Pelajaran and Guru
    if (!editForm.mapel && !editForm.guru) {
      setError('Mata pelajaran dan guru wajib dipilih');
      return;
    }
    if (!editForm.mapel) {
      setError('Mata pelajaran wajib dipilih');
      return;
    }
    if (!editForm.guru) {
      setError('Guru wajib dipilih');
      return;
    }
    
    // Validasi jam mulai harus lebih kecil dari jam selesai
    if (editForm.jam_mulai >= editForm.jam_selesai) {
      setError('Jam mulai harus lebih kecil dari jam selesai');
      return;
    }
    
    // Validasi bentrok waktu dengan jadwal lain
    const conflict = jadwal.find(j => 
      j.hari === editForm.hari && 
      j.id !== editId && // Exclude current edit
      (
        (editForm.jam_mulai >= j.jam_mulai && editForm.jam_mulai < j.jam_selesai) ||
        (editForm.jam_selesai > j.jam_mulai && editForm.jam_selesai <= j.jam_selesai) ||
        (editForm.jam_mulai <= j.jam_mulai && editForm.jam_selesai >= j.jam_selesai)
      )
    );
    
    if (conflict) {
      setError(`Jadwal bentrok dengan jadwal lain pada ${conflict.hari} ${conflict.jam_mulai}-${conflict.jam_selesai} (${conflict.mapel})`);
      return;
    }
    
    // Validasi duplikasi jadwal identik
    const duplicate = jadwal.find(j => 
      j.hari === editForm.hari && 
      j.jam_mulai === editForm.jam_mulai && 
      j.jam_selesai === editForm.jam_selesai && 
      j.mapel === editForm.mapel && 
      j.guru === editForm.guru &&
      j.id !== editId // Exclude current edit
    );
    
    if (duplicate) {
      setError('Jadwal dengan data yang sama sudah ada');
      return;
    }
    try {
      const res = await fetch(`http://localhost:4000/api/jadwal/${editId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (res.ok) {
        cancelEdit();
        fetchJadwal();
      } else {
        setError('Gagal update jadwal');
      }
    } catch (error) {
      console.error('Error updating jadwal:', error);
      setError('Gagal update jadwal');
    }
  };

  const getHariColor = (hari: string) => {
    const colors: { [key: string]: string } = {
      'Senin': '#3b82f6',
      'Selasa': '#10b981',
      'Rabu': '#f59e0b',
      'Kamis': '#ef4444',
      'Jumat': '#8b5cf6',
      'Sabtu': '#06b6d4',
      'Minggu': '#84cc16'
    };
    return colors[hari] || '#64748b';
  };

  if (!kelasData) {
    return (
      <div style={{ 
        padding: '32px', 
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
      padding: '32px', 
      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      overflowX: 'hidden',
      background: '#f6f8fa'
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '32px' 
      }}>
        <div>
          <button 
            onClick={() => navigate('/admin/dashboard/jadwal')}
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
            <FaArrowLeft size={14} /> Kembali ke Daftar Kelas
          </button>
          <h1 style={{ 
            fontSize: '32px', 
            fontWeight: '800', 
            color: COLORS.text,
            margin: '0 0 8px 0'
          }}>
            Jadwal Kelas {kelasData.nama}
          </h1>
          <p style={{ 
            fontSize: '16px', 
            color: GRAY_TEXT, 
            margin: '0' 
          }}>
            Tahun Ajaran: {kelasData.tahun_ajaran}
            {kelasData.wali_kelas && ` • Wali Kelas: ${kelasData.wali_kelas}`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={fetchJadwal}
            style={{
              background: VIBRANT_BLUE,
              color: WHITE,
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: SHADOW
            }}
            onMouseOver={e => e.currentTarget.style.background = COLORS.primaryDark}
            onMouseOut={e => e.currentTarget.style.background = VIBRANT_BLUE}
          >
            <FaRedo size={16} /> Refresh
          </button>
        </div>
      </div>

      {/* Info Card */}
      <div style={{ 
        background: VIBRANT_BLUE, 
        color: WHITE, 
        borderRadius: CARD_RADIUS, 
        boxShadow: SHADOW, 
        padding: '24px 32px', 
        marginBottom: '32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div>
          <div style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
            Total Jadwal
          </div>
          <div style={{ fontSize: '32px', fontWeight: '800' }}>
            {jadwal.length} Jadwal
          </div>
        </div>
        <div style={{ fontSize: '48px' }}>📅</div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 400px',
        gap: '32px'
      }}>
        {/* Kiri: Daftar Jadwal */}
        <div style={{
          background: WHITE,
          borderRadius: CARD_RADIUS,
          padding: '32px',
          boxShadow: SHADOW,
          border: '1px solid #e2e8f0'
        }}>
          <h2 style={{ 
            fontSize: '24px', 
            fontWeight: '700', 
            color: COLORS.text,
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <FaClock size={20} color={VIBRANT_BLUE} />
            Daftar Jadwal
          </h2>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '48px', color: GRAY_TEXT }}>
              Loading...
            </div>
          ) : jadwal.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px', color: GRAY_TEXT }}>
              Belum ada jadwal untuk kelas ini
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {jadwal.map((j) => (
                <div key={j.id} style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#f8fafc',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={e => e.currentTarget.style.background = '#f1f5f9'}
                onMouseOut={e => e.currentTarget.style.background = '#f8fafc'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{
                      background: getHariColor(j.hari),
                      color: 'white',
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {j.hari}
                    </span>
                    <div>
                      <div style={{ fontWeight: '700', color: COLORS.text, fontSize: '16px' }}>
                        {j.jam_mulai} - {j.jam_selesai}
                      </div>
                      <div style={{ color: VIBRANT_BLUE, fontSize: '14px', fontWeight: '600', marginBottom: '4px' }}>
                        {j.mapel}
                      </div>
                      <div style={{ color: GRAY_TEXT, fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FaUser size={10} />
                        {j.guru}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => startEdit(j)}
                      style={{
                        background: COLORS.yellow,
                        color: WHITE,
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'background 0.2s'
                      }}
                      onMouseOver={e => e.currentTarget.style.background = COLORS.yellowDark}
                      onMouseOut={e => e.currentTarget.style.background = COLORS.yellow}
                    >
                      <FaEdit size={12} /> Edit
                    </button>
                    <button
                      onClick={() => handleDelete(j.id)}
                      style={{
                        background: COLORS.red,
                        color: WHITE,
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'background 0.2s'
                      }}
                      onMouseOver={e => e.currentTarget.style.background = COLORS.redDark}
                      onMouseOut={e => e.currentTarget.style.background = COLORS.red}
                    >
                      <FaTrash size={12} /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kanan: Form Tambah/Edit */}
        <div style={{
          background: WHITE,
          borderRadius: CARD_RADIUS,
          padding: '32px',
          boxShadow: SHADOW,
          border: '1px solid #e2e8f0',
          height: 'fit-content'
        }}>
          <h3 style={{ 
            fontSize: '20px', 
            fontWeight: '700', 
            color: COLORS.text,
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <FaPlus size={18} color={VIBRANT_BLUE} />
            {editId ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}
          </h3>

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

          {mapelList.length === 0 && (
            <div style={{
              background: '#fef3c7',
              color: '#d97706',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '14px',
              border: '1px solid #fde68a'
            }}>
              ⚠️ Belum ada mata pelajaran di kelas ini. Silakan tambahkan mata pelajaran terlebih dahulu.
            </div>
          )}

          {guruList.length === 0 && (
            <div style={{
              background: '#fef3c7',
              color: '#d97706',
              padding: '12px 16px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '14px',
              border: '1px solid #fde68a'
            }}>
              {kelasData && kelasData.wali_kelas 
                ? `⚠️ Guru "${kelasData.wali_kelas}" (wali kelas) tidak ditemukan di sistem. Silakan periksa data wali kelas atau tambahkan guru terlebih dahulu.`
                : '⚠️ Kelas ini belum memiliki wali kelas. Silakan tentukan wali kelas terlebih dahulu untuk dapat menambah jadwal.'
              }
            </div>
          )}

          <form onSubmit={editId ? handleEditSubmit : handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Hari
                </label>
                <select
                  name="hari"
                  value={editId ? editForm.hari : form.hari}
                  onChange={editId ? handleEditChange : handleChange}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                >
                  {HARI.map(hari => (
                    <option key={hari} value={hari}>{hari}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: COLORS.text,
                    marginBottom: '8px'
                  }}>
                    Jam Mulai
                  </label>
                  <input
                    type="time"
                    name="jam_mulai"
                    value={editId ? editForm.jam_mulai : form.jam_mulai}
                    onChange={editId ? handleEditChange : handleChange}
                    style={{
                      width: '70%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: COLORS.text,
                    marginBottom: '8px'
                  }}>
                    Jam Selesai
                  </label>
                  <input
                    type="time"
                    name="jam_selesai"
                    value={editId ? editForm.jam_selesai : form.jam_selesai}
                    onChange={editId ? handleEditChange : handleChange}
                    style={{
                      width: '70%',
                      padding: '12px 16px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Mata Pelajaran
                </label>
                <select
                  name="mapel"
                  value={editId ? editForm.mapel : form.mapel}
                  onChange={editId ? handleEditChange : handleChange}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                  disabled={mapelList.length === 0}
                >
                  <option value="">Pilih Mata Pelajaran</option>
                  {mapelList.map((mapel) => (
                    <option key={mapel.id} value={mapel.nama}>
                      {mapel.nama}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: COLORS.text,
                  marginBottom: '8px'
                }}>
                  Guru
                </label>
                <select
                  name="guru"
                  value={editId ? editForm.guru : form.guru}
                  onChange={editId ? handleEditChange : handleChange}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'Poppins, Inter, Segoe UI, Arial, sans-serif'
                  }}
                  disabled={guruList.length === 0}
                >
                  <option value="">Pilih Guru</option>
                  {guruList.map((guru) => (
                    <option key={guru.id} value={guru.name}>
                      {guru.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button
                  type="submit"
                  style={{
                    background: (mapelList.length === 0 || guruList.length === 0) ? '#9ca3af' : VIBRANT_BLUE,
                    color: WHITE,
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: (mapelList.length === 0 || guruList.length === 0) ? 'not-allowed' : 'pointer',
                    flex: 1,
                    transition: 'background 0.2s'
                  }}
                  disabled={mapelList.length === 0 || guruList.length === 0}
                  onMouseOver={e => {
                    if (mapelList.length > 0 && guruList.length > 0) {
                      e.currentTarget.style.background = COLORS.primaryDark;
                    }
                  }}
                  onMouseOut={e => {
                    if (mapelList.length > 0 && guruList.length > 0) {
                      e.currentTarget.style.background = VIBRANT_BLUE;
                    }
                  }}
                >
                  {editId ? 'Update Jadwal' : 'Tambah Jadwal'}
                </button>
                {editId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    style={{
                      background: GRAY_TEXT,
                      color: WHITE,
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    onMouseOver={e => e.currentTarget.style.background = '#475569'}
                    onMouseOut={e => e.currentTarget.style.background = GRAY_TEXT}
                  >
                    Batal
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
      <ModalNotifikasi
        isOpen={showConfirmModal}
        title="Konfirmasi Hapus"
        message="Yakin hapus jadwal ini?"
        type="warning"
        onConfirm={confirmDelete}
        onCancel={() => { setShowConfirmModal(false); setDeleteTarget(null); }}
        confirmText="Ya, Hapus"
        cancelText="Batal"
      />
    </div>
  );
};

export default AdminKelasJadwalPage; 