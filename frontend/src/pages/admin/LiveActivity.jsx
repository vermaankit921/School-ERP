import { scheduleLoad } from '../../utils/scheduleLoad';
import EmptyArt from '../../components/EmptyArt';
import { Activity as UiActivity, Inbox as UiInbox, Moon as UiMoon, Users as UiUsers } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import { useSocket } from '../../context/SocketState';
import API from '../../api/axios';

const LiveActivity = () => {
  const { socket, onlineUsers, isConnected } = useSocket();
  const [recentActivities, setRecentActivities] = useState([]);
  const [users, setUsers] = useState([]);

  async function fetchUsers() {
    try {
      const [students, teachers, parents] = await Promise.all([
        API.get('/students').catch(() => ({ data: { data: [] } })),
        API.get('/teachers').catch(() => ({ data: { data: [] } })),
        API.get('/parents').catch(() => ({ data: { data: [] } })),
      ]);

      const allUsers = [];
      students.data.data?.forEach(s => allUsers.push({
        id: s.user?._id,
        name: s.user?.name,
        email: s.user?.email,
        role: 'student',
        avatar: s.user?.name?.charAt(0),
      }));
      teachers.data.data?.forEach(t => allUsers.push({
        id: t.user?._id,
        name: t.user?.name,
        email: t.user?.email,
        role: 'teacher',
        avatar: t.user?.name?.charAt(0),
      }));
      parents.data.data?.forEach(p => allUsers.push({
        id: p.user?._id,
        name: p.user?.name,
        email: p.user?.email,
        role: 'parent',
        avatar: p.user?.name?.charAt(0),
      }));

      setUsers(allUsers.filter(u => u.id));
    } catch {
        console.warn('Unable to load data in LiveActivity');
      }
  }

  useEffect(() => {
    const cancelLoad = scheduleLoad(fetchUsers);

    if (socket) {
      // Listen for any activities
      socket.on('new-notification', (notification) => {
        setRecentActivities(prev => [{
          ...notification,
          time: new Date(),
        }, ...prev].slice(0, 50));
      });

      socket.on('new-announcement', (announcement) => {
        setRecentActivities(prev => [{
          ...announcement,
          icon: '📢',
          time: new Date(),
        }, ...prev].slice(0, 50));
      });
    }

    return () => {
      cancelLoad();
      if (socket) {
        socket.off('new-notification');
        socket.off('new-announcement');
      }
    };
  }, [socket]);

  const onlineUsersList = users.filter(u => onlineUsers.includes(u.id));


  const roleColors = {
    student: 'bg-blue-100 text-blue-700',
    teacher: 'bg-green-100 text-green-700',
    parent: 'bg-orange-100 text-orange-700',
    admin: 'bg-purple-100 text-purple-700',
  };

  return (
    <Layout>
      <Navbar title="Live Activity" subtitle="Real-time user activity and online status" />

      {/* Connection Status */}
      <div className="card mb-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-4 h-4 rounded-full ${isConnected ? 'bg-white animate-pulse' : 'bg-red-500'}`}></div>
            <div>
              <p className="font-bold text-lg">
                {isConnected ? 'Connected' : 'Disconnected'}
              </p>
              <p className="text-sm opacity-90">
                Real-time updates {isConnected ? 'enabled' : 'unavailable'}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">{onlineUsers.length}</p>
            <p className="text-sm opacity-90">Users Online</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Online Users */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              Online Users ({onlineUsersList.length})
            </h3>
          </div>

          {onlineUsersList.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <EmptyArt><UiMoon className="erp-icon" aria-hidden="true"/></EmptyArt>
              <p>No users currently online</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {onlineUsersList.map(user => (
                <div key={user.id} className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900 dark:bg-opacity-20 rounded-lg">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                      {user.avatar}
                    </div>
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{user.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${roleColors[user.role]}`}>
                    {user.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activities */}
        <div className="card">
          <h3 className="font-bold text-lg mb-4"><UiActivity className="erp-icon" aria-hidden="true"/> Recent Activities</h3>

          {recentActivities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <EmptyArt><UiInbox className="erp-icon" aria-hidden="true"/></EmptyArt>
              <p>Waiting for activities...</p>
              <p className="text-xs mt-2">Real-time events will appear here</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {recentActivities.map((activity, i) => (
                <div key={i} className="flex items-start gap-3 p-3 border border-gray-100 dark:border-slate-700 rounded-lg hover:shadow-sm">
                  <span className="text-2xl">{activity.icon || '🔔'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{activity.title}</p>
                    <p className="text-xs text-gray-500 line-clamp-1">{activity.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(activity.time).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All Users Status */}
      <div className="card mt-6">
        <h3 className="font-bold text-lg mb-4"><UiUsers className="erp-icon" aria-hidden="true"/> All Users Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {users.map(user => {
            const isOnline = onlineUsers.includes(user.id);
            return (
              <div key={user.id} className={`p-3 rounded-lg border-2 ${
                isOnline
                  ? 'border-green-500 bg-green-50 dark:bg-green-900 dark:bg-opacity-20'
                  : 'border-gray-200 dark:border-slate-700'
              }`}>
                <div className="text-center">
                  <div className="relative inline-block mb-2">
                    <div className="w-12 h-12 mx-auto rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-lg">
                      {user.avatar}
                    </div>
                    <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                      isOnline ? 'bg-green-500' : 'bg-gray-400'
                    }`}></span>
                  </div>
                  <p className="text-xs font-medium truncate">{user.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default LiveActivity;
