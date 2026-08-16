import { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Users, GraduationCap, UserCog, School, 
  Calendar, ClipboardCheck, DollarSign, Wallet, FileText,
  ClipboardList, BookOpen, Library, Bus, FileBadge,
  Bell, Upload, Activity, BarChart3, UserCircle, LogOut,
  Award, TrendingUp, Plane, Menu, X, FileSpreadsheet
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const adminMenu = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/admissions', label: 'Admissions', icon: FileBadge },
    { path: '/admin/students', label: 'Students', icon: GraduationCap },
    { path: '/admin/teachers', label: 'Teachers', icon: UserCog },
    { path: '/admin/parents', label: 'Parents', icon: Users },
    { path: '/admin/classes', label: 'Classes', icon: School },
    { path: '/admin/promotion', label: 'Promotion', icon: TrendingUp },
    { path: '/admin/certificates', label: 'Certificates', icon: Award },
    { path: '/admin/timetable', label: 'Timetable', icon: Calendar },
    { path: '/admin/attendance', label: 'Attendance', icon: ClipboardCheck },
    { path: '/admin/fees', label: 'Fees', icon: DollarSign },
    { path: '/admin/fee-defaulters', label: 'Fee Defaulters', icon: AlertTriangle },
    { path: '/admin/salaries', label: 'Salaries', icon: Wallet },
    { path: '/admin/exams', label: 'Exams', icon: FileText },
    { path: '/admin/assignments', label: 'Assignments', icon: ClipboardList },
    { path: '/admin/materials', label: 'Materials', icon: BookOpen },
    { path: '/admin/calendar', label: 'Academic Calendar', icon: Calendar },
    { path: '/admin/library', label: 'Library', icon: Library },
    { path: '/admin/transport', label: 'Transport', icon: Bus },
    { path: '/admin/leaves', label: 'Leaves', icon: Plane },
    { path: '/admin/notices', label: 'Notices', icon: Bell },
    { path: '/admin/bulk-import', label: 'Bulk Import', icon: Upload },
    { path: '/admin/live-activity', label: 'Live Activity', icon: Activity },
    { path: '/admin/activity-logs', label: 'Activity Logs', icon: FileSpreadsheet },
    { path: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { path: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  const teacherMenu = [
    { path: '/teacher/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/teacher/timetable', label: 'My Timetable', icon: Calendar },
    { path: '/teacher/attendance', label: 'Mark Attendance', icon: ClipboardCheck },
    { path: '/teacher/view-attendance', label: 'View Attendance', icon: BarChart3 },
    { path: '/teacher/marks', label: 'Upload Marks', icon: FileText },
    { path: '/teacher/assignments', label: 'Assignments', icon: ClipboardList },
    { path: '/teacher/materials', label: 'Materials', icon: BookOpen },
    { path: '/teacher/salary', label: 'My Salary', icon: Wallet },
    { path: '/teacher/leave', label: 'Apply Leave', icon: Plane },
    { path: '/teacher/notices', label: 'Notices', icon: Bell },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  const studentMenu = [
    { path: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/student/attendance', label: 'Attendance', icon: ClipboardCheck },
    { path: '/student/marks', label: 'Report Card', icon: FileText },
    { path: '/student/fees', label: 'Fees', icon: DollarSign },
    { path: '/student/schedule', label: 'Timetable', icon: Calendar },
    { path: '/student/assignments', label: 'Assignments', icon: ClipboardList },
    { path: '/student/materials', label: 'Materials', icon: BookOpen },
    { path: '/student/library', label: 'Library', icon: Library },
    { path: '/student/notices', label: 'Notices', icon: Bell },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  const parentMenu = [
    { path: '/parent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/parent/children', label: 'My Children', icon: Users },
    { path: '/parent/fees', label: 'Pay Fees', icon: DollarSign },
    { path: '/parent/notices', label: 'Notices', icon: Bell },
    { path: '/calendar', label: 'Calendar', icon: Calendar },
    { path: '/profile', label: 'My Profile', icon: UserCircle },
  ];

  const getMenu = () => {
    if (['admin', 'superadmin'].includes(user?.role)) return adminMenu;
    if (user?.role === 'teacher') return teacherMenu;
    if (user?.role === 'student') return studentMenu;
    if (user?.role === 'parent') return parentMenu;
    return [];
  };

  const menu = getMenu();

  return (
    <>
      {/* Mobile Hamburger */}
      <button 
        onClick={() => setIsOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 bg-slate-900 text-white p-2.5 rounded-lg shadow-lg hover:bg-slate-800 transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-40"
        />
      )}

      {/* Sidebar - Premium Dark Theme */}
      <aside 
        className={`w-64 h-screen fixed left-0 top-0 flex flex-col z-50 transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`} 
        style={{
          background: 'linear-gradient(180deg, #0f1629 0%, #050817 100%)',
          borderRight: '1px solid rgba(255, 255, 255, 0.05)',
          boxShadow: '4px 0 24px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Logo Header */}
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <School className="w-5 h-5 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-base font-bold text-white tracking-tight">SchoolERP</h1>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Premium Edition</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="lg:hidden text-white hover:text-slate-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-3 border-t border-white/5">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all duration-200 text-sm font-medium group"
          >
            <LogOut className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;