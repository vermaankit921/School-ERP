import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const PayFees = () => {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedFee, setSelectedFee] = useState(null);
  const [showPayModal, setShowPayModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const res = await API.get('/fees/children-fees');
      setFees(res.data.data || []);
      setSummary(res.data.summary || {});
    } catch (error) {
      toast.error('Failed to fetch fees');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    try {
      await API.put(`/fees/${selectedFee._id}`, {
        status: 'paid',
        paymentMethod,
        transactionId: 'TXN' + Date.now(),
      });
      toast.success('💰 Payment successful!');
      setShowPayModal(false);
      setSelectedFee(null);
      fetchFees();
    } catch (error) {
      toast.error('Payment failed');
    }
  };

  const statusColors = {
    paid: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    overdue: 'bg-red-100 text-red-700',
  };

  return (
    <Layout>
      <Navbar title="Pay Fees" subtitle="Manage and pay your child's fees" />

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
        {loading ? <p>Loading...</p> : fees.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-5xl mb-4">💰</p>
            <p className="text-gray-500">No fees to pay</p>
          </div>
        ) : (
          <div className="space-y-3">
            {fees.map(fee => (
              <div key={fee._id} className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <span className="text-2xl">💰</span>
                  </div>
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
                    <button onClick={() => { setSelectedFee(fee); setShowPayModal(true); }}
                      className="btn-primary text-sm">
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pay Modal */}
      {showPayModal && selectedFee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">💳 Make Payment</h3>
            
            <div className="bg-blue-50 p-4 rounded-lg mb-4">
              <p className="text-sm text-gray-600">{selectedFee.student?.user?.name}</p>
              <p className="font-semibold capitalize">{selectedFee.feeType} Fee</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">₹{selectedFee.amount}</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'upi', label: '📱 UPI', },
                  { id: 'card', label: '💳 Card' },
                  { id: 'online', label: '🌐 Net Banking' },
                  { id: 'cash', label: '💵 Cash' },
                ].map(method => (
                  <button key={method.id}
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-3 border-2 rounded-lg text-sm font-medium ${
                      paymentMethod === method.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}>
                    {method.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button onClick={() => setShowPayModal(false)} className="flex-1 btn-secondary">Cancel</button>
              <button onClick={handlePay} className="flex-1 btn-primary">Pay ₹{selectedFee.amount}</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default PayFees;