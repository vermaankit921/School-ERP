import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';

const Dashboard = () => {
  const { user } = useAuth();

  const stats = [
    { label: 'Total Students', value: '1,248', icon: '👨‍🎓', color: 'bg-blue-50 text-blue-600', change: '+12%' },
    { label: 'Total Teachers', value: '64', icon: '👨‍🏫', color: 'bg-green-50 text-green-600', change: '+3%' },
    { label: 'Classes', value: '24', icon: '🏫', color: 'bg-purple-50 text-purple-600', change: '0%' },
    { label: 'Fee Collected', value: '₹4.2L', icon: '💰', color: 'bg-yellow-50 text-yellow-600', change: '+8%' },
  ];

  const activities = [
    { text: 'New student John Doe enrolled in Class 10-A', time: '2 min ago', icon: '👨‍🎓' },
    { text: 'Fee payment received from Student STU001', time: '15 min ago', icon: '💰' },
    { text: 'Attendance marked for Class 9-B', time: '1 hour ago', icon: '✅' },
    { text: 'Math exam scheduled for Class 12', time: '2 hours ago', icon: '📝' },
  ];

  return (
    <Layout>
      <Navbar 
        title={`Welcome back, ${user?.name}! 👋`} 
        subtitle="Here's what's happening at your school today"
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat) => (
          <div key={stat.label} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <span className="text-sm text-green-600 font-medium">{stat.change}</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all">
            <div className="text-3xl mb-2">👨‍🎓</div>
            <p className="text-sm font-medium text-gray-700">Add Student</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-green-50 hover:border-green-300 transition-all">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-sm font-medium text-gray-700">Mark Attendance</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-yellow-50 hover:border-yellow-300 transition-all">
            <div className="text-3xl mb-2">💰</div>
            <p className="text-sm font-medium text-gray-700">Collect Fees</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-purple-50 hover:border-purple-300 transition-all">
            <div className="text-3xl mb-2">📝</div>
            <p className="text-sm font-medium text-gray-700">Add Exam</p>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {activities.map((activity, index) => (
            <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <span className="text-2xl">{activity.icon}</span>
              <div className="flex-1">
                <p className="text-sm text-gray-700">{activity.text}</p>
                <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;