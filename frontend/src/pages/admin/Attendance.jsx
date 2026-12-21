import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { BarChart3 as UiBarChart3, BookOpen as UiBookOpen, Calendar as UiCalendar, CheckCircle as UiCheckCircle, ClipboardList as UiClipboardList, Clock as UiClock, Inbox as UiInbox, Info as UiInfo, TrendingUp as UiTrendingUp, Users as UiUsers, XCircle as UiXCircle } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const Attendance = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [activeTab, setActiveTab] = useState('daily');
  const [dailyStats, setDailyStats] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [allTimeReport, setAllTimeReport] = useState([]);
  const [loading, setLoading] = useState(false);

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch { toast.error('Failed to fetch classes'); }
  }

  const fetchAllTimeReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get(`/attendance/report/${selectedClass}`);
      setAllTimeReport(res.data.data || []);
    } catch {
      toast.error('Failed to fetch report');
    } finally {
      setLoading(false);
    }
  }, [selectedClass]);

  const fetchDailyData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, attendanceRes] = await Promise.all([
        API.get(`/attendance/daily-stats/${selectedClass}?date=${date}`),
        API.get(`/attendance/class/${selectedClass}?date=${date}`),
      ]);
      setDailyStats(statsRes.data.data);
      setTodayAttendance(attendanceRes.data.data || []);
    } catch {
      toast.error('Failed to fetch attendance data');
    } finally {
      setLoading(false);
    }
  }, [selectedClass, date]);

  useEffect(() => {
    return scheduleLoad(fetchClasses);
  }, []);

  useEffect(() => {
    if (selectedClass) {
      if (activeTab === 'daily') {
        return scheduleLoad(fetchDailyData);
      } else {
        return scheduleLoad(fetchAllTimeReport);
      }
    }
  }, [fetchAllTimeReport, fetchDailyData, activeTab, selectedClass]);

  const pieData = dailyStats ? [
    { name: 'Present', value: dailyStats.present, color: '#22c55e' },
    { name: 'Absent', value: dailyStats.absent, color: '#ef4444' },
    { name: 'Late', value: dailyStats.late, color: '#eab308' },
    { name: 'Excused', value: dailyStats.excused, color: '#3b82f6' },
    { name: 'Not Marked', value: dailyStats.notMarked, color: '#9ca3af' },
  ].filter(d => d.value > 0) : [];

  const statusColors = {
    present: 'bg-green-100 text-green-700 border-green-300',
    absent: 'bg-red-100 text-red-700 border-red-300',
    late: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    excused: 'bg-blue-100 text-blue-700 border-blue-300',
  };

  const statusIcons = {
    present: '✅', absent: '❌', late: '⏰', excused: '📝',
  };

  return (
    <Layout>
      <Navbar title="Attendance Reports" subtitle="View and analyze student attendance" />

      <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4 rounded">
        <p className="text-sm text-blue-700">
          <UiInfo className="erp-icon" aria-hidden="true"/> <strong>Note:</strong> Only teachers can mark attendance. As admin, you can view all attendance records and analytics.
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2"><UiBookOpen className="erp-icon" aria-hidden="true"/> Select Class</label>
            <select aria-label="📚 Select Class"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="input-field"
            >
              <option value="">-- Choose Class --</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
              ))}
            </select>
          </div>

          {activeTab === 'daily' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2"><UiCalendar className="erp-icon" aria-hidden="true"/> Date</label>
              <input aria-label="📅 Date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                className="input-field"
              />
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="card mb-4 p-2">
        <div className="flex gap-2">
          <button onClick={() => setActiveTab('daily')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium ${
              activeTab === 'daily' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}>
            <UiCalendar className="erp-icon" aria-hidden="true"/> Daily View
          </button>
          <button onClick={() => setActiveTab('report')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium ${
              activeTab === 'report' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
            }`}>
            <UiBarChart3 className="erp-icon" aria-hidden="true"/> All-Time Report
          </button>
        </div>
      </div>

      {!selectedClass ? (
        <div className="card text-center py-16">
          <EmptyArt><UiBarChart3 className="erp-icon" aria-hidden="true"/></EmptyArt>
          <h3 className="text-xl font-bold text-gray-800">Select a Class</h3>
          <p className="text-gray-500 mt-2">Choose a class to view attendance</p>
        </div>
      ) : loading ? (
        <PendingRows/>
      ) : activeTab === 'daily' ? (
        <>
          {/* Daily Stats */}
          {dailyStats && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                  <p className="text-3xl font-bold">{dailyStats.totalStudents}</p>
                  <p className="text-sm mt-1 opacity-90"><UiUsers className="erp-icon" aria-hidden="true"/> Total</p>
                </div>
                <div className="card bg-gradient-to-br from-green-50 to-green-100">
                  <p className="text-3xl font-bold text-green-600">{dailyStats.present}</p>
                  <p className="text-sm text-gray-600 mt-1"><UiCheckCircle className="erp-icon" aria-hidden="true"/> Present</p>
                </div>
                <div className="card bg-gradient-to-br from-red-50 to-red-100">
                  <p className="text-3xl font-bold text-red-600">{dailyStats.absent}</p>
                  <p className="text-sm text-gray-600 mt-1"><UiXCircle className="erp-icon" aria-hidden="true"/> Absent</p>
                </div>
                <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
                  <p className="text-3xl font-bold text-yellow-600">{dailyStats.late}</p>
                  <p className="text-sm text-gray-600 mt-1"><UiClock className="erp-icon" aria-hidden="true"/> Late</p>
                </div>
                <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                  <p className="text-3xl font-bold">{dailyStats.percentage}%</p>
                  <p className="text-sm mt-1 opacity-90"><UiBarChart3 className="erp-icon" aria-hidden="true"/> Rate</p>
                </div>
              </div>

              {/* Pie Chart */}
              {pieData.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="card">
                    <h3 className="text-lg font-semibold mb-4"><UiBarChart3 className="erp-icon" aria-hidden="true"/> Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%" cy="50%"
                          innerRadius={60} outerRadius={100}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="card">
                    <h3 className="text-lg font-semibold mb-4"><UiTrendingUp className="erp-icon" aria-hidden="true"/> Bar Chart</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={pieData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value">
                          {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ) : (
                <div className="card text-center py-12 mb-6">
                  <EmptyArt><UiInbox className="erp-icon" aria-hidden="true"/></EmptyArt>
                  <p className="text-gray-500">No attendance marked for this date</p>
                  <p className="text-sm text-gray-400 mt-1">Teachers can mark attendance from their panel</p>
                </div>
              )}
            </>
          )}

          {/* Today's Attendance List */}
          {todayAttendance.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4"><UiClipboardList className="erp-icon" aria-hidden="true"/> Today's Attendance Details</h3>
              <div className="overflow-x-auto">
                <table data-records="" className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {todayAttendance.map(record => (
                      <tr key={record._id} className="hover:bg-gray-50">
                        <td data-label="Roll" className="px-4 py-3">{record.student?.rollNumber}</td>
                        <td data-label="Student" className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                              {record.student?.user?.name?.charAt(0)}
                            </div>
                            <span className="font-medium">{record.student?.user?.name}</span>
                          </div>
                        </td>
                        <td data-label="Status" className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize border ${statusColors[record.status]}`}>
                            {statusIcons[record.status]} {record.status}
                          </span>
                        </td>
                        <td data-label="Remark" className="px-4 py-3 text-sm text-gray-600">{record.remark || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        /* All-Time Report */
        <div className="card p-0 overflow-hidden">
          <div className="p-6 border-b">
            <h3 className="text-lg font-semibold"><UiBarChart3 className="erp-icon" aria-hidden="true"/> All-Time Attendance Report</h3>
            <p className="text-sm text-gray-500 mt-1">{allTimeReport.length} students</p>
          </div>

          {allTimeReport.length === 0 ? (
            <div className="text-center py-12">
              <EmptyArt><UiInbox className="erp-icon" aria-hidden="true"/></EmptyArt>
              <p className="text-gray-500">No students in this class</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table data-records="" className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Present</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Absent</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Late</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {allTimeReport.map(item => {
                    const pct = parseFloat(item.stats.percentage);
                    return (
                      <tr key={item.student._id} className="hover:bg-gray-50">
                        <td data-label="Roll" className="px-4 py-3 font-mono text-sm">{item.student.rollNumber}</td>
                        <td data-label="Student" className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
                              {item.student.name?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{item.student.name}</p>
                              <p className="text-xs text-gray-500">{item.student.enrollmentNumber}</p>
                            </div>
                          </div>
                        </td>
                        <td data-label="Total" className="px-4 py-3 text-center font-medium">{item.stats.total}</td>
                        <td data-label="Present" className="px-4 py-3 text-center text-green-600 font-medium">{item.stats.present}</td>
                        <td data-label="Absent" className="px-4 py-3 text-center text-red-600 font-medium">{item.stats.absent}</td>
                        <td data-label="Late" className="px-4 py-3 text-center text-yellow-600 font-medium">{item.stats.late}</td>
                        <td data-label="Attendance %" className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-32 bg-gray-200 rounded-full h-2.5">
                              <div className={`h-2.5 rounded-full ${
                                pct >= 75 ? 'bg-green-500' :
                                pct >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                              }`} style={{ width: `${pct}%` }}></div>
                            </div>
                            <span className={`font-bold text-sm ${
                              pct >= 75 ? 'text-green-600' :
                              pct >= 60 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {pct}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default Attendance;
