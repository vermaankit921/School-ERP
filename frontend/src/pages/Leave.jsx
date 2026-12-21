import PendingRows from '../components/PendingRows';
import EmptyArt from '../components/EmptyArt';
import { CalendarDays as PortalIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import toast from 'react-hot-toast';

const Leave = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: 'sick', fromDate: '', toDate: '', reason: '',
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  async function fetchLeaves() {
    try {
      const res = await API.get('/leaves/my-leaves');
      setLeaves(res.data.data || []);
    } catch {
      toast.error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.toDate < formData.fromDate) return toast.error('End date must be on or after the start date.');
    if (!formData.reason.trim()) return toast.error('Enter a reason for your leave.');
    try {
      await API.post('/leaves', formData);
      toast.success('Leave applied!');
      setShowModal(false);
      fetchLeaves();
      setFormData({ leaveType: 'sick', fromDate: '', toDate: '', reason: '' });
    } catch {
      toast.error('Failed to apply');
    }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  return (
    <Layout>
      <Navbar title="Leave Management" subtitle="Apply and track your leaves" />

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          Apply for Leave
        </button>
      </div>

      {loading ? <PendingRows/> :
       leaves.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><PortalIcon size={18}/></EmptyArt>
          <p className="text-gray-500">No leave applications</p>
        </div>
      ) : (
        <div className="space-y-3">
          {leaves.map(leave => (
            <div key={leave._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold capitalize">{leave.leaveType} Leave</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(leave.fromDate).toLocaleDateString()} to {new Date(leave.toDate).toLocaleDateString()}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[leave.status]}`}>
                  {leave.status}
                </span>
              </div>
              <div className="bg-gray-50 p-3 rounded text-sm">
                <strong>Reason:</strong> {leave.reason}
              </div>
              {leave.status === 'rejected' && leave.rejectionReason && (
                <div className="bg-red-50 p-3 rounded text-sm mt-2 text-red-700">
                  <strong>Reason for rejection:</strong> {leave.rejectionReason}
                </div>
              )}
              <p className="text-xs text-gray-400 mt-2">
                Applied: {new Date(leave.createdAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between mb-6">
              <h3 className="text-lg font-semibold">Apply for Leave</h3>
              <button aria-label="Close" onClick={() => setShowModal(false)} className="text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Leave Type *</label>
                <select value={formData.leaveType}
                  onChange={(e) => setFormData({...formData, leaveType: e.target.value})}
                  className="input-field" required>
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="emergency">Emergency</option>
                  <option value="vacation">Vacation</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">From *</label>
                  <input type="date" aria-label="Start date" value={formData.fromDate}
                    onChange={(e) => setFormData({...formData, fromDate: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">To *</label>
                  <input type="date" aria-label="End date" min={formData.fromDate} value={formData.toDate}
                    onChange={(e) => setFormData({...formData, toDate: e.target.value})}
                    className="input-field" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Reason *</label>
                <textarea value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                  className="input-field" rows={4} required />
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Leave;
