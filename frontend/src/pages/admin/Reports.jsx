import PendingRows from '../../components/PendingRows';
import { IndianRupee as UiIndianRupee, School as UiSchool, Users as UiUsers } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const Reports = () => {
  const [stats, setStats] = useState({
    students: 0, teachers: 0, parents: 0, classes: 0,
    totalFees: 0, paidFees: 0, pendingFees: 0,
  });
  const [genderData, setGenderData] = useState([]);
  const [classData, setClassData] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const [studentsRes, teachersRes, parentsRes, classesRes, feesRes] = await Promise.all([
        API.get('/students'),
        API.get('/teachers'),
        API.get('/parents'),
        API.get('/classes'),
        API.get('/fees'),
      ]);

      const students = studentsRes.data.data || [];
      const teachers = teachersRes.data.data || [];
      const parents = parentsRes.data.data || [];
      const classes = classesRes.data.data || [];
      const fees = feesRes.data.data || [];

      setStats({
        students: students.length,
        teachers: teachers.length,
        parents: parents.length,
        classes: classes.length,
        totalFees: fees.reduce((s, f) => s + f.amount, 0),
        paidFees: fees.filter(f => f.status === 'paid').reduce((s, f) => s + f.amount, 0),
        pendingFees: fees.filter(f => f.status !== 'paid').reduce((s, f) => s + f.amount, 0),
      });

      // Gender distribution
      const male = students.filter(s => s.gender === 'male').length;
      const female = students.filter(s => s.gender === 'female').length;
      const other = students.filter(s => s.gender === 'other').length;
      setGenderData([
        { name: 'Male', value: male, color: '#568579' },
        { name: 'Female', value: female, color: '#c48971' },
        { name: 'Other', value: other, color: '#9086ad' },
      ]);

      // Class distribution
      const classCount = {};
      students.forEach(s => {
        const key = s.class?.name?.replace(/^class\s+/i, '') || 'Unassigned';
        classCount[key] = (classCount[key] || 0) + 1;
      });
      setClassData(Object.entries(classCount).map(([name, value]) => ({ name, value })));
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const overviewData = [
    { name: 'Students', value: stats.students, color: '#568579' },
    { name: 'Teachers', value: stats.teachers, color: '#479776' },
    { name: 'Parents', value: stats.parents, color: '#d1a15b' },
    { name: 'Classes', value: stats.classes, color: '#9086ad' },
  ];

  const feeData = [
    { name: 'Paid', value: stats.paidFees, color: '#479776' },
    { name: 'Pending', value: stats.pendingFees, color: '#c3706c' },
  ];

  return (
    <Layout>
      <Navbar title="Reports & Analytics" subtitle="Comprehensive school analytics" />

      {failed ? <p className="erp-warning" role="alert">Reports could not load. Refresh to try again.</p> : loading ? <PendingRows/> : (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="card bg-gradient-to-br from-blue-500 to-blue-700 text-white">
              <p className="text-sm opacity-90">Students</p>
              <p className="text-3xl font-bold mt-1">{stats.students}</p>
            </div>
            <div className="card bg-gradient-to-br from-green-500 to-green-700 text-white">
              <p className="text-sm opacity-90">Teachers</p>
              <p className="text-3xl font-bold mt-1">{stats.teachers}</p>
            </div>
            <div className="card bg-gradient-to-br from-orange-500 to-orange-700 text-white">
              <p className="text-sm opacity-90">Parents</p>
              <p className="text-3xl font-bold mt-1">{stats.parents}</p>
            </div>
            <div className="card bg-gradient-to-br from-purple-500 to-purple-700 text-white">
              <p className="text-sm opacity-90">Classes</p>
              <p className="text-3xl font-bold mt-1">{stats.classes}</p>
            </div>
          </div>

          {/* Fee Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="card">
              <p className="text-sm text-gray-500">Total Fees</p>
              <p className="text-2xl font-bold text-blue-600">₹{stats.totalFees.toLocaleString()}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-500">Collected</p>
              <p className="text-2xl font-bold text-green-600">₹{stats.paidFees.toLocaleString()}</p>
            </div>
            <div className="card">
              <p className="text-sm text-gray-500">Outstanding</p>
              <p className="text-2xl font-bold text-red-600">₹{stats.pendingFees.toLocaleString()}</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="card">
              <h3 className="text-lg font-semibold mb-4"><UiUsers className="erp-icon" aria-hidden="true"/> Gender Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={genderData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label>
                    {genderData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold mb-4"><UiIndianRupee className="erp-icon" aria-hidden="true"/> Fee Collection</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={feeData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={(e) => `₹${e.value}`}>
                    {feeData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card mb-6">
            <h3 className="text-lg font-semibold mb-4"><UiSchool className="erp-icon" aria-hidden="true"/> Students per Class</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={classData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#568579" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </Layout>
  );
};

export default Reports;