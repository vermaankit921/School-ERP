import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import {
  GraduationCap,
  UserCog,
  School,
  IndianRupee,
  CheckCircle2,
  UserPlus,
  Calendar,
  CreditCard,
  FileText,
  ArrowUpRight,
  Activity,
  Clock
} from 'lucide-react';

/* ---------- Shared UI Panel ---------- */
const Panel = ({ children, className = '' }) => (
  <div className={`bg-[#09090b] border border-white/[0.08] rounded-2xl p-6 ${className}`}>
    {children}
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();

  const stats = [
    { label: 'Total Students', value: '1,248', change: '+12%', icon: GraduationCap, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Total Teachers', value: '64', change: '+3%', icon: UserCog, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Active Classes', value: '24', change: '0%', icon: School, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Fee Collected', value: '₹4.2L', change: '+8%', icon: IndianRupee, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  ];

  const quickActions = [
    { label: 'Add Student', desc: 'Register a new student', icon: UserPlus, link: '/admin/students' },
    { label: 'Mark Attendance', desc: 'Record daily attendance', icon: CheckCircle2, link: '/admin/attendance' },
    { label: 'Collect Fees', desc: 'Process fee payments', icon: CreditCard, link: '/admin/fees' },
    { label: 'Schedule Exam', desc: 'Create exam timeline', icon: Calendar, link: '/admin/exams' },
  ];

  const activities = [
    { title: 'New student enrolled', desc: 'John Doe enrolled in Class 10-A', time: '2 min ago', icon: GraduationCap, color: 'text-indigo-400 bg-indigo-500/10' },
    { title: 'Fee payment received', desc: 'Payment STU001 processed successfully', time: '15 min ago', icon: IndianRupee, color: 'text-emerald-400 bg-emerald-500/10' },
    { title: 'Attendance updated', desc: 'Class 9-B attendance submitted', time: '1 hour ago', icon: CheckCircle2, color: 'text-blue-400 bg-blue-500/10' },
    { title: 'Exam scheduled', desc: 'Math Term 1 exam set for Class 12', time: '2 hours ago', icon: FileText, color: 'text-amber-400 bg-amber-500/10' },
  ];

  return (
    <Layout>
      <Navbar 
        title={`Welcome back, ${user?.name || 'User'}`} 
        subtitle="Here's a quick overview of system activity today."
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Panel key={stat.label} className="hover:bg-white/[0.02] transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} border border-white/[0.05] flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-semibold text-white tracking-tight leading-none mb-1">{stat.value}</p>
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{stat.label}</p>
            </Panel>
          );
        })}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Quick Actions */}
        <Panel className="lg:col-span-1">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-medium text-white tracking-tight">Quick Actions</h3>
              <p className="text-sm text-zinc-500 mt-0.5">Common administrative tasks</p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  to={action.link}
                  className="group flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.05] hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-indigo-400 group-hover:border-indigo-500/30 transition-colors">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zinc-200 group-hover:text-white transition-colors">{action.label}</p>
                      <p className="text-xs text-zinc-500">{action.desc}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-300 transition-colors" />
                </Link>
              );
            })}
          </div>
        </Panel>

        {/* Recent Activity */}
        <Panel className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              <h3 className="text-base font-medium text-white tracking-tight">Recent Activity</h3>
            </div>
            <span className="text-xs text-zinc-500">Live feed</span>
          </div>

          <div className="space-y-1">
            {activities.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div 
                  key={index} 
                  className="flex items-center gap-4 py-3 border-b border-white/[0.04] last:border-0 hover:bg-white/[0.01] transition-colors rounded-lg px-2"
                >
                  <div className={`w-9 h-9 rounded-lg ${activity.color} border border-white/[0.05] flex items-center justify-center flex-shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-zinc-200">{activity.title}</p>
                    <p className="text-xs text-zinc-500 mt-0.5 truncate">{activity.desc}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-zinc-600 shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{activity.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
        
      </div>
    </Layout>
  );
};

export default Dashboard;