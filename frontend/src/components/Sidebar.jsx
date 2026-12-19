import { useState, useEffect } from 'react';

import { AlertTriangle } from 'lucide-react';

import {
  NavLink,
  useLocation,
} from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  UserCog,
  School,
  Calendar,
  ClipboardCheck,
  DollarSign,
  Wallet,
  FileText,
  ClipboardList,
  BookOpen,
  Library,
  Bus,
  FileBadge,
  Bell,
  Upload,
  Activity,
  BarChart3,
  UserCircle,
  LogOut,
  Award,
  TrendingUp,
  Plane,
  Menu,
  X,
  FileSpreadsheet,
} from 'lucide-react';


const Sidebar = () => {
  const { user, logout } = useAuth();

  const [isOpen, setIsOpen] = useState(false);

  const location = useLocation();


  /*
  |--------------------------------------------------------------------------
  | Close mobile sidebar after navigation
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);


  /*
  |--------------------------------------------------------------------------
  | ADMIN MENU
  |--------------------------------------------------------------------------
  */

  const adminMenu = [
    {
      path: '/admin/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      path: '/admin/admissions',
      label: 'Admissions',
      icon: FileBadge,
    },
    {
      path: '/admin/students',
      label: 'Students',
      icon: GraduationCap,
    },
    {
      path: '/admin/teachers',
      label: 'Teachers',
      icon: UserCog,
    },
    {
      path: '/admin/parents',
      label: 'Parents',
      icon: Users,
    },
    {
      path: '/admin/classes',
      label: 'Classes',
      icon: School,
    },
    {
      path: '/admin/promotion',
      label: 'Promotion',
      icon: TrendingUp,
    },
    {
      path: '/admin/certificates',
      label: 'Certificates',
      icon: Award,
    },
    {
      path: '/admin/timetable',
      label: 'Timetable',
      icon: Calendar,
    },
    {
      path: '/admin/attendance',
      label: 'Attendance',
      icon: ClipboardCheck,
    },
    {
      path: '/admin/fees',
      label: 'Fees',
      icon: DollarSign,
    },
    {
      path: '/admin/fee-defaulters',
      label: 'Fee Defaulters',
      icon: AlertTriangle,
    },
    {
      path: '/admin/salaries',
      label: 'Salaries',
      icon: Wallet,
    },
    {
      path: '/admin/exams',
      label: 'Exams',
      icon: FileText,
    },
    {
      path: '/admin/assignments',
      label: 'Assignments',
      icon: ClipboardList,
    },
    {
      path: '/admin/materials',
      label: 'Materials',
      icon: BookOpen,
    },
    {
      path: '/admin/calendar',
      label: 'Academic Calendar',
      icon: Calendar,
    },
    {
      path: '/admin/library',
      label: 'Library',
      icon: Library,
    },
    {
      path: '/admin/transport',
      label: 'Transport',
      icon: Bus,
    },
    {
      path: '/admin/leaves',
      label: 'Leaves',
      icon: Plane,
    },
    {
      path: '/admin/notices',
      label: 'Notices',
      icon: Bell,
    },
    {
      path: '/admin/bulk-import',
      label: 'Bulk Import',
      icon: Upload,
    },
    {
      path: '/admin/live-activity',
      label: 'Live Activity',
      icon: Activity,
    },
    {
      path: '/admin/activity-logs',
      label: 'Activity Logs',
      icon: FileSpreadsheet,
    },
    {
      path: '/admin/reports',
      label: 'Reports',
      icon: BarChart3,
    },
    {
      path: '/profile',
      label: 'My Profile',
      icon: UserCircle,
    },
  ];


  /*
  |--------------------------------------------------------------------------
  | TEACHER MENU
  |--------------------------------------------------------------------------
  */

  const teacherMenu = [
    {
      path: '/teacher/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      path: '/teacher/timetable',
      label: 'My Timetable',
      icon: Calendar,
    },
    {
      path: '/teacher/attendance',
      label: 'Mark Attendance',
      icon: ClipboardCheck,
    },
    {
      path: '/teacher/view-attendance',
      label: 'View Attendance',
      icon: BarChart3,
    },
    {
      path: '/teacher/marks',
      label: 'Upload Marks',
      icon: FileText,
    },
    {
      path: '/teacher/assignments',
      label: 'Assignments',
      icon: ClipboardList,
    },
    {
      path: '/teacher/materials',
      label: 'Materials',
      icon: BookOpen,
    },
    {
      path: '/teacher/salary',
      label: 'My Salary',
      icon: Wallet,
    },
    {
      path: '/teacher/leave',
      label: 'Apply Leave',
      icon: Plane,
    },
    {
      path: '/teacher/notices',
      label: 'Notices',
      icon: Bell,
    },
    {
      path: '/calendar',
      label: 'Calendar',
      icon: Calendar,
    },
    {
      path: '/profile',
      label: 'My Profile',
      icon: UserCircle,
    },
  ];


  /*
  |--------------------------------------------------------------------------
  | STUDENT MENU
  |--------------------------------------------------------------------------
  */

  const studentMenu = [
    {
      path: '/student/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      path: '/student/attendance',
      label: 'Attendance',
      icon: ClipboardCheck,
    },
    {
      path: '/student/marks',
      label: 'Report Card',
      icon: FileText,
    },
    {
      path: '/student/fees',
      label: 'Fees',
      icon: DollarSign,
    },
    {
      path: '/student/schedule',
      label: 'Timetable',
      icon: Calendar,
    },
    {
      path: '/student/assignments',
      label: 'Assignments',
      icon: ClipboardList,
    },
    {
      path: '/student/materials',
      label: 'Materials',
      icon: BookOpen,
    },
    {
      path: '/student/library',
      label: 'Library',
      icon: Library,
    },
    {
      path: '/student/notices',
      label: 'Notices',
      icon: Bell,
    },
    {
      path: '/calendar',
      label: 'Calendar',
      icon: Calendar,
    },
    {
      path: '/profile',
      label: 'My Profile',
      icon: UserCircle,
    },
  ];


  /*
  |--------------------------------------------------------------------------
  | PARENT MENU
  |--------------------------------------------------------------------------
  */

  const parentMenu = [
    {
      path: '/parent/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      path: '/parent/children',
      label: 'My Children',
      icon: Users,
    },
    {
      path: '/parent/fees',
      label: 'Pay Fees',
      icon: DollarSign,
    },
    {
      path: '/parent/notices',
      label: 'Notices',
      icon: Bell,
    },
    {
      path: '/calendar',
      label: 'Calendar',
      icon: Calendar,
    },
    {
      path: '/profile',
      label: 'My Profile',
      icon: UserCircle,
    },
  ];


  /*
  |--------------------------------------------------------------------------
  | Get Menu
  |--------------------------------------------------------------------------
  */

  const getMenu = () => {
    if (['admin', 'superadmin'].includes(user?.role)) {
      return adminMenu;
    }

    if (user?.role === 'teacher') {
      return teacherMenu;
    }

    if (user?.role === 'student') {
      return studentMenu;
    }

    if (user?.role === 'parent') {
      return parentMenu;
    }

    return [];
  };


  const menu = getMenu();


  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <>
      {/* ================================================================
          MOBILE MENU BUTTON
      ================================================================= */}

      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="
          lg:hidden
          fixed
          top-4
          left-4
          z-40

          bg-theme-surface
          text-theme

          p-2.5
          rounded-lg

          border border-theme-border

          shadow-sm

          transition-colors
        "
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>


      {/* ================================================================
          MOBILE OVERLAY
      ================================================================= */}

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="
            lg:hidden
            fixed
            inset-0

            bg-black/30
            dark:bg-black/60

            backdrop-blur-sm

            z-40
          "
        />
      )}


      {/* ================================================================
          SIDEBAR
      ================================================================= */}

      <aside
        className={`
          w-64
          h-screen
          fixed
          left-0
          top-0

          flex
          flex-col

          z-50

          bg-theme-sidebar
          border-r border-theme-border

          transition-all
          duration-300

          ${
            isOpen
              ? 'translate-x-0'
              : '-translate-x-full lg:translate-x-0'
          }
        `}
      >

        {/* ============================================================
            HEADER / LOGO
        ============================================================= */}

        <div
          className="
            px-5
            py-5

            border-b
            border-theme-border
          "
        >
          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              {/* Logo Icon */}
              <div
                className="
                  w-9
                  h-9
                  rounded-lg

                  bg-theme-surface-secondary
                  border border-theme-border

                  flex
                  items-center
                  justify-center
                "
              >
                <School
                  className="w-4 h-4 text-theme-secondary"
                  strokeWidth={2}
                />
              </div>


              {/* Logo Text */}
              <div>
                <h1
                  className="
                    text-sm
                    font-semibold
                    text-theme
                    tracking-tight
                  "
                >
                  SchoolERP
                </h1>

                <p
                  className="
                    text-[10px]
                    text-theme-muted
                    font-medium
                    tracking-wide
                  "
                >
                  Enterprise
                </p>
              </div>

            </div>


            {/* Mobile Close */}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="
                lg:hidden
                text-theme-muted
                hover:text-theme
                transition-colors
              "
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>

          </div>
        </div>


        {/* ============================================================
            NAVIGATION
        ============================================================= */}

        <nav
          className="
            flex-1

            px-3
            py-3

            space-y-0.5

            overflow-y-auto
          "
        >

          {menu.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
  key={item.path}
  to={item.path}
  className={({ isActive }) => `
    group
    relative
    flex
    items-center
    gap-3
    px-3
    py-2.5
    rounded-lg
    text-sm
    transition-all
    duration-200

    ${
      isActive
        ? `
          bg-indigo-50
          dark:bg-indigo-500/[0.12]

          text-indigo-700
          dark:text-indigo-300

          font-semibold

          shadow-sm
        `
        : `
          text-theme-secondary

          hover:text-theme

          hover:bg-zinc-100
          dark:hover:bg-white/[0.045]
        `
    }
  `}
>
  {({ isActive }) => (
    <>
      {/* Active indicator */}
      <span
        className={`
          absolute
          left-0
          top-1/2
          -translate-y-1/2

          w-0.5
          rounded-r-full

          transition-all
          duration-200

          ${
            isActive
              ? `
                h-6
                bg-indigo-600
                dark:bg-indigo-400
              `
              : `
                h-0
                bg-transparent
              `
          }
        `}
      />

      {/* Icon */}
      <Icon
        className={`
          w-4
          h-4
          flex-shrink-0
          transition-colors
          duration-200

          ${
            isActive
              ? `
                text-indigo-600
                dark:text-indigo-400
              `
              : `
                text-theme-muted
                group-hover:text-theme-secondary
              `
          }
        `}
        strokeWidth={isActive ? 2.2 : 2}
      />

      {/* Label */}
      <span className="truncate">
        {item.label}
      </span>
    </>
  )}
</NavLink>
            );
          })}

        </nav>


        {/* ============================================================
            FOOTER / LOGOUT
        ============================================================= */}

        <div
          className="
            p-3
            border-t
            border-theme-border
          "
        >
          <button
            type="button"
            onClick={logout}
            className="
              w-full

              flex
              items-center
              gap-3

              px-3
              py-2

              rounded-lg

              text-sm
              text-theme-secondary

              hover:text-red-600
              dark:hover:text-red-400

              hover:bg-red-50
              dark:hover:bg-red-500/5

              transition-colors
            "
          >
            <LogOut
              className="w-4 h-4"
              strokeWidth={2}
            />

            <span>
              Logout
            </span>
          </button>
        </div>

      </aside>
    </>
  );
};

export default Sidebar;