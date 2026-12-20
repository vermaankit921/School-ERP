// frontend/src/pages/AdminLogin.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { 
  Shield, Mail, Lock, Eye, EyeOff, ArrowRight, 
  Terminal, ShieldCheck, AlertCircle, FileQuestion, ArrowLeft
} from 'lucide-react';
import SpotlightEffect from '../components/effects/SpotlightEffect';
import MagneticGrid from '../components/effects/MagneticGrid';

// Exact Master Gateway Key
const MASTER_GATEWAY_KEY = import.meta.env.VITE_ADMIN_GATEWAY_KEY || 'Ankit@MNIT2025';

const AdminLogin = () => {
  const [searchParams] = useSearchParams();
  const [isAuthorizedGate, setIsAuthorizedGate] = useState(false);
  const [checkingKey, setCheckingKey] = useState(true);

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // STRICT VALIDATION: URL key must match EXACTLY every single time
  useEffect(() => {
    const keyParam = searchParams.get('key');
    
    // Agar key bilkul exact match karegi tabhi gate khulega
    if (keyParam && keyParam.trim() === MASTER_GATEWAY_KEY.trim()) {
      setIsAuthorizedGate(true);
    } else {
      // Galat key ya bina key ke turant lock!
      setIsAuthorizedGate(false);
      sessionStorage.removeItem('admin_gate_unlocked');
    }
    setCheckingKey(false);
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await API.post('/auth/admin-login', {
        email: formData.email,
        password: formData.password,
        gatewayKey: searchParams.get('key') || MASTER_GATEWAY_KEY,
      });

      const { user, token, profile } = response.data;
      login(user, token, profile);
      toast.success(`Welcome back, Administrator ${user.name}!`);
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Administrative verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setFormData({
      email: 'admin@school.com',
      password: 'admin123'
    });
    toast.success('Admin credentials loaded');
  };

  if (checkingKey) {
    return <div className="min-h-screen bg-[#09090b]" />;
  }

  // ==========================================
  // DECOY TRAP: Show Realistic 404 if Secret Key is Invalid or Missing
  // ==========================================
  if (!isAuthorizedGate) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#09090b] text-white p-6 font-sans">
        <div className="text-center space-y-5 max-w-md">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center mx-auto text-zinc-500 shadow-xl">
            <FileQuestion className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-6xl font-bold tracking-tight text-zinc-300 font-mono">404</h1>
            <h2 className="text-xl font-medium text-zinc-200">Page Not Found</h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              The page you are looking for doesn't exist, has been removed, or is temporarily unavailable.
            </p>
          </div>

          <div className="pt-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-zinc-200 transition-all shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Portal</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // REAL ADMIN GATEWAY (Rendered ONLY when Key Matches 100%)
  // ==========================================
  return (
    <div className="min-h-screen flex bg-[#09090b] font-sans selection:bg-rose-500/30">
      
      {/* Left Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#09090b] border-r border-white/[0.05]">
        <MagneticGrid
          gridColor="rgba(255, 255, 255, 0.03)"
          dotColor="rgba(255, 255, 255, 0.18)"
          glowColor="rgba(244, 63, 94, 0.95)"
          cellSize={40}
          magneticRadius={180}
          magneticStrength={24}
          dotSize={1}
          maxDotGrowth={1.2}
        />

        <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-rose-500/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="relative z-10 w-full flex flex-col justify-between p-12 lg:p-16 xl:p-20 pointer-events-none">
          <div className="flex items-center gap-3 text-white pointer-events-auto">
            <div className="w-10 h-10 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
              <Shield className="w-5 h-5 text-rose-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-medium tracking-tight">SchoolERP</span>
              <span className="text-[10px] font-mono tracking-widest text-rose-400 uppercase -mt-1">Encrypted Gateway</span>
            </div>
          </div>

          <div className="max-w-md pointer-events-auto mt-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono mb-6">
              <Terminal className="w-3.5 h-3.5" />
              <span>CLEARANCE KEY AUTHORIZED</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-medium text-white tracking-tight leading-[1.1] mb-6">
              Institutional Command & Management Console.
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Isolated administrative gateway with comprehensive RBAC controls, live telemetry, and full data governance.
            </p>
            
            <div className="mt-8 flex items-center gap-2 text-sm text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-rose-400" />
              <span>Zero-Trust Session Isolation Active</span>
            </div>
          </div>

          <SpotlightEffect 
            className="mt-12 bg-white/[0.02] backdrop-blur-md rounded-2xl p-6 border border-white/[0.05] pointer-events-auto w-full max-w-md"
            spotlightColor="rgba(244, 63, 94, 0.1)"
          >
            <div className="relative z-10 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs text-zinc-400 leading-relaxed">
                <p className="font-medium text-white mb-1">Restricted Access Warning</p>
                This gateway is strictly reserved for authorized system administrators. All authentication attempts and network origins are logged.
              </div>
            </div>
          </SpotlightEffect>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative overflow-hidden bg-[#09090b]">
        <MagneticGrid
          gridColor="rgba(255, 255, 255, 0.02)"
          dotColor="rgba(255, 255, 255, 0.12)"
          glowColor="rgba(244, 63, 94, 0.8)"
          cellSize={40}
          magneticRadius={150}
          magneticStrength={20}
          dotSize={1}
          maxDotGrowth={1.2}
        />

        <SpotlightEffect 
          className="w-full max-w-[420px] relative z-10 bg-[#09090b]/80 backdrop-blur-xl p-8 rounded-3xl border border-white/[0.08]"
          spotlightColor="rgba(255, 255, 255, 0.05)"
        >
          <div className="lg:hidden flex justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-rose-400" />
              </div>
              <span className="text-lg font-medium text-white tracking-tight">Admin Console</span>
            </div>
          </div>

          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-mono mb-3">
              <Shield className="w-3.5 h-3.5" />
              <span>ADMINISTRATOR GATEWAY</span>
            </div>
            <h2 className="text-2xl font-medium text-white tracking-tight mb-2">
              Security Clearance
            </h2>
            <p className="text-sm text-zinc-400">
              Provide master administrative credentials to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-zinc-300">
                Admin Email
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-zinc-500 group-focus-within:text-rose-400 transition-colors" />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="block w-full pl-10 pr-3 py-2.5 bg-[#09090b] border border-white/[0.1] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-rose-500/50 focus:ring-1 focus:ring-rose-500/50 transition-all sm:text-sm font-mono"
                  placeholder="admin@school.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-zinc-300">
                  Master Password
                </label>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-zinc-500 group-focus-within:text-rose-400 transition-colors" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="block w-full pl-10 pr-10 py-2.5 bg-[#09090b] border border-white/[0.1] rounded-xl text-white placeholder-zinc-600 focus:outline-none focus:border-rose-500/50 focus:ring-1 focus:ring-rose-500/50 transition-all sm:text-sm font-mono"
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

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl shadow-sm text-sm font-medium text-white bg-rose-600/20 border border-rose-500/30 hover:bg-rose-600/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  Verify System Clearance
                  <ArrowRight className="w-4 h-4 text-rose-400" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/[0.05]">
            <div className="flex items-center justify-between bg-white/[0.02] border border-white/[0.05] p-3 rounded-lg">
              <div className="text-xs text-zinc-400 font-mono">
                <div>Root: admin@school.com</div>
                <div>Pass: admin123</div>
              </div>
              <button 
                onClick={handleDemoFill}
                className="text-xs font-medium text-rose-400 hover:text-rose-300 px-3 py-1.5 rounded bg-rose-500/10 transition-colors"
              >
                Autofill
              </button>
            </div>
          </div>
        </SpotlightEffect>

        <div className="absolute bottom-8 text-center w-full z-10 pointer-events-auto">
          <p className="text-sm text-zinc-500">
            Student or Staff member?{' '}
            <Link to="/login" className="font-medium text-zinc-300 hover:text-white transition-colors">
              Access Standard Portal
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default AdminLogin;