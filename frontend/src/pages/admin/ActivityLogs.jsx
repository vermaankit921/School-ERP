import { scheduleLoad } from '../../utils/scheduleLoad';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { BookOpen as UiBookOpen, Bus as UiBus, CheckCircle as UiCheckCircle, ClipboardList as UiClipboardList, FileText as UiFileText, GraduationCap as UiGraduationCap, IndianRupee as UiIndianRupee, Lock as UiLock, Megaphone as UiMegaphone, School as UiSchool, User as UiUser, Users as UiUsers, Wallet as UiWallet } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = moduleFilter ? `?module=${moduleFilter}` : '';
      const res = await API.get(`/activity-logs${params}`);
      setLogs(res.data.data || []);
    } catch {
      toast.error('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  }, [moduleFilter]);

  useEffect(() => {
    return scheduleLoad(fetchLogs);
  }, [fetchLogs]);

  const moduleIcons = {
    student: <UiGraduationCap className="erp-icon" aria-hidden="true"/>, teacher: <UiUser className="erp-icon" aria-hidden="true"/>, parent: <UiUsers className="erp-icon" aria-hidden="true"/>,
    class: <UiSchool className="erp-icon" aria-hidden="true"/>, fee: <UiIndianRupee className="erp-icon" aria-hidden="true"/>, attendance: <UiCheckCircle className="erp-icon" aria-hidden="true"/>,
    exam: <UiFileText className="erp-icon" aria-hidden="true"/>, notice: <UiMegaphone className="erp-icon" aria-hidden="true"/>, library: <UiBookOpen className="erp-icon" aria-hidden="true"/>,
    transport: <UiBus className="erp-icon" aria-hidden="true"/>, salary: <UiWallet className="erp-icon" aria-hidden="true"/>, auth: <UiLock className="erp-icon" aria-hidden="true"/>,
    other: <UiClipboardList className="erp-icon" aria-hidden="true"/>,
  };

  const moduleColors = {
    student: 'bg-blue-100 text-blue-700',
    teacher: 'bg-green-100 text-green-700',
    parent: 'bg-orange-100 text-orange-700',
    class: 'bg-purple-100 text-purple-700',
    fee: 'bg-yellow-100 text-yellow-700',
    attendance: 'bg-emerald-100 text-emerald-700',
    exam: 'bg-pink-100 text-pink-700',
    notice: 'bg-red-100 text-red-700',
    auth: 'bg-indigo-100 text-indigo-700',
    other: 'bg-gray-100 text-gray-700',
  };

  const filtered = logs.filter(log => {
    if (!filter) return true;
    return (
      log.user?.name?.toLowerCase().includes(filter.toLowerCase()) ||
      log.action?.toLowerCase().includes(filter.toLowerCase()) ||
      log.description?.toLowerCase().includes(filter.toLowerCase())
    );
  });

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <Layout>
      <Navbar title="Activity Logs" subtitle="Track all system activities" />

      {/* Filters */}
      <div className="card mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input type="text" placeholder="Search by user, action..."
            value={filter} onChange={(e) => setFilter(e.target.value)}
            className="input-field" />
          <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}
            className="input-field">
            <option value="">All Modules</option>
            {Object.keys(moduleIcons).map(m => (
              <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-3xl font-bold">{logs.length}</p>
          <p className="text-sm opacity-90">Total Activities</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-3xl font-bold">{new Set(logs.map(l => l.user?._id)).size}</p>
          <p className="text-sm opacity-90">Unique Users</p>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <p className="text-3xl font-bold">
            {logs.filter(l => {
              const today = new Date(); today.setHours(0,0,0,0);
              return new Date(l.createdAt) >= today;
            }).length}
          </p>
          <p className="text-sm opacity-90">Today</p>
        </div>
        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <p className="text-3xl font-bold">{new Set(logs.map(l => l.module)).size}</p>
          <p className="text-sm opacity-90">Modules Active</p>
        </div>
      </div>

      {/* Logs */}
      {loading ? (
        <PendingRows/>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiClipboardList className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No activity logs found</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table data-records="" className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Module</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {filtered.map(log => (
                  <tr key={log._id} className="hover:bg-gray-50 dark:hover:bg-slate-700">
                    <td data-label="User" className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                          {log.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{log.user?.name || 'Unknown'}</p>
                          <p className="text-xs text-gray-500 capitalize">{log.user?.role}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Action" className="px-4 py-3 text-sm font-medium">{log.action}</td>
                    <td data-label="Module" className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${moduleColors[log.module] || 'bg-gray-100'}`}>
                        {moduleIcons[log.module]} {log.module}
                      </span>
                    </td>
                    <td data-label="Description" className="px-4 py-3 text-sm text-gray-600 truncate max-w-xs">{log.description}</td>
                    <td data-label="When" className="px-4 py-3 text-sm text-gray-500">{getTimeAgo(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default ActivityLogs;
