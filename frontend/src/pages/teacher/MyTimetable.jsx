import PendingRows from '../../components/PendingRows';
import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { Calendar, Clock, MapPin, BookOpen, Users } from 'lucide-react';

const MyTimetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState(new Date().toLocaleDateString('en-US', { weekday: 'long' }));

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  async function fetchTimetable() {
    try {
      // Get teacher's classes and find their schedule
      const teacherRes = await API.get('/auth/me');
      const teacherId = teacherRes.data.profile?._id;

      const classesRes = await API.get('/classes');
      const allClasses = classesRes.data.data || [];

      const teacherSchedule = [];

      for (const cls of allClasses) {
        try {
          const ttRes = await API.get(`/timetable/class/${cls._id}`);
          const dayData = ttRes.data.data || [];

          dayData.forEach(day => {
            day.periods?.forEach(period => {
              if (teacherId && (period.teacher?._id === teacherId || period.teacher === teacherId)) {
                teacherSchedule.push({
                  day: day.day,
                  className: cls.name,
                  section: cls.section,
                  ...period,
                });
              }
            });
          });
        } catch {
        console.warn('Unable to load data in MyTimetable');
      }
      }

      setTimetable(teacherSchedule);
    } catch {
      toast.error('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return scheduleLoad(fetchTimetable);
  }, []);

  const getDaySchedule = (day) => {
    return timetable
      .filter(t => t.day === day)
      .sort((a, b) => (a.periodNumber || 0) - (b.periodNumber || 0));
  };

  const todaySchedule = getDaySchedule(activeDay);

  return (
    <Layout>
      <Navbar title="My Timetable" subtitle="Your weekly teaching schedule" />

      {/* Day Selector */}
      <div className="card mb-6 p-2">
        <div className="week-picker">
          {days.map(day => {
            const count = getDaySchedule(day).length;
            const isToday = day === new Date().toLocaleDateString('en-US', { weekday: 'long' });
            return (
              <button key={day} aria-pressed={activeDay===day} onClick={() => setActiveDay(day)}
                className={`py-3 px-1 rounded-lg font-medium text-sm transition-all ${
                  activeDay === day
                    ? 'record-selected'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}>
                <div>{day}</div>
                <div className={`text-xs mt-1 ${activeDay === day ? 'opacity-90' : 'text-slate-500'}`}>
                  {count} {count === 1 ? 'class' : 'classes'}
                  {isToday && ' (Today)'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Schedule */}
      <div className="card">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
          {activeDay}'s Schedule
        </h3>

        {loading ? (
          <PendingRows/>
        ) : todaySchedule.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No classes scheduled for {activeDay}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {todaySchedule.map((period, i) => (
              <div key={i} className="flex items-center gap-4 p-4 border border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-md transition-all hover:-translate-y-0.5">
                {/* Period Number */}
                <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <div className="text-center">
                    <div className="text-xs font-semibold">P</div>
                    <div className="text-lg font-bold">{period.periodNumber}</div>
                  </div>
                </div>

                {/* Time */}
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 min-w-[140px]">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {period.startTime} - {period.endTime}
                  </span>
                </div>

                {/* Subject & Class */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 dark:text-white">{period.subject}</h4>
                  <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {formatClass(period.className, period.section)}
                    </span>
                    {period.room && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Room {period.room}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <button className="btn-secondary text-sm">
                  <BookOpen className="w-4 h-4" />
                  Materials
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 stagger">
        <div className="card text-center">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Calendar className="w-6 h-6" />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{timetable.length}</p>
          <p className="text-sm text-slate-500">Total Periods/Week</p>
        </div>
        <div className="card text-center">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <BookOpen className="w-6 h-6" />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {new Set(timetable.map(t => t.subject)).size}
          </p>
          <p className="text-sm text-slate-500">Subjects Teaching</p>
        </div>
        <div className="card text-center">
          <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <p className="text-3xl font-bold text-slate-900 dark:text-white">
            {new Set(timetable.map(t => `${t.className}-${t.section}`)).size}
          </p>
          <p className="text-sm text-slate-500">Classes Teaching</p>
        </div>
      </div>
    </Layout>
  );
};

export default MyTimetable;
