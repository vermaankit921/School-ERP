import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight, ArrowRight, CalendarDays, BookOpen, Bell, ClipboardCheck, GraduationCap, Users, IndianRupee, FileText, Clock, Library} from 'lucide-react';
import {useAuth} from '../context/AuthState';
import {formatClass} from '../utils/classLabel';
import API from '../api/axios';
import Layout from './Layout';
import PendingRows from './PendingRows';
import EmptyArt from './EmptyArt';

const feeds = {
  student: {attendance:'/attendance/my-attendance', results:'/exams/my-results', work:'/assignments/my-assignments', schedule:'/timetable/my-timetable', fees:'/fees/my-fees'},
  teacher: {classes:'/classes', work:'/assignments', exams:'/exams', me:'/auth/me'},
  parent: {children:'/parents/my-children', fees:'/fees/children-fees'},
};
const shortcuts = {
  student: [['Assignments','assignments',FileText],['Study materials','materials',BookOpen],['Library','library',Library]],
  teacher: [['Mark attendance','attendance',ClipboardCheck],['Manage assignments','assignments',BookOpen],['Upload marks','marks',FileText]],
  parent: [['My children','children',Users],['Fee records','fees',IndianRupee],['School calendar','/calendar',CalendarDays]],
};
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const amount = value => value == null ? '—' : '₹'+Number(value).toLocaleString('en-IN');
const percent = value => value == null ? '—' : value+'%';
const dateLabel = value => value && !isNaN(Date.parse(value)) ? new Date(value).toLocaleDateString('en-GB',{day:'numeric',month:'short'}) : '';

async function loadHome(role,signal) {
  const requests = {...feeds[role], notices:'/notices'};
  const result = {};
  await Promise.all(Object.entries(requests).map(async ([name,url])=>{
    try { result[name] = (await API.get(url,{signal})).data; }
    catch { result[name] = null; }
  }));
  if(role==='teacher' && !signal.aborted) {
    const id = result.me?.profile?._id;
    result.schedule = null;
    if(id && result.classes) {
      const records = await Promise.allSettled(result.classes.data.map(async cls=>{
        const response = await API.get('/timetable/class/'+cls._id,{signal});
        return response.data.data.map(day=>({
          day:day.day, periods:(day.periods||[]).filter(p=>(p.teacher?._id||p.teacher)===id)
            .map(p=>({...p,group:formatClass(cls.name,cls.section)}))
        }));
      }));
      result.schedule = {data:records.flatMap(r=>r.value||[])};
      result.partial = records.some(r=>r.status==='rejected');
    }
  }
  return result;
}

function Panel({title,to,children}) {
  return <section className="card home-panel">
    <header><h2>{title}</h2><Link to={to} aria-label={'View all '+title}>View all <ArrowRight size={14}/></Link></header>
    {children}
  </section>;
}

function Blank({children}) {
  return <div className="home-blank"><EmptyArt><CalendarDays size={20}/></EmptyArt>{children}</div>;
}

