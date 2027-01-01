import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { InventoryProvider } from './context/InventoryContext';
import MainLayout from './components/layout/MainLayout';
import ToastContainer from './components/ui/ToastContainer';

import LoginPage from './pages/LoginPage';
import ForbiddenPage from './pages/ForbiddenPage';
import DashboardPage from './pages/DashboardPage';
import DataBarangPage from './pages/master/DataBarangPage';
import DataKategoriPage from './pages/master/DataKategoriPage';
import DataSupplierPage from './pages/master/DataSupplierPage';
import BarangMasukPage from './pages/transactions/BarangMasukPage';
import BarangKeluarPage from './pages/transactions/BarangKeluarPage';
import MonitoringStokPage from './pages/monitoring/MonitoringStokPage';
import KartuStokPage from './pages/monitoring/KartuStokPage';
import LaporanPage from './pages/reports/LaporanPage';
import ManajemenPenggunaPage from './pages/users/ManajemenPenggunaPage';

function ProtectedRoute({ children, allowedRoles }) {
  const { currentUser } = useAuth();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <MainLayout>
        <ForbiddenPage />
      </MainLayout>
    );
  }
  return <MainLayout>{children}</MainLayout>;
}

function PublicLoginRoute() {
  const { currentUser } = useAuth();
  if (currentUser) {
    return <Navigate to="/dashboard" replace />;
  }
  return <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <InventoryProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<PublicLoginRoute />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas', 'Pimpinan']}>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/master/barang"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas']}>
                  <DataBarangPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/master/kategori"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas']}>
                  <DataKategoriPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/master/supplier"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas']}>
                  <DataSupplierPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/barang-masuk"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas']}>
                  <BarangMasukPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/barang-keluar"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas']}>
                  <BarangKeluarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/monitoring-stok"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas', 'Pimpinan']}>
                  <MonitoringStokPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/kartu-stok"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas', 'Pimpinan']}>
                  <KartuStokPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/laporan"
              element={
                <ProtectedRoute allowedRoles={['Admin', 'Petugas', 'Pimpinan']}>
                  <LaporanPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pengguna"
              element={
                <ProtectedRoute allowedRoles={['Admin']}>
                  <ManajemenPenggunaPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </InventoryProvider>
    </AuthProvider>
  );
}
