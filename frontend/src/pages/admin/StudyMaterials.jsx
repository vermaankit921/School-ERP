import { scheduleLoad } from '../../utils/scheduleLoad';
import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { BarChart3 as UiBarChart3, BookOpen as UiBookOpen, CheckCircle as UiCheckCircle, ClipboardList as UiClipboardList, Download as UiDownload, Eye as UiEye, FileText as UiFileText, Folder as UiFolder, Link2 as UiLink2, Plus as UiPlus, Save as UiSave, School as UiSchool, Trash2 as UiTrash2, User as UiUser, Video as UiVideo } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const StudyMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterClass, setFilterClass] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [filterType, setFilterType] = useState('');

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', subject: '', chapter: '', topic: '',
    class: '', type: 'pdf', videoUrl: '', externalUrl: '', tags: '',
  });

  const fetchMaterials = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterClass) params.append('classId', filterClass);
      if (filterSubject) params.append('subject', filterSubject);
      if (filterType) params.append('type', filterType);

      const res = await API.get(`/materials?${params}`);
      setMaterials(res.data.data || []);
    } catch {
      toast.error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, [filterClass, filterSubject, filterType]);

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
        console.warn('Unable to load data in StudyMaterials');
      }
  }

  useEffect(() => {
    return scheduleLoad(fetchClasses);
  }, []);

  useEffect(() => {
    return scheduleLoad(fetchMaterials);
  }, [fetchMaterials]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key]) {
        data.append(key, formData[key]);
      }
    });

    if (file) data.append('file', file);

    try {
      await API.post('/materials', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Material uploaded successfully!');
      setShowModal(false);
      fetchMaterials();
      setFormData({
        title: '', description: '', subject: '', chapter: '', topic: '',
        class: '', type: 'pdf', videoUrl: '', externalUrl: '', tags: '',
      });
      setFile(null);
    } catch {
      toast.error(e.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this material?', 'Delete material', 'danger')) return;
    try {
      await API.delete(`/materials/${id}`);
      toast.success('Deleted');
      fetchMaterials();
    } catch {
      toast.error('Failed');
    }
  };

  // FIXED: Download function
// SIMPLIFIED: Download function
const handleDownload = (material) => {
  if (!material.fileUrl) return;

  if (material.fileUrl.includes('cloudinary')) {
    let downloadUrl = material.fileUrl;

    // Add fl_attachment to force download
    if (downloadUrl.includes('/raw/upload/')) {
      downloadUrl = downloadUrl.replace('/raw/upload/', '/raw/upload/fl_attachment/');
    } else if (downloadUrl.includes('/image/upload/')) {
      downloadUrl = downloadUrl.replace('/image/upload/', '/image/upload/fl_attachment/');
    }

    // Open URL directly - it now has extension in URL itself
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.target = '_blank';
    link.download = material.fileName || 'download';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success('Download started!');
  } else {
    window.open(`http://localhost:5000${material.fileUrl}`, '_blank');
  }
};

// SIMPLIFIED: View function
const handleView = (material) => {
  if (!material.fileUrl) return;
  window.open(material.fileUrl, '_blank');
};

  const typeIcons = {
    notes: <UiFileText className="erp-icon" aria-hidden="true"/>, pdf: <UiFileText className="erp-icon" aria-hidden="true"/>, video: <UiVideo className="erp-icon" aria-hidden="true"/>, presentation: <UiBarChart3 className="erp-icon" aria-hidden="true"/>,
    worksheet: <UiClipboardList className="erp-icon" aria-hidden="true"/>, syllabus: <UiBookOpen className="erp-icon" aria-hidden="true"/>, other: <UiFolder className="erp-icon" aria-hidden="true"/>,
  };

  const typeColors = {
    notes: 'bg-blue-100 text-blue-700',
    pdf: 'bg-red-100 text-red-700',
    video: 'bg-purple-100 text-purple-700',
    presentation: 'bg-orange-100 text-orange-700',
    worksheet: 'bg-green-100 text-green-700',
    syllabus: 'bg-yellow-100 text-yellow-700',
    other: 'bg-gray-100 text-gray-700',
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const uniqueSubjects = [...new Set(materials.map(m => m.subject))];

  return (
    <Layout>
      <Navbar title="Study Materials" subtitle={`${materials.length} resources available`} />

      {/* Filters & Add */}
      <div className="card mb-4">
        <div className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium mb-1">Class</label>
            <select aria-label="Class" value={filterClass} onChange={(e) => setFilterClass(e.target.value)}
              className="input-field">
              <option value="">All Classes</option>
              {classes.map(c => (
                <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium mb-1">Subject</label>
            <select aria-label="Subject" value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}
              className="input-field">
              <option value="">All Subjects</option>
              {uniqueSubjects.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <label className="block text-xs font-medium mb-1">Type</label>
            <select aria-label="Type" value={filterType} onChange={(e) => setFilterType(e.target.value)}
              className="input-field">
              <option value="">All Types</option>
              {Object.keys(typeIcons).map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            <UiPlus className="erp-icon" aria-hidden="true"/> Upload Material
          </button>
        </div>
      </div>

      {/* Materials Grid */}
      {loading ? <PendingRows/> :
       materials.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiBookOpen className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No materials uploaded yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {materials.map(material => (
            <div key={material._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <div className={`p-3 rounded-lg ${typeColors[material.type]}`}>
                  <span className="text-2xl">{typeIcons[material.type]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-800 dark:text-white line-clamp-1">{material.title}</h3>
                  <p className="text-sm text-purple-600 mt-1">{material.subject}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full capitalize font-medium ${typeColors[material.type]}`}>
                  {material.type}
                </span>
              </div>

              {material.description && (
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">{material.description}</p>
              )}

              <div className="mt-3 space-y-1 text-xs text-gray-500">
                {material.chapter && <p><UiBookOpen className="erp-icon" aria-hidden="true"/> Chapter: {material.chapter}</p>}
                <p><UiSchool className="erp-icon" aria-hidden="true"/> {formatClass(material.class?.name, material.class?.section)}</p>
                <p><UiUser className="erp-icon" aria-hidden="true"/> By: {material.uploadedBy?.name}</p>
                {material.fileSize && <p><UiSave className="erp-icon" aria-hidden="true"/> Size: {formatFileSize(material.fileSize)}</p>}
                <p><UiDownload className="erp-icon" aria-hidden="true"/> Downloads: {material.downloads || 0}</p>
              </div>

              <div className="flex gap-2 mt-4 flex-wrap">
                {material.fileUrl && (
                  <>
                    <button onClick={() => handleView(material)}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm">
                      <UiEye className="erp-icon" aria-hidden="true"/> View
                    </button>
                    <button onClick={() => handleDownload(material)}
                      className="flex-1 btn-primary text-sm">
                      <UiDownload className="erp-icon" aria-hidden="true"/> Download
                    </button>
                  </>
                )}
                {material.videoUrl && (
                  <a href={material.videoUrl} target="_blank" rel="noopener noreferrer"
                    className="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-lg text-sm text-center">
                    <UiVideo className="erp-icon" aria-hidden="true"/> Watch
                  </a>
                )}
                {material.externalUrl && (
                  <a href={material.externalUrl} target="_blank" rel="noopener noreferrer"
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg text-sm text-center">
                    <UiLink2 className="erp-icon" aria-hidden="true"/> Open
                  </a>
                )}
                <button aria-label="Delete" onClick={() => handleDelete(material._id)}
                  className="text-red-600 hover:bg-red-50 px-3 rounded-lg text-sm">
                  <UiTrash2 className="erp-icon" aria-hidden="true"/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between mb-4">
              <h3 className="text-lg font-bold"><UiBookOpen className="erp-icon" aria-hidden="true"/> Upload Study Material</h3>
              <button onClick={() => setShowModal(false)} className="text-2xl">×</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input aria-label="Title" type="text" value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="input-field" required />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea aria-label="Description" value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input-field" rows={2} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Class *</label>
                  <select aria-label="Class" value={formData.class}
                    onChange={(e) => setFormData({...formData, class: e.target.value})}
                    className="input-field" required>
                    <option value="">Select Class</option>
                    {classes.map(c => (
                      <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Subject *</label>
                  <input aria-label="Subject" type="text" value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className="input-field" placeholder="Mathematics" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Chapter</label>
                  <input aria-label="Chapter" type="text" value={formData.chapter}
                    onChange={(e) => setFormData({...formData, chapter: e.target.value})}
                    className="input-field" placeholder="Chapter 1" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Topic</label>
                  <input aria-label="Topic" type="text" value={formData.topic}
                    onChange={(e) => setFormData({...formData, topic: e.target.value})}
                    className="input-field" placeholder="Algebra" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Type *</label>
                  <select aria-label="Type" value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="input-field" required>
                    {Object.keys(typeIcons).map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Tags (comma-separated)</label>
                  <input aria-label="Tags (comma-separated)" type="text" value={formData.tags}
                    onChange={(e) => setFormData({...formData, tags: e.target.value})}
                    className="input-field" placeholder="exam, important" />
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-2">Choose Upload Method:</p>

                <div>
                  <label className="block text-sm mb-1"><UiFolder className="erp-icon" aria-hidden="true"/> Upload File (PDF, Doc, Image, Video - max 50MB)</label>
                  <input aria-label="📁 Upload File (PDF, Doc, Image, Video - max 50MB)" type="file" onChange={(e) => setFile(e.target.files[0])}
                    className="input-field"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.mp4,.mov" />
                  {file && (
                    <p className="text-xs text-green-600 mt-1"><UiCheckCircle className="erp-icon" aria-hidden="true"/> {file.name} ({formatFileSize(file.size)})</p>
                  )}
                </div>

                <div className="my-2 text-center text-gray-400 text-sm">OR</div>

                <div>
                  <label className="block text-sm mb-1"><UiVideo className="erp-icon" aria-hidden="true"/> Video URL (YouTube, Vimeo, etc.)</label>
                  <input aria-label="🎬 Video URL (YouTube, Vimeo, etc.)" type="url" value={formData.videoUrl}
                    onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                    className="input-field" placeholder="https://youtube.com/watch?v=..." />
                </div>

                <div className="my-2 text-center text-gray-400 text-sm">OR</div>

                <div>
                  <label className="block text-sm mb-1"><UiLink2 className="erp-icon" aria-hidden="true"/> External URL (Google Drive, etc.)</label>
                  <input aria-label="🔗 External URL (Google Drive, etc.)" type="url" value={formData.externalUrl}
                    onChange={(e) => setFormData({...formData, externalUrl: e.target.value})}
                    className="input-field" placeholder="https://drive.google.com/..." />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={uploading} className="btn-primary disabled:opacity-50">
                  {uploading ? '⏳ Uploading...' : '📤 Upload Material'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default StudyMaterials;
