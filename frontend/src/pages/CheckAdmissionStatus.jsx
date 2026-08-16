import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const CheckAdmissionStatus = () => {
  const [formData, setFormData] = useState({ applicationNumber: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/admissions/check-status', formData);
      setResult(res.data.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    pending: { color: 'yellow', icon: '⏳', text: 'Pending Review' },
    under_review: { color: 'blue', icon: '👀', text: 'Under Review' },
    approved: { color: 'green', icon: '✅', text: 'Approved!' },
    rejected: { color: 'red', icon: '❌', text: 'Not Approved' },
    waitlisted: { color: 'purple', icon: '📋', text: 'Waitlisted' },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <Link to="/login" className="text-blue-600 hover:underline text-sm">← Back to Login</Link>
          <div className="mt-4">
            <span className="text-5xl">🔍</span>
            <h1 className="text-3xl font-bold mt-2 dark:text-white">Check Application Status</h1>
          </div>
        </div>

        <div className="card mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Application Number *</label>
              <input type="text" value={formData.applicationNumber} required
                onChange={(e) => setFormData({...formData, applicationNumber: e.target.value})}
                placeholder="ADM2024..."
                className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email Used *</label>
              <input type="email" value={formData.email} required
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="input-field" />
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary disabled:opacity-50">
              {loading ? '⏳ Checking...' : '🔍 Check Status'}
            </button>
          </form>
        </div>

        {result && (
          <div className="card">
            <div className={`text-center p-6 rounded-lg bg-${statusConfig[result.status].color}-50 dark:bg-${statusConfig[result.status].color}-900 dark:bg-opacity-20`}>
              <div className="text-6xl mb-3">{statusConfig[result.status].icon}</div>
              <h2 className={`text-2xl font-bold text-${statusConfig[result.status].color}-600`}>
                {statusConfig[result.status].text}
              </h2>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p><strong>Application No:</strong> {result.applicationNumber}</p>
              <p><strong>Student:</strong> {result.studentName}</p>
              <p><strong>Class:</strong> {result.appliedClass}</p>
              <p><strong>Submitted:</strong> {new Date(result.submittedDate).toLocaleDateString()}</p>
              {result.reviewedDate && (
                <p><strong>Reviewed:</strong> {new Date(result.reviewedDate).toLocaleDateString()}</p>
              )}
              {result.rejectionReason && (
                <div className="bg-red-50 p-3 rounded mt-3">
                  <strong>Reason:</strong> {result.rejectionReason}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="text-center mt-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Haven't applied yet? <Link to="/admission" className="text-blue-600 hover:underline">Apply Now</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CheckAdmissionStatus;