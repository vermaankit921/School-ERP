import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { CheckCircle as UiCheckCircle, IndianRupee as UiIndianRupee, Plus as UiPlus, TrendingDown as UiTrendingDown, Wallet as UiWallet } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Salaries = () => {
  const [salaries, setSalaries] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const [formData, setFormData] = useState({
    teacher: '', month: months[new Date().getMonth()], year: new Date().getFullYear(),
    basicSalary: 0, hra: 0, transportAllowance: 0, medicalAllowance: 0, bonus: 0,
    pf: 0, tax: 0, leaveDeduction: 0, otherDeductions: 0,
  });

  useEffect(() => {
    fetchSalaries();
    fetchTeachers();
  }, []);

  async function fetchSalaries() {
    try {
      const res = await API.get('/salary');
      setSalaries(res.data.data || []);
      setStats(res.data.stats || {});
    } catch { toast.error('Failed to fetch'); }
    finally { setLoading(false); }
  }

  async function fetchTeachers() {
    try {
      const res = await API.get('/teachers');
      setTeachers(res.data.data || []);
    } catch {
        console.warn('Unable to load data in Salaries');
      }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/salary', formData);
      toast.success('Salary created!');
      setShowModal(false);
      fetchSalaries();
      setFormData({
        teacher: '', month: months[new Date().getMonth()], year: new Date().getFullYear(),
        basicSalary: 0, hra: 0, transportAllowance: 0, medicalAllowance: 0, bonus: 0,
        pf: 0, tax: 0, leaveDeduction: 0, otherDeductions: 0,
      });
    } catch {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const handlePay = async (id) => {
    if (!await decide('Mark this salary as paid?', 'Mark as paid')) return;
    try {
      await API.put(`/salary/${id}`, { status: 'paid', paymentMethod: 'bank_transfer' });
      toast.success('Marked as paid!');
      fetchSalaries();
    } catch { toast.error('Failed'); }
  };

  const handleTeacherSelect = (teacherId) => {
    const teacher = teachers.find(t => t._id === teacherId);
    if (teacher && teacher.salary) {
      setFormData({
        ...formData,
        teacher: teacherId,
        basicSalary: teacher.salary,
      });
    } else {
      setFormData({ ...formData, teacher: teacherId });
    }
  };

  return (
    <Layout>
      <Navbar title="Salary Management" subtitle="Manage teacher salaries" />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-sm opacity-90">Total Gross</p>
          <p className="text-2xl font-bold mt-2">₹{stats.totalGross?.toLocaleString() || 0}</p>
        </div>
        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <p className="text-sm opacity-90">Total Net</p>
          <p className="text-2xl font-bold mt-2">₹{stats.totalNet?.toLocaleString() || 0}</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-sm opacity-90">Paid</p>
          <p className="text-2xl font-bold mt-2">₹{stats.totalPaid?.toLocaleString() || 0}</p>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <p className="text-sm opacity-90">Pending</p>
          <p className="text-2xl font-bold mt-2">₹{stats.totalPending?.toLocaleString() || 0}</p>
        </div>
      </div>

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <UiPlus className="erp-icon" aria-hidden="true"/> Create Salary
        </button>
      </div>

      {loading ? <PendingRows/> :
       salaries.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiWallet className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No salary records</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table data-records="" className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">Teacher</th>
                  <th className="px-4 py-3 text-left">Period</th>
                  <th className="px-4 py-3 text-left">Basic</th>
                  <th className="px-4 py-3 text-left">Gross</th>
                  <th className="px-4 py-3 text-left">Deductions</th>
                  <th className="px-4 py-3 text-left">Net</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {salaries.map(s => (
                  <tr key={s._id} className="hover:bg-gray-50">
                    <td data-label="Teacher" className="px-4 py-3">
                      <p className="font-medium">{s.teacher?.user?.name}</p>
                      <p className="text-xs text-gray-500">{s.teacher?.employeeId}</p>
                    </td>
                    <td data-label="Period" className="px-4 py-3">{s.month} {s.year}</td>
                    <td data-label="Basic" className="px-4 py-3">₹{s.basicSalary?.toLocaleString()}</td>
                    <td data-label="Gross" className="px-4 py-3 text-green-600 font-medium">₹{s.grossSalary?.toLocaleString()}</td>
                    <td data-label="Deductions" className="px-4 py-3 text-red-600">₹{s.totalDeductions?.toLocaleString()}</td>
                    <td data-label="Net" className="px-4 py-3 font-bold text-blue-600">₹{s.netSalary?.toLocaleString()}</td>
                    <td data-label="Status" className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                        s.status === 'paid' ? 'bg-green-100 text-green-700' :
                        s.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {s.status}
                      </span>
                    </td>
                    <td data-label="Action" className="px-4 py-3">
                      {s.status !== 'paid' && (
                        <button onClick={() => handlePay(s._id)} className="text-green-600 hover:underline text-xs font-medium">
                          <UiCheckCircle className="erp-icon" aria-hidden="true"/> Pay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Salary Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between mb-6">
              <h3 className="text-lg font-semibold"><UiWallet className="erp-icon" aria-hidden="true"/> Create Salary</h3>
              <button onClick={() => setShowModal(false)} className="text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-3">
                  <label className="block text-sm font-medium mb-1">Teacher *</label>
                  <select aria-label="Teacher" value={formData.teacher}
                    onChange={(e) => handleTeacherSelect(e.target.value)}
                    className="input-field" required>
                    <option value="">Select Teacher</option>
                    {teachers.map(t => <option key={t._id} value={t._id}>{t.user?.name} ({t.employeeId})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Month *</label>
                  <select aria-label="Month" value={formData.month}
                    onChange={(e) => setFormData({...formData, month: e.target.value})}
                    className="input-field" required>
                    {months.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Year *</label>
                  <input aria-label="Year" type="number" value={formData.year}
                    onChange={(e) => setFormData({...formData, year: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Basic Salary *</label>
                  <input aria-label="Basic Salary" type="number" value={formData.basicSalary}
                    onChange={(e) => setFormData({...formData, basicSalary: parseFloat(e.target.value) || 0})}
                    className="input-field" required />
                </div>
              </div>

              <h4 className="font-semibold text-green-700 pt-2"><UiIndianRupee className="erp-icon" aria-hidden="true"/> Earnings (Allowances)</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">HRA</label>
                  <input aria-label="HRA" type="number" value={formData.hra}
                    onChange={(e) => setFormData({...formData, hra: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Transport</label>
                  <input aria-label="Transport" type="number" value={formData.transportAllowance}
                    onChange={(e) => setFormData({...formData, transportAllowance: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Medical</label>
                  <input aria-label="Medical" type="number" value={formData.medicalAllowance}
                    onChange={(e) => setFormData({...formData, medicalAllowance: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Bonus</label>
                  <input aria-label="Bonus" type="number" value={formData.bonus}
                    onChange={(e) => setFormData({...formData, bonus: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
              </div>

              <h4 className="font-semibold text-red-700 pt-2"><UiTrendingDown className="erp-icon" aria-hidden="true"/> Deductions</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">PF</label>
                  <input aria-label="PF" type="number" value={formData.pf}
                    onChange={(e) => setFormData({...formData, pf: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tax (TDS)</label>
                  <input aria-label="Tax (TDS)" type="number" value={formData.tax}
                    onChange={(e) => setFormData({...formData, tax: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Leave Deduction</label>
                  <input aria-label="Leave Deduction" type="number" value={formData.leaveDeduction}
                    onChange={(e) => setFormData({...formData, leaveDeduction: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Other</label>
                  <input aria-label="Other" type="number" value={formData.otherDeductions}
                    onChange={(e) => setFormData({...formData, otherDeductions: parseFloat(e.target.value) || 0})}
                    className="input-field" />
                </div>
              </div>

              {/* Calculated Summary */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Gross Salary:</span>
                  <span className="font-bold text-green-600">
                    ₹{(formData.basicSalary + formData.hra + formData.transportAllowance + formData.medicalAllowance + formData.bonus).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Total Deductions:</span>
                  <span className="font-bold text-red-600">
                    ₹{(formData.pf + formData.tax + formData.leaveDeduction + formData.otherDeductions).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="font-bold">Net Salary:</span>
                  <span className="font-bold text-blue-600 text-lg">
                    ₹{(formData.basicSalary + formData.hra + formData.transportAllowance + formData.medicalAllowance + formData.bonus - formData.pf - formData.tax - formData.leaveDeduction - formData.otherDeductions).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Salary</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Salaries;