export default function PortalHome() {
  const {user,profile} = useAuth();
  const role = user.role;
  const [records,setRecords] = useState(null);
  const [retry,setRetry] = useState(0);
  const today = (new Date().getDay()+6)%7;
  const [selected,setSelected] = useState(today);
  useEffect(()=>{
    const controller = new AbortController();
    loadHome(role,controller.signal).then(data=>{
      if(!controller.signal.aborted) setRecords(data);
    });
    return ()=>controller.abort();
  },[role,retry]);
  const base = '/'+role+'/';
  const r = records || {};
  const parent = role==='parent';
  const student = role==='student';
  const pending = r.work?.data?.filter(a=>!a.isSubmitted).sort((a,b)=>new Date(a.dueDate)-new Date(b.dueDate));
  const periods = (r.schedule?.data||[]).filter(d=>d.day===days[selected]).flatMap(d=>d.periods||[]).sort((a,b)=>a.periodNumber-b.periodNumber);
  const notices = r.notices?.data?.slice(0,4);
  const metrics = student ? [
    ['Attendance', r.attendance?.summary?.total ? percent(r.attendance.summary.percentage) : '—','attendance',ClipboardCheck],
    ['Average score',r.results?.summary?.total ? percent(r.results.summary.overallPercentage) : '—','marks',GraduationCap],
    ['To submit',pending?.length,'assignments',FileText],
    ['Fees due',amount(r.fees?.summary?.totalDue),'fees',IndianRupee],
  ] : parent ? [
    ['Children',r.children?.data?.length,'children',Users],
    ['Fees due',amount(r.fees?.summary?.totalDue),'fees',IndianRupee],
    ['Paid',amount(r.fees?.summary?.totalPaid),'fees',ClipboardCheck],
    ['Notices',r.notices?.data?.length,'notices',Bell],
  ] : [
    ['Periods today',r.partial ? null : r.schedule?.data?.filter(d=>d.day===days[today]).reduce((n,d)=>n+d.periods.length,0),'timetable',Clock],
    ['Classes',r.classes?.data?.length,'attendance',Users],
    ['Assignments',r.work?.data?.length,'assignments',BookOpen],
    ['Exams',r.exams?.data?.length,'marks',FileText],
  ];
  const issue = r.partial || Object.values(r).includes(null);
  return <Layout>
    <div className="portal-home">
      <header className="erp-heading">
        <div><h1>Welcome{user.name ? ', '+user.name.split(' ')[0] : ''}</h1>
        <p>{student && profile?.class?.name ? formatClass(profile.class.name,profile.section)+' · ' : ''}{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div>
        <Link className="btn-primary" to={role==='teacher'?base+'attendance':parent?base+'children':base+'assignments'}>
          {role==='teacher'?'Mark attendance':parent?'My children':'Assignments'} <ArrowUpRight size={16}/>
        </Link>
      </header>
      {!records ? <PendingRows dashboard/> : <>
        {issue && <div role="alert" className="home-alert">Some records couldn’t load. <button onClick={()=>{setRecords(null);setRetry(retry+1);}}>Try again</button></div>}
        <div className="home-metrics">{metrics.map(([name,value,path,Icon])=>
          <Link className="card" to={base+path} key={name}><span><Icon size={16}/>{name}</span><strong>{value??'—'}</strong></Link>
        )}</div>
        <div className="home-columns">
          <div>
            {parent ? <Panel title="My children" to={base+'children'}>
              {r.children?.data?.length ? r.children.data.map(c=><Link key={c._id} className="home-row" to={base+'child/'+c._id}>
                <i>{c.user?.name?.[0]}</i><span>{c.user?.name}<small>{formatClass(c.class?.name,c.section)}</small></span><ArrowRight size={16}/>
              </Link>) : <Blank>{r.children?'No children linked yet':'Children unavailable'}</Blank>}
            </Panel> : <Panel title="Timetable" to={base+(student?'schedule':'timetable')}>
              <div className="home-days">{days.map((day,i)=><button key={day} aria-label={day} aria-pressed={selected===i} aria-current={today===i?'date':undefined} onClick={()=>setSelected(i)}>{day.slice(0,3)}</button>)}</div>
              {periods.length ? periods.map((p,i)=><div className="home-row" key={i}>
                <time>{p.startTime||'P'+p.periodNumber}</time><span>{p.subject||'Free period'}<small>{p.group||p.teacher?.user?.name}</small></span><small>{p.room && 'Room '+p.room}</small>
              </div>) : <Blank>{!r.schedule||r.partial?'Schedule unavailable':'No classes scheduled for '+days[selected]}</Blank>}
            </Panel>}
            {student && <Panel title="Pending assignments" to={base+'assignments'}>
              {pending?.length ? pending.slice(0,4).map(a=><Link className="home-row" key={a._id} to={base+'assignments'}><span>{a.title}<small>{a.subject}</small></span><small>{dateLabel(a.dueDate)}</small></Link>) : <p>{pending?'No pending assignments':'Assignments unavailable'}</p>}
            </Panel>}
          </div>
          <div>
            <section className="card home-panel"><h2>Quick links</h2>{shortcuts[role].map(([label,path,Icon])=>
              <Link className="home-row" key={path} to={path.startsWith('/')?path:base+path}><Icon size={17}/><span>{label}</span><ArrowUpRight size={15}/></Link>)}</section>
            <Panel title="Notices" to={base+'notices'}>
              {notices?.length ? notices.map(n=><Link className="home-row" key={n._id} to={base+'notices'}><span>{n.title}</span><small>{dateLabel(n.createdAt)}</small></Link>) : <p>{notices?'No notices yet':'Notices unavailable'}</p>}
            </Panel>
          </div>
        </div>
      </>}
    </div>
  </Layout>;
}
