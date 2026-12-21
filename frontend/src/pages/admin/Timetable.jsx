import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { Calendar as UiCalendar, Save as UiSave } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const periods = [
  { num: 1, start: '08:00', end: '08:45' },
  { num: 2, start: '08:45', end: '09:30' },
  { num: 3, start: '09:30', end: '10:15' },
  { num: 4, start: '10:30', end: '11:15' },
  { num: 5, start: '11:15', end: '12:00' },
  { num: 6, start: '12:45', end: '13:30' },
  { num: 7, start: '13:30', end: '14:15' },
];

const Timetable = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [timetable, setTimetable] = useState({});
  const [loading, setLoading] = useState(false);

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
        console.warn('Unable to load data in Timetable');
      }
  }

  async function fetchTeachers() {
    try {
      const res = await API.get('/teachers');
      setTeachers(res.data.data || []);
    } catch {
        console.warn('Unable to load data in Timetable');
      }
  }

  const fetchTimetable = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get(`/timetable/class/${selectedClass}`);
      const data = res.data.data || [];
      const formatted = {};
      data.forEach(day => {
        formatted[day.day] = day.periods;
      });
      setTimetable(formatted);
    } catch {
        console.warn('Unable to load data in Timetable');
      } finally { setLoading(false); }
  }, [selectedClass]);

  useEffect(() => {
    return scheduleLoad(fetchClasses, fetchTeachers);
  }, []);

  useEffect(() => {
    if (selectedClass) return scheduleLoad(fetchTimetable);
  }, [fetchTimetable, selectedClass]);

  const updatePeriod = (day, periodNum, field, value) => {
    const dayPeriods = timetable[day] || [];
    const existing = dayPeriods.find(p => p.periodNumber === periodNum);
    const period = periods.find(p => p.num === periodNum);

    let updated;
    if (existing) {
      updated = dayPeriods.map(p => p.periodNumber === periodNum ? { ...p, [field]: value } : p);
    } else {
      updated = [...dayPeriods, {
        periodNumber: periodNum,
        startTime: period.start,
        endTime: period.end,
        subject: '', teacher: '', room: '',
        [field]: value,
      }];
    }
    setTimetable({ ...timetable, [day]: updated });
  };

  const saveDay = async (day) => {
    try {
      await API.post('/timetable', {
        classId: selectedClass,
        day,
        periods: timetable[day] || [],
      });
      toast.success(`${day} timetable saved!`);
    } catch {
      toast.error('Failed to save');
    }
  };

  const getPeriod = (day, num) => {
    return timetable[day]?.find(p => p.periodNumber === num) || {};
  };

  return (
    <Layout>
      <Navbar title="Timetable Management" subtitle="Create class schedules" />

      <div className="card mb-6">
        <label className="block text-sm font-medium mb-2">Select Class</label>
        <select aria-label="Select Class" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="input-field max-w-md">
          <option value="">-- Choose Class --</option>
          {classes.map(c => <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>)}
        </select>
      </div>

      {loading ? <PendingRows/> : !selectedClass ? (
        <div className="card text-center py-16">
          <EmptyArt><UiCalendar className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">Select a class to create timetable</p>
        </div>
      ) : (
        <div className="space-y-6">
          {days.map(day => (
            <div key={day} className="card">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold">{day}</h3>
                <button onClick={() => saveDay(day)} className="btn-primary text-sm"><UiSave className="erp-icon" aria-hidden="true"/> Save {day}</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Period</th>
                      <th className="px-3 py-2 text-left">Time</th>
                      <th className="px-3 py-2 text-left">Subject</th>
                      <th className="px-3 py-2 text-left">Teacher</th>
                      <th className="px-3 py-2 text-left">Room</th>
                    </tr>
                  </thead>
                  <tbody>
                    {periods.map(period => {
                      const data = getPeriod(day, period.num);
                      return (
                        <tr key={period.num} className="border-b">
                          <td className="px-3 py-2 font-bold">{period.num}</td>
                          <td className="px-3 py-2 text-gray-600">{period.start} - {period.end}</td>
                          <td className="px-3 py-2">
                            <input type="text" value={data.subject || ''}
                              onChange={(e) => updatePeriod(day, period.num, 'subject', e.target.value)}
                              className="input-field text-sm" placeholder="Subject" />
                          </td>
                          <td className="px-3 py-2">
                            <select value={data.teacher || ''}
                              onChange={(e) => updatePeriod(day, period.num, 'teacher', e.target.value)}
                              className="input-field text-sm">
                              <option value="">Teacher</option>
                              {teachers.map(t => <option key={t._id} value={t._id}>{t.user?.name}</option>)}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <input type="text" value={data.room || ''}
                              onChange={(e) => updatePeriod(day, period.num, 'room', e.target.value)}
                              className="input-field text-sm" placeholder="Room" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default Timetable;
