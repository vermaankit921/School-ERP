import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import QuickActions from './QuickActions';
import AdminShell from './AdminShell';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const location = useLocation();
  const { user } = useAuth();
  if (['admin', 'superadmin'].includes(user?.role)) {
    return <AdminShell>{children}</AdminShell>;
  }

  return (
    <div className="flex min-h-screen bg-theme-bg text-theme transition-colors duration-200">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 md:p-6 pt-20 lg:pt-6 relative z-10">
        <div className="max-w-7xl mx-auto" key={location.pathname}>
          {children}
        </div>
      </main>
      <QuickActions />
    </div>
  );
};

export default Layout;
