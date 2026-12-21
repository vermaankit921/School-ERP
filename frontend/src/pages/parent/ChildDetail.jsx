import PendingRows from '../../components/PendingRows';
import EmptyArt from '../../components/EmptyArt';
import { ClipboardList as PortalIcon } from 'lucide-react';
import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';

import API from '../../api/axios';
import toast from 'react-hot-toast';
import {
  PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const ChildDetail = () => {
  const { childId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [child, setChild] = useState(null);
  const [attendance, setAttendance] = useState({ summary: {}, data: [] });
  const [results, setResults] = useState({ summary: {}, data: [] });
  const [fees, setFees] = useState({ summary: {}, data: [] });
  const [timetable, setTimetable] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [unavailable,setUnavailable] = useState([]);
  const fetchChildData = useCallback(async () => {
    try {
      // Fetch child details first
      const childRes = await API.get(`/parents/my-child/${childId}`);
      setChild(childRes.data.data);

      // Then fetch all related data in parallel
      const missing = [];
      const unavailableSection = name => {
        missing.push(name);
        return {data:{data:[],summary:{}}};
      };
      const [attendanceRes, resultsRes, feesRes, assignmentsRes] = await Promise.all([
        API.get(`/attendance/student/${childId}`).catch(() => unavailableSection('attendance')),
        API.get(`/exams/student/${childId}`).catch(() => unavailableSection('marks')),
        API.get(`/fees/student/${childId}`).catch(() => unavailableSection('fees')),
        API.get('/assignments').catch(() => unavailableSection('assignments')),
      ]);

      setAttendance(attendanceRes.data);
      setResults(resultsRes.data);
      setFees(feesRes.data);

      // Filter assignments for this child's class
      const childClass = childRes.data.data?.class?._id || childRes.data.data?.class;
      const childAssignments = (assignmentsRes.data.data || []).filter(
        a => childClass && (a.class?._id === childClass || a.class === childClass)
      );
      setAssignments(childAssignments);

      // Fetch timetable
      if (childClass) {
        try {
          const ttRes = await API.get(`/timetable/class/${childClass}`);
          setTimetable(ttRes.data.data || []);
        } catch {
          missing.push('timetable');
        }
      }
      setUnavailable(missing);
    } catch (error) {
      toast.error('Failed to load child data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    return scheduleLoad(fetchChildData);
  }, [fetchChildData]);

  if (loading) {
    return <Layout><PendingRows/></Layout>;
  }

  if (!child) {
    return (
      <Layout>
        <div className="card text-center py-16">
          <EmptyArt><PortalIcon size={18}/></EmptyArt>
          <h3 className="text-xl font-bold">Child not found</h3>
          <button onClick={() => navigate('/parent/children')} className="btn-primary mt-4">
            ← Back to My Children
          </button>
        </div>
      </Layout>
    );
  }

  // Attendance pie chart data
  const attendancePieData = [
    { name: 'Present', value: attendance.summary?.present || 0, color: '#22c55e' },
    { name: 'Absent', value: attendance.summary?.absent || 0, color: '#ef4444' },
    { name: 'Late', value: attendance.summary?.late || 0, color: '#eab308' },
    { name: 'Excused', value: attendance.summary?.excused || 0, color: '#3b82f6' },
  ].filter(d => d.value > 0);

  // Marks data for chart
  const marksData = results.data?.slice(0, 10).map(r => ({
    subject: r.exam?.subject?.substring(0, 8) || 'N/A',
    percentage: parseFloat(r.percentage),
  })) || [];

  const gradeColors = {
    'A+': 'bg-green-500', 'A': 'bg-green-400',
    'B+': 'bg-blue-500', 'B': 'bg-blue-400',
    'C+': 'bg-yellow-500', 'C': 'bg-yellow-400',
    'D': 'bg-orange-500', 'F': 'bg-red-500',
  };

  const statusColors = {
    present: 'bg-green-100 text-green-700',
    absent: 'bg-red-100 text-red-700',
    late: 'bg-yellow-100 text-yellow-700',
    excused: 'bg-blue-100 text-blue-700',
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'marks', label: 'Marks' },
    { id: 'fees', label: 'Fees' },
    { id: 'timetable', label: 'Timetable' },
    { id: 'assignments', label: 'Assignments' },
  ];

  return (
    <Layout>
      <button onClick={() => navigate('/parent/children')} className="mb-4 text-blue-600 hover:underline text-sm">
        ← Back to My Children
      </button>

      {/* Child Header */}
      <div className="card mb-6 bg-gradient-to-br from-orange-500 to-orange-700 text-white">
        <div className="flex items-center gap-6 flex-wrap">
          <div className="w-32 h-32 rounded-full bg-white bg-opacity-30 flex items-center justify-center text-5xl font-bold backdrop-blur-sm">
            {child.user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <h2 className="text-4xl font-bold">{child.user?.name}</h2>
            <div className="flex gap-4 mt-2 text-sm opacity-90 flex-wrap">
              <span>{formatClass(child.class?.name, child.section)}</span>
              <span>Roll #{child.rollNumber}</span>
              <span>ID {child.enrollmentNumber || '—'}</span>
            </div>
            <div className="child-contact flex gap-4 mt-2 text-sm opacity-90">
              <span>{child.user?.email}</span>
              {child.user?.phone && <span>{child.user?.phone}</span>}
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center backdrop-blur-sm">
            <p className="text-3xl font-bold">{attendance.summary?.total ? attendance.summary.percentage + "%" : "—"}</p>
            <p className="text-xs opacity-90">Attendance</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center backdrop-blur-sm">
            <p className="text-3xl font-bold">{results.summary?.total ? results.summary.overallPercentage + "%" : "—"}</p>
            <p className="text-xs opacity-90">Avg Score</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center backdrop-blur-sm">
            <p className="text-3xl font-bold">{unavailable.includes('marks') ? '—' : results.summary?.total || 0}</p>
            <p className="text-xs opacity-90">Exams</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-lg p-3 text-center backdrop-blur-sm">
            <p className="text-3xl font-bold">{unavailable.includes('fees') ? '—' : '₹'+(fees.summary?.totalDue || 0)}</p>
            <p className="text-xs opacity-90">Fees Due</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card mb-4 p-2">
        <div className="record-tabs">
          {tabs.map(tab => (
            <button key={tab.id} aria-pressed={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                activeTab === tab.id ? 'record-selected' : 'text-gray-600 hover:bg-gray-100'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {unavailable.includes(activeTab) && <p className="home-alert" role="alert">Couldn’t load this section. <button onClick={()=>{setLoading(true);fetchChildData();}}>Try again</button></p>}

      {/* Overview Tab */}
      {!unavailable.includes(activeTab) && activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
               Personal Information
            </h3>
            <div className="space-y-3 text-sm">
              <InfoRow label="Full Name" value={child.user?.name} />
              <InfoRow label="Email" value={child.user?.email} />
              <InfoRow label="Phone" value={child.user?.phone || 'N/A'} />
              <InfoRow label="Gender" value={child.gender} capitalize />
              <InfoRow label="Date of Birth" value={child.dateOfBirth ? new Date(child.dateOfBirth).toLocaleDateString() : 'N/A'} />
              <InfoRow label="Blood Group" value={child.bloodGroup || 'Not set'} />
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
               Academic Information
            </h3>
            <div className="space-y-3 text-sm">
              <InfoRow label="Enrollment No" value={child.enrollmentNumber} />
              <InfoRow label="Class" value={child.class?.name || 'N/A'} />
              <InfoRow label="Section" value={child.section} />
              <InfoRow label="Roll Number" value={child.rollNumber} />
              <InfoRow label="Admission Date" value={child.admissionDate ? new Date(child.admissionDate).toLocaleDateString() : 'N/A'} />
              <InfoRow label="Status" value={child.isActive !== false ? 'Active' : 'Inactive'} />
            </div>
          </div>
        </div>
      )}

      {/* Attendance Tab */}
      {!unavailable.includes(activeTab) && activeTab === 'attendance' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
            <StatCard label="Total Days" value={attendance.summary?.total || 0} color="bg-blue-50 text-blue-600" />
            <StatCard label="Present" value={attendance.summary?.present || 0} color="bg-green-50 text-green-600" />
            <StatCard label="Absent" value={attendance.summary?.absent || 0} color="bg-red-50 text-red-600" />
            <StatCard label="Late" value={attendance.summary?.late || 0} color="bg-yellow-50 text-yellow-600" />
            <StatCard label="Percentage" value={`${attendance.summary?.percentage || 0}%`} color="bg-purple-50 text-purple-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Pie Chart */}
            {attendancePieData.length > 0 ? (
              <div className="card">
                <h3 className="font-semibold mb-4">Attendance Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={attendancePieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" label>
                      {attendancePieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="card text-center py-12">
                <EmptyArt><PortalIcon size={18}/></EmptyArt>
                <p className="text-gray-500">No attendance data yet</p>
              </div>
            )}

            {/* Progress */}
            <div className="card">
              <h3 className="font-semibold mb-4">Attendance Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">Overall Attendance</span>
                    <span className="font-bold">{attendance.summary?.percentage || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className={`h-3 rounded-full ${
                      attendance.summary?.percentage >= 75 ? 'bg-green-500' :
                      attendance.summary?.percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`} style={{ width: `${attendance.summary?.percentage || 0}%` }}></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {!attendance.summary?.total ? 'No attendance recorded' : attendance.summary?.percentage >= 75 ? 'Excellent!' :
                     attendance.summary?.percentage >= 60 ? 'Good, can improve' : 'Needs improvement'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance History */}
          <div className="card">
            <h3 className="font-semibold mb-4">Recent Attendance</h3>
            {attendance.data?.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {attendance.data.slice(0, 30).map(record => (
                  <div key={record._id} className="flex justify-between items-center p-3 border border-gray-100 rounded-lg hover:shadow-sm">
                    <div>
                      <p className="font-medium">
                        {new Date(record.date).toLocaleDateString('en-US', {
                          weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </p>
                      {record.remark && <p className="text-xs text-gray-500">{record.remark}</p>}
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColors[record.status]}`}>
                      {record.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : <p className="text-center py-8 text-gray-500">No attendance records</p>}
          </div>
        </>
      )}

      {/* Marks Tab */}
      {!unavailable.includes(activeTab) && activeTab === 'marks' && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard label="Total Exams" value={results.summary?.total || 0} color="bg-blue-50 text-blue-600" />
            <StatCard label="Overall %" value={`${results.summary?.overallPercentage || 0}%`} color="bg-purple-50 text-purple-600" />
            <StatCard label="Total Marks" value={`${results.summary?.obtained || 0}/${results.summary?.totalMarks || 0}`} color="bg-green-50 text-green-600" />
            <StatCard label="Passed" value={`${results.summary?.passed ?? results.data.filter(r=>r.status==='pass').length}`} color="bg-emerald-50 text-emerald-600" />
          </div>

          {marksData.length > 0 && (
            <div className="card mb-6">
              <h3 className="font-semibold mb-4">Performance Chart</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={marksData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="subject" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#f97316" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="card">
            <h3 className="font-semibold mb-4">All Exam Results</h3>
            {results.data?.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">Exam</th>
                      <th className="px-4 py-3 text-left">Subject</th>
                      <th className="px-4 py-3 text-left">Date</th>
                      <th className="px-4 py-3 text-center">Marks</th>
                      <th className="px-4 py-3 text-center">%</th>
                      <th className="px-4 py-3 text-center">Grade</th>
                      <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {results.data.map(r => (
                      <tr key={r._id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium">{r.exam?.name}</td>
                        <td className="px-4 py-3">{r.exam?.subject}</td>
                        <td className="px-4 py-3 text-gray-600">{new Date(r.exam?.examDate).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-center font-mono">{r.marksObtained}/{r.totalMarks}</td>
                        <td className="px-4 py-3 text-center font-semibold">{r.percentage}%</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-block w-10 h-10 rounded-full font-bold text-white text-center leading-10 ${gradeColors[r.grade] || 'bg-gray-400'}`}>
                            {r.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${
                            r.status === 'pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>{r.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="text-center py-8 text-gray-500">No exam results yet</p>}
          </div>
        </>
      )}

      {/* Fees Tab */}
      {!unavailable.includes(activeTab) && activeTab === 'fees' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
              <p className="text-sm opacity-90">Total</p>
              <p className="text-3xl font-bold mt-2">₹{((fees.summary?.totalDue || 0) + (fees.summary?.totalPaid || 0)).toLocaleString()}</p>
            </div>
            <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
              <p className="text-sm opacity-90">Paid</p>
              <p className="text-3xl font-bold mt-2">₹{(fees.summary?.totalPaid || 0).toLocaleString()}</p>
            </div>
            <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
              <p className="text-sm opacity-90">Outstanding</p>
              <p className="text-3xl font-bold mt-2">₹{(fees.summary?.totalDue || 0).toLocaleString()}</p>
            </div>
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Fee Records</h3>
              <button onClick={() => navigate('/parent/fees')} className="btn-primary text-sm">
                View fees
              </button>
            </div>
            {fees.data?.length > 0 ? (
              <div className="space-y-3">
                {fees.data.map(fee => (
                  <div key={fee._id} className="flex justify-between items-center p-4 border border-gray-100 rounded-lg hover:shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-orange-50 rounded-lg"><PortalIcon size={18}/></div>
                      <div>
                        <p className="font-semibold capitalize">{fee.feeType} Fee</p>
                        <p className="text-xs text-gray-500">
                          {fee.month && `${fee.month} • `}
                          Due: {new Date(fee.dueDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-400">Receipt: {fee.receiptNumber}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold">₹{fee.amount}</p>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                        fee.status === 'paid' ? 'bg-green-100 text-green-700' :
                        fee.status === 'overdue' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>{fee.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-center py-8 text-gray-500">No fee records</p>}
          </div>
        </>
      )}

      {/* Timetable Tab */}
      {!unavailable.includes(activeTab) && activeTab === 'timetable' && (
        <>
          {timetable.length === 0 ? (
            <div className="card text-center py-16">
              <EmptyArt><PortalIcon size={18}/></EmptyArt>
              <p className="text-gray-500">No timetable available yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {days.map(day => {
                const dayData = timetable.find(t => t.day === day);
                const periods = dayData?.periods?.sort((a, b) => a.periodNumber - b.periodNumber) || [];
                return (
                  <div key={day} className="card">
                    <h3 className="font-bold mb-3 pb-2 border-b">{day}</h3>
                    {periods.length === 0 ? (
                      <p className="text-center text-gray-400 py-6 text-sm">No classes</p>
                    ) : (
                      <div className="space-y-2">
                        {periods.map((p, i) => (
                          <div key={i} className="flex items-center gap-3 p-2 border border-gray-100 rounded">
                            <div className="text-center w-12 flex-shrink-0">
                              <p className="text-xs text-gray-500">{p.startTime}</p>
                            </div>
                            <div className="flex-1 border-l pl-3">
                              <p className="font-medium text-sm">{p.subject || 'Free'}</p>
                              {p.teacher?.user?.name && <p className="text-xs text-gray-500">{p.teacher.user.name}</p>}
                              {p.room && <p className="text-xs text-gray-400">Room {p.room}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Assignments Tab */}
      {!unavailable.includes(activeTab) && activeTab === 'assignments' && (
        <>
          {assignments.length === 0 ? (
            <div className="card text-center py-16">
              <EmptyArt><PortalIcon size={18}/></EmptyArt>
              <p className="text-gray-500">No assignments yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignments.map(a => {
                const mySubmission = a.submissions?.find(s =>
                  s.student?.toString() === childId || s.student?._id?.toString() === childId
                );
                const isOverdue = new Date(a.dueDate) < new Date();
                return (
                  <div key={a._id} className={`card border-l-4 ${
                    mySubmission ? 'border-l-green-500' :
                    isOverdue ? 'border-l-red-500' : 'border-l-blue-500'
                  }`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold">{a.title}</h3>
                        <p className="text-sm text-purple-600 mt-1">{a.subject}</p>
                      </div>
                      {mySubmission ? (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                          Submitted
                        </span>
                      ) : isOverdue ? (
                        <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
                          Overdue
                        </span>
                      ) : (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                          Pending
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">{a.description}</p>
                    <div className="text-xs text-gray-500 space-y-1">
                      <p>Due: {new Date(a.dueDate).toLocaleString()}</p>
                      <p>Marks: {a.totalMarks}</p>
                      {mySubmission?.marks !== undefined && (
                        <p className="text-green-600 font-medium">
                          Score: {mySubmission.marks}/{a.totalMarks}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </Layout>
  );
};

// Helper Components
const InfoRow = ({ label, value, capitalize }) => (
  <div className="flex justify-between border-b border-gray-100 pb-2">
    <span className="text-gray-600">{label}:</span>
    <span className={`font-medium text-gray-800 ${capitalize ? 'capitalize' : ''}`}>{value}</span>
  </div>
);

const StatCard = ({ label, value, color }) => (
  <div className="card">
    <div className={`inline-flex p-2 rounded-lg ${color} mb-2`}>

    </div>
    <p className="text-2xl font-bold text-gray-800">{value}</p>
    <p className="text-xs text-gray-500 mt-1">{label}</p>
  </div>
);

export default ChildDetail;
