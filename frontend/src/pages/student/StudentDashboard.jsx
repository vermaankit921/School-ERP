import { formatClass } from '../../utils/classLabel';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import {
  CheckCircle2, Award, Trophy, DollarSign, TrendingUp,
  Calendar, Clock, MapPin, User, BookOpen, FileText,
  ArrowUpRight, ChevronRight, Bell, GraduationCap,
  Target, Zap, Star, BarChart3, Sparkles
} from 'lucide-react';

const StudentDashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    attendance: 92,
    grade: 'A+',
    rank: 3,
    pendingFees: 0,
  });

  const statCards = [
    {
      label: 'Attendance',
      value: `${stats.attendance}%`,
      icon: CheckCircle2,
      gradient: 'from-emerald-500 to-teal-600',
      bgGlow: 'shadow-emerald-500/20',
      trend: '+5.2%',
      description: 'Great job!',
      link: '/student/attendance',
    },
    {
      label: 'Average Grade',
      value: stats.grade,
      icon: Award,
      gradient: 'from-blue-500 to-indigo-600',
      bgGlow: 'shadow-blue-500/20',
      trend: 'Excellent',
      description: 'Keep it up',
      link: '/student/marks',
    },
    {
      label: 'Class Rank',
      value: `#${stats.rank}`,
      icon: Trophy,
      gradient: 'from-orange-500 to-red-600',
      bgGlow: 'shadow-orange-500/20',
      trend: 'Top 5',
      description: 'Excellent standing',
      link: '/student/marks',
    },
    {
      label: 'Pending Fees',
      value: `₹${stats.pendingFees}`,
      icon: DollarSign,
      gradient: 'from-purple-500 to-pink-600',
      bgGlow: 'shadow-purple-500/20',
      trend: 'All Paid',
      description: 'You are all set',
      link: '/student/fees',
    },
  ];

  const todayClasses = [
    { time: '9:00 AM', subject: 'Mathematics', teacher: 'Mr. Sharma', room: '101', color: 'from-blue-500 to-cyan-600', status: 'completed' },
    { time: '10:00 AM', subject: 'Physics', teacher: 'Mrs. Patel', room: 'Lab 1', color: 'from-purple-500 to-indigo-600', status: 'ongoing' },
    { time: '11:00 AM', subject: 'English', teacher: 'Mr. Kumar', room: '102', color: 'from-emerald-500 to-teal-600', status: 'upcoming' },
    { time: '12:00 PM', subject: 'Lunch Break', teacher: '', room: '', color: 'from-yellow-500 to-orange-500', status: 'break' },
    { time: '1:00 PM', subject: 'Chemistry', teacher: 'Mrs. Singh', room: 'Lab 2', color: 'from-pink-500 to-rose-600', status: 'upcoming' },
    { time: '2:00 PM', subject: 'Computer Science', teacher: 'Mr. Verma', room: '301', color: 'from-indigo-500 to-purple-600', status: 'upcoming' },
  ];

  const assignments = [
    { subject: 'Mathematics', title: 'Algebra Worksheet', dueDate: '2 days', priority: 'normal', color: 'from-blue-500 to-cyan-600' },
    { subject: 'Physics', title: 'Lab Report', dueDate: '5 days', priority: 'normal', color: 'from-purple-500 to-indigo-600' },
    { subject: 'English', title: 'Essay Writing', dueDate: 'Tomorrow', priority: 'urgent', color: 'from-red-500 to-pink-600' },
  ];

  const recentMarks = [
    { subject: 'Mathematics', marks: 95, total: 100, grade: 'A+', color: 'emerald' },
    { subject: 'Physics', marks: 88, total: 100, grade: 'A', color: 'blue' },
    { subject: 'English', marks: 82, total: 100, grade: 'B+', color: 'purple' },
    { subject: 'Chemistry', marks: 90, total: 100, grade: 'A+', color: 'orange' },
  ];

  return (
    <Layout>
      <Navbar 
        title={`Welcome back, ${user?.name?.split(' ')[0] || 'Student'}`}
        subtitle={`${formatClass(profile?.class?.name, profile?.section)} · Ready to learn today?`}
      />

      {/* Hero Welcome Card */}
      <div className="mb-6 relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-1">
        <div className="relative bg-slate-950 rounded-3xl overflow-hidden">
          {/* Animated gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 via-purple-600/20 to-pink-600/20"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/30 rounded-full filter blur-3xl animate-blob"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/30 rounded-full filter blur-3xl animate-blob" style={{ animationDelay: '2s' }}></div>
          
          <div className="relative p-8 flex items-center justify-between flex-wrap gap-6">
            <div className="flex items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-3xl font-bold shadow-2xl shadow-purple-500/50">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-slate-950 flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>

              {/* Info */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs text-white/60 font-semibold uppercase tracking-wider">Welcome Back</span>
                </div>
                <h2 className="text-3xl font-bold text-white mb-1">{user?.name}</h2>
                <p className="text-white/60 text-sm">
                  {formatClass(profile?.class?.name, profile?.section)} · Roll #{profile?.rollNumber || 'N/A'}
                </p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center px-4 py-3 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10">
                <p className="text-2xl font-bold text-white">4.8</p>
                <p className="text-xs text-white/60">GPA</p>
              </div>
              <div className="text-center px-4 py-3 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10">
                <p className="text-2xl font-bold text-white">12</p>
                <p className="text-xs text-white/60">Courses</p>
              </div>
              <div className="text-center px-4 py-3 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10">
                <p className="text-2xl font-bold text-white">A+</p>
                <p className="text-xs text-white/60">Level</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6 stagger">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Link 
              key={i} 
              to={stat.link}
              className="group relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 p-6 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl"
              style={{ boxShadow: `0 0 40px -10px rgba(0,0,0,0.5)` }}
            >
              {/* Glow effect on hover */}
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
              
              {/* Corner decoration */}
              <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${stat.gradient} rounded-full filter blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-500`}></div>

              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg ${stat.bgGlow} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-600 group-hover:text-white group-hover:scale-125 transition-all" />
                </div>
                
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{stat.label}</p>
                <p className="text-3xl font-bold text-white mb-3">{stat.value}</p>
                
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-gradient-to-r ${stat.gradient} text-white`}>
                    <TrendingUp className="w-3 h-3" />
                    {stat.trend}
                  </span>
                  <span className="text-xs text-slate-500">{stat.description}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Today's Schedule - 2 cols */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full filter blur-3xl"></div>
          
          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  <h3 className="text-xl font-bold text-white">Today's Schedule</h3>
                </div>
                <p className="text-sm text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
              </div>
              <Link to="/student/schedule" className="text-sm text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1">
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="space-y-3">
              {todayClasses.map((cls, i) => (
                <div 
                  key={i} 
                  className={`group relative overflow-hidden rounded-xl p-4 transition-all duration-300 hover:-translate-x-1 ${
                    cls.status === 'break' 
                      ? 'bg-yellow-500/10 border border-yellow-500/20' 
                      : cls.status === 'ongoing'
                      ? 'bg-slate-800 border-2 border-blue-500/50 shadow-lg shadow-blue-500/20'
                      : 'bg-slate-800/50 border border-slate-700 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  {cls.status === 'ongoing' && (
                    <div className="absolute top-3 right-3 flex items-center gap-1.5">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                      <span className="text-xs text-blue-400 font-semibold uppercase">Live</span>
                    </div>
                  )}

                  <div className="flex items-center gap-4">
                    {/* Time */}
                    <div className={`w-20 text-center flex-shrink-0 py-2 rounded-lg ${
                      cls.status === 'break' 
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-slate-950 text-white'
                    }`}>
                      <p className="text-sm font-bold">{cls.time}</p>
                    </div>

                    {/* Subject Icon */}
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cls.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                      {cls.status === 'break' ? (
                        <Clock className="w-5 h-5 text-white" />
                      ) : (
                        <BookOpen className="w-5 h-5 text-white" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-bold text-base">{cls.subject}</h4>
                      {cls.teacher && (
                        <div className="flex items-center gap-3 mt-1 text-sm">
                          <span className="text-slate-400 flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {cls.teacher}
                          </span>
                          <span className="text-slate-400 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {cls.room}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Status */}
                    {cls.status === 'completed' && (
                      <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold">
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Assignments Sidebar */}
        <div className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/10 rounded-full filter blur-3xl"></div>
          
          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-400" />
                <h3 className="text-xl font-bold text-white">Assignments</h3>
              </div>
              <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-1 rounded-full font-bold">
                {assignments.length} pending
              </span>
            </div>

            <div className="space-y-3 mb-4">
              {assignments.map((assignment, i) => (
                <div 
                  key={i}
                  className={`group relative overflow-hidden rounded-xl p-4 transition-all duration-300 cursor-pointer ${
                    assignment.priority === 'urgent'
                      ? 'bg-red-500/10 border border-red-500/30'
                      : 'bg-slate-800/50 border border-slate-700 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className={`text-xs font-semibold px-2 py-1 rounded bg-gradient-to-r ${assignment.color} text-white`}>
                      {assignment.subject}
                    </span>
                    <span className={`text-xs font-bold ${
                      assignment.priority === 'urgent' ? 'text-red-400' : 'text-slate-400'
                    }`}>
                      {assignment.dueDate}
                    </span>
                  </div>
                  <p className="text-white font-semibold text-sm">{assignment.title}</p>
                  {assignment.priority === 'urgent' && (
                    <div className="mt-2 flex items-center gap-1 text-xs text-red-400">
                      <Zap className="w-3 h-3" />
                      <span>Urgent - Due tomorrow!</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <Link 
              to="/student/assignments"
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/50 group"
            >
              View All Assignments
              <ArrowUpRight className="w-4 h-4 group-hover:scale-125 transition-transform" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Marks - 2 cols */}
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/10 rounded-full filter blur-3xl"></div>
          
          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xl font-bold text-white">Recent Test Marks</h3>
              </div>
              <Link to="/student/marks" className="text-sm text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1">
                Full Report <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentMarks.map((mark, i) => {
                const percentage = (mark.marks / mark.total) * 100;
                const colors = {
                  emerald: 'from-emerald-500 to-teal-600',
                  blue: 'from-blue-500 to-cyan-600',
                  purple: 'from-purple-500 to-indigo-600',
                  orange: 'from-orange-500 to-red-600',
                };
                return (
                  <div 
                    key={i}
                    className="group relative overflow-hidden rounded-xl p-5 bg-slate-800/50 border border-slate-700 hover:border-slate-600 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm text-slate-400 font-medium mb-1">{mark.subject}</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-white">{mark.marks}</span>
                          <span className="text-sm text-slate-500">/{mark.total}</span>
                        </div>
                      </div>
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[mark.color]} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                        {mark.grade}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${colors[mark.color]} transition-all duration-1000 group-hover:animate-pulse`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-slate-500 mt-2">{percentage.toFixed(1)}% Score</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-6">
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full filter blur-3xl"></div>
          
          <div className="relative">
            <div className="flex items-center gap-2 mb-6">
              <Target className="w-5 h-5 text-white" />
              <h3 className="text-xl font-bold text-white">Quick Actions</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Profile', icon: User, link: '/profile' },
                { label: 'Marks', icon: BarChart3, link: '/student/marks' },
                { label: 'Fees', icon: DollarSign, link: '/student/fees' },
                { label: 'Library', icon: BookOpen, link: '/student/library' },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={i}
                    to={item.link}
                    className="group relative overflow-hidden bg-white/10 backdrop-blur-xl hover:bg-white/20 p-4 rounded-xl text-left transition-all duration-300 hover:scale-105 hover:-translate-y-1 border border-white/20"
                  >
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5 text-white" strokeWidth={2} />
                    </div>
                    <p className="text-sm font-semibold text-white">{item.label}</p>
                  </Link>
                );
              })}
            </div>

            {/* Motivational quote */}
            <div className="mt-6 p-4 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20">
              <div className="flex items-start gap-2">
                <Star className="w-4 h-4 text-yellow-300 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-white font-semibold">Keep Going!</p>
                  <p className="text-xs text-white/70 mt-1">
                    "Education is the passport to the future"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StudentDashboard;