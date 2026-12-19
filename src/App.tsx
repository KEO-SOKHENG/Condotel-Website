import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { AdminStudioPage } from './pages/admin/AdminStudioPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminPropertiesPage } from './pages/admin/AdminPropertiesPage';
import { AdminContentPage } from './pages/admin/AdminContentPage';
import { AdminInboxPage } from './pages/admin/AdminInboxPage';
import { AdminSecurityPage } from './pages/admin/AdminSecurityPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Condotel Website */}
        <Route path="/" element={<HomePage />} />

        {/* Condotel CMS Admin Auth */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route path="/admin/studio" element={<AdminStudioPage />} />

        {/* Protected Condotel CMS Studio */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/studio" replace />} />
          <Route path="properties" element={<AdminPropertiesPage />} />
          <Route path="content" element={<AdminContentPage />} />
          <Route path="inbox" element={<AdminInboxPage />} />
          <Route path="security" element={<AdminSecurityPage />} />
          <Route path="*" element={<Navigate to="/admin/properties" replace />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
