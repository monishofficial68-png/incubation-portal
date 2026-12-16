import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

// Landing & Student Screens
import LandingPage from './pages/LandingPage';
import StudentLogin from './pages/student/StudentLogin';
import StudentDashboard from './pages/student/StudentDashboard';
import DailyReportForm from './pages/student/DailyReportForm';
import SubmissionSuccess from './pages/student/SubmissionSuccess';
import MyReports from './pages/student/MyReports';

// Admin Screens
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeamManagement from './pages/admin/TeamManagement';
import StudentManagement from './pages/admin/StudentManagement';
import AllDailyReports from './pages/admin/AllDailyReports';
import ReportDetails from './pages/admin/ReportDetails';
import AnalyticsReports from './pages/admin/AnalyticsReports';
import ExportReports from './pages/admin/ExportReports';
import QrCodeManagement from './pages/admin/QrCodeManagement';
import AdminSettings from './pages/admin/AdminSettings';

const ProtectedAdmin = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  return token ? children : <Navigate to="/admin/login" replace />;
};

const ProtectedStudent = ({ children }) => {
  const token = localStorage.getItem('studentToken');
  return token ? children : <Navigate to="/student/login" replace />;
};

const AdminLoginWrapper = () => {
  const navigate = useNavigate();
  return <AdminLogin onLoginSuccess={() => navigate('/admin/dashboard')} />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Screen 01: Public Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Screens 02-06: Student Portal Routes */}
        <Route path="/student/login" element={<StudentLogin />} />
        <Route
          path="/student/dashboard"
          element={
            <ProtectedStudent>
              <StudentDashboard />
            </ProtectedStudent>
          }
        />
        <Route
          path="/student/submit-report"
          element={
            <ProtectedStudent>
              <DailyReportForm />
            </ProtectedStudent>
          }
        />
        <Route
          path="/student/success"
          element={
            <ProtectedStudent>
              <SubmissionSuccess />
            </ProtectedStudent>
          }
        />
        <Route
          path="/student/my-reports"
          element={
            <ProtectedStudent>
              <MyReports />
            </ProtectedStudent>
          }
        />

        {/* Screens 07-16: Admin Portal Routes */}
        <Route path="/admin/login" element={<AdminLoginWrapper />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedAdmin>
              <AdminDashboard />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/teams"
          element={
            <ProtectedAdmin>
              <TeamManagement />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/students"
          element={
            <ProtectedAdmin>
              <StudentManagement />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedAdmin>
              <AllDailyReports />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/reports/:id"
          element={
            <ProtectedAdmin>
              <ReportDetails />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedAdmin>
              <AnalyticsReports />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/export"
          element={
            <ProtectedAdmin>
              <ExportReports />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/qr"
          element={
            <ProtectedAdmin>
              <QrCodeManagement />
            </ProtectedAdmin>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedAdmin>
              <AdminSettings />
            </ProtectedAdmin>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
