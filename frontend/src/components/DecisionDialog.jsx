import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CircleHelp, CircleCheck } from 'lucide-react';

export default function DecisionDialog() {
  const dialog = useRef(null);
  const [request,setRequest] = useState(null);
  useEffect(()=>{
    const element = dialog.current;
    function open(event) {
      if(element.open) return event.detail.resolve(false);
      setRequest(event.detail);
    }
    element.addEventListener('decision',open);
    return ()=>element.removeEventListener('decision',open);
  },[]);
  useEffect(()=>{
    if(!request) return;
    const element=dialog.current;
    element.showModal();
    return ()=>{
      element.close();
      request.resolve(false);
    };
  },[request]);

  function finish(value) {
    request.resolve(value);
    setRequest(null);
  }
  const danger = request?.mode==='danger' || request?.mode==='reason';
  const info = request?.mode==='info';
  const Icon = info ? CircleCheck : danger ? AlertTriangle : CircleHelp;
  return <dialog ref={dialog} id="erp-decision" className="erp-decision" aria-labelledby="decision-title"
    aria-describedby="decision-message" onCancel={e=>{e.preventDefault();finish(false);}}>
    {request && <form onSubmit={e=>{
      e.preventDefault();
      const reason = e.currentTarget.elements.namedItem('reason');
      if(reason && !reason.value.trim()) {reason.focus();return;}
      finish(reason ? reason.value.trim() : true);
    }}>
      <span className={danger?'erp-danger':''}><Icon size={21}/></span>
      <h2 id="decision-title">{info?'Result':request.action}</h2>
      <p id="decision-message">{request.message}</p>
      {request.mode==='reason' && <label>Reason for rejection<textarea name="reason" autoFocus required rows="3"/></label>}
      <div>
        {!info && <button type="button" autoFocus={request.mode!=='reason'} onClick={()=>finish(false)}>Cancel</button>}
        <button className={danger?'erp-danger':''} type="submit">{request.action}</button>
      </div>
    </form>}
  </dialog>;
}
