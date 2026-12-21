import { scheduleLoad } from '../../utils/scheduleLoad';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { CheckCircle as UiCheckCircle, ClipboardList as UiClipboardList, XCircle as UiXCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const AllLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  async function fetchLeaves() {
    try {
      const res = await API.get('/leaves');
      setLeaves(res.data.data || []);
    } catch {
      toast.error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return scheduleLoad(fetchLeaves);
  }, []);

  const handleAction = async (id, status) => {
    let rejectionReason = '';
    if (status === 'rejected') {
      rejectionReason = await decide('Give a reason for declining this request.', 'Reject leave', 'reason');
      if (!rejectionReason) return;
    } else if (!await decide('Approve this leave request?', 'Approve leave')) return;
    try {
      await API.put(`/leaves/${id}/status`, { status, rejectionReason });
      toast.success(`Leave ${status}!`);
      fetchLeaves();
    } catch {
      toast.error('Failed');
    }
  };

  const filtered = filter === 'all' ? leaves : leaves.filter(l => l.status === filter);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  };

  return (
    <Layout>
      <Navbar title="Leave Applications" subtitle="Manage all leave requests" />

      <div className="card mb-4 p-2">
        <div className="erp-leave-filter">
          {['all', 'pending', 'approved', 'rejected'].map(s => (
            <button key={s} aria-pressed={s===filter} onClick={() => setFilter(s)}
              className={`flex-1 px-4 py-2 rounded-lg capitalize font-medium ${
                filter === s ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}>
              {s} ({s === 'all' ? leaves.length : leaves.filter(l => l.status === s).length})
            </button>
          ))}
        </div>
      </div>

      {loading ? <PendingRows/> :
       filtered.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiClipboardList className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No leave requests</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(leave => (
            <div key={leave._id} className="card">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                    {leave.appliedBy?.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold">{leave.appliedBy?.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{leave.userRole} • {leave.leaveType} leave</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[leave.status]}`}>
                  {leave.status}
                </span>
              </div>
              <div className="text-sm">
                <p><strong>Period:</strong> {new Date(leave.fromDate).toLocaleDateString()} - {new Date(leave.toDate).toLocaleDateString()}</p>
                <p className="mt-2 bg-gray-50 p-2 rounded"><strong>Reason:</strong> {leave.reason}</p>
              </div>
              {leave.status === 'pending' && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => handleAction(leave._id, 'approved')}
                    className="flex-1 bg-green-500 text-white px-3 py-2 rounded-lg text-sm hover:bg-green-600">
                    <UiCheckCircle className="erp-icon" aria-hidden="true"/> Approve
                  </button>
                  <button onClick={() => handleAction(leave._id, 'rejected')}
                    className="flex-1 bg-red-500 text-white px-3 py-2 rounded-lg text-sm hover:bg-red-600">
                    <UiXCircle className="erp-icon" aria-hidden="true"/> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default AllLeaves;
