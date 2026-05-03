import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { ToastProvider } from './components/ui/ToastProvider';
import ProtectedRoutes from './routes/ProtectedRoutes';

import LoginPage from './pages/LoginPage';
import OwnerDashboard from './pages/OwnerDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';

import AnnouncementsPage from './pages/AnnouncementsPage';
import EmployeeUpdatesPage from './pages/EmployeeUpdatesPage';
import PerformancePage from './pages/PerformancePage';
import PerformanceDetailPage from './pages/PerformanceDetailPage';
import AttendanceHistoryPage from './pages/AttendanceHistoryPage';
import AttendanceSitePage from './pages/AttendanceSitePage';
import TasksSitePage from './pages/TasksSitePage';
import SettingsPage from './pages/SettingsPage';

const NotFoundRedirect = () => {
  const { user } = useContext(AuthContext) || {};
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'Owner') return <Navigate to="/owner-dashboard" replace />;
  if (user.role === 'Manager') return <Navigate to="/manager-dashboard" replace />;
  if (user.role === 'Employee') return <Navigate to="/employee-dashboard" replace />;
  return <Navigate to="/login" replace />;
};

const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public Route */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Owner Only Routes */}
            <Route element={<ProtectedRoutes allowedRoles={['Owner']} />}>
              <Route path="/owner-dashboard" element={<OwnerDashboard />} />
            </Route>

            {/* Manager Only Routes */}
            <Route element={<ProtectedRoutes allowedRoles={['Manager']} />}>
              <Route path="/manager-dashboard" element={<ManagerDashboard />} />
            </Route>

            {/* Employee Only Routes */}
            <Route element={<ProtectedRoutes allowedRoles={['Employee']} />}>
              <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
              <Route path="/announcements/feed" element={<EmployeeUpdatesPage />} />
            </Route>

            {/* Owner + Manager: announcements feed (write) */}
            <Route element={<ProtectedRoutes allowedRoles={['Owner', 'Manager']} />}>
              <Route path="/announcements" element={<AnnouncementsPage />} />
              <Route path="/performance" element={<PerformancePage />} />
              <Route path="/performance/:employeeId" element={<PerformanceDetailPage />} />
              <Route path="/tasks/site" element={<TasksSitePage />} />
              <Route path="/attendance/history/:employeeId" element={<AttendanceHistoryPage />} />
              <Route path="/attendance/site" element={<AttendanceSitePage />} />
            </Route>

            {/* All authenticated users */}
            <Route element={<ProtectedRoutes allowedRoles={['Owner', 'Manager', 'Employee']} />}>
              <Route path="/attendance/history" element={<AttendanceHistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<NotFoundRedirect />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
