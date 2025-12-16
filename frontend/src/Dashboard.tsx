import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import OrangTuaPanel from './orangtua/OrangTuaPanel';

function Dashboard() {
  const { isAuthenticated, user } = useAuth();
  
  // Jika sudah login, redirect ke dashboard sesuai role
  if (isAuthenticated && user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (user.role === 'guru') {
      return <Navigate to="/guru/dashboard" replace />;
    } else if (user.role === 'siswa') {
      return <Navigate to="/siswa/dashboard" replace />;
    }
  }
  
  // Jika belum login, tampilkan dashboard guest
  return <OrangTuaPanel />;
}

export default Dashboard;
