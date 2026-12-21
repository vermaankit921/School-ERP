import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, Users} from 'lucide-react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import {formatClass} from '../../utils/classLabel';
import API from '../../api/axios';

export default function MyChildren() {
  const [children,setChildren] = useState(null);
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    API.get('/parents/my-children',{signal:controller.signal})
      .then(response=>setChildren(response.data.data || []))
      .catch(()=>{if(!controller.signal.aborted) setChildren(false);});
    return ()=>controller.abort();
  },[attempt]);
  return <Layout>
    <Navbar title="My children" subtitle="Open a profile to review attendance, results, fees and assignments."/>
    {children === null ? <PendingRows/> : children === false ?
      <div role="alert" className="home-alert">Couldn’t load profiles.<button onClick={()=>{setChildren(null);setAttempt(attempt+1);}}>Try again</button></div>
      : children.length === 0 ?
      <div className="card home-blank"><EmptyArt><Users/></EmptyArt>No children linked yet. Contact the school office to link your account.</div>
      : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {children.map(child=><Link key={child._id} to={'/parent/child/'+child._id} className="card child-link">
          <div className="home-row"><i>{child.user?.name?.[0]}</i>
            <span>{child.user?.name}<small>{formatClass(child.class?.name,child.section)}</small></span>
            <ArrowRight size={17}/>
          </div>
          <dl>{[['Roll number',child.rollNumber],['Enrollment',child.enrollmentNumber],['Email',child.user?.email],['Gender',child.gender],['Date of birth',child.dateOfBirth && new Date(child.dateOfBirth).toLocaleDateString('en-GB')]].map(([label,value])=>
            <div key={label}><dt>{label}</dt><dd>{value||'—'}</dd></div>)}</dl>
        </Link>)}
      </div>}
  </Layout>;
}
