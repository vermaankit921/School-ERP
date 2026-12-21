import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { Bus as UiBus, Clock as UiClock, GraduationCap as UiGraduationCap, IndianRupee as UiIndianRupee, MapPin as UiMapPin, Phone as UiPhone, Plus as UiPlus, Trash2 as UiTrash2, User as UiUser, Users as UiUsers } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Transport = () => {
  const [buses, setBuses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedBus, setSelectedBus] = useState(null);
  const [studentToAssign, setStudentToAssign] = useState('');

  const [formData, setFormData] = useState({
    busNumber: '', routeName: '', driverName: '', driverPhone: '',
    driverLicense: '', capacity: 40, monthlyFee: 0,
    startTime: '07:00', endTime: '15:00',
    stops: [{ stopName: '', arrivalTime: '', departureTime: '' }],
  });

  useEffect(() => {
    fetchBuses();
    fetchStudents();
  }, []);

  async function fetchBuses() {
    try {
      const res = await API.get('/transport');
      setBuses(res.data.data || []);
    } catch { toast.error('Failed'); }
    finally { setLoading(false); }
  }

  async function fetchStudents() {
    try {
      const res = await API.get('/students');
      setStudents(res.data.data || []);
    } catch {
        console.warn('Unable to load data in Transport');
      }
  }

  const addStop = () => {
    setFormData({
      ...formData,
      stops: [...formData.stops, { stopName: '', arrivalTime: '', departureTime: '' }],
    });
  };

  const removeStop = (i) => {
    setFormData({ ...formData, stops: formData.stops.filter((_, idx) => idx !== i) });
  };

  const updateStop = (i, field, value) => {
    const updated = [...formData.stops];
    updated[i][field] = value;
    setFormData({ ...formData, stops: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/transport', formData);
      toast.success('Bus added!');
      setShowModal(false);
      fetchBuses();
      setFormData({
        busNumber: '', routeName: '', driverName: '', driverPhone: '',
        driverLicense: '', capacity: 40, monthlyFee: 0,
        startTime: '07:00', endTime: '15:00',
        stops: [{ stopName: '', arrivalTime: '', departureTime: '' }],
      });
    } catch {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const handleAssign = async () => {
    if (!studentToAssign) return toast.error('Select student');
    try {
      await API.post(`/transport/${selectedBus._id}/assign`, { studentId: studentToAssign });
      toast.success('Student assigned!');
      setShowAssignModal(false);
      setStudentToAssign('');
      fetchBuses();
    } catch { toast.error('Failed'); }
  };

  const handleRemoveStudent = async (busId, studentId) => {
    if (!await decide('Remove student from bus?', 'Remove student', 'danger')) return;
    try {
      await API.post(`/transport/${busId}/remove`, { studentId });
      toast.success('Removed');
      fetchBuses();
    } catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this bus?', 'Delete bus', 'danger')) return;
    try {
      await API.delete(`/transport/${id}`);
      toast.success('Deleted');
      fetchBuses();
    } catch { toast.error('Failed'); }
  };

  return (
    <Layout>
      <Navbar title="Transport Management" subtitle={`${buses.length} buses`} />

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <UiPlus className="erp-icon" aria-hidden="true"/> Add Bus
        </button>
      </div>

      {loading ? <PendingRows/> :
       buses.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiBus className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No buses yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {buses.map(bus => (
            <div key={bus._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-yellow-50 rounded-lg">
                    <span className="text-3xl"><UiBus className="erp-icon" aria-hidden="true"/></span>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{bus.busNumber}</h3>
                    <p className="text-sm text-gray-600">{bus.routeName}</p>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${
                  bus.status === 'active' ? 'bg-green-100 text-green-700' :
                  bus.status === 'maintenance' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {bus.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <p><UiUser className="erp-icon" aria-hidden="true"/> Driver: <strong>{bus.driverName}</strong></p>
                <p><UiPhone className="erp-icon" aria-hidden="true"/> {bus.driverPhone}</p>
                <p><UiUsers className="erp-icon" aria-hidden="true"/> Capacity: <strong>{bus.capacity}</strong></p>
                <p><UiIndianRupee className="erp-icon" aria-hidden="true"/> Fee: ₹{bus.monthlyFee}/mo</p>
                <p><UiClock className="erp-icon" aria-hidden="true"/> {bus.startTime} - {bus.endTime}</p>
                <p><UiGraduationCap className="erp-icon" aria-hidden="true"/> Students: <strong>{bus.students?.length || 0}</strong></p>
              </div>

              {bus.stops?.length > 0 && (
                <div className="bg-blue-50 p-2 rounded text-xs">
                  <strong><UiMapPin className="erp-icon" aria-hidden="true"/> Stops:</strong> {bus.stops.map(s => s.stopName).join(' → ')}
                </div>
              )}

              {bus.students?.length > 0 && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs font-medium mb-2">Assigned Students:</p>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {bus.students.map(s => (
                      <div key={s._id} className="flex justify-between items-center text-xs bg-gray-50 p-2 rounded">
                        <span>{s.user?.name}</span>
                        <button onClick={() => handleRemoveStudent(bus._id, s._id)} className="text-red-500">✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-3">
                <button onClick={() => { setSelectedBus(bus); setShowAssignModal(true); }}
                  className="flex-1 btn-primary text-sm">
                  <UiPlus className="erp-icon" aria-hidden="true"/> Assign Student
                </button>
                <button aria-label="Delete" onClick={() => handleDelete(bus._id)}
                  className="text-red-600 hover:bg-red-50 px-3 rounded-lg text-sm">
                  <UiTrash2 className="erp-icon" aria-hidden="true"/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Bus Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between mb-6">
              <h3 className="text-lg font-semibold"><UiBus className="erp-icon" aria-hidden="true"/> Add New Bus</h3>
              <button onClick={() => setShowModal(false)} className="text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Bus Number *</label>
                  <input aria-label="Bus Number" type="text" value={formData.busNumber}
                    onChange={(e) => setFormData({...formData, busNumber: e.target.value})}
                    className="input-field" placeholder="MH-12-AB-1234" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Route Name *</label>
                  <input aria-label="Route Name" type="text" value={formData.routeName}
                    onChange={(e) => setFormData({...formData, routeName: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Driver Name *</label>
                  <input aria-label="Driver Name" type="text" value={formData.driverName}
                    onChange={(e) => setFormData({...formData, driverName: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Driver Phone *</label>
                  <input aria-label="Driver Phone" type="text" value={formData.driverPhone}
                    onChange={(e) => setFormData({...formData, driverPhone: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Capacity</label>
                  <input aria-label="Capacity" type="number" value={formData.capacity}
                    onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Monthly Fee</label>
                  <input aria-label="Monthly Fee" type="number" value={formData.monthlyFee}
                    onChange={(e) => setFormData({...formData, monthlyFee: e.target.value})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Start Time</label>
                  <input aria-label="Start Time" type="time" value={formData.startTime}
                    onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">End Time</label>
                  <input aria-label="End Time" type="time" value={formData.endTime}
                    onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                    className="input-field" />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm font-medium">Bus Stops</label>
                  <button type="button" onClick={addStop} className="text-blue-600 text-sm">+ Add Stop</button>
                </div>
                {formData.stops.map((stop, i) => (
                  <div key={i} className="grid grid-cols-4 gap-2 mb-2">
                    <input type="text" placeholder="Stop Name" value={stop.stopName}
                      onChange={(e) => updateStop(i, 'stopName', e.target.value)}
                      className="input-field col-span-2 text-sm" />
                    <input type="time" value={stop.arrivalTime}
                      onChange={(e) => updateStop(i, 'arrivalTime', e.target.value)}
                      className="input-field text-sm" />
                    {formData.stops.length > 1 && (
                      <button type="button" onClick={() => removeStop(i)} className="text-red-500 text-sm">✕</button>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Add Bus</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {showAssignModal && selectedBus && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Assign Student to {selectedBus.busNumber}</h3>
            <select value={studentToAssign} onChange={(e) => setStudentToAssign(e.target.value)}
              className="input-field mb-4">
              <option value="">Select Student</option>
              {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} ({s.enrollmentNumber})</option>)}
            </select>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowAssignModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleAssign} className="btn-primary">Assign</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Transport;
