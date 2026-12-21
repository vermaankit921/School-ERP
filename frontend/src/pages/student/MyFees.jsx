import { scheduleLoad } from '../../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

import { generateFeeReceipt } from '../../utils/pdfGenerator';

const MyFees = () => {

  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  async function fetchMyFees() {

    try {

      const res = await API.get('/fees/my-fees');

      setFees(res.data.data || []);
      setSummary(res.data.summary || {});

    } catch {

      toast.error('Failed to fetch fees');

    } finally {

      setLoading(false);

    }
  }

  useEffect(() => {
    return scheduleLoad(fetchMyFees);
  }, []);

  const statusColors = {
    paid: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    overdue: 'bg-red-100 text-red-700',
    partial: 'bg-blue-100 text-blue-700',
  };

  return (
    <Layout>

      <Navbar
        title="My Fees"
        subtitle="View your fee payment status"
      />

      {/* Summary Cards */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">

        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">

          <p className="text-sm opacity-90">
            Total Fees
          </p>

          <p className="text-3xl font-bold mt-2">

            ₹
            {(
              (summary.totalDue || 0) +
              (summary.totalPaid || 0)
            ).toLocaleString()}

          </p>

        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">

          <p className="text-sm opacity-90">
            Paid
          </p>

          <p className="text-3xl font-bold mt-2">

            ₹
            {(summary.totalPaid || 0).toLocaleString()}

          </p>

        </div>

        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">

          <p className="text-sm opacity-90">
            Pending
          </p>

          <p className="text-3xl font-bold mt-2">

            ₹
            {(summary.totalDue || 0).toLocaleString()}

          </p>

        </div>

      </div>

      {/* Fee Records */}

      <div className="card">

        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Fee Records
        </h3>

        {loading ? (

          <p className="text-center py-8">
            Loading...
          </p>

        ) : fees.length === 0 ? (

          <div className="text-center py-12">

            <p className="text-5xl mb-4">
              💰
            </p>

            <p className="text-gray-500">
              No fee records
            </p>

          </div>

        ) : (

          <div className="space-y-3">

            {fees.map((fee) => (

              <div
                key={fee._id}
                className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:shadow-sm"
              >

                <div className="flex items-center gap-4">

                  <div className="p-3 bg-purple-50 rounded-lg">

                    <span className="text-2xl">
                      💰
                    </span>

                  </div>

                  <div>

                    <p className="font-semibold text-gray-800 capitalize">
                      {fee.feeType} Fee
                    </p>

                    <p className="text-xs text-gray-500">

                      {fee.month && `${fee.month} • `}

                      Due:
                      {' '}
                      {new Date(fee.dueDate).toLocaleDateString()}

                    </p>

                    <p className="text-xs text-gray-400">

                      Receipt:
                      {' '}
                      {fee.receiptNumber}

                    </p>

                  </div>

                </div>

                <div className="text-right">

                  <p className="text-xl font-bold text-gray-800">

                    ₹{fee.amount}

                  </p>

                  <div className="flex items-center justify-end gap-2 mt-2">

                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[fee.status]}`}
                    >
                      {fee.status}
                    </span>

                    {/* Download Receipt Button */}

                    {fee.status === 'paid' && (

                      <button
                        onClick={() =>
                          generateFeeReceipt(
                            fee,
                            {
                              user: {
                                name: 'You',
                              },
                            }
                          )
                        }
                        className="text-blue-600 hover:underline text-sm"
                      >
                        📄 Receipt
                      </button>

                    )}

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

    </Layout>
  );
};

export default MyFees;
