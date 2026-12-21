import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { 
  AlertTriangle, Phone, Mail, Send, Filter, Download,
  DollarSign, Users, Clock, TrendingUp
} from 'lucide-react';
import { generateFeeReceipt } from '../../utils/pdfGenerator';

const FeeDefaulters = () => {
  const [defaulters, setDefaulters] = useState([]);
  const [filteredDefaulters, setFilteredDefaulters] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterClass, setFilterClass] = useState('');
  const [filterDays, setFilterDays] = useState('all');
  const [stats, setStats] = useState({ total: 0, amount: 0, students: 0 });
  const [selectedStudents, setSelectedStudents] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [defaulters, filterClass, filterDays]);

  const fetchData = async () => {
    try {
      const [feesRes, classesRes] = await Promise.all([
        API.get('/fees'),
        API.get('/classes'),
      ]);

      const allFees = feesRes.data.data || [];
      setClasses(classesRes.data.data || []);

      // Filter unpaid fees
      const today = new Date();
      const unpaidFees = allFees.filter(f => f.status !== 'paid');

      // Group by student
      const studentMap = {};
      unpaidFees.forEach(fee => {
        const studentId = fee.student?._id;
        if (!studentId) return;
        
        if (!studentMap[studentId]) {
          studentMap[studentId] = {
            student: fee.student,
            fees: [],
            totalAmount: 0,
            oldestDue: fee.dueDate,
          };
        }
        
        studentMap[studentId].fees.push(fee);
        studentMap[studentId].totalAmount += fee.amount;
        
        if (new Date(fee.dueDate) < new Date(studentMap[studentId].oldestDue)) {
          studentMap[studentId].oldestDue = fee.dueDate;
        }
      });

      const defaultersList = Object.values(studentMap).map(item => {
        const daysOverdue = Math.floor((today - new Date(item.oldestDue)) / (1000 * 60 * 60 * 24));
        return {
          ...item,
          daysOverdue: Math.max(0, daysOverdue),
        };
      }).sort((a, b) => b.daysOverdue - a.daysOverdue);

      setDefaulters(defaultersList);

      // Calculate stats
      const totalAmount = defaultersList.reduce((sum, d) => sum + d.totalAmount, 0);
      setStats({
        total: unpaidFees.length,
        amount: totalAmount,
        students: defaultersList.length,
      });
    } catch (e) {
      toast.error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...defaulters];

    if (filterClass) {
      filtered = filtered.filter(d => d.student?.class?._id === filterClass);
    }

    if (filterDays !== 'all') {
      const days = parseInt(filterDays);
      filtered = filtered.filter(d => d.daysOverdue >= days);
    }

    setFilteredDefaulters(filtered);
  };

  const sendReminder = async (defaulter) => {
    toast.success(`Reminder sent to ${defaulter.student?.user?.name}`);
    // Implement actual email/SMS sending here
  };

  const sendBulkReminders = async () => {
    if (selectedStudents.length === 0) {
      return toast.error('Select students first');
    }
    toast.success(`Reminders sent to ${selectedStudents.length} parents`);
    setSelectedStudents([]);
  };

  const toggleSelect = (id) => {
    setSelectedStudents(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const getSeverityColor = (days) => {
    if (days >= 30) return 'bg-red-100 text-red-700 border-red-200';
    if (days >= 15) return 'bg-orange-100 text-orange-700 border-orange-200';
    if (days >= 7) return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    return 'bg-blue-100 text-blue-700 border-blue-200';
  };

  return (
    <Layout>
      <Navbar title="Fee Defaulters" subtitle="Students with pending fee payments" />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 stagger">
        <div className="card border-l-4 border-l-red-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Defaulters</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.students}</p>
            </div>
          </div>
        </div>

        <div className="card border-l-4 border-l-orange-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Outstanding</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">₹{stats.amount.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="card border-l-4 border-l-yellow-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Pending Bills</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{stats.total}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <Filter className="w-5 h-5 text-slate-400" />
            <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}
              className="input-field max-w-[200px]">
              <option value="">All Classes</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
              ))}
            </select>
            <select value={filterDays} onChange={(e) => setFilterDays(e.target.value)}
              className="input-field max-w-[200px]">
              <option value="all">All Defaulters</option>
              <option value="7">7+ Days Overdue</option>
              <option value="15">15+ Days Overdue</option>
              <option value="30">30+ Days Overdue</option>
              <option value="60">60+ Days Overdue</option>
            </select>
          </div>
          {selectedStudents.length > 0 && (
            <button onClick={sendBulkReminders} className="btn-primary">
              <Send className="w-4 h-4" />
              Send Reminders ({selectedStudents.length})
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <PendingRows/>
      ) : filteredDefaulters.length === 0 ? (
        <div className="card text-center py-12">
          <EmptyArt><AlertTriangle/></EmptyArt>
          <p className="text-slate-500">No fee defaulters found</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table data-records="" className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input type="checkbox" 
                      checked={selectedStudents.length === filteredDefaulters.length}
                      onChange={(e) => setSelectedStudents(e.target.checked ? filteredDefaulters.map(d => d.student._id) : [])} />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">Class</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">Pending Fees</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">Days Overdue</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-slate-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredDefaulters.map(d => (
                  <tr key={d.student._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td data-label="Select" className="px-4 py-4">
                      <input type="checkbox" 
                        checked={selectedStudents.includes(d.student._id)}
                        onChange={() => toggleSelect(d.student._id)} />
                    </td>
                    <td data-label="Student" className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-600 text-white flex items-center justify-center font-semibold">
                          {d.student?.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-sm">{d.student?.user?.name}</p>
                          <p className="text-xs text-slate-500">{d.student?.enrollmentNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Class" className="px-4 py-4 text-sm">
                      {formatClass(d.student?.class?.name, d.student?.section)}
                    </td>
                    <td data-label="Pending Fees" className="px-4 py-4">
                      <span className="text-sm font-medium">{d.fees.length} bills</span>
                    </td>
                    <td data-label="Amount" className="px-4 py-4">
                      <span className="font-bold text-red-600">₹{d.totalAmount.toLocaleString()}</span>
                    </td>
                    <td data-label="Days Overdue" className="px-4 py-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${getSeverityColor(d.daysOverdue)}`}>
                        <Clock className="w-3 h-3" />
                        {d.daysOverdue} days
                      </span>
                    </td>
                    <td data-label="Action" className="px-4 py-4">
                      <div className="flex gap-1">
                        <button onClick={() => sendReminder(d)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg" title="Send Reminder">
                          <Send className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Call">
                          <Phone className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg" title="Email">
                          <Mail className="w-4 h-4" />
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
    </Layout>
  );
};

export default FeeDefaulters;