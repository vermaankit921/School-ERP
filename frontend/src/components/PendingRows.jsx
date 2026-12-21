import { useAuth } from '../context/AuthContext';

export default function PendingRows({dashboard=false,compact=false}) {
  const {user} = useAuth();
  if (!['admin','superadmin'].includes(user?.role)) return <div className="card text-center py-8">Loading…</div>;
  return <div className="erp-loading" role="status" aria-live="polite">
    <span className="sr-only">Loading records…</span>
    {dashboard && <div className="erp-metrics" aria-hidden="true">
      {[1,2,3,4].map(i=><div className="card" key={i}><i/><i/></div>)}
    </div>}
    <div className={compact?'erp-placeholder':'erp-placeholder card'} aria-hidden="true">
      {Array.from({length:compact?3:5},(_,i)=><div key={i}><i/><i/><i/></div>)}
    </div>
  </div>;
}
