import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../context/AuthContext';

const TeacherDashboard = () => {
  const { user, profile } = useAuth();

  const stats = [
    { label: 'My Classes', value: '5', icon: '🏫', color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Students', value: '180', icon: '👨‍🎓', color: 'bg-green-50 text-green-600' },
    { label: 'Today\'s Classes', value: '6', icon: '📅', color: 'bg-purple-50 text-purple-600' },
    { label: 'Pending Tasks', value: '3', icon: '📋', color: 'bg-orange-50 text-orange-600' },
  ];

  const todaySchedule = [
    { time: '9:00 AM', subject: 'Mathematics', class: 'Class 10-A', room: 'Room 101', status: 'upcoming' },
    { time: '10:00 AM', subject: 'Mathematics', class: 'Class 10-B', room: 'Room 102', status: 'upcoming' },
    { time: '11:00 AM', subject: 'Physics', class: 'Class 12-A', room: 'Lab 1', status: 'upcoming' },
    { time: '12:00 PM', subject: 'Lunch Break', class: '', room: '', status: 'break' },
    { time: '1:00 PM', subject: 'Mathematics', class: 'Class 9-A', room: 'Room 201', status: 'upcoming' },
    { time: '2:00 PM', subject: 'Physics', class: 'Class 11-B', room: 'Lab 2', status: 'upcoming' },
  ];

  const quickActions = [
    { label: 'Mark Attendance', icon: '✅', color: 'bg-green-500', link: '/teacher/attendance' },
    { label: 'Upload Marks', icon: '📝', color: 'bg-blue-500', link: '/teacher/marks' },
    { label: 'Add Assignment', icon: '📋', color: 'bg-purple-500', link: '/teacher/assignments' },
    { label: 'View Schedule', icon: '📅', color: 'bg-orange-500', link: '/teacher/schedule' },
  ];

  return (
    <Layout>
      <Navbar
        title={`Hello, ${user?.name}! 👨‍🏫`}
        subtitle="Ready to inspire minds today?"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat) => (
          <div key={stat.label} className="card hover:shadow-md transition-shadow">
            <div className={`inline-flex p-3 rounded-lg ${stat.color} mb-4`}>
              <span className="text-2xl">{stat.icon}</span>
            </div>
            <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <a
              key={action.label}
              href={action.link}
              className="p-4 border-2 border-gray-100 rounded-xl hover:border-blue-300 hover:shadow-md transition-all group"
            >
              <div className={`w-12 h-12 rounded-lg ${action.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <span className="text-2xl">{action.icon}</span>
              </div>
              <p className="text-sm font-medium text-gray-700">{action.label}</p>
            </a>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Today's Schedule</h3>
            <span className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span>
          </div>
          <div className="space-y-3">
            {todaySchedule.map((item, index) => (
              <div key={index} className={`flex items-center gap-4 p-3 rounded-lg border ${
                item.status === 'break' ? 'bg-yellow-50 border-yellow-200' : 'bg-white border-gray-100 hover:shadow-md'
              } transition-all`}>
                <div className="text-center w-20 flex-shrink-0">
                  <p className="text-sm font-bold text-gray-800">{item.time}</p>
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{item.subject}</p>
                  {item.class && (
                    <p className="text-sm text-gray-500">
                      {item.class} • {item.room}
                    </p>
                  )}
                </div>
                {item.status !== 'break' && (
                  <button className="text-xs btn-primary px-3 py-1">
                    Mark Attendance
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Notifications</h3>
          <div className="space-y-3">
            {[
              { text: 'Staff meeting at 3 PM', time: '1h ago', icon: '📢', color: 'bg-blue-100' },
              { text: 'Submit marks by Friday', time: '3h ago', icon: '⚠️', color: 'bg-yellow-100' },
              { text: 'Parent meeting scheduled', time: '1d ago', icon: '👨‍👩‍👧', color: 'bg-purple-100' },
              { text: 'Holiday on Dec 25', time: '2d ago', icon: '🎄', color: 'bg-green-100' },
            ].map((notif, i) => (
              <div key={i} className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg">
                <div className={`w-8 h-8 rounded-full ${notif.color} flex items-center justify-center flex-shrink-0`}>
                  <span className="text-sm">{notif.icon}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-800">{notif.text}</p>
                  <p className="text-xs text-gray-400 mt-1">{notif.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default TeacherDashboard;