import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  PanelLeftClose, PanelLeftOpen, LayoutDashboard, GraduationCap, Users, UserCog, School, ClipboardCheck,
  IndianRupee, Wallet, FileText, ClipboardList, BookOpen, Library, Bus,
  FileBadge, Bell, Upload, Activity, BarChart3, UserCircle, LogOut, Award,
  TrendingUp, Calendar, Menu, X, CalendarClock, Clock, AlertCircle, Sun, Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthState';
import { useTheme } from '../context/ThemeState';
import { useSocket } from '../context/SocketState';
import GlobalSearch from './GlobalSearch';
import NotificationBell from './NotificationBell';
import DecisionDialog from './DecisionDialog';
import './admin-shell.css';
import './admin-details.css';
import './portal.css';

const adminSections = [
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


const menus = {
  student: [
    ['Overview', [['dashboard','Dashboard',LayoutDashboard],['schedule','Timetable',CalendarClock]]],
    ['Academics', [['attendance','Attendance',ClipboardCheck],['marks','Results',BarChart3],['assignments','Assignments',ClipboardList],['materials','Study materials',BookOpen]]],
    ['Campus', [['fees','Fees',IndianRupee],['library','Library',Library],['notices','Notices',Bell],['/calendar','Calendar',Calendar]]],
  ],
  teacher: [
    ['Overview', [['dashboard','Dashboard',LayoutDashboard],['timetable','Timetable',CalendarClock]]],
    ['Classroom', [['attendance','Mark attendance',ClipboardCheck],['view-attendance','Attendance reports',BarChart3],['marks','Exams & marks',FileText],['assignments','Assignments',ClipboardList],['materials','Study materials',BookOpen]]],
    ['Staff', [['salary','Salary',Wallet],['leave','Leave',Clock],['notices','Notices',Bell],['/calendar','Calendar',Calendar]]],
  ],
  parent: [
    ['Overview', [['dashboard','Dashboard',LayoutDashboard],['children','My children',Users],['fees','Fees',IndianRupee]]],
    ['Campus', [['notices','Notices',Bell],['/calendar','Calendar',Calendar]]],
  ],
};

function pathFor(role,slug) {
  return slug.startsWith('/') ? slug : '/' + role + '/' + slug;
}

function Navigation({close,role,sections}) {
  const {logout} = useAuth();
  const menu = useRef(null);
  const {pathname} = useLocation();
  useEffect(()=>{
    const active = menu.current.querySelector('[aria-current]');
    if (active) menu.current.scrollTop = Math.max(0,active.offsetTop - menu.current.clientHeight/2);
  },[pathname]);
  return <>
    <div className="erp-logo"><span><School size={20}/></span><strong>SchoolERP</strong>
      {close && <button onClick={close} aria-label="Close menu"><X size={19}/></button>}
    </div>
    <nav aria-label={role==='admin'?'Administration':role+' navigation'} ref={menu}>
      {sections.map(([name,items])=><div key={name}>
        <h2>{name}</h2>
        {items.map(([slug,label,Icon])=><NavLink key={slug} title={label} aria-label={label} to={pathFor(role,slug)} onClick={close}>
          <Icon size={17} strokeWidth={1.8}/><span>{label}</span>
        </NavLink>)}
      </div>)}
    </nav>
    <footer>
      <NavLink to="/profile" title="My Profile" aria-label="My Profile" onClick={close}><UserCircle size={18}/><span>My Profile</span></NavLink>
      <button onClick={logout} title="Logout" aria-label="Logout"><LogOut size={17}/><span>Logout</span></button>
    </footer>
  </>;
}

export default function AdminShell({children}) {
  const {user} = useAuth();
  const role = Object.hasOwn(menus,user?.role) ? user.role : 'admin';
  const sections = menus[role] || adminSections;
  const label = role[0].toUpperCase()+role.slice(1);
  const {isDark,toggleTheme} = useTheme();
  const socket = useSocket();
  const drawer = useRef(null);
  const [compact,setCompact] = useState(()=>localStorage.getItem('admin-compact')==='yes');
  function toggleRail(){
    localStorage.setItem('admin-compact',compact?'no':'yes');
    setCompact(!compact);
  }
  const {pathname} = useLocation();
  const group = sections.find(([,items])=>items.some(([slug])=>pathname===pathFor(role,slug) || (slug==='children' && pathname.startsWith('/parent/child/'))));
  useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});},[pathname]);
  return <div className="erp-shell" data-portal={role} data-compact={compact}>
    <DecisionDialog/>
    <aside id="admin-rail" className="erp-rail"><Navigation role={role} sections={sections} /></aside>
    <dialog ref={drawer} aria-label={label+' menu'} onClick={e=>{if(e.target===drawer.current) drawer.current.close();}}>
      <div className="erp-rail"><Navigation role={role} sections={sections} close={()=>drawer.current.close()}/></div>
    </dialog>
    <div className="erp-body">
      <div className="erp-bar">
        <button className="erp-open" aria-label="Open menu" onClick={()=>{
          drawer.current.showModal();
          drawer.current.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
        }}><Menu size={20}/></button>
        <button className="erp-fold" aria-controls="admin-rail" aria-expanded={!compact}
          title={compact?'Expand sidebar':'Collapse sidebar'} onClick={toggleRail}>
          {compact?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}
        </button>
        <strong><span>{label}</span><b>/</b>{group?.[0] || 'Account'}</strong>
        <div className="erp-tools">
          {role==='admin' && <GlobalSearch/>}
          {role==='admin' && <span className="erp-online" data-online={!!socket?.isConnected}>{socket?.isConnected ? (socket.onlineUsers?.length ?? 0)+' online' : 'Offline'}</span>}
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
