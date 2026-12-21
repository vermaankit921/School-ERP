import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { AlertTriangle as UiAlertTriangle, BookOpen as UiBookOpen, CheckCircle as UiCheckCircle, ClipboardList as UiClipboardList, XCircle as UiXCircle } from 'lucide-react';
import { academicSession } from '../../utils/academicSession';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Promotion = () => {
  const [classes, setClasses] = useState([]);
  const [fromClass, setFromClass] = useState('');
  const [toClass, setToClass] = useState('');
  const [academicYear, setAcademicYear] = useState(() => academicSession(1));
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [promoting, setPromoting] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [filterAction, setFilterAction] = useState('promote'); // promote, fail, graduate

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
      toast.error('Failed to load classes');
    }
  }

  useEffect(() => {
    return scheduleLoad(fetchClasses);
  }, []);

  const loadPreview = async () => {
    if (!fromClass) {
      return toast.error('Select source class');
    }
    if (filterAction === 'promote' && !toClass) {
      return toast.error('Select target class');
    }

    setLoading(true);
    try {
      const res = await API.get(`/promotion/preview?fromClassId=${fromClass}&toClassId=${toClass || fromClass}`);
      setPreview(res.data);
      // Auto-select eligible students for promote action
      if (filterAction === 'promote') {
        setSelectedStudents(res.data.data.filter(s => s.isPassed).map(s => s._id));
      } else {
        setSelectedStudents(res.data.data.filter(s => !s.isPassed).map(s => s._id));
      }
    } catch {
      toast.error('Failed to load preview');
    } finally {
      setLoading(false);
    }
  };

  const toggleStudent = (id) => {
    setSelectedStudents(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (!preview) return;
    setSelectedStudents(preview.data.map(s => s._id));
  };

  const deselectAll = () => {
    setSelectedStudents([]);
  };

  const handlePromote = async () => {
    if (selectedStudents.length === 0) {
      return toast.error('No students selected');
    }

    const actionText = filterAction === 'promote' ? 'promote' :
                       filterAction === 'fail' ? 'mark as failed' : 'graduate';

    if (!await decide(`Are you sure you want to ${actionText} ${selectedStudents.length} students? This cannot be undone!`, 'Confirm changes', 'danger')) {
      return;
    }

    setPromoting(true);
    try {
      const res = await API.post('/promotion/promote', {
        fromClassId: fromClass,
        toClassId: toClass,
        studentIds: selectedStudents,
        action: filterAction,
        newAcademicYear: academicYear,
      });

      toast.success(res.data.message);

      // Show detailed results
      const { promoted, failed, errors } = res.data.data;
      let message = '';
      if (promoted.length > 0) message += `✅ Promoted: ${promoted.length}\n`;
      if (failed.length > 0) message += `❌ Held back: ${failed.length}\n`;
      if (errors.length > 0) message += `⚠️ Errors: ${errors.length}\n`;
      await decide(message, 'Done', 'info');

      // Refresh
      setPreview(null);
      setSelectedStudents([]);
      setFromClass('');
      setToClass('');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Promotion failed');
    } finally {
      setPromoting(false);
    }
  };

  return (
    <Layout>
      <Navbar title="Academic Promotion" subtitle="Promote students to next class for new academic year" />

      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6 rounded">
        <h4 className="font-semibold text-yellow-800 mb-2"><UiAlertTriangle className="erp-icon" aria-hidden="true"/> Important:</h4>
        <ul className="text-sm text-yellow-700 list-disc pl-5">
          <li>This action is permanent and cannot be undone</li>
          <li>Students with overall percentage ≥ 35% are eligible for promotion</li>
          <li>Make sure all exams and marks are entered before promotion</li>
          <li>Create the target class (next year) first if not exists</li>
        </ul>
      </div>

      {/* Selection Form */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4"><UiClipboardList className="erp-icon" aria-hidden="true"/> Promotion Setup</h3>

        {/* Action Selector */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Action</label>
          <div className="flex gap-2">
            {[
              { id: 'promote', label: 'Promote to Next Class', color: 'bg-green-500' },
              { id: 'fail', label: 'Hold Back (Repeat Class)', color: 'bg-yellow-500' },
              { id: 'graduate', label: 'Graduate (Pass Out)', color: 'bg-purple-500' },
            ].map(action => (
              <button key={action.id}
                onClick={() => { setFilterAction(action.id); setPreview(null); }}
                className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm ${
                  filterAction === action.id
                    ? `${action.color} text-white`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}>
                {action.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">From Class *</label>
            <select aria-label="From Class" value={fromClass} onChange={(e) => setFromClass(e.target.value)}
              className="input-field">
              <option value="">Select source class</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
              ))}
            </select>
          </div>

          {filterAction === 'promote' && (
            <div>
              <label className="block text-sm font-medium mb-1">To Class *</label>
              <select aria-label="To Class" value={toClass} onChange={(e) => setToClass(e.target.value)}
                className="input-field">
                <option value="">Select target class</option>
                {classes.filter(c => c._id !== fromClass).map(c => (
                  <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">New Academic Year</label>
            <input aria-label="New Academic Year" type="text" value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="input-field" placeholder="YYYY-YYYY" />
          </div>
        </div>

        <button onClick={loadPreview} disabled={loading}
          className="w-full btn-primary mt-4 disabled:opacity-50">
          {loading ? 'Loading...' : 'Load Students Preview'}
        </button>
      </div>

      {/* Preview */}
      {preview && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="card bg-blue-50">
              <p className="text-3xl font-bold text-blue-600">{preview.stats.totalStudents}</p>
              <p className="text-sm text-gray-600">Total Students</p>
            </div>
            <div className="card bg-green-50">
              <p className="text-3xl font-bold text-green-600">{preview.stats.eligibleForPromotion}</p>
              <p className="text-sm text-gray-600">Eligible</p>
            </div>
            <div className="card bg-red-50">
              <p className="text-3xl font-bold text-red-600">{preview.stats.notEligible}</p>
              <p className="text-sm text-gray-600">Not Eligible</p>
            </div>
            <div className="card bg-yellow-50">
              <p className="text-3xl font-bold text-yellow-600">{preview.stats.noExams}</p>
              <p className="text-sm text-gray-600">No Exams Data</p>
            </div>
          </div>

          {/* Actions */}
          <div className="card mb-4">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <div>
                <p className="font-medium">
                  Selected: {selectedStudents.length} of {preview.data.length}
                </p>
                {fromClass && toClass && filterAction === 'promote' && (
                  <p className="text-sm text-gray-500">
                    {preview.fromClass.name}-{preview.fromClass.section} → {preview.toClass.name}-{preview.toClass.section}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button onClick={selectAll} className="btn-secondary text-sm">
                  ✓ Select All
                </button>
                <button onClick={deselectAll} className="btn-secondary text-sm">
                  ✕ Deselect All
                </button>
                <button onClick={handlePromote} disabled={promoting || selectedStudents.length === 0}
                  className="btn-primary disabled:opacity-50">
                  {promoting ? 'Processing...' :
                   filterAction === 'promote' ? 'Promote Selected' :
                   filterAction === 'fail' ? 'Hold Back Selected' :
                   'Graduate Selected'}
                </button>
              </div>
            </div>
          </div>

          {/* Students Table */}
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table data-records="" className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-700">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input type="checkbox"
                        checked={selectedStudents.length === preview.data.length}
                        onChange={(e) => e.target.checked ? selectAll() : deselectAll()} />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase">Roll</th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase">Student</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase">Exams</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase">Passed</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase">Failed</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase">%</th>
                    <th className="px-4 py-3 text-center text-xs font-medium uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                  {preview.data.map(student => (
                    <tr key={student._id} className={`hover:bg-gray-50 dark:hover:bg-slate-700 ${
                      selectedStudents.includes(student._id) ? 'bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20' : ''
                    }`}>
                      <td data-label="Select" className="px-4 py-3">
                        <input type="checkbox"
                          checked={selectedStudents.includes(student._id)}
                          onChange={() => toggleStudent(student._id)} />
                      </td>
                      <td data-label="Roll" className="px-4 py-3 font-mono text-sm">{student.rollNumber}</td>
                      <td data-label="Student" className="px-4 py-3">
                        <p className="font-medium">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.enrollmentNumber}</p>
                      </td>
                      <td data-label="Exams" className="px-4 py-3 text-center">{student.totalExams}</td>
                      <td data-label="Passed" className="px-4 py-3 text-center text-green-600 font-medium">{student.passed}</td>
                      <td data-label="Failed" className="px-4 py-3 text-center text-red-600 font-medium">{student.failed}</td>
                      <td data-label="%" className="px-4 py-3 text-center">
                        <span className={`font-bold ${
                          student.percentage >= 75 ? 'text-green-600' :
                          student.percentage >= 60 ? 'text-blue-600' :
                          student.percentage >= 35 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {student.percentage}%
                        </span>
                      </td>
                      <td data-label="Status" className="px-4 py-3 text-center">
                        {student.totalExams === 0 ? (
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                            <UiAlertTriangle className="erp-icon" aria-hidden="true"/> No Data
                          </span>
                        ) : student.isPassed ? (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                            <UiCheckCircle className="erp-icon" aria-hidden="true"/> Eligible
                          </span>
                        ) : (
                          <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full">
                            <UiXCircle className="erp-icon" aria-hidden="true"/> Not Eligible
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {loading && <PendingRows/>}
      {!preview && !loading && (
        <div className="card text-center py-16">
          <EmptyArt><UiBookOpen className="erp-icon" aria-hidden="true"/></EmptyArt>
          <h3 className="text-xl font-bold">Select Classes to Begin</h3>
          <p className="text-gray-500 mt-2">Choose source and target classes to preview students for promotion</p>
        </div>
      )}
    </Layout>
  );
};

export default Promotion;
