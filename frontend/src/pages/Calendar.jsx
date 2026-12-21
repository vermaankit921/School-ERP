import { scheduleLoad } from '../utils/scheduleLoad';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Info } from 'lucide-react';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState(null);

  const fetchHolidays = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get(`/holidays/calendar?month=${currentDate.getMonth()}&year=${currentDate.getFullYear()}`);
      setHolidays(res.data.data.holidays || []);
    } catch {
      toast.error('Failed to load holidays');
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    return scheduleLoad(fetchHolidays);
  }, [fetchHolidays]);

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const today = new Date();

  const typeLabels = {
    national: 'National Holiday',
    religious: 'Religious',
    school: 'School Holiday',
    optional: 'Optional',
    vacation: 'Vacation',
  };

  const getHolidaysForDate = (day) => {
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    targetDate.setHours(0, 0, 0, 0);

    return holidays.filter(h => {
      const start = new Date(h.startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(h.endDate);
      end.setHours(23, 59, 59, 999);

      return targetDate >= start && targetDate <= end;
    });
  };

  const handleDateClick = (day) => {
    const dayHolidays = getHolidaysForDate(day);
    if (dayHolidays.length > 0) {
      setSelectedHoliday(dayHolidays[0]);
    }
  };

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  return (
    <Layout>
      <Navbar title="Academic Calendar" subtitle="View school holidays and events" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3 card">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <button onClick={prevMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <button onClick={nextMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <button onClick={() => setCurrentDate(new Date())} className="btn-secondary text-sm">
              Today
            </button>
          </div>

          {/* Week Days */}
          <div className="grid grid-cols-7 gap-2 mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-center text-xs font-bold text-slate-600 dark:text-slate-400 py-2 uppercase tracking-wider">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-24"></div>
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dayHolidays = getHolidaysForDate(day);
              const isToday = day === today.getDate() &&
                currentDate.getMonth() === today.getMonth() &&
                currentDate.getFullYear() === today.getFullYear();
              const isSunday = (firstDay + i) % 7 === 0;
              const hasHoliday = dayHolidays.length > 0;

              return (
                <div
                  key={day}
                  onClick={() => handleDateClick(day)}
                  className={`h-24 p-2 rounded-lg border transition-all ${
                    hasHoliday ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
                  } ${
                    isToday
                      ? 'bg-indigo-50 border-indigo-300 dark:bg-indigo-900/20'
                      : 'border-slate-200 dark:border-slate-700'
                  } ${isSunday ? 'bg-red-50/30 dark:bg-red-900/10' : ''}`}
                >
                  <div className={`text-sm font-bold mb-1 ${
                    isToday ? 'text-indigo-600' : isSunday ? 'text-red-600' : 'text-slate-700 dark:text-slate-300'
                  }`}>
                    {day}
                  </div>
                  <div className="space-y-1">
                    {dayHolidays.slice(0, 2).map((h, j) => (
                      <div
                        key={j}
                        className="text-xs px-1.5 py-0.5 rounded text-white truncate font-medium"
                        style={{ backgroundColor: h.color }}
                        title={h.title}
                      >
                        {h.title}
                      </div>
                    ))}
                    {dayHolidays.length > 2 && (
                      <div className="text-xs text-slate-500">+{dayHolidays.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-3 uppercase">Legend</p>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="text-xs text-slate-700 dark:text-slate-300">National</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-purple-500"></span>
                <span className="text-xs text-slate-700 dark:text-slate-300">Religious</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                <span className="text-xs text-slate-700 dark:text-slate-300">School Holiday</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                <span className="text-xs text-slate-700 dark:text-slate-300">Optional</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                <span className="text-xs text-slate-700 dark:text-slate-300">Vacation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Holidays Sidebar */}
        <div className="card">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
            This Month
          </h3>

          {loading ? (
            <p className="text-center py-8 text-slate-500">Loading...</p>
          ) : holidays.length === 0 ? (
            <div className="text-center py-12">
              <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No holidays this month</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {holidays.map(holiday => (
                <div
                  key={holiday._id}
                  onClick={() => setSelectedHoliday(holiday)}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:shadow-md cursor-pointer transition-all"
                >
                  <div className="flex items-start gap-2">
                    <div className="w-1 h-12 rounded-full flex-shrink-0" style={{ background: holiday.color }}></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{holiday.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {new Date(holiday.startDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                        {holiday.startDate !== holiday.endDate &&
                          ` - ${new Date(holiday.endDate).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}`}
                      </p>
                      <span className="text-xs px-2 py-0.5 rounded-full text-white mt-1 inline-block font-medium"
                        style={{ background: holiday.color }}>
                        {typeLabels[holiday.type]}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Holiday Detail Modal */}
      {selectedHoliday && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedHoliday(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-4 mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: selectedHoliday.color }}>
                <CalendarIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedHoliday.title}</h3>
                <span className="text-xs px-2 py-1 rounded-full text-white mt-1 inline-block font-medium"
                  style={{ background: selectedHoliday.color }}>
                  {typeLabels[selectedHoliday.type]}
                </span>
              </div>
            </div>

            {selectedHoliday.description && (
              <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg mb-4">
                <p className="text-sm text-slate-700 dark:text-slate-300">{selectedHoliday.description}</p>
              </div>
            )}

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <Clock className="w-4 h-4" />
                <span>
                  {new Date(selectedHoliday.startDate).toLocaleDateString('en-US', {
                    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                  })}
                </span>
              </div>
              {selectedHoliday.startDate !== selectedHoliday.endDate && (
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Info className="w-4 h-4" />
                  <span>
                    Until {new Date(selectedHoliday.endDate).toLocaleDateString('en-US', {
                      weekday: 'long', day: 'numeric', month: 'long'
                    })}
                  </span>
                </div>
              )}
            </div>

            <button onClick={() => setSelectedHoliday(null)} className="w-full btn-primary mt-6">
              Close
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Calendar;
