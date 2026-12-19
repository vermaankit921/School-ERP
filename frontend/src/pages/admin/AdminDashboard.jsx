import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import MagneticGrid from '../../components/effects/MagneticGrid';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

import {
  Users,
  GraduationCap,
  UserCog,
  School,
  ArrowRight,
  CheckCircle2,
  Bell,
  IndianRupee,
  Eye,
  TrendingUp,
  Activity
} from 'lucide-react';

import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

/* ---------- Shared UI Panel ---------- */
const Panel = ({ children, className = '' }) => (
  <div className={`bg-[#09090b] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden ${className}`}>
    {children}
  </div>
);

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
    } catch (e) {
      console.error("Dashboard fetch error");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Mock Data ---------- */
  const people = [
    { label: 'Total Students', value: stats.students, icon: GraduationCap, link: '/admin/students', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Total Teachers', value: stats.teachers, icon: UserCog, link: '/admin/teachers', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Active Parents', value: stats.parents, icon: Users, link: '/admin/parents', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Total Classes', value: stats.classes, icon: School, link: '/admin/classes', color: 'text-amber-400', bg: 'bg-amber-500/10' },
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
  const thisMonth = feeData[feeData.length - 1];
  const targetPct = Math.min(100, Math.round((thisMonth.amount / thisMonth.target) * 100));

  const attendanceData = [
    { grade: 'Class 8', present: 96, absent: 4 },
    { grade: 'Class 9', present: 92, absent: 8 },
    { grade: 'Class 10', present: 88, absent: 12 },
    { grade: 'Class 11', present: 94, absent: 6 },
    { grade: 'Class 12', present: 95, absent: 5 },
  ];

  const performanceData = [
    { name: 'Excellent', value: 45, color: '#34d399' },
    { name: 'Good', value: 30, color: '#818cf8' },
    { name: 'Average', value: 20, color: '#fbbf24' },
    { name: 'Poor', value: 5, color: '#f87171' },
  ];

  const recentActivities = [
    { name: 'New student enrolled', desc: 'John Doe, Grade 8', time: '1h ago', icon: GraduationCap },
    { name: 'Attendance marked', desc: 'Grade 8 by Mrs. Sharma', time: '2h ago', icon: CheckCircle2 },
    { name: 'Notice posted', desc: 'Holiday announcement', time: '3h ago', icon: Bell },
    { name: 'Fee payment received', desc: '₹15,000 from Rahul Kumar', time: '4h ago', icon: IndianRupee },
  ];

  const upcomingEvents = [
    { date: '12', month: 'Dec', title: 'Parent Teacher Meeting', time: '1:00 PM - 3:00 PM' },
    { date: '15', month: 'Dec', title: 'Grade 10 Final Exams', time: '9:00 AM' },
    { date: '20', month: 'Dec', title: 'Annual Sports Day', time: '8:00 AM' },
  ];

  const inr = (n) => `₹${n.toLocaleString('en-IN')}`;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#09090b] border border-white/10 rounded-lg p-3 shadow-xl">
          <p className="text-zinc-400 text-xs mb-2">{label}</p>
          {payload.map((p, i) => (
            <p key={i} className="text-sm text-zinc-200">
              <span className="font-medium mr-2" style={{ color: p.color }}>{p.name}:</span>
              {inr(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Layout>
      <Navbar 
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Admin'}`} 
        subtitle="Here's what's happening at your school today." 
      />

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        
        {/* Left: Financial Overview */}
        <Panel className="relative">
          <MagneticGrid
            gridColor="rgba(255, 255, 255, 0.02)"
            dotColor="rgba(255, 255, 255, 0.1)"
            glowColor="rgba(99, 102, 241, 0.2)"
            cellSize={30}
          />
          <div className="relative z-10 flex flex-col h-full justify-between pointer-events-none">
            <div>
              <p className="text-sm text-zinc-400 mb-2">Fees collected in September</p>
              <h2 className="text-5xl font-medium text-white tracking-tight leading-none mb-3">
                {inr(thisMonth.amount)}
              </h2>
              <div className="flex items-center gap-2 text-sm">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400 font-medium">
                  {inr(thisMonth.amount - thisMonth.target)} above target
                </span>
                <span className="text-zinc-500">({inr(thisMonth.target)})</span>
              </div>
            </div>

            <div className="mt-8 pointer-events-auto">
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                <span>Monthly Target</span>
                <span>{targetPct}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/[0.05] rounded-full overflow-hidden mb-6">
                <div 
                  className="h-full bg-indigo-500 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${targetPct}%` }}
                />
              </div>

              <div className="flex items-center gap-3">
                <Link to="/admin/fees" className="flex items-center gap-2 px-4 py-2 bg-white text-black text-sm font-medium rounded-lg hover:bg-zinc-200 transition-colors">
                  Open Finances <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/admin/reports" className="px-4 py-2 bg-white/[0.05] text-white text-sm font-medium rounded-lg hover:bg-white/[0.1] border border-white/[0.05] transition-colors">
                  Generate Report
                </Link>
              </div>
            </div>
          </div>
        </Panel>

        {/* Right: Today's Snapshot Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Panel className="flex flex-col justify-center">
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <p className="text-3xl font-medium text-white tracking-tight mb-1">96.8%</p>
            <p className="text-sm text-zinc-500">Overall Attendance</p>
          </Panel>
          <Panel className="flex flex-col justify-center">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
              <School className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-3xl font-medium text-white tracking-tight mb-1">12</p>
            <p className="text-sm text-zinc-500">Active Classes</p>
          </Panel>
          <Panel className="flex flex-col justify-center">
            <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center mb-4">
              <Bell className="w-5 h-5 text-amber-400" />
            </div>
            <p className="text-3xl font-medium text-white tracking-tight mb-1">3</p>
            <p className="text-sm text-zinc-500">Events Today</p>
          </Panel>
          <Panel className="flex flex-col justify-center">
            <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
              <IndianRupee className="w-5 h-5 text-indigo-400" />
            </div>
            <p className="text-3xl font-medium text-white tracking-tight mb-1">₹52K</p>
            <p className="text-sm text-zinc-500">Fees Received Today</p>
          </Panel>
        </div>
      </div>

      {/* Entity Stats (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {people.map((p, i) => {
          const Icon = p.icon;
          return (
            <Link key={i} to={p.link} className="block group">
              <Panel className="hover:border-white/[0.15] transition-colors p-5">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${p.bg} flex items-center justify-center border border-white/[0.05] group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`w-5 h-5 ${p.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-500 mb-0.5">{p.label}</p>
                    <p className="text-2xl font-semibold text-white tracking-tight">{loading ? '...' : p.value.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </Panel>
            </Link>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Fee Collection Area Chart */}
        <Panel className="lg:col-span-2">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-base font-medium text-white">Fee Collection</h3>
              <p className="text-sm text-zinc-500 mt-0.5">Collected vs Target (YTD)</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-2 text-zinc-400"><span className="w-2 h-2 rounded-full bg-indigo-500"></span>Collected</span>
              <span className="flex items-center gap-2 text-zinc-400"><span className="w-2 h-0.5 bg-zinc-600"></span>Target</span>
            </div>
          </div>
          
          <div className="h-[260px] w-full">
            <ResponsiveContainer>
              <AreaChart data={feeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="feeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis dataKey="month" stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#71717a" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#3f3f46', strokeDasharray: '3 3' }} />
                <Area type="monotone" dataKey="target" stroke="#52525b" strokeWidth={1.5} strokeDasharray="4 4" fill="none" />
                <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} fill="url(#feeGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        {/* Performance Pie Chart */}
        <Panel>
          <div>
            <h3 className="text-base font-medium text-white">Academic Performance</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Overall student grading</p>
          </div>
          <div className="h-[200px] relative my-4">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={performanceData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                  {performanceData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-medium text-white">75%</span>
              <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Good +</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-y-3 gap-x-2">
            {performanceData.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm p-2 rounded-lg bg-white/[0.02] border border-white/[0.04]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                  <span className="text-zinc-400 text-xs">{item.name}</span>
                </div>
                <span className="font-medium text-white">{item.value}%</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Activity & Upcoming Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Attendance Bars */}
        <Panel>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-medium text-white">Today's Attendance</h3>
            <Link to="/admin/attendance" className="text-xs text-indigo-400 hover:text-indigo-300">View All</Link>
          </div>
          <div className="space-y-4">
            {attendanceData.map((row, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-zinc-300 font-medium">{row.grade}</span>
                  <span className="text-zinc-400">{row.present}% <span className="text-zinc-600">({row.absent} absent)</span></span>
                </div>
                <div className="h-1.5 w-full bg-white/[0.05] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${row.present >= 90 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${row.present}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Recent Activity */}
        <Panel>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-medium text-white">Live Activity</h3>
            <Link to="/admin/activity-logs" className="text-xs text-indigo-400 hover:text-indigo-300">View Logs</Link>
          </div>
          <div className="space-y-4">
            {recentActivities.map((activity, i) => {
              const Icon = activity.icon;
              return (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">{activity.name}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{activity.desc}</p>
                  </div>
                  <span className="text-xs text-zinc-600 ml-auto whitespace-nowrap">{activity.time}</span>
                </div>
              );
            })}
          </div>
        </Panel>

        {/* Upcoming Events */}
        <Panel>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-medium text-white">Upcoming Events</h3>
            <Link to="/admin/calendar" className="text-xs text-indigo-400 hover:text-indigo-300">Calendar</Link>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((event, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] transition-colors">
                <div className="flex flex-col items-center justify-center w-12 py-1.5 bg-[#09090b] border border-white/[0.08] rounded-lg shrink-0">
                  <span className="text-[10px] text-zinc-500 uppercase font-medium">{event.month}</span>
                  <span className="text-lg font-semibold text-white leading-tight">{event.date}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-200">{event.title}</p>
                  <p className="text-xs text-zinc-500 mt-0.5">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Recent Enrollments Table */}
      <Panel className="p-0 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-white/[0.06]">
          <div>
            <h3 className="text-base font-medium text-white">Recent Enrollments</h3>
            <p className="text-sm text-zinc-500 mt-0.5">Latest students added to the system</p>
          </div>
          <Link to="/admin/students" className="px-4 py-2 text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] text-white rounded-lg border border-white/[0.05] transition-colors">
            View Directory
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.06]">
                <th className="py-3 px-6 text-xs font-medium text-zinc-400">Student</th>
                <th className="py-3 px-6 text-xs font-medium text-zinc-400">Class</th>
                <th className="py-3 px-6 text-xs font-medium text-zinc-400">Enrollment ID</th>
                <th className="py-3 px-6 text-xs font-medium text-zinc-400">Status</th>
                <th className="py-3 px-6 text-xs font-medium text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-10 text-sm text-zinc-500">No students enrolled yet.</td>
                </tr>
              ) : (
                recentStudents.map((student) => (
                  <tr key={student._id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 flex items-center justify-center text-xs font-medium shrink-0">
                          {student.user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-zinc-200">{student.user?.name}</p>
                          <p className="text-xs text-zinc-500">{student.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-sm text-zinc-400">
                      {student.class?.name || 'N/A'}-{student.section || 'A'}
                    </td>
                    <td className="py-3 px-6">
                      <span className="text-xs font-mono text-zinc-400 bg-white/[0.03] border border-white/[0.05] px-2 py-1 rounded">
                        {student.enrollmentNumber}
                      </span>
                    </td>
                    <td className="py-3 px-6">
                      <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Active
                      </span>
                    </td>
                    <td className="py-3 px-6 text-right">
                      <button className="p-2 rounded-lg text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Panel>
    </Layout>
  );
};

export default AdminDashboard;