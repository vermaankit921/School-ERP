import { scheduleLoad } from '../utils/scheduleLoad';
import { decide } from './decision';
import EmptyArt from './EmptyArt';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { Bell, Trash2, CheckCheck } from 'lucide-react';

const NotificationBell = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const dropdownRef = useRef(null);

  async function fetchNotifications() {
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
        console.warn('Unable to load data in NotificationBell');
      }
  }

  useEffect(() => {
    const cancelLoad = scheduleLoad(fetchNotifications);

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    const handleNewNotification = (event) => {
      const notification = event.detail;
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
      setHasNewNotification(true);
      setTimeout(() => setHasNewNotification(false), 3000);
    };

    window.addEventListener('newNotification', handleNewNotification);

    return () => {
      cancelLoad();
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('newNotification', handleNewNotification);
    };
  }, []);

  const handleClick = async (notification) => {
    if (!notification.isRead) {
      try {
        await API.put(`/notifications/${notification._id}/read`);
        setUnreadCount(prev => Math.max(0, prev - 1));
        setNotifications(prev =>
          prev.map(n => n._id === notification._id ? { ...n, isRead: true } : n)
        );
      } catch {
        console.warn('Unable to load data in NotificationBell');
      }
    }

    if (notification.link) {
      setIsOpen(false);
      navigate(notification.link);
    }
  };

  const markAllRead = async () => {
    try {
      await API.put('/notifications/mark-all-read');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch { toast.error('Failed'); }
  };

  const deleteAll = async () => {
    if (!await decide('Delete all notifications?', 'Delete all notifications', 'danger')) return;
    try {
      await API.delete('/notifications/all');
      setNotifications([]);
      setUnreadCount(0);
    } catch { toast.error('Failed'); }
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button aria-label="Notifications" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all ${
          hasNewNotification ? 'animate-bounce' : ''
        }`}>
        <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" strokeWidth={2} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold border-2 border-white dark:border-slate-900">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 max-h-[600px] flex flex-col animate-slide-down">
          <div className="p-4 border-b border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">Notifications</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{unreadCount} unread</p>
              </div>
              {notifications.length > 0 && (
                <div className="flex gap-1">
                  <button onClick={markAllRead}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                    title="Mark all as read">
                    <CheckCheck className="w-4 h-4 text-slate-600" />
                  </button>
                  <button onClick={deleteAll}
                    className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                    title="Delete all">
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-12 text-center">
                <EmptyArt><Bell className="w-12 h-12 text-slate-300 mx-auto mb-3"/></EmptyArt>
                <p className="text-sm text-slate-500 dark:text-slate-400">No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.map(notif => (
                  <div key={notif._id}
                    onClick={() => handleClick(notif)}
                    className={`p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                      !notif.isRead ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                    }`}>
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0">
                        <Bell className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start gap-2">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{notif.title}</p>
                          {!notif.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></span>}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">{notif.message}</p>
                        <p className="text-xs text-slate-400 mt-1">{getTimeAgo(notif.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
