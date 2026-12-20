import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { StudentProtectedRoute, AdminProtectedRoute } from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import VerifyPage from './pages/VerifyPage.jsx';
import SubmitComplaintPage from './pages/SubmitComplaintPage.jsx';
import TrackComplaintPage from './pages/TrackComplaintPage.jsx';
import PublicBoardPage from './pages/PublicBoardPage.jsx';
import ComplaintDetailPage from './pages/ComplaintDetailPage.jsx';
import AdminLoginPage from './pages/admin/AdminLoginPage.jsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.jsx';
import AdminComplaintsPage from './pages/admin/AdminComplaintsPage.jsx';
import AdminComplaintDetailPage from './pages/admin/AdminComplaintDetailPage.jsx';

export default function App() {
  return (
    <Layout>
      <Routes>
        {/* Public & student routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/verify" element={<VerifyPage />} />
        <Route
          path="/submit"
          element={
            <StudentProtectedRoute>
              <SubmitComplaintPage />
            </StudentProtectedRoute>
          }
        />
        <Route path="/track" element={<TrackComplaintPage />} />
        <Route path="/board" element={<PublicBoardPage />} />
        <Route path="/board/:id" element={<ComplaintDetailPage />} />

        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboardPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <AdminProtectedRoute>
              <AdminComplaintsPage />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints/:id"
          element={
            <AdminProtectedRoute>
              <AdminComplaintDetailPage />
            </AdminProtectedRoute>
          }
        />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
