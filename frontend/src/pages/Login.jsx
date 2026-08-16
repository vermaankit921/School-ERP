import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { 
  School, Mail, Lock, Eye, EyeOff, ArrowRight, 
  Shield, Zap, Users, Award, Sparkles, TrendingUp,
  CheckCircle2, Star, Rocket
} from 'lucide-react';
import SpotlightEffect from '../components/effects/SpotlightEffect';
import MagneticGrid from '../components/effects/MagneticGrid';

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('admin');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const roles = [
    { 
      id: 'admin', 
      label: 'Admin', 
      icon: Shield,
      gradient: 'from-violet-600 to-indigo-600',
      shadow: 'shadow-violet-500/50',
      glow: 'rgba(139, 92, 246, 0.4)'
    },
    { 
      id: 'teacher', 
      label: 'Teacher', 
      icon: Users,
      gradient: 'from-blue-600 to-cyan-600',
      shadow: 'shadow-blue-500/50',
      glow: 'rgba(59, 130, 246, 0.4)'
    },
    { 
      id: 'student', 
      label: 'Student', 
      icon: Rocket,
      gradient: 'from-emerald-600 to-teal-600',
      shadow: 'shadow-emerald-500/50',
      glow: 'rgba(16, 185, 129, 0.4)'
    },
    { 
      id: 'parent', 
      label: 'Parent', 
      icon: Star,
      gradient: 'from-orange-600 to-pink-600',
      shadow: 'shadow-orange-500/50',
      glow: 'rgba(249, 115, 22, 0.4)'
    },
  ];

  const features = [
    { icon: Shield, title: 'Bank-Grade Security', desc: 'End-to-end encryption', color: 'from-blue-500 to-cyan-500' },
    { icon: Zap, title: 'Lightning Fast', desc: 'Real-time updates', color: 'from-yellow-500 to-orange-500' },
    { icon: Users, title: '4 User Roles', desc: 'Perfect for everyone', color: 'from-emerald-500 to-teal-500' },
    { icon: Award, title: 'Premium Design', desc: 'Beautiful & Modern', color: 'from-pink-500 to-rose-500' },
  ];

  const stats = [
    { value: '12.5k+', label: 'Students', color: 'text-purple-300' },
    { value: '850+', label: 'Teachers', color: 'text-cyan-300' },
    { value: '98%', label: 'Satisfaction', color: 'text-emerald-300' },
    { value: '40+', label: 'Features', color: 'text-pink-300' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await API.post('/auth/login', {
        email: formData.email,
        password: formData.password,
        role: selectedRole,
      });

      const { user, token, profile } = response.data;
      login(user, token, profile);
      toast.success(`Welcome back, ${user.name}!`);

      const dashboards = {
        superadmin: '/admin/dashboard',
        admin: '/admin/dashboard',
        teacher: '/teacher/dashboard',
        student: '/student/dashboard',
        parent: '/parent/dashboard',
      };
      navigate(dashboards[user.role] || '/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const currentRole = roles.find(r => r.id === selectedRole);

  return (
    <div className="min-h-screen flex overflow-hidden bg-slate-950">
      {/* Left Side - Premium Branding with Magnetic Grid */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-900">
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-indigo-500/10 to-purple-500/20"></div>
        </div>

        {/* Magnetic Grid Effect */}
        <MagneticGrid 
          gridColor="rgba(255, 255, 255, 0.05)"
          glowColor="rgba(236, 72, 153, 0.5)"
          cellSize={50}
        />

        {/* Animated blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-purple-600 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute top-1/2 -right-20 w-96 h-96 bg-pink-600 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob" style={{ animationDelay: '2s' }}></div>
          <div className="absolute -bottom-20 left-1/3 w-96 h-96 bg-indigo-600 rounded-full mix-blend-screen filter blur-3xl opacity-30 animate-blob" style={{ animationDelay: '4s' }}></div>
        </div>

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-between px-12 xl:px-16 py-12 text-white w-full pointer-events-none">
          {/* Top - Logo */}
          <div className="animate-fade-in-down pointer-events-auto">
            <div className="flex items-center gap-3">
              <div className="relative w-14 h-14 group">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-white/5 rounded-2xl backdrop-blur-xl border border-white/20"></div>
                <div className="relative w-full h-full flex items-center justify-center">
                  <School className="w-7 h-7" strokeWidth={2} />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold font-display tracking-tight">SchoolERP</h1>
                <p className="text-xs text-white/60 font-medium tracking-wider uppercase">Premium Edition</p>
              </div>
            </div>
          </div>

          {/* Middle - Main Content */}
          <div className="space-y-8 animate-fade-in-up pointer-events-auto">
            {/* Trust badge */}
            <div className="inline-flex items-center gap-2 bg-white/[0.08] backdrop-blur-xl px-4 py-2.5 rounded-full border border-white/10 shadow-2xl hover:bg-white/[0.12] transition-all cursor-default">
              <div className="flex -space-x-1">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 border-2 border-purple-900"></div>
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 border-2 border-purple-900"></div>
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-cyan-500 border-2 border-purple-900"></div>
              </div>
              <span className="text-sm font-medium">Trusted by 500+ Schools</span>
              <Sparkles className="w-4 h-4 text-yellow-300" />
            </div>

            {/* Heading */}
            <div>
              <h2 className="text-5xl xl:text-6xl 2xl:text-7xl font-bold leading-[1.1] mb-6 font-display tracking-tight">
                Transform<br />
                <span className="relative inline-block">
                  <span className="bg-gradient-to-r from-pink-200 via-purple-200 to-indigo-200 bg-clip-text text-transparent">
                    Education
                  </span>
                  <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full"></div>
                </span>
                <br />with Us
              </h2>
              <p className="text-lg xl:text-xl text-white/70 max-w-lg leading-relaxed">
                The most advanced School ERP platform. Manage everything in one beautiful place.
              </p>
            </div>

            {/* Features Grid with Spotlight Effect */}
            <div className="grid grid-cols-2 gap-3 max-w-xl">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <SpotlightEffect 
                    key={i}
                    className="group relative bg-white/[0.03] backdrop-blur-xl rounded-2xl p-4 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] hover:-translate-y-0.5 cursor-default"
                    spotlightColor="rgba(139, 92, 246, 0.2)"
                  >
                    <div className="relative z-10">
                      <div className={`inline-flex w-10 h-10 rounded-xl bg-gradient-to-br ${feature.color} items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5 text-white" strokeWidth={2} />
                      </div>
                      <h3 className="font-bold text-sm mb-1">{feature.title}</h3>
                      <p className="text-xs text-white/50">{feature.desc}</p>
                    </div>
                  </SpotlightEffect>
                );
              })}
            </div>

            {/* Stats */}
            <div className="flex items-center gap-8 pt-6 border-t border-white/10">
              {stats.map((stat, i) => (
                <div key={i}>
                  <p className={`text-3xl xl:text-4xl font-bold ${stat.color} font-display`}>
                    {stat.value}
                  </p>
                  <p className="text-xs text-white/50 mt-1 font-medium uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom - Testimonial with Spotlight */}
          <SpotlightEffect 
            className="bg-white/[0.03] backdrop-blur-xl rounded-2xl p-5 border border-white/10 pointer-events-auto"
            spotlightColor="rgba(236, 72, 153, 0.2)"
          >
            <div className="relative z-10 flex items-start gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-lg">
                A
              </div>
              <div>
                <div className="flex items-center gap-1 mb-1">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-white/80 leading-relaxed">
                  "This ERP has revolutionized how we manage our school. Highly recommended!"
                </p>
                <p className="text-xs text-white/50 mt-2">
                  <span className="font-semibold">Ankit V.</span> · Principal
                </p>
              </div>
            </div>
          </SpotlightEffect>
        </div>
      </div>

      {/* Right Side - Login Form with Magnetic Grid */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12 bg-slate-950 relative overflow-hidden">
        {/* Magnetic Grid on Right Side */}
        <MagneticGrid 
          gridColor="rgba(255, 255, 255, 0.03)"
          glowColor={currentRole.glow}
          cellSize={40}
        />

        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full filter blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full filter blur-3xl pointer-events-none"></div>

        <div className="w-full max-w-md relative z-10 animate-fade-in-up">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl shadow-purple-500/30">
                <School className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white font-display">SchoolERP</h1>
            </div>
          </div>

          {/* Main Card with Spotlight */}
          <SpotlightEffect 
            className="relative bg-slate-900/80 backdrop-blur-2xl rounded-3xl border border-white/10 p-8 lg:p-10 shadow-2xl"
            spotlightColor={currentRole.glow}
          >
            {/* Top gradient line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>

            <div className="relative z-10">
              {/* Header */}
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-3 py-1 mb-4">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-white/70 font-medium">Secure Login</span>
                </div>
                <h2 className="text-3xl font-bold text-white mb-2 font-display">
                  Welcome back
                </h2>
                <p className="text-slate-400 text-sm">
                  Sign in to your account to continue your journey
                </p>
              </div>

              {/* Role Selection */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-white/70 mb-3 uppercase tracking-wider">
                  Select Your Role
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    const isSelected = selectedRole === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setSelectedRole(role.id)}
                        className={`relative py-3.5 px-4 rounded-xl text-sm font-semibold transition-all duration-300 overflow-hidden group ${
                          isSelected
                            ? `bg-gradient-to-br ${role.gradient} text-white shadow-xl ${role.shadow} scale-[1.02]`
                            : 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:border-white/20 hover:text-white'
                        }`}
                      >
                        {isSelected && (
                          <>
                            <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          </>
                        )}
                        <div className="relative flex items-center justify-center gap-2">
                          <Icon className="w-4 h-4" strokeWidth={2.5} />
                          <span>{role.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center pointer-events-none">
                      <Mail className="w-5 h-5 text-slate-500 group-focus-within:text-purple-400 transition-colors" strokeWidth={2} />
                    </div>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:bg-white/[0.07] focus:ring-4 focus:ring-purple-500/20 transition-all duration-300 text-sm"
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-white/70 mb-2 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute left-0 top-0 bottom-0 w-12 flex items-center justify-center pointer-events-none">
                      <Lock className="w-5 h-5 text-slate-500 group-focus-within:text-purple-400 transition-colors" strokeWidth={2} />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-12 pr-12 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:bg-white/[0.07] focus:ring-4 focus:ring-purple-500/20 transition-all duration-300 text-sm"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 top-0 bottom-0 w-12 flex items-center justify-center text-slate-500 hover:text-purple-400 transition-colors">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Remember & Forgot */}
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input type="checkbox" className="w-4 h-4 rounded border-white/20 bg-white/5 text-purple-500 focus:ring-purple-500 focus:ring-offset-slate-900" />
                    <span className="text-white/60 group-hover:text-white transition-colors">
                      Remember me
                    </span>
                  </label>
                  <Link to="/forgot-password" className="text-purple-400 hover:text-purple-300 font-semibold transition-colors">
                    Forgot password?
                  </Link>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-4 rounded-xl font-semibold text-white shadow-2xl transition-all duration-300 relative overflow-hidden group ${
                    loading ? 'bg-slate-700 cursor-not-allowed' : `bg-gradient-to-r ${currentRole.gradient} hover:shadow-2xl ${currentRole.shadow} hover:scale-[1.02]`
                  }`}
                >
                  {!loading && (
                    <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                  )}
                  <span className="relative flex items-center justify-center gap-2">
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In to {currentRole.label} Panel
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
                      </>
                    )}
                  </span>
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-slate-900 px-3 text-slate-500 uppercase tracking-wider">Or</span>
                </div>
              </div>

              {/* Demo Credentials */}
              <div className={`relative overflow-hidden rounded-2xl p-4 border border-white/10 bg-gradient-to-br ${currentRole.gradient} bg-opacity-10`}>
                <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl"></div>
                <div className="relative flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${currentRole.gradient} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white mb-2">Demo Credentials</p>
                    <div className="space-y-1 text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span className="text-slate-300">{selectedRole}@school.com</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Lock className="w-3 h-3 text-slate-400" />
                        <span className="text-slate-300">{selectedRole}123</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      setFormData({
                        email: `${selectedRole}@school.com`,
                        password: `${selectedRole}123`
                      });
                      toast.success('Credentials filled!');
                    }}
                    className="text-xs text-purple-400 hover:text-purple-300 font-semibold whitespace-nowrap"
                  >
                    Use →
                  </button>
                </div>
              </div>

              {/* Sign Up Link */}
              <div className="text-center mt-6 text-sm">
                <span className="text-slate-400">New to School ERP? </span>
                <Link to="/admission" className="font-semibold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent hover:from-purple-300 hover:to-pink-300 transition-all">
                  Apply for Admission →
                </Link>
              </div>
            </div>
          </SpotlightEffect>

          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-6 mt-6 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>SSL Encrypted</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>GDPR Compliant</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>Award Winning</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;