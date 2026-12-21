import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';

import { Moon, Sun } from 'lucide-react';

import GlobalSearch from './GlobalSearch';
import NotificationBell from './NotificationBell';

const Navbar = ({ title, subtitle }) => {
  const { user } = useAuth();

  const { theme, toggleTheme } = useTheme();

  const socketContext = useSocket();

  const isConnected = socketContext?.isConnected || false;
  const onlineUsers = socketContext?.onlineUsers || [];

  const isAdmin = ['admin', 'superadmin'].includes(user?.role);
  if (isAdmin) {
    return <header className="erp-heading">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>;
  }

  const BACKEND_URL = 'http://localhost:5000';

  return (
    <header
      className="
        relative
        rounded-2xl
        bg-theme-surface
        border border-theme-border
        px-5 py-4
        mb-6
        shadow-sm dark:shadow-none
        transition-all duration-200
      "
    >
      <div className="flex items-center justify-between gap-4">

        {/* -----------------------------------------------------------
            TITLE
        ------------------------------------------------------------ */}
        <div className="flex-1 min-w-0">
          <h2
            className="
              text-xl
              font-medium
              text-theme
              tracking-tight
              truncate
            "
          >
            {title}
          </h2>

          {subtitle && (
            <p
              className="
                text-sm
                text-theme-muted
                mt-0.5
                truncate
              "
            >
              {subtitle}
            </p>
          )}
        </div>


        {/* -----------------------------------------------------------
            ACTIONS
        ------------------------------------------------------------ */}
        <div
          className="
            flex
            items-center
            gap-2
            flex-shrink-0
          "
        >

          {/* Global Search */}
          {isAdmin && <GlobalSearch />}


          {/* Online Users */}
          {isAdmin && (
            <div
              className="
                hidden md:flex
                items-center
                gap-2
                bg-theme-surface-secondary
                border border-theme-border
                px-2.5 py-1.5
                rounded-lg
                transition-colors
              "
            >
              <span
                className={`
                  w-1.5 h-1.5
                  rounded-full
                  ${
                    isConnected
                      ? 'bg-emerald-500'
                      : 'bg-zinc-400 dark:bg-zinc-600'
                  }
                `}
              />

              <span
                className="
                  text-xs
                  font-medium
                  text-theme-secondary
                "
              >
                {onlineUsers.length} online
              </span>
            </div>
          )}


          {/* Notifications */}
          <NotificationBell />


          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            type="button"
            className="
              p-2
              rounded-lg

              text-theme-secondary

              hover:text-theme
              hover:bg-theme-surface-secondary

              transition-all duration-200

              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-theme-accent
            "
            title={
              theme === 'light'
                ? 'Switch to dark mode'
                : 'Switch to light mode'
            }
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>


          {/* ---------------------------------------------------------
              USER PROFILE
          ---------------------------------------------------------- */}
          <div
            className="
              hidden md:flex
              items-center
              gap-3
              pl-3
              ml-1
              border-l border-theme-border
            "
          >
            <div className="text-right">
              <p
                className="
                  text-sm
                  font-medium
                  text-theme
                  leading-tight
                "
              >
                {user?.name}
              </p>

              <p
                className="
                  text-[11px]
                  text-theme-muted
                  capitalize
                "
              >
                {user?.role}
              </p>
            </div>


            {/* Profile Image */}
            {user?.profileImage ? (
              <img
                src={
                  user.profileImage.includes('cloudinary')
                    ? user.profileImage
                    : `${BACKEND_URL}${user.profileImage}`
                }
                alt={user.name}
                className="
                  w-9 h-9
                  rounded-full
                  object-cover
                  border border-theme-border
                "
              />
            ) : (
              <div
                className="
                  w-9 h-9
                  rounded-full
                  bg-theme-surface-secondary
                  border border-theme-border

                  flex
                  items-center
                  justify-center

                  text-theme-secondary
                  text-sm
                  font-medium
                "
              >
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
