import {scheduleLoad} from '../../utils/scheduleLoad';
import PendingRows from '../../components/PendingRows';
import EmptyArt from '../../components/EmptyArt';
import { Wallet as PortalIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const PayFees = () => {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [failed,setFailed] = useState(false);

  async function fetchFees() {
    try {
      const res = await API.get('/fees/children-fees');
      setFees(res.data.data || []);
      setSummary(res.data.summary || {});
    } catch {
      setFailed(true);
      toast.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return scheduleLoad(fetchFees);
  }, []);

  if (failed) return <Layout><Navbar title="Fee records"/><p role="alert">Fee records are unavailable. <button className="btn-secondary" onClick={()=>{setFailed(false);setLoading(true);fetchFees();}}>Try again</button></p></Layout>;

  const statusColors = {
    paid: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    overdue: 'bg-red-100 text-red-700',
  };

  return (
    <Layout>
      <Navbar title="Fee records" subtitle="Review payments and outstanding balances for your children." />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-sm opacity-90">Total Fees</p>
          <p className="text-3xl font-bold mt-2">₹{((summary.totalDue || 0) + (summary.totalPaid || 0)).toLocaleString()}</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-sm opacity-90">Paid</p>
          <p className="text-3xl font-bold mt-2">₹{(summary.totalPaid || 0).toLocaleString()}</p>
        </div>
        <div className="card bg-gradient-to-br from-orange-500 to-red-600 text-white">
          <p className="text-sm opacity-90">Outstanding</p>
          <p className="text-3xl font-bold mt-2">₹{(summary.totalDue || 0).toLocaleString()}</p>
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Fee Records</h3>
        {loading ? <PendingRows/> : fees.length === 0 ? (
          <div className="text-center py-12">
            <EmptyArt><PortalIcon size={18}/></EmptyArt>
            <p className="text-gray-500">No fee records yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {fees.map(fee => (
              <div key={fee._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-50 rounded-lg"><PortalIcon size={18}/></div>
                  <div>
                    <p className="font-semibold text-gray-800 capitalize">{fee.feeType} Fee</p>
                    <p className="text-sm text-gray-600">{fee.student?.user?.name}</p>
                    <p className="text-xs text-gray-500">Due: {new Date(fee.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-800">₹{fee.amount}</p>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[fee.status]}`}>
                      {fee.status}
                    </span>
                  </div>
                  {fee.status !== 'paid' && (
                    <span className="text-xs erp-muted">Contact the school office to pay</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </Layout>
  );
};

export default PayFees;
