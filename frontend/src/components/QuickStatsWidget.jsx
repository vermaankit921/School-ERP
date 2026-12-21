import { scheduleLoad } from '../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import API from '../api/axios';

const QuickStatsWidget = () => {
  const [stats, setStats] = useState({
    todayAttendance: 0,
    pendingFees: 0,
    recentNotices: 0,
    upcomingExams: 0,
  });
  const [loading, setLoading] = useState(true);

  async function fetchStats() {
    try {
      const [feesRes, examsRes, noticesRes] = await Promise.all([
        API.get('/fees').catch(() => ({ data: { data: [] } })),
        API.get('/exams').catch(() => ({ data: { data: [] } })),
        API.get('/notices').catch(() => ({ data: { data: [] } })),
      ]);

      const fees = feesRes.data.data || [];
      const exams = examsRes.data.data || [];
      const notices = noticesRes.data.data || [];

      // Get today's date
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      setStats({
        pendingFees: fees.filter(f => f.status !== 'paid').length,
        upcomingExams: exams.filter(e => new Date(e.examDate) >= today && e.status === 'scheduled').length,
        recentNotices: notices.filter(n => {
          const noticeDate = new Date(n.createdAt);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return noticeDate >= weekAgo;
        }).length,
        totalNotices: notices.length,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return scheduleLoad(fetchStats);
  }, []);

  const widgets = [
    {
      label: 'Pending Fees',
      value: stats.pendingFees,
      icon: '💰',
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900 dark:bg-opacity-20',
      textColor: 'text-yellow-600'
    },
    {
      label: 'Upcoming Exams',
      value: stats.upcomingExams,
      icon: '📝',
      color: 'bg-red-500',
      bgColor: 'bg-red-50 dark:bg-red-900 dark:bg-opacity-20',
      textColor: 'text-red-600'
    },
    {
      label: 'New Notices',
      value: stats.recentNotices,
      icon: '📢',
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20',
      textColor: 'text-blue-600'
    },
    {
      label: 'Total Notices',
      value: stats.totalNotices,
      icon: '📋',
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900 dark:bg-opacity-20',
      textColor: 'text-purple-600'
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {widgets.map((w, i) => (
        <div key={i} className={`${w.bgColor} rounded-xl p-4 border border-gray-100 dark:border-slate-700`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">{w.icon}</span>
            <span className={`${w.color} text-white text-xs px-2 py-1 rounded-full font-bold`}>
              {loading ? '...' : w.value}
            </span>
          </div>
          <p className={`text-2xl font-bold ${w.textColor}`}>{loading ? '...' : w.value}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{w.label}</p>
        </div>
      ))}
    </div>
  );
};

export default QuickStatsWidget;
