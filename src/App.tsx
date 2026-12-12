import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PatientLayout } from './layouts/PatientLayout';
import { StaffLayout } from './layouts/StaffLayout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { NotFound } from './pages/NotFound';
import { PatientDashboard } from './pages/patient/Dashboard';
import { AIAssistant } from './pages/patient/AIAssistant';
import { FindDoctors } from './pages/patient/FindDoctors';
import { Appointments } from './pages/patient/Appointments';
import { Profile } from './pages/patient/Profile';
import { StaffDashboard } from './pages/staff/Dashboard';
import { StaffAppointments } from './pages/staff/StaffAppointments';
import { StaffNotifications } from './pages/staff/Notifications';
import { StaffEscalations } from './pages/staff/Escalations';
import { StaffProfile } from './pages/staff/StaffProfile';

const ProtectedRoute = ({ children, role }: { children: React.ReactNode; role?: 'patient' | 'staff' }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (role && user?.role !== role) {
    return <Navigate to={user?.role === 'staff' ? '/staff/dashboard' : '/patient/dashboard'} replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to={user?.role === 'staff' ? '/staff/dashboard' : '/patient/dashboard'} /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={user?.role === 'staff' ? '/staff/dashboard' : '/patient/dashboard'} /> : <Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/patient/*" element={
        <ProtectedRoute role="patient">
          <PatientLayout>
            <Routes>
              <Route path="dashboard" element={<PatientDashboard />} />
              <Route path="ai-assistant" element={<AIAssistant />} />
              <Route path="find-doctors" element={<FindDoctors />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="profile" element={<Profile />} />
            </Routes>
          </PatientLayout>
        </ProtectedRoute>
      } />

      <Route path="/staff/*" element={
        <ProtectedRoute role="staff">
          <StaffLayout>
            <Routes>
              <Route path="dashboard" element={<StaffDashboard />} />
              <Route path="appointments" element={<StaffAppointments />} />
              <Route path="notifications" element={<StaffNotifications />} />
              <Route path="escalations" element={<StaffEscalations />} />
              <Route path="profile" element={<StaffProfile />} />
            </Routes>
          </StaffLayout>
        </ProtectedRoute>
      } />

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
