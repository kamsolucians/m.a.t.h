import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { RequestList } from './pages/RequestList';
import { NewRequest } from './pages/NewRequest';
import { RequestDetail } from './pages/RequestDetail';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { Profile } from './pages/Profile';
import { UserManagement } from './pages/admin/UserManagement';
import { Settings } from './pages/admin/Settings';
import { TechnicianDashboard } from './pages/technician/TechnicianDashboard';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { useAuthStore } from './store/useAuthStore';
import { useRequestStore } from './store/useRequestStore';
import { useSettingsStore } from './store/useSettingsStore';
import './i18n/config';

function App() {
  const { checkAuth, isAuthenticated } = useAuthStore();
  const { fetchRequests, fetchTechnicians } = useRequestStore();
  const { theme } = useSettingsStore();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRequests();
      fetchTechnicians();
    }
  }, [isAuthenticated, fetchRequests, fetchTechnicians]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<RequestList />} />
          <Route path="new-request" element={<NewRequest />} />
          <Route path="requests/:id" element={<RequestDetail />} />
          <Route path="profile" element={<Profile />} />
          <Route path="technician" element={<TechnicianDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/users" element={<UserManagement />} />
          <Route path="admin/settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
