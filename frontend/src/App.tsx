import React from 'react';
import { HashRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StreamingProvider } from './context/StreamingContext';

// 🔹 Dashboard utama
import Dashboard from './Dashboard';
import Login from './components/Login';

// 🔹 Guru Pages
import GuruPanel from './guru/GuruPanel';
import SiswaPage from './guru/SiswaPage';
import KelasPage from './guru/KelasPage';
import LiveStreamPage from './guru/LiveStreamPage';
import LiveHistory from './guru/LiveHistory';
import JadwalPage from './guru/JadwalPage';
import AbsensiDetailPage from './guru/AbsensiDetailPage';
import LaporanPage from './guru/LaporanPage';
import PengaturanPage from './guru/PengaturanPage';
import MapelDetailPage from './guru/MapelDetailPage';
import KelasJadwalPage from './guru/KelasJadwalPage';
import GuruRecording from './guru/GuruRecording';
import EditProfilePage from './guru/EditProfilePage';
import SubmissionListForGuru from './guru/SubmissionListForGuru';
import GuruSubmissionDetail from './guru/GuruSubmissionDetail';
// 🔥 Assignment Pages (baru)
import GuruAssignmentList from './guru/AssignmentList';
import AssignmentDetail from './guru/AssignmentDetail';
// 🔥 Assignment Question Pages
import AssignmentQuestionForm from './guru/AssignmentQuestionForm';
import QuestionListView from './guru/QuestionListView';

// 🔹 Siswa Pages
import SiswaDashboard from './siswa/SiswaDashboard';
import SiswaMapelPage from './siswa/SiswaMapelPage';
import SiswaJadwalPage from './siswa/SiswaJadwalPage';
import SiswaProfilePage from './siswa/SiswaProfilePage';
import SiswaEditProfilePage from './siswa/EditProfilePage';
import SiswaRecordingPage from './siswa/SiswaRecordingPage';
import SiswaSubmissionDetail from "./siswa/SiswaSubmissionDetail";


// 🔥 Assignment siswa
import SiswaAssignmentList from './siswa/AssignmentList';
import SiswaAssignmentDetail from './siswa/AssignmentDetail';
// 🔹 Admin & Orang Tua
import AdminPanel from './admin/AdminPanel';
import OrangTuaPanel from './orangtua/OrangTuaPanel';
import OrangTuaLivePage from './orangtua/OrangTuaLivePage';
import SiswaScoreDetail from './siswa/SiswaScoreDetail';

// Debug helper
function LocationTracker() {
  const location = useLocation();
  console.log('📍 Current location:', location.pathname);
  return null;
}

function App() {
  console.log('App component rendering...');

  return (
    <AuthProvider>
      <StreamingProvider>
        <Router>
          <LocationTracker />

          <Routes>
            {/* 🏠 Default Dashboard */}
            <Route path="/" element={<Dashboard />} />

            {/* ====================== */}
            {/* LOGIN ROUTE */}
            {/* ====================== */}
            <Route path="/login" element={<Login />} />

            {/* ====================== */}
            {/* GURU ROUTES */}
            {/* ====================== */}
            <Route path="/guru" element={<Dashboard />} />
            <Route path="/guru/dashboard" element={<GuruPanel />} />
            <Route path="/guru/siswa" element={<SiswaPage />} />
            <Route path="/guru/kelas" element={<KelasPage />} />
            <Route path="/guru/live-stream" element={<LiveStreamPage />} />
            <Route path="/guru/live-history" element={<LiveHistory />} />
            <Route path="/guru/jadwal" element={<JadwalPage />} />
            <Route path="/guru/absensi/:kelasId/:jadwalId?" element={<AbsensiDetailPage />} />
            <Route path="/guru/laporan" element={<LaporanPage />} />
            <Route path="/guru/pengaturan" element={<PengaturanPage />} />
            <Route path="/guru/mapel/:id" element={<MapelDetailPage />} />
            <Route path="/jadwal/kelas/:kelas" element={<KelasJadwalPage />} />
            <Route path="/guru/recording" element={<GuruRecording />} />
            <Route path="/guru/edit-profile" element={<EditProfilePage />} />
            <Route path="/guru/assignments/:id/questions" element={<QuestionListView />} />
            <Route path="/guru/assignments/:assignmentId/submissions" element={<SubmissionListForGuru />} />
<Route path="/guru/submission/:submissionId/detail" element={<GuruSubmissionDetail />} />




            {/* 🔥 Tugas/Kuis/Ujian Guru */}
            <Route path="/guru/assignments" element={<GuruAssignmentList />} />
            <Route path="/guru/assignments/:id" element={<AssignmentDetail />} />

            {/* ====================== */}
            {/* SISWA ROUTES */}
            {/* ====================== */}
            <Route path="/siswa" element={<Dashboard />} />
            <Route path="/siswa/login" element={<Dashboard />} />
            <Route path="/siswa/dashboard" element={<SiswaDashboard />} />
            <Route path="/siswa/mapel" element={<SiswaMapelPage />} />
            <Route path="/siswa/jadwal" element={<SiswaJadwalPage />} />
            <Route path="/siswa/profile" element={<SiswaProfilePage />} />
            <Route path="/siswa/edit-profile" element={<SiswaEditProfilePage />} />
            <Route path="/siswa/recording/:kelas/:mapel" element={<SiswaRecordingPage />} />
            <Route path="/siswa/assignments/score/:id" element={<SiswaScoreDetail />} />


            {/* 🔥 Tugas/Kuis/Ujian Siswa */}
            <Route path="/siswa/assignments" element={<SiswaAssignmentList />} />
            <Route path="/siswa/assignments/detail/:id" element={<SiswaAssignmentDetail />} />
            <Route path="/siswa/submission/:submissionId" element={<SiswaSubmissionDetail />} />



            {/* ====================== */}
            {/* ADMIN ROUTES */}
            {/* ====================== */}
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/dashboard/*" element={<AdminPanel />} />

            {/* ====================== */}
            {/* ORANG TUA ROUTES */}
            {/* ====================== */}
            <Route path="/orangtua" element={<OrangTuaPanel />} />
            <Route path="/orangtua/live/:id" element={<OrangTuaLivePage />} />

            {/* ====================== */}
            {/* FALLBACK */}
            {/* ====================== */}
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </Router>
      </StreamingProvider>
    </AuthProvider>
  );
}

export default App;
