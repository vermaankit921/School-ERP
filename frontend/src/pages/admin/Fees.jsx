import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { CheckCircle as UiCheckCircle, ClipboardList as UiClipboardList, IndianRupee as UiIndianRupee, Plus as UiPlus, Trash2 as UiTrash2 } from 'lucide-react';
import { academicSession } from '../../utils/academicSession';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Fees = () => {
  const [fees, setFees] = useState([]);
  const [classes, setClasses] = useState([]);
  const [stats, setStats] = useState({ totalAmount: 0, paidAmount: 0, pendingAmount: 0 });
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showBulkModal, setShowBulkModal] = useState(false);

  const [bulkData, setBulkData] = useState({
    classId: '', feeType: 'tuition', amount: 0,
    dueDate: '', month: '', academicYear: academicSession(),
  });

  const fetchFees = useCallback(async () => {
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const res = await API.get(`/fees${params}`);
      setFees(res.data.data || []);
      setStats(res.data.stats || {});
    } catch {
      toast.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
        console.warn('Unable to load data in Fees');
      }
  }

  useEffect(() => {
    return scheduleLoad(fetchFees, fetchClasses);
  }, [fetchFees]);

  const handleMarkPaid = async (feeId) => {
    if (!await decide('Mark this fee as paid?', 'Mark as paid')) return;
    try {
      await API.put(`/fees/${feeId}`, {
        status: 'paid',
        paymentMethod: 'cash',
      });
      toast.success('💰 Fee marked as paid!');
      fetchFees();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleBulkCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/fees/bulk', bulkData);
      toast.success(res.data.message);
      setShowBulkModal(false);
      fetchFees();
      setBulkData({ classId: '', feeType: 'tuition', amount: 0, dueDate: '', month: '', academicYear: academicSession() });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create fees');
    }
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this fee record?', 'Delete fee', 'danger')) return;
    try {
      await API.delete(`/fees/${id}`);
      toast.success('Fee deleted');
      fetchFees();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const statusColors = {
    paid: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    overdue: 'bg-red-100 text-red-700',
    partial: 'bg-blue-100 text-blue-700',
  };

  return (
    <Layout>
      <Navbar title="Fee Management" subtitle="Manage student fee collection" />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-sm opacity-90">Total Amount</p>
          <p className="text-3xl font-bold mt-2">₹{stats.totalAmount?.toLocaleString() || 0}</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-sm opacity-90">Collected</p>
          <p className="text-3xl font-bold mt-2">₹{stats.paidAmount?.toLocaleString() || 0}</p>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <p className="text-sm opacity-90">Pending</p>
          <p className="text-3xl font-bold mt-2">₹{stats.pendingAmount?.toLocaleString() || 0}</p>
        </div>
      </div>

      {/* Filters & Actions */}
      <div className="card mb-4">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div className="flex gap-2 flex-wrap">
            {['all', 'pending', 'paid', 'overdue'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                  filter === status ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
          <button onClick={() => setShowBulkModal(true)} className="btn-primary flex items-center gap-2">
            <UiPlus className="erp-icon" aria-hidden="true"/> Bulk Create Fees
          </button>
        </div>
      </div>

      {/* Fees Table */}
      {loading ? (
        <PendingRows/>
      ) : fees.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiIndianRupee className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No fee records found</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table data-records="" className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receipt</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {fees.map(fee => (
                  <tr key={fee._id} className="hover:bg-gray-50">
                    <td data-label="Receipt" className="px-4 py-3 text-xs font-mono text-gray-500">{fee.receiptNumber}</td>
                    <td data-label="Student" className="px-4 py-3">
                      <p className="font-medium text-gray-800">{fee.student?.user?.name || 'N/A'}</p>
                      <p className="text-xs text-gray-500">{formatClass(fee.student?.class?.name)}</p>
                    </td>
                    <td data-label="Type" className="px-4 py-3">
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full capitalize">
                        {fee.feeType}
                      </span>
                    </td>
                    <td data-label="Amount" className="px-4 py-3 font-bold text-gray-800">₹{fee.amount}</td>
                    <td data-label="Due Date" className="px-4 py-3 text-sm text-gray-600">
                      {new Date(fee.dueDate).toLocaleDateString()}
                    </td>
                    <td data-label="Status" className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColors[fee.status]}`}>
                        {fee.status}
                      </span>
                    </td>
                    <td data-label="Actions" className="px-4 py-3">
                      <div className="flex gap-1">
                        {fee.status !== 'paid' && (
                          <button onClick={() => handleMarkPaid(fee._id)}
                            className="text-green-600 hover:bg-green-50 px-2 py-1 rounded text-xs font-medium">
                            <UiCheckCircle className="erp-icon" aria-hidden="true"/> Pay
                          </button>
                        )}
                        <button aria-label="Delete" onClick={() => handleDelete(fee._id)}
                          className="text-red-600 hover:bg-red-50 px-2 py-1 rounded text-xs">
                          <UiTrash2 className="erp-icon" aria-hidden="true"/>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bulk Create Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-xl">
            <div className="flex justify-between mb-6">
              <h3 className="text-lg font-semibold"><UiClipboardList className="erp-icon" aria-hidden="true"/> Bulk Create Fees</h3>
              <button onClick={() => setShowBulkModal(false)} className="text-2xl">×</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">This will create fee records for ALL students in the selected class.</p>
            <form onSubmit={handleBulkCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Class *</label>
                <select aria-label="Class" value={bulkData.classId}
                  onChange={(e) => setBulkData({...bulkData, classId: e.target.value})}
                  className="input-field" required>
                  <option value="">Select Class</option>
                  {classes.map(c => (
                    <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Fee Type *</label>
                  <select aria-label="Fee Type" value={bulkData.feeType}
                    onChange={(e) => setBulkData({...bulkData, feeType: e.target.value})}
                    className="input-field" required>
                    <option value="tuition">Tuition</option>
                    <option value="transport">Transport</option>
                    <option value="library">Library</option>
                    <option value="sports">Sports</option>
                    <option value="examination">Examination</option>
                    <option value="admission">Admission</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Amount (₹) *</label>
                  <input aria-label="Amount (₹)" type="number" value={bulkData.amount}
                    onChange={(e) => setBulkData({...bulkData, amount: e.target.value})}
                    className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Due Date *</label>
                  <input aria-label="Due Date" type="date" value={bulkData.dueDate}
                    onChange={(e) => setBulkData({...bulkData, dueDate: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Month</label>
                  <input aria-label="Month" type="text" value={bulkData.month}
                    onChange={(e) => setBulkData({...bulkData, month: e.target.value})}
                    className="input-field" placeholder="e.g., January" />
                </div>
              </div>
              <label className="block text-sm font-medium">Academic year
                <input className="input-field mt-1" value={bulkData.academicYear} required pattern="[0-9]{4}-[0-9]{4}" onChange={e => setBulkData({...bulkData,academicYear:e.target.value})}/>
              </label>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowBulkModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Fees</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Fees;
