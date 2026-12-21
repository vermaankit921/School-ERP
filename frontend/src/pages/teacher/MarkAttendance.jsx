import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const MarkAttendance = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasExistingData, setHasExistingData] = useState(false);

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
      toast.error('Failed to fetch classes');
    }
  }

  const loadClassData = useCallback(async () => {
    setLoading(true);
    setHasExistingData(false);

    try {
      const studentsRes = await API.get('/students');
      const allStudents = studentsRes.data.data || [];
      const classStudents = allStudents.filter(s => {
        const studentClassId = s.class?._id || s.class;
        return studentClassId === selectedClass;
      });
      setStudents(classStudents);

      const initial = {};
      classStudents.forEach(s => {
        initial[s._id] = 'present';
      });

      try {
        const attendanceRes = await API.get(`/attendance/class/${selectedClass}?date=${date}`);
        const existingData = attendanceRes.data.data || [];

        if (existingData.length > 0) {
          existingData.forEach(record => {
            const studentId = record.student?._id || record.student;
            if (studentId) {
              initial[studentId] = record.status;
            }
          });
          setHasExistingData(true);
          toast.success(`📥 Loaded existing attendance for ${new Date(date).toLocaleDateString()}`);
        }
      } catch {
        // No existing attendance is fine
      }

      setAttendance(initial);
    } catch {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, [selectedClass, date]);

  useEffect(() => {
    return scheduleLoad(fetchClasses);
  }, []);

  useEffect(() => {
    if (selectedClass) {
      return scheduleLoad(loadClassData);
    }
  }, [loadClassData, selectedClass]);

  const handleStatusChange = (studentId, status) => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach(s => {
      updated[s._id] = status;
    });
    setAttendance(updated);
    toast.success(`All marked as ${status}`);
  };

  const handleSubmit = async () => {
    if (students.length === 0) {
      toast.error('No students to mark attendance');
      return;
    }

    setSaving(true);
    try {
      const attendanceData = students.map(s => ({
        studentId: s._id,
        status: attendance[s._id] || 'absent',
      }));

      await API.post('/attendance', {
        classId: selectedClass,
        date,
        attendanceData,
      });

      toast.success('✅ Attendance saved successfully!');
      setHasExistingData(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const stats = {
    present: Object.values(attendance).filter(s => s === 'present').length,
    absent: Object.values(attendance).filter(s => s === 'absent').length,
    late: Object.values(attendance).filter(s => s === 'late').length,
    excused: Object.values(attendance).filter(s => s === 'excused').length,
  };

  const statusColors = {
    present: 'bg-green-500 text-white',
    absent: 'bg-red-500 text-white',
    late: 'bg-yellow-500 text-white',
    excused: 'bg-blue-500 text-white',
  };

  return (
    <Layout>
      <Navbar title="Mark Attendance" subtitle="Mark daily attendance for your class" />

      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">📚 Select Class</label>
            <select value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setStudents([]); setAttendance({}); }} className="input-field">
              <option value="">-- Choose Class --</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">📅 Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="input-field"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSubmit}
              disabled={saving || students.length === 0}
              className="w-full btn-primary py-2.5 disabled:opacity-50"
            >
              {saving ? '⏳ Saving...' : hasExistingData ? '🔄 Update Attendance' : '💾 Save Attendance'}
            </button>
          </div>
        </div>

        {hasExistingData && (
          <div className="mt-3 bg-green-50 border-l-4 border-green-500 p-2 text-sm text-green-700 rounded">
            ✅ Attendance already exists for this date. You can update it.
          </div>
        )}
      </div>

      {students.length > 0 && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="card bg-gradient-to-br from-green-50 to-green-100">
              <p className="text-3xl font-bold text-green-600">{stats.present}</p>
              <p className="text-sm text-gray-600 mt-1">✅ Present</p>
            </div>
            <div className="card bg-gradient-to-br from-red-50 to-red-100">
              <p className="text-3xl font-bold text-red-600">{stats.absent}</p>
              <p className="text-sm text-gray-600 mt-1">❌ Absent</p>
            </div>
            <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
              <p className="text-3xl font-bold text-yellow-600">{stats.late}</p>
              <p className="text-sm text-gray-600 mt-1">⏰ Late</p>
            </div>
            <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
              <p className="text-3xl font-bold text-blue-600">{stats.excused}</p>
              <p className="text-sm text-gray-600 mt-1">📝 Excused</p>
            </div>
          </div>

          <div className="card mb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-gray-700">Quick Mark:</span>
              <button onClick={() => handleMarkAll('present')}
                className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm font-medium">
                ✅ All Present
              </button>
              <button onClick={() => handleMarkAll('absent')}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-medium">
                ❌ All Absent
              </button>
              <span className="ml-auto text-sm text-gray-600">
                Total: <strong>{students.length}</strong>
              </span>
            </div>
          </div>
        </>
      )}

      {!selectedClass ? (
        <div className="card text-center py-16">
          <p className="text-6xl mb-4">📋</p>
          <h3 className="text-xl font-bold text-gray-800">Select a Class</h3>
          <p className="text-gray-500 mt-2">Choose a class to mark attendance</p>
        </div>
      ) : loading ? (
        <div className="card text-center py-8">Loading students...</div>
      ) : students.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-6xl mb-4">👨‍🎓</p>
          <p className="text-gray-500">No students in this class</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Roll</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map(student => (
                <tr key={student._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <span className="font-mono text-gray-600">{student.rollNumber}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {student.user?.name?.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{student.user?.name}</p>
                        <p className="text-xs text-gray-500">{student.enrollmentNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {['present', 'absent', 'late', 'excused'].map(status => (
                        <button
                          key={status}
                          onClick={() => handleStatusChange(student._id, status)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${
                            attendance[student._id] === status
                              ? statusColors[status] + ' shadow-md scale-110'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
};

export default MarkAttendance;
