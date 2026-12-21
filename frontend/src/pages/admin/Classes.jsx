import { formatClass, classNameOnly, sessionLabel } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { Plus as UiPlus, School as UiSchool } from 'lucide-react';
import { academicSession } from '../../utils/academicSession';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Classes = () => {
  const [classes, setClasses] = useState([]);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    section: '',
    academicYear: academicSession(),
    maxStudents: 40,
    room: '',
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || failed || loading) return;
    const section = formData.section.trim();
    const name = classNameOnly(formData.name, section);
    const academicYear = formData.academicYear.trim();
    const maxStudents = Number(formData.maxStudents);
    if (!name || !section || name.toUpperCase() === 'N/A') return toast.error('Enter a class name and section.');
    if (sessionLabel(academicYear, academicSession()) === 'Check year') {
      return toast.error('Enter consecutive years, for example ' + academicSession());
    }
    if (!Number.isSafeInteger(maxStudents) || maxStudents < 1) return toast.error('Enter a positive whole number for capacity.');
    const label = formatClass(name, section);
    if (classes.some(cls => cls.academicYear?.trim() === academicYear &&
      formatClass(cls.name, cls.section).toLowerCase() === label.toLowerCase())) {
      return toast.error(label + ' already exists for ' + academicYear);
    }
    setSaving(true);
    try {
      await API.post('/classes', { name, section, academicYear, maxStudents, room: formData.room.trim() });
      toast.success('Class created successfully!');
      setShowModal(false);
      fetchClasses();
      setFormData({
        name: '',
        section: '',
        academicYear: academicSession(),
        maxStudents: 40,
        room: '',
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create class');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <Navbar title="Classes" subtitle="Manage all classes and sections" />

      <div className="flex justify-end mb-4">
        <button
          disabled={loading || failed || saving}
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <UiPlus className="erp-icon" aria-hidden="true"/> Add Class
        </button>
      </div>

      {loading ? (
        <PendingRows/>
      ) : failed ? (
        <div role="alert" className="card text-center">
          <p>Couldn’t load classes.</p>
          <button className="btn-secondary mt-3" onClick={fetchClasses}>Try again</button>
        </div>
      ) : classes.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiSchool className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500 text-lg">No classes yet</p>
          <p className="text-gray-400 text-sm mt-2">Click "Add Class" to create your first class</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <div key={cls._id} className="card min-w-0 break-words">
              <div className="flex items-start justify-between mb-3">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <span className="text-2xl"><UiSchool className="erp-icon" aria-hidden="true"/></span>
                </div>
                <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                  {sessionLabel(cls.academicYear, academicSession())}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-800">
                {formatClass(cls.name, cls.section)}
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Academic Year: {cls.academicYear}
              </p>
              <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-2 justify-between text-sm">
                <span className="text-gray-600">Capacity: {cls.maxStudents ?? "—"}</span>
                <span className="text-gray-600">Room: {cls.room?.trim() || '—'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Add New Class</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Class Name *
                </label>
                <input aria-label="Class Name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 10, 11, 12"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Section *
                </label>
                <input aria-label="Section"
                  type="text"
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  className="input-field"
                  placeholder="e.g., A, B, C"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Academic Year *
                </label>
                <input aria-label="Academic Year"
                  type="text"
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Students
                </label>
                <input aria-label="Max Students"
                  type="number"
                  value={formData.maxStudents}
                  onChange={(e) => setFormData({ ...formData, maxStudents: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Room Number
                </label>
                <input aria-label="Room Number"
                  type="text"
                  value={formData.room}
                  onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                  className="input-field"
                  placeholder="e.g., 101, 202"
                />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button disabled={saving} type="submit" className="btn-primary">
                  {saving ? 'Creating…' : 'Create Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Classes;