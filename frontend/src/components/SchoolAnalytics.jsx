import { useState } from 'react';
import { AreaChart, Area, CartesianGrid, Tooltip, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const palette = ['#458771','#cc9962','#8796ba','#b47e83','#929692'];

function enrolments(rows, range) {
  const now = new Date();
  const month = now.getMonth();
  const months = Array.from({length:range},(_,i)=>{
    const start = new Date(now.getFullYear(),month-range+i+1,1);
    return {
      month:start.toLocaleDateString('en-IN',{month:'short'}),
      start:start.getTime(), count:0,
    };
  });
  for(const row of rows) {
    const stamp = Date.parse(row.admissionDate || row.createdAt);
    if(!Number.isFinite(stamp) || stamp>now.getTime()) continue;
    const bin = months.findLast(m=>m.start<=stamp);
    if(bin) bin.count++;
  }
  return months;
}

function distribution(rows) {
  const counts = new Map();
  for (const row of rows) {
    const name = row.class?.name;
    const label = name ? 'Class '+String(name).replace(/^class\s+/i,'').trim() : 'Unassigned';
    counts.set(label,(counts.get(label)||0)+1);
  }
  const groups = [...counts].sort((a,b)=>b[1]-a[1]);
  if(groups.length>5) groups.push(['Other classes',groups.splice(4).reduce((sum,item)=>sum+item[1],0)]);
  let angle = 0;
  return groups.map(([label,count],i)=>{
    const start = angle;
    angle+=count/rows.length*100;
    return {label,count,start,end:angle,color:palette[i]};
  });
}

export default function SchoolAnalytics({students}) {
  const [range,setRange] = useState(12);
  if(!students) return <p className="erp-muted">Student analytics unavailable</p>;
  const months = enrolments(students,range);
  const total = months.reduce((sum,m)=>sum+m.count,0);
  const groups = distribution(students);
  return <div className="erp-panels erp-charts">
    <section className="card">
      <div className="erp-panel-title">
        <h2>New enrolments</h2>
        <select aria-label="Enrolment period" value={range} onChange={e=>setRange(Number(e.target.value))}>
          {[3,6,12].map(n=><option key={n} value={n}>{n} months</option>)}
        </select>
      </div>
      <p className="erp-chart-total"><strong>{total}</strong> {total===1?'student':'students'} in this period</p>
      <div className="erp-trend">
        {total ? <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={months} margin={{left:-32,right:17,top:9,bottom:0}}>
            <defs><linearGradient id="erp-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#55977c" stopOpacity=".29"/>
              <stop offset="100%" stopColor="#55977c" stopOpacity=".01"/>
            </linearGradient></defs>
            <CartesianGrid vertical={false} strokeDasharray="4 5"/>
            <XAxis axisLine={false} tickLine={false} dataKey="month" tickMargin={9} minTickGap={12} interval="preserveStartEnd"/>
            <YAxis axisLine={false} tickLine={false} allowDecimals={false} tickCount={4} width={54}/>
            <Tooltip cursor={{stroke:'var(--muted)'}}/>
            <Area name="Students" type="monotone" dataKey="count" stroke="var(--accent)" strokeWidth={2.4}
              fill="url(#erp-fill)" dot={{r:3,strokeWidth:2,fill:'var(--panel)'}} isAnimationActive={false}/>
          </AreaChart>
        </ResponsiveContainer> : <p className="erp-muted">No enrolments in this period.</p>}
      </div>
      <p className="sr-only">{months.map(m=>m.month+' '+m.count).join(', ')}</p>
    </section>
    <section className="card">
      <div className="erp-panel-title"><h2>Students by class</h2><Link to="/admin/reports">Reports <ArrowUpRight size={14}/></Link></div>
      {groups.length ? <div className="erp-distribution">
        <div className="erp-ring" style={{background:'conic-gradient('+groups.map(g=>g.color+' '+g.start+'% '+g.end+'%').join(',')+')'}}>
          <div><strong>{students.length}</strong>Students</div>
        </div>
        <ul>{groups.map(g=><li key={g.label}>
          <i style={{background:g.color}}/><span>{g.label}</span><b>{g.count}</b>
        </li>)}</ul>
      </div> : <p className="erp-muted">No students enrolled yet.</p>}
    </section>
  </div>;
}
