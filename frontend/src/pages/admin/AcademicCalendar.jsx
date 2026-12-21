import { scheduleLoad } from '../../utils/scheduleLoad';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import {
  ChevronLeft, ChevronRight, Plus, X, Calendar as CalendarIcon,
  Trash2, Edit2
} from 'lucide-react';

const AcademicCalendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [holidays, setHolidays] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedHoliday, setSelectedHoliday] = useState(null);

  const [formData, setFormData] = useState({
    title: '', description: '', type: 'school',
    startDate: '', endDate: '', color: '#3b82f6',
    affectedRoles: ['all'],
  });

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

  const typeColors = {
    national: '#ef4444',
    religious: '#a855f7',
    school: '#3b82f6',
    optional: '#f59e0b',
    vacation: '#10b981',
  };

  const typeLabels = {
    national: 'National Holiday',
    religious: 'Religious',
    school: 'School Holiday',
    optional: 'Optional',
    vacation: 'Vacation',
  };

  // FIXED: Better date comparison
  const getHolidaysForDate = (day) => {
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    targetDate.setHours(12, 0, 0, 0); // Set to noon to avoid timezone issues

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
      // Show holiday detail
      setSelectedHoliday(dayHolidays[0]);
    } else {
      // Open add modal with that date
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = date.toISOString().split('T')[0];
      setFormData({
        title: '', description: '', type: 'school',
        startDate: dateStr, endDate: dateStr, color: '#3b82f6',
        affectedRoles: ['all'],
      });
      setEditingHoliday(null);
      setShowModal(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingHoliday) {
        await API.put(`/holidays/${editingHoliday._id}`, formData);
        toast.success('Holiday updated!');
      } else {
        await API.post('/holidays', formData);
        toast.success('Holiday added!');
      }
      setShowModal(false);
      fetchHolidays();
      resetForm();
    } catch {
      toast.error('Failed to save');
    }
  };

  const handleEdit = (holiday) => {
    setEditingHoliday(holiday);
    setSelectedHoliday(null);
    setFormData({
      title: holiday.title,
      description: holiday.description || '',
      type: holiday.type,
      startDate: new Date(holiday.startDate).toISOString().split('T')[0],
      endDate: new Date(holiday.endDate).toISOString().split('T')[0],
      color: holiday.color,
      affectedRoles: holiday.affectedRoles || ['all'],
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this holiday?', 'Delete holiday', 'danger')) return;
    try {
      await API.delete(`/holidays/${id}`);
      toast.success('Deleted');
      setSelectedHoliday(null);
      fetchHolidays();
    } catch {
      toast.error('Failed');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '', description: '', type: 'school',
      startDate: '', endDate: '', color: '#3b82f6',
      affectedRoles: ['all'],
    });
    setEditingHoliday(null);
  };

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  return (
    <Layout>
      <Navbar title="Academic Calendar" subtitle="Manage school holidays and events" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-3 card">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <button aria-label="Previous month" onClick={prevMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <button aria-label="Next month" onClick={nextMonth} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setCurrentDate(new Date())} className="btn-secondary text-sm">
                Today
              </button>
              <button onClick={() => { resetForm(); setShowModal(true); }} className="btn-primary text-sm">
                <Plus className="w-4 h-4" /> Add Holiday
              </button>
            </div>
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


              return (
                <div
                  key={day}
                  role="button" tabIndex={0} aria-label={[day, monthNames[currentDate.getMonth()], ...dayHolidays.map(h => h.title)].join(" ")}
                  onKeyDown={e => { if (["Enter", " "].includes(e.key)) { e.preventDefault(); handleDateClick(day); } }}
                  onClick={() => handleDateClick(day)}
                  className={`h-24 p-2 rounded-lg border cursor-pointer transition-all hover:shadow-md hover:-translate-y-0.5 ${
                    isToday
                      ? 'bg-indigo-50 border-indigo-300 dark:bg-indigo-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300'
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
              {Object.entries(typeColors).map(([key, color]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: color }}></span>
                  <span className="text-xs text-slate-700 dark:text-slate-300">{typeLabels[key]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Holidays List */}
        <div className="card">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-indigo-600" />
            This Month
          </h3>

          {loading ? (
            <PendingRows compact/>
          ) : holidays.length === 0 ? (
            <div className="text-center py-12">
              <EmptyArt><CalendarIcon/></EmptyArt>
              <p className="text-sm text-slate-500">No holidays this month</p>
              <button onClick={() => { resetForm(); setShowModal(true); }}
                className="text-sm text-indigo-600 hover:underline mt-2">
                + Add first holiday
              </button>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {holidays.map(holiday => (
                <div key={holiday._id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:shadow-md group transition-all">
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
                    <div className="opacity-0 group-hover:opacity-100 flex flex-col gap-1 transition-opacity">
                      <button onClick={() => handleEdit(holiday)} className="text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 p-1 rounded">
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button onClick={() => handleDelete(holiday._id)} className="text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 p-1 rounded">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Holiday Detail Popup */}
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
              <button onClick={() => setSelectedHoliday(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedHoliday.description && (
              <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg mb-4">
                <p className="text-sm text-slate-700 dark:text-slate-300">{selectedHoliday.description}</p>
              </div>
            )}

            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400 mb-6">
              <p>
                <strong>From:</strong> {new Date(selectedHoliday.startDate).toLocaleDateString('en-US', {
                  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                })}
              </p>
              <p>
                <strong>To:</strong> {new Date(selectedHoliday.endDate).toLocaleDateString('en-US', {
                  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                })}
              </p>
            </div>

            <div className="flex gap-2">
              <button onClick={() => handleEdit(selectedHoliday)} className="flex-1 btn-secondary">
                <Edit2 className="w-4 h-4" /> Edit
              </button>
              <button onClick={() => handleDelete(selectedHoliday._id)} className="flex-1 bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2">
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingHoliday ? 'Edit Holiday' : 'Add Holiday'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Title *</label>
                <input aria-label="Title" type="text" value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="input-field" required />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1">Description</label>
                <textarea aria-label="Description" value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input-field" rows={2} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Type *</label>
                  <select aria-label="Type" value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value, color: typeColors[e.target.value]})}
                    className="input-field">
                    <option value="national">National Holiday</option>
                    <option value="religious">Religious</option>
                    <option value="school">School Holiday</option>
                    <option value="optional">Optional</option>
                    <option value="vacation">Vacation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Color</label>
                  <input aria-label="Color" type="color" value={formData.color}
                    onChange={(e) => setFormData({...formData, color: e.target.value})}
                    className="input-field h-10 cursor-pointer" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Start Date *</label>
                  <input aria-label="Start Date" type="date" value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value, endDate: formData.endDate || e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">End Date *</label>
                  <input aria-label="End Date" type="date" value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    className="input-field" required />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">
                  {editingHoliday ? 'Update' : 'Add Holiday'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default AcademicCalendar;
