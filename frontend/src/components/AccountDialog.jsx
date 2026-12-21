import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
import API from '../api/axios';

function Field({label, name, children, ...props}) {
  return <label>{label}{props.required ? ' *' : ''}
    {children || <input name={name} className="input-field" {...props}/>}
  </label>;
}

export default function AccountDialog({kind, classes = [], records, close, refresh}) {
  const dialog = useRef(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [selected,setSelected] = useState('');
  const student = kind === 'Student';
  const date = new Date();
  const today = new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
  useEffect(()=>{
    const element = dialog.current;
    element.showModal();
    return ()=>element.close();
  },[]);
  async function submit(e) {
    e.preventDefault();
    if(busy) return;
    const fields = new FormData(e.currentTarget);
    const data = {};
    for(const [key,value] of fields) {
      if(value.trim()) data[key] = key === 'password' ? value : value.trim();
    }
    const identifier = student ? 'enrollmentNumber' : 'employeeId';
    if(!data.name || !data[identifier] || !data.password || (!student && !data.qualification)) {
      setError('Fill in all required fields. Spaces alone are not valid.');
      return;
    }
    if(records.some(row=>row[identifier] === data[identifier])) {
      setError(student ? 'This enrolment number is already in use.' : 'This employee ID is already in use.');
      return;
    }
    if(!student) data.subjects = (data.subjects || '').split(',').map(v=>v.trim()).filter(Boolean);
    setBusy(true);
    setError('');
    try {
      await API.post(student ? '/students' : '/teachers',data);
      toast.success(kind+' added successfully');
      refresh();
      close();
    } catch(err) {
      setError(err.response?.status === 400 ? err.response.data.message : 'Unable to add this account. Check the details and try again.');
    } finally {
      setBusy(false);
    }
  }

  return <dialog ref={dialog} className="erp-account" aria-labelledby="account-heading" onCancel={e=>{e.preventDefault();if(!busy)close();}}>
    <form onSubmit={submit}>
      <div className="erp-panel-title">
        <h2 id="account-heading">Add {kind.toLowerCase()}</h2>
        <button type="button" aria-label="Close" onClick={close} disabled={busy}><X size={20}/></button>
      </div>
      <fieldset disabled={busy}>
        <legend>Account details</legend>
        <div className="grid grid-cols-2">
          <Field label="Full name" name="name" required/>
          <Field label="Email address" name="email" type="email" required/>
          <Field label="Password" name="password" type="password" autoComplete="new-password" minLength={6} placeholder="At least 6 characters" required/>
          <Field label="Phone" name="phone" type="tel"/>
        </div>
      </fieldset>
      <fieldset disabled={busy}>
        <legend>{student?'Enrolment':'Employment'}</legend>
        <div className="grid grid-cols-2">
          {student ? <>
            <Field label="Enrolment number" name="enrollmentNumber" required/>
            <Field label="Date of birth" name="dateOfBirth" type="date" max={today} required/>
            <Field label="Gender" required>
              <select name="gender" className="input-field" required defaultValue="">
                <option value="">Select gender</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
              </select>
            </Field>
            <Field label="Class">
              <select name="classId" className="input-field" value={selected} onChange={e=>setSelected(e.target.value)}>
                <option value="">Unassigned</option>
                {classes.map(c=><option key={c._id} value={c._id}>{[c.name,c.section].filter(Boolean).join(' · ')}</option>)}
              </select>
            </Field>
            <Field key={selected} label="Section" name="section" defaultValue={classes.find(c=>c._id===selected)?.section || ''}/>
            <Field label="Roll number" name="rollNumber" type="number" min="1"/>
          </> : <>
            <Field label="Employee ID" name="employeeId" required/>
            <Field label="Qualification" name="qualification" required/>
            <Field label="Subjects" name="subjects" placeholder="Separate with commas"/>
            <Field label="Experience (years)" name="experience" type="number" min="0" step="any"/>
            <Field label="Salary (₹)" name="salary" type="number" min="0" step="0.01"/>
            <Field label="Joining date" name="dateOfJoining" type="date" defaultValue={today}/>
          </>}
        </div>
      </fieldset>
      {error && <p role="alert" className="text-red-600 mb-4">{error}</p>}
      <div className="flex gap-3 justify-end">
        <button type="button" className="btn-secondary" disabled={busy} onClick={close}>Cancel</button>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Add '+kind.toLowerCase()}</button>
      </div>
    </form>
  </dialog>;
}
