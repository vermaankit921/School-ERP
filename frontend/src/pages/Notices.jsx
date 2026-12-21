import EmptyArt from '../components/EmptyArt';
import PendingRows from '../components/PendingRows';
import { decide } from '../components/decision';
import { Megaphone, Plus, Trash2, User, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Notices = () => {
  const { user } = useAuth();
  const adminView = ['admin','superadmin'].includes(user?.role);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', type: 'general',
    targetAudience: ['all'], isPinned: false,
  });

  const canPost = ['admin', 'superadmin', 'teacher'].includes(user?.role);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await API.get('/notices');
      setNotices(res.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch notices');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/notices', formData);
      toast.success('Notice posted!');
      setShowModal(false);
      fetchNotices();
      setFormData({ title: '', description: '', type: 'general', targetAudience: ['all'], isPinned: false });
    } catch (error) {
      toast.error('Failed to post notice');
    }
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this notice?', 'Delete notice', 'danger')) return;
    try {
      await API.delete(`/notices/${id}`);
      toast.success('Notice deleted');
      fetchNotices();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const typeIcons = {
    general: '📢', urgent: '🚨', event: '🎉',
    holiday: '🏖️', exam: '📝', fee: '💰',
  };

  const typeColors = {
    general: 'border-l-blue-500 bg-blue-50',
    urgent: 'border-l-red-500 bg-red-50',
    event: 'border-l-green-500 bg-green-50',
    holiday: 'border-l-yellow-500 bg-yellow-50',
    exam: 'border-l-purple-500 bg-purple-50',
    fee: 'border-l-orange-500 bg-orange-50',
  };

  return (
    <Layout>
      <Navbar title="Notice Board" subtitle="Stay updated with school announcements" />

      {canPost && (
        <div className="flex justify-end mb-4">
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            {adminView ? <Plus className="erp-icon"/> : '➕'} Post Notice
          </button>
        </div>
      )}

      {loading ? (
        adminView ? <PendingRows/> : <div className="card text-center py-8">Loading...</div>
      ) : notices.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-6xl mb-4">{adminView ? <EmptyArt><Megaphone/></EmptyArt> : '📢'}</p>
          <p className="text-gray-500">No notices yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notices.map(notice => (
            <div key={notice._id} className={`card border-l-4 ${typeColors[notice.type]} relative`}>
              {notice.isPinned && (
                <span className="absolute top-3 right-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full">📌 Pinned</span>
              )}
              <div className="flex items-start gap-4">
                <div className="text-4xl">{adminView ? <Megaphone size={24}/> : typeIcons[notice.type]}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-800">{notice.title}</h3>
                    <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-full capitalize">
                      {notice.type}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{notice.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span>{adminView ? <User className="erp-icon"/> : '👤'} {notice.postedBy?.name} ({notice.postedBy?.role})</span>
                    <span>{adminView ? <Calendar className="erp-icon"/> : '📅'} {new Date(notice.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                {canPost && (
                  <button onClick={() => handleDelete(notice._id)} className="text-red-500 hover:bg-red-100 p-2 rounded">
                    {adminView ? <Trash2 size={16} aria-label="Delete notice"/> : '🗑️'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Notice Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-xl">
            <div className="flex justify-between mb-6">
              <h3 className="text-lg font-semibold">Post New Notice</h3>
              <button onClick={() => setShowModal(false)} className="text-2xl">×</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input type="text" value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input-field" rows={4} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Type *</label>
                  <select value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="input-field">
                    <option value="general">{adminView ? <Megaphone className="erp-icon"/> : '📢'} General</option>
                    <option value="urgent">🚨 Urgent</option>
                    <option value="event">🎉 Event</option>
                    <option value="holiday">🏖️ Holiday</option>
                    <option value="exam">📝 Exam</option>
                    <option value="fee">💰 Fee</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Target Audience *</label>
                  <select value={formData.targetAudience[0]}
                    onChange={(e) => setFormData({...formData, targetAudience: [e.target.value]})}
                    className="input-field">
                    <option value="all">👥 Everyone</option>
                    <option value="student">👨‍🎓 Students</option>
                    <option value="teacher">👨‍🏫 Teachers</option>
                    <option value="parent">👨‍👩‍👧 Parents</option>
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={formData.isPinned}
                  onChange={(e) => setFormData({...formData, isPinned: e.target.checked})} />
                <span className="text-sm">📌 Pin this notice</span>
              </label>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Post Notice</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Notices;