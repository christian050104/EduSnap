import React, { useEffect, useState } from "react";
import GuruSidebar from "./GuruSidebar";
import {
  PlusCircle,
  Trash2,
  Eye,
  Filter,
  Search,
  Calendar,
  BookOpen,
  Users,
  FileText,
  Upload,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { fetchJSON } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import ProfileTopBar from "../components/ProfileTopBar";
import useModalNotifikasi from "../hooks/useModalNotifikasi";

const COLORS = {
  primary: "#2563EB",
  white: "#ffffff",
  grayText: "#64748b",
  border: "#e5e7eb",
  bg: "#f9fafb",
  shadow: "0 4px 24px rgba(37,99,235,0.08)",
  success: "#16a34a",
  warning: "#eab308",
  danger: "#dc2626",
  purple: "#9333ea",
};

export default function AssignmentList() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [assignments, setAssignments] = useState<any[]>([]);
  const [kelasList, setKelasList] = useState<any[]>([]);
  const [mapelList, setMapelList] = useState<any[]>([]);

  const [selectedKelasId, setSelectedKelasId] = useState("");
  const [selectedMapel, setSelectedMapel] = useState("");

  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedKelasNama, setSelectedKelasNama] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "uraian",
    category: "tugas",
    dueDate: "",
    fileAttachment: null as File | null,
  });
  const { showModal, modalElement } = useModalNotifikasi();

  // ======================
  // 🔹 Fetch kelas & mapel
  // ======================
  const fetchKelas = async () => {
    try {
      if (!user?.name) return;
      const res = await fetch(
        `http://localhost:4000/api/kelas/wali/${encodeURIComponent(user.name)}`
      );
      if (res.ok) {
        const data = await res.json();
        setKelasList(data);
      }
    } catch (err) {
      console.error("❌ Gagal mengambil kelas guru:", err);
    }
  };

  const fetchMapel = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/mapel");
      if (res.ok) {
        const data = await res.json();
        setMapelList(data);
      }
    } catch (err) {
      console.error("❌ Gagal mengambil mapel:", err);
    }
  };

  const loadAssignments = async () => {
    setLoading(true);
    try {
      const res = await fetchJSON(
        `/guru/assignments?guru=${encodeURIComponent(user?.name || "")}`
      );
      if (res.success) setAssignments(res.data);
      else setAssignments([]);
    } catch (err) {
      console.error("❌ Gagal load course:", err);
      setAssignments([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user?.name) {
      fetchKelas();
      fetchMapel();
      loadAssignments();
    }
  }, [user]);

  useEffect(() => {
    if (selectedKelasId && kelasList.length > 0) {
      const kelasData = kelasList.find((k) => k.id === parseInt(selectedKelasId));
      setSelectedKelasNama(kelasData?.nama || "");
    }
  }, [selectedKelasId, kelasList]);

  const handleKelasChange = (id: string) => {
    setSelectedKelasId(id);
    setSelectedMapel("");
    const kelas = kelasList.find((k) => k.id.toString() === id);
    setSelectedKelasNama(kelas?.nama || "");
  };

  const getMapelByKelas = (kelasId: string) =>
    mapelList.filter((m) => m.kelasId?.toString() === kelasId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedKelasId || !selectedMapel) {
      showModal({
        title: "Peringatan",
        message: "Pilih kelas dan mata pelajaran terlebih dahulu!",
        type: "warning",
      });
      return;
    }

    const form = new FormData();
    form.append("title", formData.title);
    form.append("description", formData.description || "");
    form.append("type", formData.type);
    form.append("category", formData.category);
    form.append("mapel", selectedMapel);
    form.append("kelasId", selectedKelasId);
    form.append("guru", user?.name || "Guru Default");
    form.append("dueDate", formData.dueDate || "");
    if (formData.fileAttachment) {
      form.append("file", formData.fileAttachment);
    }

    try {
      const res = await fetch("http://localhost:4000/api/guru/assignments", {
        method: "POST",
        body: form,
      });

      const data = await res.json();

      if (data.success) {
        showModal({
          title: "Berhasil",
          message: data.message || "✅ Course berhasil ditambahkan!",
          type: "success",
        });
        setShowForm(false);

        setFormData({
          title: "",
          description: "",
          type: "uraian",
          category: "tugas",
          dueDate: "",
          fileAttachment: null,
        });
        setSelectedKelasId("");
        setSelectedMapel("");
        loadAssignments();

        navigate(`/guru/assignments/${data.data.id}`);
      } else {
        showModal({
          title: "Terjadi Kesalahan",
          message: data.message || "❌ Gagal menambahkan tugas!",
          type: "error",
        });
      }
    } catch (err) {
      console.error("❌ Error submit:", err);
      showModal({
        title: "Terjadi Kesalahan",
        message: "Terjadi kesalahan saat menyimpan tugas!",
        type: "error",
      });
    }
  };

  const handleDelete = (id: number) => {
    showModal({
      title: "Konfirmasi",
      message: "Yakin ingin menghapus tugas ini?",
      type: "warning",
      confirmText: "Hapus",
      cancelText: "Batal",
      onConfirm: async () => {
        const res = await fetchJSON(`/guru/assignments/${id}`, { method: "DELETE" });
        if (res.success) {
          showModal({
            title: "Berhasil",
            message: "✅ Tugas berhasil dihapus!",
            type: "success",
          });
        }
        loadAssignments();
      },
    });
  };

  // Filter berdasarkan kategori dan search
  const filteredAssignments = assignments.filter((a) => {
    const matchCategory = filterCategory ? a.category === filterCategory : true;
    const matchSearch = searchTerm
      ? a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.mapel?.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    return matchCategory && matchSearch;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredAssignments.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedAssignments = filteredAssignments.slice(startIndex, endIndex);

  // Reset to page 1 when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCategory]);

  // Category badge color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case "tugas":
        return { bg: "#dbeafe", color: COLORS.primary };
      case "kuis":
        return { bg: "#fef3c7", color: COLORS.warning };
      case "uts":
        return { bg: "#fce7f3", color: COLORS.purple };
      case "uas":
        return { bg: "#fee2e2", color: COLORS.danger };
      default:
        return { bg: "#f3f4f6", color: COLORS.grayText };
    }
  };

  // Statistics
  const totalTugas = assignments.filter((a) => a.category === "tugas").length;
  const totalKuis = assignments.filter((a) => a.category === "kuis").length;
  const totalUTS = assignments.filter((a) => a.category === "uts").length;
  const totalUAS = assignments.filter((a) => a.category === "uas").length;

  return (
    <>
      {modalElement}
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          background: COLORS.bg,
          fontFamily: "Poppins, Inter, Segoe UI, Arial, sans-serif",
          overflowX: "hidden",
        }}
      >
      <GuruSidebar />

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          marginLeft: "var(--guru-sidebar-width, 280px)",
          transition: "margin-left 0.3s ease",
          maxWidth: "calc(100vw - var(--guru-sidebar-width, 280px))",
          minHeight: "100vh",
          overflowX: "hidden",
          boxSizing: "border-box",
          position: "relative"
        }}
      >
        <div style={{
          position: 'fixed',
          top: 0,
          left: 'var(--guru-sidebar-width, 280px)',
          right: 0,
          width: 'calc(100vw - var(--guru-sidebar-width, 280px))',
          zIndex: 999,
          transition: 'left 0.3s ease, width 0.3s ease'
        }}>
          <ProfileTopBar settingsPath="/guru/pengaturan" />
        </div>

        <main
          style={{
            flex: 1,
            padding: "32px",
            overflowY: "auto",
            overflowX: "hidden",
            width: "100%",
            maxWidth: "100%",
            boxSizing: "border-box",
            marginTop: "80px"
          }}
        >
          {/* HEADER */}
          <div style={{ 
            marginBottom: 32
          }}>
            <h1
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: COLORS.primary,
                marginBottom: 8,
                letterSpacing: "-0.5px",
              }}
            >
              📘 Manajemen Course
            </h1>
            <p style={{ color: COLORS.grayText, fontSize: 15, margin: 0 }}>
              Kelola semua tugas, kuis, dan ujian untuk siswa Anda
            </p>
          </div>

          {/* STATISTICS CARDS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 20,
              marginBottom: 32,
            }}
          >
            {[
              {
                label: "Total Tugas",
                value: totalTugas,
                icon: FileText,
                bg: "#dbeafe",
                color: COLORS.primary,
              },
              {
                label: "Total Kuis",
                value: totalKuis,
                icon: BookOpen,
                bg: "#fef3c7",
                color: COLORS.warning,
              },
              {
                label: "Total UTS",
                value: totalUTS,
                icon: Calendar,
                bg: "#fce7f3",
                color: COLORS.purple,
              },
              {
                label: "Total UAS",
                value: totalUAS,
                icon: Calendar,
                bg: "#fee2e2",
                color: COLORS.danger,
              },
            ].map((stat, idx) => (
              <div
                key={idx}
                style={{
                  background: COLORS.white,
                  borderRadius: 16,
                  padding: 24,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  border: `1px solid ${COLORS.border}`,
                  transition: "all 0.3s ease",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-6px)";
                  e.currentTarget.style.boxShadow = "0 12px 24px rgba(0,0,0,0.12)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.06)";
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div
                    style={{
                      background: stat.bg,
                      padding: 14,
                      borderRadius: 12,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <stat.icon size={28} color={stat.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        fontSize: 13,
                        color: COLORS.grayText,
                        margin: 0,
                        marginBottom: 4,
                        fontWeight: 500,
                      }}
                    >
                      {stat.label}
                    </p>
                    <p
                      style={{
                        fontSize: 32,
                        fontWeight: 700,
                        color: stat.color,
                        margin: 0,
                        lineHeight: 1,
                      }}
                    >
                      {stat.value}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* FILTERS & SEARCH */}
          <div
            style={{
              background: COLORS.white,
              borderRadius: 16,
              padding: 24,
              marginBottom: 24,
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              border: `1px solid ${COLORS.border}`,
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 16,
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", gap: 12, flex: 1, flexWrap: "wrap" }}>
                {/* Search */}
                <div style={{ position: "relative", flex: "1 1 280px", maxWidth: 400 }}>
                  <Search
                    size={18}
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: COLORS.grayText,
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Cari tugas atau mapel..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 44px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      fontSize: 14,
                      transition: "all 0.2s ease",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Filter Category */}
                <div style={{ position: "relative", flex: "0 1 220px" }}>
                  <Filter
                    size={18}
                    style={{
                      position: "absolute",
                      left: 14,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: COLORS.grayText,
                      pointerEvents: "none",
                    }}
                  />
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "12px 14px 12px 44px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      fontSize: 14,
                      cursor: "pointer",
                      outline: "none",
                      background: COLORS.white,
                      transition: "all 0.2s ease",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = COLORS.border;
                    }}
                  >
                    <option value="">Semua Kategori</option>
                    <option value="tugas">Tugas</option>
                    <option value="kuis">Kuis</option>
                    <option value="uts">UTS</option>
                    <option value="uas">UAS</option>
                  </select>
                </div>
              </div>

              {/* Add Button */}
              <button
                onClick={() => setShowForm(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: COLORS.primary,
                  color: COLORS.white,
                  border: "none",
                  borderRadius: 10,
                  padding: "12px 24px",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(37, 99, 235, 0.3)",
                  transition: "all 0.25s ease",
                  outline: "none",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 8px 20px rgba(37, 99, 235, 0.4)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 14px rgba(37, 99, 235, 0.3)";
                }}
              >
                <PlusCircle size={20} />
                <span>Tambah Baru</span>
              </button>
            </div>
          </div>

          {/* TABLE */}
          {loading ? (
            <div
              style={{
                background: COLORS.white,
                borderRadius: 16,
                padding: 80,
                textAlign: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  width: 50,
                  height: 50,
                  border: `4px solid ${COLORS.border}`,
                  borderTop: `4px solid ${COLORS.primary}`,
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                  margin: "0 auto 20px",
                }}
              />
              <p style={{ color: COLORS.grayText, fontSize: 16, margin: 0 }}>
                Memuat data...
              </p>
              <style>
                {`
                  @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                  }
                `}
              </style>
            </div>
          ) : filteredAssignments.length === 0 ? (
            <div
              style={{
                background: COLORS.white,
                borderRadius: 16,
                padding: 80,
                textAlign: "center",
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
              }}
            >
              <div style={{ fontSize: 64, marginBottom: 20 }}>📭</div>
              <p
                style={{
                  color: "#1e293b",
                  fontSize: 20,
                  fontWeight: 700,
                  margin: 0,
                  marginBottom: 8,
                }}
              >
                Tidak ada data ditemukan
              </p>
              <p style={{ color: COLORS.grayText, fontSize: 14, margin: 0 }}>
                Klik tombol "Tambah Baru" untuk membuat course pertama
              </p>
            </div>
          ) : (
            <div
              style={{
                background: COLORS.white,
                borderRadius: 16,
                boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                overflow: "hidden",
                border: `1px solid ${COLORS.border}`,
              }}
            >
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr
                      style={{
                        background: `linear-gradient(135deg, ${COLORS.primary} 0%, #1e40af 100%)`,
                        color: COLORS.white,
                      }}
                    >
                      {["Judul", "Kategori", "Mata Pelajaran", "Kelas", "Batas Waktu", "Aksi"].map(
                        (header, idx) => (
                          <th
                            key={idx}
                            style={{
                              padding: "16px 20px",
                              textAlign: idx === 5 ? "center" : "left",
                              fontWeight: 600,
                              fontSize: 14,
                              letterSpacing: "0.5px",
                              textTransform: "uppercase",
                            }}
                          >
                            {header}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedAssignments.map((a, index) => {
                      const categoryStyle = getCategoryColor(a.category);
                      return (
                        <tr
                          key={a.id}
                          style={{
                            borderBottom: `1px solid ${COLORS.border}`,
                            transition: "all 0.2s ease",
                            background: index % 2 === 0 ? COLORS.white : "#fafbfc",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "#f1f5f9";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background =
                              index % 2 === 0 ? COLORS.white : "#fafbfc";
                          }}
                        >
                          <td
                            style={{
                              padding: "16px 20px",
                              fontWeight: 600,
                              color: "#1e293b",
                              fontSize: 14,
                            }}
                          >
                            {a.title}
                          </td>
                          <td style={{ padding: "16px 20px" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "6px 14px",
                                borderRadius: 20,
                                fontSize: 12,
                                fontWeight: 700,
                                background: categoryStyle.bg,
                                color: categoryStyle.color,
                                textTransform: "uppercase",
                                letterSpacing: "0.5px",
                              }}
                            >
                              {a.category}
                            </span>
                          </td>
                          <td
                            style={{
                              padding: "16px 20px",
                              color: COLORS.grayText,
                              fontSize: 14,
                            }}
                          >
                            {a.mapel}
                          </td>
                          <td
                            style={{
                              padding: "16px 20px",
                              color: COLORS.grayText,
                              fontSize: 14,
                            }}
                          >
                            {a.kelasId}
                          </td>
                          <td
                            style={{
                              padding: "16px 20px",
                              color: COLORS.grayText,
                              fontSize: 14,
                            }}
                          >
                            {a.dueDate
                              ? new Date(a.dueDate).toLocaleDateString("id-ID", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "-"}
                          </td>
                          <td style={{ padding: "16px 20px", textAlign: "center" }}>
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "center",
                                gap: 8,
                              }}
                            >
                              <button
                                onClick={() => navigate(`/guru/assignments/${a.id}`)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: COLORS.primary,
                                  cursor: "pointer",
                                  padding: 8,
                                  borderRadius: 8,
                                  transition: "all 0.2s ease",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = "#eff6ff";
                                  e.currentTarget.style.transform = "scale(1.1)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = "none";
                                  e.currentTarget.style.transform = "scale(1)";
                                }}
                                title="Lihat Detail"
                              >
                                <Eye size={18} />
                              </button>
                              <button
                                onClick={() => handleDelete(a.id)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  color: COLORS.danger,
                                  cursor: "pointer",
                                  padding: 8,
                                  borderRadius: 8,
                                  transition: "all 0.2s ease",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background = "#fef2f2";
                                  e.currentTarget.style.transform = "scale(1.1)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = "none";
                                  e.currentTarget.style.transform = "scale(1)";
                                }}
                                title="Hapus"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              {filteredAssignments.length > 0 && totalPages > 1 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 12,
                    padding: "24px 20px",
                    borderTop: `1px solid ${COLORS.border}`,
                    flexWrap: "wrap",
                  }}
                >
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    style={{
                      padding: "12px 20px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      background: currentPage === 1 ? "#f3f4f6" : COLORS.white,
                      color: currentPage === 1 ? COLORS.grayText : "#1e293b",
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: currentPage === 1 ? "not-allowed" : "pointer",
                      transition: "all 0.2s ease",
                      outline: "none",
                      opacity: currentPage === 1 ? 0.5 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== 1) {
                        e.currentTarget.style.background = "#eff6ff";
                        e.currentTarget.style.borderColor = COLORS.primary;
                        e.currentTarget.style.color = COLORS.primary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== 1) {
                        e.currentTarget.style.background = COLORS.white;
                        e.currentTarget.style.borderColor = COLORS.border;
                        e.currentTarget.style.color = "#1e293b";
                      }
                    }}
                  >
                    Sebelumnya
                  </button>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      flexWrap: "wrap",
                      justifyContent: "center",
                    }}
                  >
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                      if (
                        page === 1 ||
                        page === totalPages ||
                        (page >= currentPage - 1 && page <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => setCurrentPage(page)}
                            style={{
                              minWidth: 40,
                              height: 40,
                              borderRadius: 10,
                              border: `2px solid ${
                                currentPage === page ? COLORS.primary : COLORS.border
                              }`,
                              background:
                                currentPage === page
                                  ? `linear-gradient(135deg, ${COLORS.primary} 0%, #1e40af 100%)`
                                  : COLORS.white,
                              color: currentPage === page ? COLORS.white : "#1e293b",
                              fontWeight: currentPage === page ? 700 : 600,
                              fontSize: 14,
                              cursor: "pointer",
                              transition: "all 0.2s ease",
                              outline: "none",
                              boxShadow:
                                currentPage === page
                                  ? "0 4px 12px rgba(37, 99, 235, 0.3)"
                                  : "none",
                            }}
                            onMouseEnter={(e) => {
                              if (currentPage !== page) {
                                e.currentTarget.style.background = "#eff6ff";
                                e.currentTarget.style.borderColor = COLORS.primary;
                                e.currentTarget.style.color = COLORS.primary;
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (currentPage !== page) {
                                e.currentTarget.style.background = COLORS.white;
                                e.currentTarget.style.borderColor = COLORS.border;
                                e.currentTarget.style.color = "#1e293b";
                              }
                            }}
                          >
                            {page}
                          </button>
                        );
                      } else if (
                        page === currentPage - 2 ||
                        page === currentPage + 2
                      ) {
                        return (
                          <span
                            key={page}
                            style={{
                              color: COLORS.grayText,
                              fontSize: 14,
                              padding: "0 4px",
                            }}
                          >
                            ...
                          </span>
                        );
                      }
                      return null;
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    style={{
                      padding: "12px 20px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      background: currentPage === totalPages ? "#f3f4f6" : COLORS.white,
                      color: currentPage === totalPages ? COLORS.grayText : "#1e293b",
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                      transition: "all 0.2s ease",
                      outline: "none",
                      opacity: currentPage === totalPages ? 0.5 : 1,
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== totalPages) {
                        e.currentTarget.style.background = "#eff6ff";
                        e.currentTarget.style.borderColor = COLORS.primary;
                        e.currentTarget.style.color = COLORS.primary;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== totalPages) {
                        e.currentTarget.style.background = COLORS.white;
                        e.currentTarget.style.borderColor = COLORS.border;
                        e.currentTarget.style.color = "#1e293b";
                      }
                    }}
                  >
                    Selanjutnya
                  </button>

                  <div
                    style={{
                      padding: "10px 16px",
                      background: "#eff6ff",
                      borderRadius: 10,
                      fontSize: 13,
                      fontWeight: 600,
                      color: COLORS.primary,
                    }}
                  >
                    Halaman {currentPage} dari {totalPages}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* FORM POPUP */}
          {showForm && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 999,
                padding: 20,
                backdropFilter: "blur(8px)",
              }}
              onClick={() => setShowForm(false)}
            >
              <form
                onSubmit={handleSubmit}
                onClick={(e) => e.stopPropagation()}
                style={{
                  background: COLORS.white,
                  borderRadius: 20,
                  padding: 36,
                  width: "100%",
                  maxWidth: 600,
                  maxHeight: "90vh",
                  overflowY: "auto",
                  boxShadow: "0 25px 70px rgba(0,0,0,0.4)",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 28,
                    paddingBottom: 20,
                    borderBottom: `2px solid ${COLORS.border}`,
                  }}
                >
                  <h2
                    style={{
                      fontSize: 24,
                      fontWeight: 700,
                      color: COLORS.primary,
                      margin: 0,
                    }}
                  >
                    📝 Tambah Tugas / Kuis / Ujian
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    style={{
                      background: "#f1f5f9",
                      border: "none",
                      color: COLORS.grayText,
                      cursor: "pointer",
                      padding: 8,
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#e2e8f0";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "#f1f5f9";
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Judul */}
                <div style={{ marginBottom: 20 }}>
                  <label
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: 10,
                      color: "#1e293b",
                      fontSize: 14,
                    }}
                  >
                    Judul <span style={{ color: COLORS.danger }}>*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                    placeholder="Masukkan judul course..."
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      fontSize: 14,
                      transition: "all 0.2s ease",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Deskripsi */}
                <div style={{ marginBottom: 20 }}>
                  <label
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: 10,
                      color: "#1e293b",
                      fontSize: 14,
                    }}
                  >
                    Deskripsi
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Tuliskan deskripsi course..."
                    rows={4}
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      fontSize: 14,
                      resize: "vertical",
                      fontFamily: "inherit",
                      transition: "all 0.2s ease",
                      outline: "none",
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.1)";
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  />
                </div>

                {/* Kategori & Tipe - Grid 2 kolom */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 16,
                    marginBottom: 20,
                  }}
                >
                  {/* Kategori */}
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: 10,
                        color: "#1e293b",
                        fontSize: 14,
                      }}
                    >
                      Kategori <span style={{ color: COLORS.danger }}>*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: 10,
                        border: `2px solid ${COLORS.border}`,
                        fontSize: 14,
                        cursor: "pointer",
                        outline: "none",
                        background: COLORS.white,
                      }}
                    >
                      <option value="tugas">Tugas</option>
                      <option value="kuis">Kuis</option>
                      <option value="uts">UTS</option>
                      <option value="uas">UAS</option>
                    </select>
                  </div>

                  {/* Tipe Soal */}
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: 10,
                        color: "#1e293b",
                        fontSize: 14,
                      }}
                    >
                      Tipe Soal <span style={{ color: COLORS.danger }}>*</span>
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: 10,
                        border: `2px solid ${COLORS.border}`,
                        fontSize: 14,
                        cursor: "pointer",
                        outline: "none",
                        background: COLORS.white,
                      }}
                    >
                      <option value="uraian">Uraian</option>
                      <option value="pilihan_ganda">Pilihan Ganda</option>
                    </select>
                  </div>
                </div>

                {/* Pilih Kelas */}
                <div style={{ marginBottom: 20 }}>
                  <label
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: 10,
                      color: "#1e293b",
                      fontSize: 14,
                    }}
                  >
                    Kelas <span style={{ color: COLORS.danger }}>*</span>
                  </label>
                  <select
                    value={selectedKelasId}
                    onChange={(e) => handleKelasChange(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      fontSize: 14,
                      cursor: "pointer",
                      outline: "none",
                      background: COLORS.white,
                    }}
                  >
                    <option value="">Pilih kelas</option>
                    {kelasList.map((k) => (
                      <option key={k.id} value={k.id.toString()}>
                        {k.nama}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pilih Mapel */}
                {selectedKelasId && (
                  <div style={{ marginBottom: 20 }}>
                    <label
                      style={{
                        display: "block",
                        fontWeight: 600,
                        marginBottom: 10,
                        color: "#1e293b",
                        fontSize: 14,
                      }}
                    >
                      Mata Pelajaran <span style={{ color: COLORS.danger }}>*</span>
                    </label>
                    <select
                      value={selectedMapel}
                      onChange={(e) => setSelectedMapel(e.target.value)}
                      required
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        borderRadius: 10,
                        border: `2px solid ${COLORS.border}`,
                        fontSize: 14,
                        cursor: "pointer",
                        outline: "none",
                        background: COLORS.white,
                      }}
                    >
                      <option value="">Pilih Mata Pelajaran</option>
                      {getMapelByKelas(selectedKelasId).map((m) => (
                        <option key={m.id} value={m.nama}>
                          {m.nama}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Batas Waktu */}
                <div style={{ marginBottom: 20 }}>
                  <label
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: 10,
                      color: "#1e293b",
                      fontSize: 14,
                    }}
                  >
                    Batas Waktu <span style={{ color: COLORS.danger }}>*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    required
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                </div>

                {/* Lampiran */}
                <div style={{ marginBottom: 28 }}>
                  <label
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: 10,
                      color: "#1e293b",
                      fontSize: 14,
                    }}
                  >
                    Lampiran File (opsional)
                  </label>
                  <div
                    style={{
                      position: "relative",
                      border: `2px dashed ${COLORS.border}`,
                      borderRadius: 12,
                      padding: "28px 20px",
                      textAlign: "center",
                      background: "#f8fafc",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = COLORS.primary;
                      e.currentTarget.style.background = "#eff6ff";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.background = "#f8fafc";
                    }}
                  >
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          fileAttachment: e.target.files?.[0] || null,
                        })
                      }
                      style={{
                        position: "absolute",
                        inset: 0,
                        opacity: 0,
                        cursor: "pointer",
                      }}
                    />
                    <Upload
                      size={36}
                      color={COLORS.grayText}
                      style={{ marginBottom: 12 }}
                    />
                    <p
                      style={{
                        margin: "0 0 6px 0",
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#1e293b",
                      }}
                    >
                      {formData.fileAttachment
                        ? formData.fileAttachment.name
                        : "Klik untuk upload file"}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 12,
                        color: COLORS.grayText,
                      }}
                    >
                      PDF, DOC, DOCX, JPG, PNG (Max 10MB)
                    </p>
                  </div>
                </div>

                {/* Tombol */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 12,
                    paddingTop: 20,
                    borderTop: `2px solid ${COLORS.border}`,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    style={{
                      padding: "12px 28px",
                      borderRadius: 10,
                      border: `2px solid ${COLORS.border}`,
                      background: COLORS.white,
                      color: COLORS.grayText,
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "#f1f5f9";
                      e.currentTarget.style.borderColor = COLORS.grayText;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = COLORS.white;
                      e.currentTarget.style.borderColor = COLORS.border;
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: "12px 28px",
                      borderRadius: 10,
                      background: COLORS.primary,
                      color: COLORS.white,
                      border: "none",
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: "pointer",
                      boxShadow: "0 4px 14px rgba(37, 99, 235, 0.3)",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 8px 24px rgba(37, 99, 235, 0.4)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 4px 14px rgba(37, 99, 235, 0.3)";
                    }}
                  >
                    Simpan Course
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
    </>
  );
}