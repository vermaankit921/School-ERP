// frontend/src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { 
  School, Mail, Lock, Eye, EyeOff, ArrowRight, 
  Users, BookOpen, UserCircle, Sun, Moon, ArrowUpRight,
  Sparkles, Check
} from 'lucide-react';
import Campus from './Campus';
import LoginGrid from './LoginGrid';
import './login-screen.css';

const Login = () => {
  const [selectedRole, setSelectedRole] = useState('student');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // ONLY 3 Public Roles (Admin is completely isolated)
  const roles = [
    { id: 'student', label: 'Student', icon: Users },
    { id: 'teacher', label: 'Teacher', icon: BookOpen },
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
      login(user, token, profile, remember);
      toast.success(`Welcome back, ${user.name}!`);

      const dashboards = {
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
  };

  const [light, setLight] = useState(() => localStorage.getItem('login-theme') === 'light');
  const [remember, setRemember] = useState(false);
  const [demo, setDemo] = useState(false);
  const changeField = e => {
    setDemo(false);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return <div className="school-login" data-light={light}>
    <LoginGrid light={light}/>
    <header>
      <div className="sl-brand"><span><School size={24}/></span>SchoolERP</div>
      <Link to="/admission">Apply for admission <ArrowUpRight size={17}/></Link>
      <button aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} onClick={()=>{
        localStorage.setItem('login-theme', light ? 'dark' : 'light');
        setLight(!light);
      }}>{light ? <Moon size={19}/> : <Sun size={19}/>}</button>
    </header>
    <main>
      <section className="sl-intro">
        <h1>Your school.<br/><span>All in one place.</span></h1>
        <p>From class schedules to report cards, stay connected with your school every day.</p>
        <Campus/>
      </section>
      <section className="sl-panel" aria-label="School sign in">
        <h2>Welcome back</h2>
        <p>Choose your role to sign in.</p>
        <div className="sl-roles" role="group" aria-label="Choose your role">
          {roles.map(({id,label,icon:Icon})=><button key={id} disabled={loading} aria-pressed={selectedRole===id} onClick={()=>{
            if (id===selectedRole) return;
            setSelectedRole(id);
            setShowPassword(false);
            setDemo(false);
            setFormData({email:'',password:''});
          }}><Icon size={17}/>{label}</button>)}
        </div>
        <form onSubmit={handleSubmit}>
          <label htmlFor="sl-email">Email address</label>
          <div className="sl-field"><Mail size={18}/><input id="sl-email" name="email" type="email" required autoComplete="username" value={formData.email} onChange={changeField} placeholder="you@school.com"/></div>
          <label htmlFor="sl-password">Password</label>
          <div className="sl-field"><Lock size={18}/><input id="sl-password" name="password" required autoComplete="current-password" type={showPassword?'text':'password'} value={formData.password} onChange={changeField} placeholder="Enter your password"/>
            <button type="button" aria-label={showPassword?'Hide password':'Show password'} onClick={()=>setShowPassword(!showPassword)}>{showPassword?<EyeOff size={18}/>:<Eye size={18}/>}</button>
          </div>
          <div className="sl-options">
            <label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>Remember me</label>
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
          <button className="sl-submit" disabled={loading}>{loading?'Signing in…':'Sign in'} <ArrowRight size={18}/></button>
        </form>
        <button className="sl-demo" disabled={loading} onClick={()=>{setShowPassword(false);setDemo(true);handleDemoFill();}}>
          {demo?<Check size={16}/>:<Sparkles size={16}/>} {demo?'Demo account ready':'Use demo account'}
        </button>
      </section>
    </main>
  </div>;
};

export default Login;
