import PendingRows from '../../components/PendingRows';
import { scheduleLoad } from '../../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const MyTimetable = () => {
  const [timetable, setTimetable] = useState({});
  const [failed,setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  async function fetchTimetable() {
    try {
      const res = await API.get('/timetable/my-timetable');
      const data = res.data.data || [];
      const formatted = {};
      data.forEach(day => { formatted[day.day] = day.periods.sort((a,b) => a.periodNumber - b.periodNumber); });
      setTimetable(formatted);
    } catch {
        setFailed(true);
      } finally { setLoading(false); }
  }

  useEffect(() => { return scheduleLoad(fetchTimetable); }, []);

  const today = days[new Date().getDay() - 1];

  return (
    <Layout>
      <Navbar title="My Timetable" subtitle="Your weekly class schedule" />

      {failed ? <p role="alert">Couldn’t load the timetable. <button className="btn-secondary" onClick={()=>{setFailed(false);setLoading(true);fetchTimetable();}}>Retry</button></p> : loading ? <PendingRows/> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {days.map(day => {
            const dayPeriods = timetable[day] || [];
            const isToday = day === today;
            return (
              <div key={day} className={`card ${isToday ? 'ring-2 ring-blue-500' : ''}`}>
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-gray-800">{day}</h3>
                  {isToday && <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded-full">Today</span>}
                </div>
                {dayPeriods.length === 0 ? (
                  <p className="text-center text-gray-400 py-8 text-sm">No classes</p>
                ) : (
                  <div className="space-y-2">
                    {dayPeriods.map((p, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 border border-gray-100 rounded-lg">
                        <div className="text-center w-12">
                          <p className="text-xs text-gray-500">{p.startTime}</p>
                        </div>
                        <div className="flex-1 border-l pl-3">
                          <p className="font-medium text-sm text-gray-800">{p.subject || 'Free'}</p>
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
    </Layout>
  );
};

export default MyTimetable;
