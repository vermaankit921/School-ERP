import PendingRows from '../../components/PendingRows';
import EmptyArt from '../../components/EmptyArt';
import { ClipboardList as PortalIcon } from 'lucide-react';
import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

function localDate() {
  const now = new Date();
  return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}

const MarkAttendance = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(localDate());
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

  const [attempt,setAttempt] = useState(0);
  const [failed,setFailed] = useState(false);
  const loadClassData = useCallback(async signal => {
    setFailed(false);
    setLoading(true);
    setHasExistingData(false);

    try {
      const studentsRes = await API.get('/students',{signal});
      const allStudents = studentsRes.data.data || [];
      const classStudents = allStudents.filter(s => {
        const studentClassId = s.class?._id || s.class;
        return studentClassId === selectedClass;
      });


      const initial = {};
      classStudents.forEach(s => {
        initial[s._id] = null;
      });

      const response = await API.get('/attendance/class/'+selectedClass, {params:{date},signal});
      if (signal.aborted) return;
      const existing = response.data.data || [];
      for (const record of existing) {
        const id = record.student?._id || record.student;
        if (Object.hasOwn(initial,id)) initial[id] = record.status;
      }
      setHasExistingData(existing.length > 0);
      setStudents(classStudents);
      setAttendance(initial);
    } catch {
      if (signal.aborted) return;
      setFailed(true);
      setStudents([]);
      setAttendance({});
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [selectedClass, date]);

  useEffect(() => {
    return scheduleLoad(fetchClasses);
  }, []);

  useEffect(() => {
    if (!selectedClass || !date) return;
    const controller = new AbortController();
    const cancel = scheduleLoad(()=>loadClassData(controller.signal));
    return () => { cancel(); controller.abort(); };
  }, [loadClassData, selectedClass, date, attempt]);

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

  const remaining = students.filter(student=>!attendance[student._id]).length;
  const handleSubmit = async () => {
    if (remaining || saving || failed || loading || !date || date > localDate()) return;
    if (students.length === 0) {
      toast.error('No students to mark attendance');
      return;
    }

    setSaving(true);
    try {
      const attendanceData = students.map(s => ({
        studentId: s._id,
        status: attendance[s._id],
      }));

      await API.post('/attendance', {
        classId: selectedClass,
        date,
        attendanceData,
      });

      toast.success('Attendance saved successfully!');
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Class</label>
            <select aria-label="Select class" disabled={saving} value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setHasExistingData(false); setStudents([]); setAttendance({}); }} className="input-field">
              <option value="">-- Choose Class --</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date" aria-label="Attendance date" disabled={saving}
              value={date}
              onChange={(e) => { setDate(e.target.value); setStudents([]); setAttendance({}); setHasExistingData(false); }}
              max={localDate()}
              className="input-field"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleSubmit}
              disabled={remaining > 0 || saving || loading || failed || !date || date > localDate() || students.length === 0}
              className="w-full btn-primary py-2.5 disabled:opacity-50"
            >
              {saving ? 'Saving...' : hasExistingData ? 'Update Attendance' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {hasExistingData && (
          <div className="mt-3 bg-green-50 border-l-4 border-green-500 p-2 text-sm text-green-700 rounded">
            Attendance already exists for this date. You can update it.
          </div>
        )}
      </div>

      {students.length > 0 && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="card bg-gradient-to-br from-green-50 to-green-100">
              <p className="text-3xl font-bold text-green-600">{stats.present}</p>
              <p className="text-sm text-gray-600 mt-1">Present</p>
            </div>
            <div className="card bg-gradient-to-br from-red-50 to-red-100">
              <p className="text-3xl font-bold text-red-600">{stats.absent}</p>
              <p className="text-sm text-gray-600 mt-1">Absent</p>
            </div>
            <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100">
              <p className="text-3xl font-bold text-yellow-600">{stats.late}</p>
              <p className="text-sm text-gray-600 mt-1">Late</p>
            </div>
            <div className="card bg-gradient-to-br from-blue-50 to-blue-100">
              <p className="text-3xl font-bold text-blue-600">{stats.excused}</p>
              <p className="text-sm text-gray-600 mt-1">Excused</p>
            </div>
          </div>

          <div className="card mb-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-gray-700">Quick Mark:</span>
              <button disabled={saving} onClick={() => handleMarkAll('present')}
                className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm font-medium">
                All Present
              </button>
              <button disabled={saving} onClick={() => handleMarkAll('absent')}
                className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-medium">
                All Absent
              </button>
              <span className="ml-auto text-sm text-gray-600">
                {remaining ? remaining + " unmarked" : "All students marked"} · Total: <strong>{students.length}</strong>
              </span>
            </div>
          </div>
        </>
      )}

      {!selectedClass ? (
        <div className="card text-center py-16">
          <EmptyArt><PortalIcon size={18}/></EmptyArt>
          <h3 className="text-xl font-bold text-gray-800">Select a Class</h3>
          <p className="text-gray-500 mt-2">Choose a class to mark attendance</p>
        </div>
      ) : !date ? <p>Choose an attendance date.</p> : failed ? <div className="card" role="alert">Attendance could not be loaded. <button className="btn-secondary" onClick={()=>setAttempt(attempt+1)}>Retry</button></div> : loading ? (
        <PendingRows/>
      ) : students.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><PortalIcon size={18}/></EmptyArt>
          <p className="text-gray-500">No students in this class</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full roll-sheet">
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
                          key={status} disabled={saving} aria-pressed={attendance[student._id] === status} aria-label={student.user?.name + ", " + status}
                          onClick={() => handleStatusChange(student._id, status)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${
                            attendance[student._id] === status
                              ? statusColors[status]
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
