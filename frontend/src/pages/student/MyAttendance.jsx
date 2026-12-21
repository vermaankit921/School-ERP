import { scheduleLoad } from '../../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const MyAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  async function fetchAttendance() {
    try {
      const res = await API.get('/attendance/my-attendance');
      setAttendance(res.data.data || []);
      setSummary(res.data.summary || {});
    } catch {
      toast.error('Failed to fetch attendance');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return scheduleLoad(fetchAttendance);
  }, []);

  const statusColors = {
    present: 'bg-green-100 text-green-700 border-green-300',
    absent: 'bg-red-100 text-red-700 border-red-300',
    late: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    excused: 'bg-blue-100 text-blue-700 border-blue-300',
  };

  const statusIcons = {
    present: '✅',
    absent: '❌',
    late: '⏰',
    excused: '📝',
  };

  return (
    <Layout>
      <Navbar title="My Attendance" subtitle="Track your daily attendance" />

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-3xl font-bold">{summary.percentage || 0}%</p>
          <p className="text-sm mt-1 opacity-90">📊 Overall</p>
        </div>
        <div className="card bg-gradient-to-br from-green-50 to-green-100">
          <p className="text-3xl font-bold text-green-600">{summary.present || 0}</p>
          <p className="text-sm text-gray-600 mt-1">✅ Present</p>
        </div>
        <div className="card bg-gradient-to-br from-red-50 to-red-100">
          <p className="text-3xl font-bold text-red-600">{summary.absent || 0}</p>
          <p className="text-sm text-gray-600 mt-1">❌ Absent</p>
        </div>
        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
          <p className="text-3xl font-bold text-yellow-600">{summary.late || 0}</p>
          <p className="text-sm text-gray-600 mt-1">⏰ Late</p>
        </div>
        <div className="card bg-gradient-to-br from-purple-50 to-purple-100">
          <p className="text-3xl font-bold text-purple-600">{summary.total || 0}</p>
          <p className="text-sm text-gray-600 mt-1">📋 Total Days</p>
        </div>
      </div>

      {/* Attendance Progress Bar */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-2">
          <h3 className="font-semibold text-gray-800">Attendance Performance</h3>
          <span className="text-sm font-medium text-gray-600">{summary.percentage || 0}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${
              summary.percentage >= 75 ? 'bg-green-500' :
              summary.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${summary.percentage || 0}%` }}
          ></div>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          {summary.percentage >= 75 ? '🎉 Excellent attendance!' :
           summary.percentage >= 60 ? '⚠️ Good, but can be better' :
           '⚠️ Low attendance, needs improvement'}
        </p>
      </div>

      {/* Recent Attendance List */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Attendance</h3>

        {loading ? (
          <p className="text-center py-8 text-gray-500">Loading...</p>
        ) : attendance.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-5xl mb-4">📋</p>
            <p className="text-gray-500">No attendance records yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {attendance.map(record => (
              <div key={record._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:shadow-sm transition-shadow">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{statusIcons[record.status]}</span>
                  <div>
                    <p className="font-medium text-gray-800">
                      {new Date(record.date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    {record.remark && (
                      <p className="text-xs text-gray-500 mt-1">Note: {record.remark}</p>
                    )}
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium border capitalize ${statusColors[record.status]}`}>
                  {record.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MyAttendance;
