import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { 
  School, Mail, Lock, Eye, EyeOff, ArrowRight, 
  Shield, Users, BookOpen, UserCircle, CheckCircle2,
  Quote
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

  // Cleaned up roles without tacky rainbow gradients
  const roles = [
    { id: 'admin', label: 'Admin', icon: Shield },
    { id: 'teacher', label: 'Teacher', icon: BookOpen },
    { id: 'student', label: 'Student', icon: Users },
    { id: 'parent', label: 'Parent', icon: UserCircle },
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
      toast.error(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setFormData({
      email: `${selectedRole}@school.com`,
      password: `${selectedRole}123`
    });
    toast.success('Demo credentials loaded');
  };

  return (
    <div className="min-h-screen flex bg-[#09090b] font-sans selection:bg-indigo-500/30">
      
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#09090b] border-r border-white/[0.05]">
        
        {/* Retained Magnetic Grid - Made subtle & professional */}
        {/* Left panel */}
<MagneticGrid
  gridColor="rgba(255, 255, 255, 0.03)"
  dotColor="rgba(255, 255, 255, 0.18)"
  glowColor="rgba(129, 140, 248, 0.95)"
  cellSize={40}
  magneticRadius={180}
  magneticStrength={24}
  dotSize={1}
  maxDotGrowth={1.2}
/>

        {/* Minimal Background Blur */}
        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative z-10 w-full flex flex-col justify-between p-12 lg:p-16 xl:p-20 pointer-events-none">
          
          {/* Logo */}
          <div className="flex items-center gap-3 text-white pointer-events-auto">
            <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <School className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-lg font-medium tracking-tight">SchoolERP</span>
          </div>

          {/* Clean Typography - No fake buzzwords */}
          <div className="max-w-md pointer-events-auto mt-12">
            <h1 className="text-4xl lg:text-5xl font-medium text-white tracking-tight leading-[1.1] mb-6">
              The operating system for modern schools.
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Connect administrators, teachers, students, and parents in one unified, secure platform.
            </p>
            
            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-[#09090b] flex items-center justify-center">
                    <UserCircle className="w-4 h-4 text-zinc-400" />
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-zinc-400">
                <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                <span>Trusted by 500+ institutions</span>
              </div>
            </div>
          </div>

          {/* Retained SpotlightEffect for Testimonial - Clean styling */}
          <SpotlightEffect 
            className="mt-12 bg-white/[0.02] backdrop-blur-md rounded-2xl p-6 border border-white/[0.05] pointer-events-auto w-full max-w-md"
            spotlightColor="rgba(79, 70, 229, 0.1)"
          >
            <div className="relative z-10">
              <Quote className="w-6 h-6 text-indigo-500/50 mb-4" />
              <p className="text-zinc-300 text-sm leading-relaxed mb-4">
                "This platform has completely transformed how we handle daily operations. It's fast, reliable, and incredibly intuitive for our staff."
              </p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-medium text-sm">
                  SJ
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Sarah Jenkins</p>
                  <p className="text-xs text-zinc-500">Principal, Oakwood Academy</p>
                </div>
              </div>
            </div>
          </SpotlightEffect>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden bg-[#09090b]">
        
        {/* Subtle grid on right side too */}
        {/* Right panel */}
<MagneticGrid
  gridColor="rgba(255, 255, 255, 0.02)"
  dotColor="rgba(255, 255, 255, 0.12)"
  glowColor="rgba(129, 140, 248, 0.8)"
  cellSize={40}
  magneticRadius={150}
  magneticStrength={20}
  dotSize={1}
  maxDotGrowth={1.2}
/>

        {/* Spotlight wrapped around the main form - Solid base so inputs are readable */}
        <SpotlightEffect 
          className="w-full max-w-[420px] relative z-10 bg-[#09090b]/80 backdrop-blur-xl p-8 rounded-3xl border border-white/[0.08]"
          spotlightColor="rgba(255, 255, 255, 0.05)"
        >
          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-500/10 border border-indigo-500/20 rounded-lg flex items-center justify-center">
                <School className="w-4 h-4 text-indigo-400" />
              </div>
              <span className="text-lg font-medium text-white tracking-tight">SchoolERP</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-medium text-white tracking-tight mb-2">
              Welcome back
            </h2>
            <p className="text-sm text-zinc-400">
              Enter your credentials to access your account.
            </p>
          </div>

          {/* Clean Role Selector - Grid layout but elegant */}
          <div className="grid grid-cols-2 gap-2 mb-8">
            {roles.map((role) => {
              const Icon = role.icon;
              const isSelected = selectedRole === role.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => {
                    setSelectedRole(role.id);
                    setFormData({ email: '', password: '' });
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition-all duration-200 border ${
                    isSelected
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300'
                      : 'bg-transparent border-white/[0.08] text-zinc-400 hover:bg-white/[0.02] hover:text-zinc-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{role.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email Input */}
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-zinc-300">
                Email address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="block w-full pl-10 pr-3 py-2.5 bg-[#09090b] border border-white/[0.1] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all sm:text-sm"
                  placeholder={`name@school.com`}
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-zinc-300">
                  Password
                </label>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="block w-full pl-10 pr-10 py-2.5 bg-[#09090b] border border-white/[0.1] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all sm:text-sm"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Actions Row */}
            <div className="flex items-center justify-between pt-1 pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4 w-4 bg-[#09090b] border-white/[0.1] rounded text-indigo-500 focus:ring-indigo-500/30 focus:ring-offset-0 cursor-pointer transition-colors"
                />
                <span className="text-sm text-zinc-400 select-none">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors">
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl shadow-sm text-sm font-medium text-white bg-white/10 border border-white/[0.05] hover:bg-white/15 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Clean Demo Info */}
          <div className="mt-6 pt-6 border-t border-white/[0.05]">
            <div className="flex items-center justify-between bg-white/[0.02] border border-white/[0.05] p-3 rounded-lg">
              <div className="text-xs text-zinc-400 font-mono">
                <div>User: {selectedRole}@school.com</div>
                <div>Pass: {selectedRole}123</div>
              </div>
              <button 
                onClick={handleDemoFill}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 px-3 py-1.5 rounded bg-indigo-500/10 transition-colors"
              >
                Autofill
              </button>
            </div>
          </div>
        </SpotlightEffect>

        {/* Footer Link */}
        <div className="absolute bottom-8 text-center w-full z-10 pointer-events-auto">
          <p className="text-sm text-zinc-500">
            Don't have an account?{' '}
            <Link to="/admission" className="font-medium text-zinc-300 hover:text-white transition-colors">
              Apply for admission
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;