import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/auth/Login';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import ManagerDashboard from './pages/dashboard/ManagerDashboard';
import HRDashboard from './pages/dashboard/HRDashboard';
import EmployeeDashboard from './pages/dashboard/EmployeeDashboard';
import EmployeeList from './pages/employees/EmployeeList';
import AttendanceTracker from './pages/attendance/AttendanceTracker';
import PayrollDashboard from './pages/payroll/PayrollDashboard';
import PerformanceReport from './pages/performance/PerformanceReport';
import LeaveApplication from './pages/leave/LeaveApplication';
import JobPostings from './pages/recruitment/JobPostings';
import AIScreening from './pages/recruitment/AIScreening';
import LeaveApprovals from './pages/leave/LeaveApprovals';
import ProfileSettings from './pages/settings/ProfileSettings';
import { useAuth } from './context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const DashboardRouter = () => {
  const { user } = useAuth();
  
  if (user?.role === 'admin') return <AdminDashboard />;
  if (user?.role === 'senior_manager') return <ManagerDashboard />;
  if (user?.role === 'hr_recruiter') return <HRDashboard />;
  if (user?.role === 'employee') return <EmployeeDashboard />;
  
  return <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <NotificationProvider>
            <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid rgba(255,255,255,0.1)' } }} />
            <Routes>
              <Route path="/login" element={<Login />} />
              
              <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<DashboardRouter />} />
                <Route path="dashboard" element={<DashboardRouter />} />
                <Route path="employees" element={<EmployeeList />} />
                <Route path="attendance" element={<AttendanceTracker />} />
                <Route path="payroll" element={<PayrollDashboard />} />
                <Route path="performance" element={<PerformanceReport />} />
                <Route path="leave" element={<LeaveApplication />} />
                <Route path="leave/approvals" element={<LeaveApprovals />} />
                <Route path="recruitment" element={<JobPostings />} />
                <Route path="recruitment/screening" element={<AIScreening />} />
                <Route path="settings/profile" element={<ProfileSettings />} />
              </Route>
            </Routes>
          </NotificationProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
