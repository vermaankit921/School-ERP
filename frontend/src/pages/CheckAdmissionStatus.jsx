import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import API from '../api/axios';
import AdmissionLayout from './AdmissionLayout';

const statuses = {
  pending:'Pending review', under_review:'Under review', approved:'Approved',
  rejected:'Not approved', waitlisted:'Waitlisted',
};

export default function CheckAdmissionStatus() {
  const {state} = useLocation();
  const [result,setResult] = useState(null);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  function reset() {
    setResult(null);
    setError('');
  }
  async function check(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    reset();
    setBusy(true);
    try {
      const response = await API.post('/admissions/check-status',{
        applicationNumber:fields.get('applicationNumber').trim().toUpperCase(),
        email:fields.get('email').trim(),
      });
      setResult(response.data.data);
    } catch (err) {
      setError(err.response?.status === 404 ? 'No matching application. Check the number and email address.' : 'Unable to check the status right now. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <AdmissionLayout tracking title="Application status" description="Use the number you received after submitting your application and the same email address.">
      <h2>Track application</h2>
      <form onSubmit={check} onChange={reset}>
        <fieldset disabled={busy}>
          <div className="adm-grid">
            <div className="adm-wide">
              <label htmlFor="applicationNumber">Application number</label>
              <input name="applicationNumber" id="applicationNumber" defaultValue={state?.applicationNumber || ''} required pattern=".*\S.*"/>
            </div>
            <div className="adm-wide">
              <label htmlFor="email">Email address</label>
              <input name="email" id="email" type="email" autoComplete="email" required/>
            </div>
          </div>
        </fieldset>
        <div className="adm-actions"><button className="sl-submit" disabled={busy}>{busy ? 'Checking…' : 'Check status'} <ArrowRight size={17}/></button></div>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && <div className="adm-review" role="status">
        <h3>{statuses[result.status] || 'Status unavailable'}</h3>
        <dl>
          {Object.entries({
            'Application number':result.applicationNumber, Student:result.studentName, Class:result.appliedClass,
            Submitted:new Date(result.submittedDate).toLocaleDateString('en-IN'),
            Reviewed:result.reviewedDate && new Date(result.reviewedDate).toLocaleDateString('en-IN'),
            Reason:result.rejectionReason,
          }).map(([label,value])=>value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>}
    </AdmissionLayout>
  );
}
