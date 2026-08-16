import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import QuickActions from './QuickActions';

const Layout = ({ children }) => {
  const location = useLocation();
  
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="fixed top-0 left-1/2 w-96 h-96 bg-purple-600/5 rounded-full filter blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-96 h-96 bg-indigo-600/5 rounded-full filter blur-3xl pointer-events-none"></div>
      
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 md:p-6 pt-20 lg:pt-6 relative z-10">
        <div className="max-w-7xl mx-auto" key={location.pathname}>
          <div className="page-transition">
            {children}
          </div>
        </div>
      </main>
      <QuickActions />
    </div>
  );
};

export default Layout;