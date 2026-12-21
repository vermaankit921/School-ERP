// frontend/src/pages/AdminLogin.jsx
import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import {
  School, Mail, Lock, Eye, EyeOff, ArrowRight,
  UserCog, ShieldCheck, Sun, Moon, FileQuestion, ArrowLeft
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import LoginGrid from './LoginGrid';
import './login-screen.css';
import './admin-entry.css';

// Exact Master Gateway Key
const MASTER_GATEWAY_KEY = import.meta.env.VITE_ADMIN_GATEWAY_KEY || 'Ankit@MNIT2025';

const AdminLogin = () => {
  const { isDark, toggleTheme } = useTheme();
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const keyParam = searchParams.get('key');
  const isAuthorizedGate = Boolean(keyParam && keyParam.trim() === MASTER_GATEWAY_KEY.trim());
  useEffect(() => {
    if (!isAuthorizedGate) sessionStorage.removeItem('admin_gate_unlocked');
  }, [isAuthorizedGate]);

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

  };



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
    <div className="school-login admin-entry" data-light={!isDark}>
      <LoginGrid light={!isDark}/>
      <header>
        <div className="sl-brand"><span><School size={23}/></span>SchoolERP</div>
        <Link to="/login"><ArrowLeft size={16}/>School portal</Link>
        <button onClick={toggleTheme} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
          {isDark ? <Sun size={18}/> : <Moon size={18}/>}
        </button>
      </header>
      <main>
        <section className="sl-panel" aria-labelledby="admin-title">
          <div className="entry-band">
            <div className="entry-emblem"><ShieldCheck size={26} strokeWidth={1.7}/></div>
            <div>
              <span>SchoolERP</span>
              <h1 id="admin-title">Administration</h1>
            </div>
            <svg aria-hidden="true" viewBox="0 0 160 130">
              {Array.from({length:15},(_,i)=><ellipse key={i} cx={116+i*2} cy="63" rx={39+i*5} ry={88+i*4}
                transform="rotate(38 116 63)" stroke="currentColor" fill="none"/>)}
            </svg>
          </div>
          <div className="entry-fields">
            <h2>Admin sign in</h2>
            <p>Use your school administrator account.</p>
            <form onSubmit={handleSubmit}>
              <label htmlFor="admin-email">Email address</label>
              <div className="sl-field">
                <Mail size={18}/>
                <input id="admin-email" type="email" required autoComplete="username" placeholder="Enter your email"
                  value={formData.email} onChange={e=>setFormData({...formData,email:e.target.value})}/>
              </div>
              <label htmlFor="admin-pass">Password</label>
              <div className="sl-field">
                <Lock size={18}/>
                <input id="admin-pass" type={showPassword ? 'text' : 'password'} required autoComplete="current-password"
                  placeholder="Enter your password" value={formData.password} onChange={e=>setFormData({...formData,password:e.target.value})}/>
                <button type="button" onClick={()=>setShowPassword(!showPassword)} aria-label={showPassword?'Hide password':'Show password'}>
                  {showPassword?<EyeOff size={18}/>:<Eye size={18}/>}
                </button>
              </div>
              <button type="submit" className="sl-submit" disabled={loading}>
                {loading?'Signing in…':'Sign in to admin'} <ArrowRight size={17}/>
              </button>
            </form>
            <button className="sl-demo" type="button" disabled={loading} onClick={()=>{setShowPassword(false);handleDemoFill();}}>
              <UserCog size={17}/>Use demo account
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminLogin;
