import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleCheck, Pencil } from 'lucide-react';
import API from '../api/axios';
import AdmissionLayout from './AdmissionLayout';

const now = new Date();
const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const year = now.getFullYear();
const years = [year-1, year, year+1].map(y => y + '-' + (y+1));
const phone = {type:'tel', pattern:'[+]?[0-9](?: *[0-9]){6,14}', title:'Enter 7 to 15 digits, with optional spaces and a leading +.'};
const steps = [
  { name:'Student', title:'Student details', groups:[
    ['Personal information', [
      ['studentName','Full name',{required:true, autoComplete:'name'}],
      ['dateOfBirth','Date of birth',{type:'date',required:true,max:today}],
      ['gender','Gender',{required:true,choices:['male','female','other']}],
      ['bloodGroup','Blood group',{choices:['A+','A-','B+','B-','O+','O-','AB+','AB-']}],
      ['nationality','Nationality'], ['religion','Religion'],
      ['category','Category',{choices:['General','OBC','SC','ST']}],
    ]],
  ]},
  { name:'Education', title:'Education details', groups:[
    ['Admission preferences', [
      ['appliedClass','Class applying for',{required:true,placeholder:'e.g. 10'}],
      ['academicYear','Academic year',{required:true,choices:years}],
      ['appliedSection','Preferred section',{placeholder:'e.g. A'}],
    ]],
    ['Previous education', [
      ['previousSchool','Previous school'], ['previousClass','Previous class'],
      ['previousPercentage','Percentage (%)',{type:'number',min:0,max:100,step:'any'}],
    ]],
  ]},
  { name:'Family', title:'Family & contact', groups:[
    ['Primary contact', [
      ['email','Email address',{type:'email',required:true,autoComplete:'email'}],
      ['phone','Phone number',{...phone,required:true,autoComplete:'tel'}],
    ]],
    ['Home address', [
      ['street','Street address'], ['city','City'], ['state','State'],
      ['pincode','PIN code',{inputMode:'numeric',pattern:'[0-9]{6}',title:'Enter a six-digit PIN code.'}],
    ]],
    ...['father','mother'].map(parent => [
      parent === 'father' ? 'Father' : 'Mother', [
        [parent+'Name',parent === 'father' ? "Father’s name" : "Mother’s name",{required:true}],
        [parent+'Occupation','Occupation'],[parent+'Phone','Phone number',phone],
        [parent+'Email','Email address',{type:'email'}],
      ],
    ]),
  ]},
  {name:'Review',title:'Review application'},
];
const addressKeys = ['street','city','state','pincode'];
const display = value => value.charAt(0).toUpperCase() + value.slice(1);

export default function AdmissionForm() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({nationality:'Indian'});
  const [editing,setEditing] = useState(false);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [number,setNumber] = useState('');
  const heading = useRef(null);
  const current = steps[step];
  const review = step === steps.length-1;

  function move(index, edit = false) {
    setStep(index);
    setEditing(edit);
    setError('');
    requestAnimationFrame(() => {
      if (document.activeElement.matches('input, select')) return;
      heading.current?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (!review) {
      move(editing ? steps.length-1 : step+1);
      return;
    }
    const payload = {address:{}};
    for (const [key,value] of Object.entries(data)) {
      const target = addressKeys.includes(key) ? payload.address : payload;
      if (value.trim()) target[key] = value.trim();
    }
    setBusy(true);
    setError('');
    try {
      const response = await API.post('/admissions/apply',payload);
      setNumber(response.data.data.applicationNumber);
      move(step);
    } catch {
      setError('We could not confirm submission. Check your email before trying again. Your details are still here.');
    } finally {
      setBusy(false);
    }
  }

  if (number) return (
    <AdmissionLayout title="Application submitted" description="Keep your application number and email address handy to check your status.">
      <CircleCheck size={34}/>
      <h2 tabIndex={-1} ref={heading}>Application number</h2>
      <p className="adm-number">{number}</p>
      <Link className="sl-submit" to="/check-admission-status" state={{applicationNumber:number}}>Check status <ArrowRight size={17}/></Link>
    </AdmissionLayout>
  );

  const progress = (
    <ol aria-label="Application progress">
      {steps.map(({name},i) => (
        <li key={name} aria-current={i===step ? 'step' : undefined}>
          <button type="button" disabled={busy || i>=step} onClick={()=>move(i,review)}>
            <span>{i<step ? <Check size={16}/> : i+1}</span>{name}
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <AdmissionLayout title="Apply for admission" description="Complete the form and review your details before submitting." progress={progress}>
      <form onSubmit={submit}>
        <div className="adm-title">
          <h2 tabIndex={-1} ref={heading}>{current.title}</h2>
          <small>Step {step+1} of {steps.length}</small>
        </div>
        <p>{review ? 'Check each section. You can still edit your answers.' : 'Fields marked * are required.'}</p>
        {!review ? current.groups.map(([name,fields]) => (
          <fieldset key={name}>
            {current.groups.length > 1 && <legend>{name}</legend>}
            <div className="adm-grid">
              {fields.map(([key,label,{choices,...props}={}]) => {
                const control = {
                  ...props,id:key,name:key,value:data[key] || '',
                  onChange:e=>{
                    const value = e.target.value;
                    e.target.setCustomValidity(props.required && value && !value.trim() ? 'Please enter a value.' : '');
                    setData(prev=>({...prev,[key]:value}));
                  },
                };
                return <div key={key} className={key==='studentName' ? 'adm-wide' : ''}>
                  <label htmlFor={key}>{label}{props.required && ' *'}</label>
                  {choices ? <select {...control}>
                    <option value="">Select</option>
                    {choices.map(v=><option key={v} value={v}>{display(v)}</option>)}
                  </select> : <input {...control}/>}
                </div>;
              })}
            </div>
          </fieldset>
        )) : steps.slice(0,-1).map(({title,groups},index)=>(
          <div key={title} className="adm-review">
            <div className="adm-title">
              <h3>{title}</h3>
              <button type="button" disabled={busy} aria-label={'Edit '+title} onClick={()=>move(index,true)}><Pencil size={14}/>Edit</button>
            </div>
            <dl>{groups.flatMap(([group,fields])=>fields.map(([key,label])=>{
              const value = data[key]?.trim();
              if (!value) return null;
              return <div key={key}>
                <dt>{['father','mother'].some(p=>key.startsWith(p)) && !key.endsWith('Name') ? group+' · ' : ''}{label}</dt>
                <dd>{key==='gender' ? display(value) : value}</dd>
              </div>;
            }))}</dl>
          </div>
        ))}
        {error && <p role="alert">{error}</p>}
        <div className="adm-actions">
          {step>0 && !editing && <button type="button" disabled={busy} onClick={()=>move(step-1)}><ArrowLeft size={16}/>Back</button>}
          <button className="sl-submit" type="submit" disabled={busy}>
            {busy ? 'Submitting…' : review ? 'Submit application' : editing || step===2 ? 'Review application' : 'Continue'} <ArrowRight size={17}/>
          </button>
        </div>
      </form>
    </AdmissionLayout>
  );
}
