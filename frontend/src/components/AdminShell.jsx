import { useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, GraduationCap, Users, UserCog, School, ClipboardCheck,
  IndianRupee, Wallet, FileText, ClipboardList, BookOpen, Library, Bus,
  FileBadge, Bell, Upload, Activity, BarChart3, UserCircle, LogOut, Award,
  TrendingUp, Calendar, Menu, X, CalendarClock, Clock, AlertCircle, Sun, Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSocket } from '../context/SocketContext';
import GlobalSearch from './GlobalSearch';
import NotificationBell from './NotificationBell';
import './admin-shell.css';

const sections = [
  ['Overview', [
    ['dashboard','Dashboard', LayoutDashboard], ['reports','Reports', BarChart3],
  ]],
  ['People', [
    ['admissions','Admissions',FileBadge],['students','Students',GraduationCap],
    ['teachers','Teachers',UserCog],['parents','Parents',Users],['leaves','Leaves', Clock],
  ]],
  ['Academics', [
    ['classes','Classes', School],['timetable','Timetable',CalendarClock],
    ['attendance','Attendance',ClipboardCheck],['exams','Exams',FileText],
    ['assignments','Assignments',ClipboardList],['materials','Materials',BookOpen],
    ['promotion','Promotion',TrendingUp],['certificates','Certificates',Award],
  ]],
  ['Finance', [
    ['fees','Fees',IndianRupee],['fee-defaulters','Fee Defaulters',AlertCircle],['salaries','Salaries',Wallet],
  ]],
  ['Campus', [
    ['calendar','Academic Calendar',Calendar],['notices','Notices',Bell],['library','Library',Library],['transport','Transport',Bus],
  ]],
  ['System', [
    ['bulk-import','Bulk Import',Upload],['live-activity','Live Activity',Activity],['activity-logs','Activity Logs',ClipboardList],
  ]],
];

function Navigation({close}) {
  const {logout} = useAuth();
  const menu = useRef(null);
  const {pathname} = useLocation();
  useEffect(()=>{
    const active = menu.current.querySelector('[aria-current]');
    if (active) menu.current.scrollTop = Math.max(0,active.offsetTop - menu.current.clientHeight/2);
  },[pathname]);
  return <>
    <div className="erp-logo"><span><School size={20}/></span>SchoolERP
      {close && <button onClick={close} aria-label="Close menu"><X size={19}/></button>}
    </div>
    <nav aria-label="Administration" ref={menu}>
      {sections.map(([name,items])=><div key={name}>
        <h2>{name}</h2>
        {items.map(([slug,label,Icon])=><NavLink key={slug} to={'/admin/'+slug} onClick={close}>
          <Icon size={17} strokeWidth={1.8}/>{label}
        </NavLink>)}
      </div>)}
    </nav>
    <footer>
      <NavLink to="/profile" onClick={close}><UserCircle size={18}/>My Profile</NavLink>
      <button onClick={logout}><LogOut size={17}/>Logout</button>
    </footer>
  </>;
}

export default function AdminShell({children}) {
  const {user} = useAuth();
  const {isDark,toggleTheme} = useTheme();
  const socket = useSocket();
  const drawer = useRef(null);
  const {pathname} = useLocation();
  const group = sections.find(([,items])=>items.some(([slug])=>pathname==='/admin/'+slug));
  useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});},[pathname]);
  return <div className="erp-shell">
    <aside className="erp-rail"><Navigation/></aside>
    <dialog ref={drawer} aria-label="Admin menu" onClick={e=>{if(e.target===drawer.current) drawer.current.close();}}>
      <div className="erp-rail"><Navigation close={()=>drawer.current.close()}/></div>
    </dialog>
    <div className="erp-body">
      <div className="erp-bar">
        <button className="erp-open" aria-label="Open menu" onClick={()=>{
          drawer.current.showModal();
          drawer.current.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
        }}><Menu size={20}/></button>
        <strong><span>Admin</span><b>/</b>{group?.[0] || 'Account'}</strong>
        <div className="erp-tools">
          <GlobalSearch/>
          <span className="erp-online" data-online={!!socket?.isConnected}>{socket?.isConnected ? (socket.onlineUsers?.length ?? 0)+' online' : 'Offline'}</span>
          <NotificationBell/>
          <button aria-label={isDark?'Switch to light mode':'Switch to dark mode'} onClick={toggleTheme}>
            {isDark?<Sun size={18}/>:<Moon size={18}/>}
          </button>
          <Link to="/profile" aria-label="Open profile" title={user?.name}>{user?.name?.[0]?.toUpperCase() || 'A'}</Link>
        </div>
      </div>
      <main className="erp-content" key={pathname}>{children}</main>
    </div>
  </div>;
}
