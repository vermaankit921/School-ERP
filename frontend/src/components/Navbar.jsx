import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import { Moon, Sun, Bell, Search } from 'lucide-react';
import GlobalSearch from './GlobalSearch';
import NotificationBell from './NotificationBell';

const Navbar = ({ title, subtitle }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme() || { theme: 'light', toggleTheme: () => {} };
  const socketContext = useSocket();
  const isConnected = socketContext?.isConnected || false;
  const onlineUsers = socketContext?.onlineUsers || [];
  const isAdmin = ['admin', 'superadmin'].includes(user?.role);
  const BACKEND_URL = 'http://localhost:5000';

  return (
    <header className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 px-6 py-5 mb-6">
      {/* Gradient background */}
      <div className="absolute top-0 right-0 w-96 h-32 bg-gradient-to-l from-indigo-600/10 to-transparent"></div>
      
      <div className="relative flex items-center justify-between gap-4">
        {/* Title Section */}
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-bold text-white truncate flex items-center gap-2">
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm text-slate-400 mt-1 truncate">{subtitle}</p>
          )}
        </div>
        
        {/* Right Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {isAdmin && <GlobalSearch />}
          
          {/* Live Status */}
          {isAdmin && (
            <div className="hidden md:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
              <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`}></span>
              <span className="text-xs font-semibold text-emerald-400">
                {onlineUsers.length} Online
              </span>
            </div>
          )}
          
          <NotificationBell />
          
          {/* Theme Toggle */}
          <button 
            onClick={toggleTheme}
            className="p-2.5 hover:bg-slate-800 rounded-xl transition-all duration-200 border border-transparent hover:border-slate-700">
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-slate-400" strokeWidth={2} />
            ) : (
              <Sun className="w-4 h-4 text-yellow-400" strokeWidth={2} />
            )}
          </button>

          {/* User Profile */}
          <div className="hidden md:flex items-center gap-3 pl-3 ml-1 border-l border-slate-700">
            <div className="text-right">
              <p className="text-sm font-bold text-white">{user?.name}</p>
              <p className="text-xs text-slate-500 capitalize font-medium">{user?.role}</p>
            </div>
            {user?.profileImage ? (
              <img 
                src={user.profileImage.includes('cloudinary') ? user.profileImage : `${BACKEND_URL}${user.profileImage}`}
                alt={user.name}
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-purple-500/50"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold ring-2 ring-purple-500/50 shadow-lg shadow-purple-500/30">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;