import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Users, School, UserCog, ArrowUpRight, ChevronRight, FileBadge, Clock, IndianRupee, CalendarDays, Bell, FileText, ClipboardCheck } from 'lucide-react';
import Layout from '../../components/Layout';
import SchoolAnalytics from '../../components/SchoolAnalytics';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

const resources = ['students','teachers','parents','classes','fees','admissions','leaves','notices'];
const metrics = [
  ['students','Students',GraduationCap],['teachers','Teachers',UserCog],
  ['parents','Parents',Users],['classes','Classes',School],
];
const shortcuts = [
  ['attendance','Attendance',ClipboardCheck],['calendar','Calendar',CalendarDays],
  ['reports','Reports',FileText],['notices','Notices',Bell],
];
const money = n => '₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
const date = value => new Date(value).toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const latest = rows => [...rows].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
const classLabel = row => formatClass(row.class?.name, row.section);

function Panel({title,to,children}) {
  return <section className="card erp-panel">
    <div className="erp-panel-title"><h2>{title}</h2>{to && <Link to={'/admin/'+to}>View all <ArrowUpRight size={15}/></Link>}</div>
    {children}
  </section>;
}

function Finance({fees}) {
  if(!fees?.stats) return <p className="erp-muted">Fee summary unavailable</p>;
  const {totalAmount,paidAmount,pendingAmount} = fees.stats;
  const rate = totalAmount ? Math.round(paidAmount / totalAmount * 100) : 0;
  return <>
    <div className="erp-balance">{money(paidAmount)}</div>
    <p className="erp-muted">Collected from {money(totalAmount)} billed</p>
    <div className="erp-progress"><span style={{width:rate+'%'}}/></div>
    <div className="erp-split"><span>{rate}% collected</span><span>{money(pendingAmount)} pending</span></div>
  </>;
}

export default function AdminDashboard(){
  const [data,setData] = useState(null);
  const [attempt,retry] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    Promise.allSettled(resources.map(key=>API.get('/'+key,{signal:controller.signal}))).then(results=>{
      if(controller.signal.aborted) return;
      const entries = results.map((row,i)=>{
        const response = row.value?.data;
        return [resources[i],Array.isArray(response?.data) ? response : null];
      });
      setData(Object.fromEntries(entries));
    });
    return ()=>controller.abort();
  },[attempt]);

  const tasks = [
    ['admissions','Pending admissions',FileBadge,data?.admissions?.data.filter(r=>r.status==='pending').length],
    ['leaves','Leave requests',Clock,data?.leaves?.data.filter(r=>r.status==='pending').length],
    ['fee-defaulters','Overdue fee records',IndianRupee,data?.fees?.data.filter(r=>r.status==='overdue').length],
  ];
  return <Layout>
    <Navbar title="School overview" subtitle={new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}/>
    {!data ? <PendingRows dashboard/> : <>
      {resources.some(k=>!data[k]) && <div className="erp-warning" role="status">Some records are unavailable.
        <button className="btn-secondary" onClick={()=>{setData(null);retry(attempt+1);}}>Retry</button>
      </div>}
      <div className="erp-metrics">
        {metrics.map(([key,label,Icon])=><Link key={key} className="card" to={'/admin/'+key}>
          <span><Icon size={18}/>{label}<ArrowUpRight size={15}/></span>
          <strong>{data[key]?.data.length?.toLocaleString('en-IN') ?? '—'}</strong>
        </Link>)}
      </div>
      <SchoolAnalytics students={data.students?.data}/>
      <div className="erp-panels">
        <Panel title="Fee collection" to="fees"><Finance fees={data.fees}/></Panel>
        <Panel title="Needs attention">
          {tasks.map(([to,label,Icon,n])=><Link key={to} className="erp-row" to={'/admin/'+to}>
            <Icon size={17}/><span>{label}</span><b>{n ?? '—'}</b><ChevronRight size={15}/>
          </Link>)}
        </Panel>
      </div>
      <div className="erp-shortcuts">
        {shortcuts.map(([to,label,Icon])=><Link key={to} to={'/admin/'+to}><Icon size={17}/>{label}</Link>)}
      </div>
      <div className="erp-panels">
        <Panel title="Recent enrolments" to="students">
          {data.students?.data.length ? latest(data.students.data).map(s=><div key={s._id} className="erp-row">
            <i>{s.user?.name?.[0] || '–'}</i><span>{s.user?.name || 'Student'}<small>{s.enrollmentNumber}</small></span>
            <small>{classLabel(s)}</small>
          </div>) : <div className="erp-empty"><EmptyArt><GraduationCap/></EmptyArt>{data.students?'No enrolments yet':'Students unavailable'}</div>}
        </Panel>
        <Panel title="Latest notices" to="notices">
          {data.notices?.data.length ? latest(data.notices.data).map(n=><Link className="erp-row" key={n._id} to="/admin/notices">
            <Bell size={16}/><span>{n.title}</span><small>{date(n.createdAt)}</small>
          </Link>) : <div className="erp-empty"><EmptyArt><Bell/></EmptyArt>{data.notices?'No notices published yet':'Notices unavailable'}</div>}
        </Panel>
      </div>
    </>}
  </Layout>;
}
