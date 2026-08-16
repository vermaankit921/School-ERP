import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import GlowingCard from '../../components/effects/GlowingCard';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  Users, GraduationCap, UserCog, School, DollarSign,
  TrendingUp, TrendingDown, ArrowUpRight,
  Calendar, BookOpen, ClipboardCheck, CheckCircle2,
  FileText, Activity, Bell, Sparkles, Target,
  BarChart3, Eye
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ students: 0, teachers: 0, parents: 0, classes: 0 });
  const [recentStudents, setRecentStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, teachersRes, parentsRes, classesRes] = await Promise.all([
        API.get('/students').catch(() => ({ data: { data: [] } })),
        API.get('/teachers').catch(() => ({ data: { data: [] } })),
        API.get('/parents').catch(() => ({ data: { data: [] } })),
        API.get('/classes').catch(() => ({ data: { data: [] } })),
      ]);

      const students = studentsRes.data.data || [];
      setStats({
        students: students.length,
        teachers: teachersRes.data.data?.length || 0,
        parents: parentsRes.data.data?.length || 0,
        classes: classesRes.data.data?.length || 0,
      });
      setRecentStudents(students.slice(0, 5));
    } catch (e) {} finally { setLoading(false); }
  };

  const miniChartData = [
    { v: 10 }, { v: 25 }, { v: 18 }, { v: 30 }, { v: 22 }, { v: 35 }, { v: 28 }, { v: 40 }
  ];

  const statCards = [
    { label: 'Total Students', value: stats.students, change: '+12.5%', icon: GraduationCap, gradient: 'from-blue-500 to-cyan-600', glow: 'rgba(59, 130, 246, 0.3)', chartColor: '#3b82f6', link: '/admin/students' },
    { label: 'Total Teachers', value: stats.teachers, change: '+8.36%', icon: UserCog, gradient: 'from-emerald-500 to-teal-600', glow: 'rgba(16, 185, 129, 0.3)', chartColor: '#10b981', link: '/admin/teachers' },
    { label: 'Total Parents', value: stats.parents, change: '+3.62%', icon: Users, gradient: 'from-orange-500 to-red-600', glow: 'rgba(249, 115, 22, 0.3)', chartColor: '#f97316', link: '/admin/parents' },
    { label: 'Fee Collected', value: '₹145,200', change: '+15.12%', icon: DollarSign, gradient: 'from-purple-500 to-pink-600', glow: 'rgba(168, 85, 247, 0.3)', chartColor: '#a855f7', link: '/admin/fees' },
  ];

  const feeData = [
    { month: 'Jan', amount: 32000, target: 40000 },
    { month: 'Feb', amount: 45000, target: 45000 },
    { month: 'Mar', amount: 38000, target: 45000 },
    { month: 'Apr', amount: 52000, target: 50000 },
    { month: 'May', amount: 68000, target: 60000 },
    { month: 'Jun', amount: 85000, target: 70000 },
    { month: 'Jul', amount: 92000, target: 80000 },
    { month: 'Aug', amount: 88000, target: 85000 },
    { month: 'Sep', amount: 145200, target: 90000 },
  ];

  const attendanceData = [
    { grade: 'A', present: 96, absent: 4 },
    { grade: 'B', present: 92, absent: 8 },
    { grade: 'C', present: 88, absent: 12 },
    { grade: 'D', present: 94, absent: 6 },
    { grade: 'E', present: 90, absent: 10 },
    { grade: 'F', present: 95, absent: 5 },
  ];

  const performanceData = [
    { name: 'Excellent', value: 45, color: '#10b981' },
    { name: 'Good', value: 30, color: '#6366f1' },
    { name: 'Average', value: 20, color: '#f59e0b' },
    { name: 'Poor', value: 5, color: '#ef4444' },
  ];

  const recentActivities = [
    { name: 'New student enrolled', desc: 'John Doe - Grade 8', time: '1h', icon: GraduationCap, color: 'text-blue-400 bg-blue-500/10' },
    { name: 'Attendance marked', desc: 'Grade 8 - By Mrs. Sharma', time: '2h', icon: CheckCircle2, color: 'text-emerald-400 bg-emerald-500/10', status: 'Marked' },
    { name: 'New notice posted', desc: 'Holiday announcement', time: '3h', icon: Bell, color: 'text-orange-400 bg-orange-500/10' },
    { name: 'Fee payment received', desc: '₹15,000 from Rahul Kumar', time: '4h', icon: DollarSign, color: 'text-purple-400 bg-purple-500/10' },
  ];

  const upcomingEvents = [
    { date: '12', month: 'DEC', title: 'Parent Meeting', time: '1:00 - 3:00 PM', color: 'bg-blue-500' },
    { date: '15', month: 'DEC', title: 'Grade 10 Exams', time: '9:00 AM', color: 'bg-purple-500' },
    { date: '20', month: 'DEC', title: 'Sports Day', time: '8:00 AM', color: 'bg-emerald-500' },
  ];

  return (
    <Layout>
      <Navbar 
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'}`}
        subtitle="Here's what's happening at your school today"
      />

      {/* Stat Cards with Glow */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6 stagger">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Link key={i} to={stat.link}>
              <GlowingCard 
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:-translate-y-1 transition-all duration-500 group cursor-pointer"
                glowColor={stat.glow}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-white group-hover:scale-125 transition-all" />
                </div>
                
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-white mb-3">
                  {loading ? '...' : (typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value)}
                </p>
                
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r ${stat.gradient} text-white`}>
                    <TrendingUp className="w-3 h-3" />
                    {stat.change}
                  </span>
                  <div className="w-16 h-8">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={miniChartData}>
                        <Area type="monotone" dataKey="v" stroke={stat.chartColor} fill={stat.chartColor} fillOpacity={0.2} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </GlowingCard>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Fee Chart */}
        <div className="lg:col-span-2">
          <GlowingCard className="bg-slate-900 border border-slate-800 rounded-2xl p-6" glowColor="rgba(99, 102, 241, 0.2)">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Fee Collection</h3>
                <p className="text-sm text-slate-500 mt-0.5">Monthly overview</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                  <span className="text-slate-400">Collected</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-600"></span>
                  <span className="text-slate-400">Target</span>
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={feeData}>
                <defs>
                  <linearGradient id="feeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#475569" fontSize={12} />
                <YAxis stroke="#475569" fontSize={12} />
                <Tooltip 
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Area type="monotone" dataKey="target" stroke="#475569" strokeWidth={2} fill="none" strokeDasharray="5 5" />
                <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2.5} fill="url(#feeGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </GlowingCard>
        </div>

        {/* Performance Pie */}
        <GlowingCard className="bg-slate-900 border border-slate-800 rounded-2xl p-6" glowColor="rgba(236, 72, 153, 0.2)">
          <h3 className="text-lg font-bold text-white mb-1">Performance</h3>
          <p className="text-sm text-slate-500 mb-4">Overall stats</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={performanceData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {performanceData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {performanceData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }}></span>
                  <span className="text-slate-300">{item.name}</span>
                </div>
                <span className="font-bold text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </GlowingCard>
      </div>

      {/* Attendance + Today Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Attendance Chart */}
        <div className="lg:col-span-2">
          <GlowingCard className="bg-slate-900 border border-slate-800 rounded-2xl p-6" glowColor="rgba(16, 185, 129, 0.2)">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Daily Attendance</h3>
                <p className="text-sm text-slate-500 mt-0.5">By grade</p>
              </div>
              <Link to="/admin/attendance" className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold">
                View Report
              </Link>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="grade" stroke="#475569" fontSize={12} />
                <YAxis stroke="#475569" fontSize={12} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#f1f5f9' }} />
                <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
                <Bar dataKey="present" fill="#10b981" radius={[8, 8, 0, 0]} name="Present" />
                <Bar dataKey="absent" fill="#ef4444" radius={[8, 8, 0, 0]} name="Absent" />
              </BarChart>
            </ResponsiveContainer>
          </GlowingCard>
        </div>

        {/* Today Overview */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-6">
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full filter blur-2xl"></div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full filter blur-2xl"></div>
          
          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Today's Overview
              </h3>
              <Activity className="w-5 h-5 text-white/80" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 backdrop-blur-xl rounded-xl p-3 text-center">
                <p className="text-3xl font-bold text-white">96.8%</p>
                <p className="text-xs text-white/80 mt-1">Attendance</p>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-xl p-3 text-center">
                <p className="text-3xl font-bold text-white">12</p>
                <p className="text-xs text-white/80 mt-1">Classes</p>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-xl p-3 text-center">
                <p className="text-3xl font-bold text-white">3</p>
                <p className="text-xs text-white/80 mt-1">Events</p>
              </div>
              <div className="bg-white/10 backdrop-blur-xl rounded-xl p-3 text-center">
                <p className="text-3xl font-bold text-white">₹52K</p>
                <p className="text-xs text-white/80 mt-1">Fees Today</p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/20">
              <Link to="/admin/reports" className="text-sm font-semibold text-white flex items-center gap-1 hover:gap-2 transition-all">
                View Full Report <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <GlowingCard className="bg-slate-900 border border-slate-800 rounded-2xl p-6" glowColor="rgba(99, 102, 241, 0.2)">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-white">Recent Activities</h3>
                <p className="text-sm text-slate-500 mt-0.5">Latest events</p>
              </div>
              <Link to="/admin/activity-logs" className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1">
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-1">
              {recentActivities.map((activity, i) => {
                const Icon = activity.icon;
                return (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-800/50 transition-colors group">
                    <div className={`w-11 h-11 rounded-xl ${activity.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white">{activity.name}</p>
                      <p className="text-xs text-slate-500">{activity.desc}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {activity.status && (
                        <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded-full font-semibold">
                          {activity.status}
                        </span>
                      )}
                      <span className="text-xs text-slate-500">{activity.time} ago</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlowingCard>
        </div>

        {/* Upcoming Events */}
        <GlowingCard className="bg-slate-900 border border-slate-800 rounded-2xl p-6" glowColor="rgba(236, 72, 153, 0.2)">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-white">Upcoming Events</h3>
            <Link to="/admin/calendar" className="text-sm text-indigo-400 hover:text-indigo-300 font-semibold">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((event, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-800/50 transition-colors cursor-pointer group">
                <div className={`w-12 h-14 ${event.color} text-white rounded-xl flex flex-col items-center justify-center flex-shrink-0 shadow-lg group-hover:scale-105 transition-transform`}>
                  <span className="text-xs font-bold">{event.month}</span>
                  <span className="text-lg font-bold">{event.date}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{event.title}</p>
                  <p className="text-xs text-slate-500">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
        </GlowingCard>
      </div>

      {/* Recent Students */}
      <GlowingCard className="bg-slate-900 border border-slate-800 rounded-2xl p-6" glowColor="rgba(59, 130, 246, 0.2)">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">Recent Students</h3>
            <p className="text-sm text-slate-500 mt-0.5">Newly enrolled</p>
          </div>
          <Link to="/admin/students" className="btn-secondary text-sm">
            View All <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase">Student</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase">Class</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase">Enrollment</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase">Status</th>
                <th className="text-left py-3 px-4 text-xs font-bold text-slate-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {recentStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-12 text-slate-500">No students yet</td>
                </tr>
              ) : (
                recentStudents.map((student) => (
                  <tr key={student._id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg">
                          {student.user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white text-sm">{student.user?.name}</p>
                          <p className="text-xs text-slate-500">{student.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm font-medium text-slate-300">
                        {student.class?.name || 'N/A'}-{student.section || 'A'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm font-mono text-slate-400">{student.enrollmentNumber}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                        Active
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <button className="text-indigo-400 hover:bg-indigo-500/20 p-2 rounded-lg transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlowingCard>
    </Layout>
  );
};

export default AdminDashboard;