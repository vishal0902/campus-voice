import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { StudentProtectedRoute } from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import VerifyPage from './pages/VerifyPage.jsx';
import SubmitComplaintPage from './pages/SubmitComplaintPage.jsx';
import TrackComplaintPage from './pages/TrackComplaintPage.jsx';
import PublicBoardPage from './pages/PublicBoardPage.jsx';
import ComplaintDetailPage from './pages/ComplaintDetailPage.jsx';

export default function App() {
  return (
    <Layout>
      <Routes>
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

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
