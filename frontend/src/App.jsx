import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthState';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import CursorGlow from './components/effects/CursorGlow';

// Public Pages
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdmissionForm from './pages/AdmissionForm';
import CheckAdmissionStatus from './pages/CheckAdmissionStatus';
import AdminLogin from './pages/AdminLogin'; // <-- Add this

// Common Pages
import Profile from './pages/Profile';
import Notices from './pages/Notices';
import Leave from './pages/Leave';
import Calendar from './pages/Calendar';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import Students from './pages/admin/Students';
import Teachers from './pages/admin/Teachers';
import Parents from './pages/admin/Parents';
import Classes from './pages/admin/Classes';
import Attendance from './pages/admin/Attendance';
import Fees from './pages/admin/Fees';
import Salaries from './pages/admin/Salaries';
import Exams from './pages/admin/Exams';
import Timetable from './pages/admin/Timetable';
import Assignments from './pages/admin/Assignments';
import Library from './pages/admin/Library';
import Transport from './pages/admin/Transport';
import AllLeaves from './pages/admin/AllLeaves';
import Reports from './pages/admin/Reports';
import StudyMaterials from './pages/admin/StudyMaterials';
import LiveActivity from './pages/admin/LiveActivity';
import BulkImport from './pages/admin/BulkImport';
import ActivityLogs from './pages/admin/ActivityLogs';
import Admissions from './pages/admin/Admissions';
import Promotion from './pages/admin/Promotion';
import Certificates from './pages/admin/Certificates';
import AcademicCalendar from './pages/admin/AcademicCalendar';
import FeeDefaulters from './pages/admin/FeeDefaulters';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import MarkAttendance from './pages/teacher/MarkAttendance';
import ViewAttendance from './pages/teacher/ViewAttendance';
import UploadMarks from './pages/teacher/UploadMarks';
import TeacherAssignments from './pages/teacher/Assignments';
import MySalary from './pages/teacher/MySalary';
import TeacherTimetable from './pages/teacher/MyTimetable';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyAttendance from './pages/student/MyAttendance';
import MyMarks from './pages/student/MyMarks';
import MyFees from './pages/student/MyFees';
import MyTimetable from './pages/student/MyTimetable';
import MyAssignments from './pages/student/MyAssignments';
import MyBooks from './pages/student/MyBooks';
import MyMaterials from './pages/student/MyMaterials';

// Parent Pages
import ParentDashboard from './pages/parent/ParentDashboard';
import MyChildren from './pages/parent/MyChildren';
import ChildDetail from './pages/parent/ChildDetail';
import PayFees from './pages/parent/PayFees';

const RoleBasedRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-purple-500/20"></div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-purple-500 animate-spin"></div>
          </div>
          <p className="text-slate-400 text-sm font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  const dashboards = {
    superadmin: '/admin/dashboard',
    admin: '/admin/dashboard',
    teacher: '/teacher/dashboard',
    student: '/student/dashboard',
    parent: '/parent/dashboard',
  };

  return <Navigate to={dashboards[user.role] || '/login'} replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <CursorGlow color="rgba(139, 92, 246, 0.08)" />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#1e293b',
                  color: '#f1f5f9',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '12px',
                },
                success: {
                  iconTheme: { primary: '#10b981', secondary: '#fff' },
                },
                error: {
                  iconTheme: { primary: '#ef4444', secondary: '#fff' },
                },
              }}
            />
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/admin/login" element={<AdminLogin />} />   {/* <-- Admin Gateway */}
              <Route path="/admin-login" element={<AdminLogin />} />   {/* <-- Direct Alias */}
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/admission" element={<AdmissionForm />} />
              <Route path="/check-admission-status" element={<CheckAdmissionStatus />} />
              <Route path="/" element={<RoleBasedRedirect />} />

              {/* Common Routes */}
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/calendar" element={<ProtectedRoute><Calendar /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
              <Route path="/admin/teachers" element={<ProtectedRoute><Teachers /></ProtectedRoute>} />
              <Route path="/admin/parents" element={<ProtectedRoute><Parents /></ProtectedRoute>} />
              <Route path="/admin/classes" element={<ProtectedRoute><Classes /></ProtectedRoute>} />
              <Route path="/admin/timetable" element={<ProtectedRoute><Timetable /></ProtectedRoute>} />
              <Route path="/admin/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
              <Route path="/admin/fees" element={<ProtectedRoute><Fees /></ProtectedRoute>} />
              <Route path="/admin/salaries" element={<ProtectedRoute><Salaries /></ProtectedRoute>} />
              <Route path="/admin/exams" element={<ProtectedRoute><Exams /></ProtectedRoute>} />
              <Route path="/admin/assignments" element={<ProtectedRoute><Assignments /></ProtectedRoute>} />
              <Route path="/admin/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
              <Route path="/admin/transport" element={<ProtectedRoute><Transport /></ProtectedRoute>} />
              <Route path="/admin/leaves" element={<ProtectedRoute><AllLeaves /></ProtectedRoute>} />
              <Route path="/admin/notices" element={<ProtectedRoute><Notices /></ProtectedRoute>} />
              <Route path="/admin/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
              <Route path="/admin/materials" element={<ProtectedRoute><StudyMaterials /></ProtectedRoute>} />
              <Route path="/admin/live-activity" element={<ProtectedRoute><LiveActivity /></ProtectedRoute>} />
              <Route path="/admin/bulk-import" element={<ProtectedRoute><BulkImport /></ProtectedRoute>} />
              <Route path="/admin/activity-logs" element={<ProtectedRoute><ActivityLogs /></ProtectedRoute>} />
              <Route path="/admin/admissions" element={<ProtectedRoute><Admissions /></ProtectedRoute>} />
              <Route path="/admin/promotion" element={<ProtectedRoute><Promotion /></ProtectedRoute>} />
              <Route path="/admin/certificates" element={<ProtectedRoute><Certificates /></ProtectedRoute>} />
              <Route path="/admin/calendar" element={<ProtectedRoute><AcademicCalendar /></ProtectedRoute>} />
              <Route path="/admin/fee-defaulters" element={<ProtectedRoute><FeeDefaulters /></ProtectedRoute>} />

              {/* Teacher Routes */}
              <Route path="/teacher/dashboard" element={<ProtectedRoute><TeacherDashboard /></ProtectedRoute>} />
              <Route path="/teacher/attendance" element={<ProtectedRoute><MarkAttendance /></ProtectedRoute>} />
              <Route path="/teacher/view-attendance" element={<ProtectedRoute><ViewAttendance /></ProtectedRoute>} />
              <Route path="/teacher/marks" element={<ProtectedRoute><UploadMarks /></ProtectedRoute>} />
              <Route path="/teacher/assignments" element={<ProtectedRoute><TeacherAssignments /></ProtectedRoute>} />
              <Route path="/teacher/materials" element={<ProtectedRoute><StudyMaterials /></ProtectedRoute>} />
              <Route path="/teacher/salary" element={<ProtectedRoute><MySalary /></ProtectedRoute>} />
              <Route path="/teacher/leave" element={<ProtectedRoute><Leave /></ProtectedRoute>} />
              <Route path="/teacher/notices" element={<ProtectedRoute><Notices /></ProtectedRoute>} />
              <Route path="/teacher/timetable" element={<ProtectedRoute><TeacherTimetable /></ProtectedRoute>} />

              {/* Student Routes */}
              <Route path="/student/dashboard" element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>} />
              <Route path="/student/attendance" element={<ProtectedRoute><MyAttendance /></ProtectedRoute>} />
              <Route path="/student/marks" element={<ProtectedRoute><MyMarks /></ProtectedRoute>} />
              <Route path="/student/fees" element={<ProtectedRoute><MyFees /></ProtectedRoute>} />
              <Route path="/student/schedule" element={<ProtectedRoute><MyTimetable /></ProtectedRoute>} />
              <Route path="/student/assignments" element={<ProtectedRoute><MyAssignments /></ProtectedRoute>} />
              <Route path="/student/library" element={<ProtectedRoute><MyBooks /></ProtectedRoute>} />
              <Route path="/student/materials" element={<ProtectedRoute><MyMaterials /></ProtectedRoute>} />
              <Route path="/student/notices" element={<ProtectedRoute><Notices /></ProtectedRoute>} />

              {/* Parent Routes */}
              <Route path="/parent/dashboard" element={<ProtectedRoute><ParentDashboard /></ProtectedRoute>} />
              <Route path="/parent/children" element={<ProtectedRoute><MyChildren /></ProtectedRoute>} />
              <Route path="/parent/child/:childId" element={<ProtectedRoute><ChildDetail /></ProtectedRoute>} />
              <Route path="/parent/fees" element={<ProtectedRoute><PayFees /></ProtectedRoute>} />
              <Route path="/parent/notices" element={<ProtectedRoute><Notices /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<RoleBasedRedirect />} />
            </Routes>
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;