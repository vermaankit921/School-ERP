import { scheduleLoad } from '../../utils/scheduleLoad';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const MyMaterials = () => {
  const [materials, setMaterials] = useState([]);
  const [grouped, setGrouped] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeSubject, setActiveSubject] = useState('all');

  async function fetchMaterials() {
    try {
      const res = await API.get('/materials/my-materials');
      setMaterials(res.data.data || []);
      setGrouped(res.data.grouped || {});
    } catch {
      toast.error('Failed to load materials');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    return scheduleLoad(fetchMaterials);
  }, []);

  const trackDownload = async (id) => {
    try {
      await API.get(`/materials/${id}/download`);
    } catch {
        console.warn('Unable to load data in MyMaterials');
      }
  };

  const handleDownload = (material) => {
    if (!material.fileUrl) return;

    trackDownload(material._id);

    if (material.fileUrl.includes('cloudinary')) {
      let downloadUrl = material.fileUrl;

      if (downloadUrl.includes('/raw/upload/')) {
        downloadUrl = downloadUrl.replace('/raw/upload/', '/raw/upload/fl_attachment/');
      } else if (downloadUrl.includes('/image/upload/')) {
        downloadUrl = downloadUrl.replace('/image/upload/', '/image/upload/fl_attachment/');
      }

      const link = document.createElement('a');
      link.href = downloadUrl;
      link.target = '_blank';
      link.download = material.fileName || 'download';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Download started!');
    } else {
      window.open(`http://localhost:5000${material.fileUrl}`, '_blank');
    }
  };

  const handleView = (material) => {
    if (!material.fileUrl) return;
    trackDownload(material._id);
    window.open(material.fileUrl, '_blank');
  };

  const typeIcons = {
    notes: '📝', pdf: '📄', video: '🎬', presentation: '📊',
    worksheet: '📋', syllabus: '📚', other: '📁',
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

  let displayMaterials = activeSubject === 'all' ? materials : grouped[activeSubject] || [];

  if (search) {
    displayMaterials = displayMaterials.filter(m =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.description?.toLowerCase().includes(search.toLowerCase()) ||
      m.chapter?.toLowerCase().includes(search.toLowerCase())
    );
  }

  const subjects = Object.keys(grouped);

  return (
    <Layout>
      <Navbar title="Study Materials" subtitle={`${materials.length} resources available for you`} />

      <div className="card mb-4">
        <input type="text" placeholder="🔍 Search by title, chapter..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="input-field" />
      </div>

      {subjects.length > 0 && (
        <div className="card mb-4 p-2 overflow-x-auto">
          <div className="flex gap-2">
            <button onClick={() => setActiveSubject('all')}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                activeSubject === 'all' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}>
              📚 All ({materials.length})
            </button>
            {subjects.map(subject => (
              <button key={subject} onClick={() => setActiveSubject(subject)}
                className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap ${
                  activeSubject === subject ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}>
                {subject} ({grouped[subject].length})
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="card text-center py-8">Loading...</div>
      ) : displayMaterials.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-6xl mb-4">📚</p>
          <p className="text-gray-500">No study materials available</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayMaterials.map(material => (
            <div key={material._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex items-start gap-3 mb-3">
                <div className={`p-3 rounded-lg ${typeColors[material.type]}`}>
                  <span className="text-2xl">{typeIcons[material.type]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold line-clamp-2">{material.title}</h3>
                  <p className="text-sm text-purple-600 mt-1">{material.subject}</p>
                </div>
              </div>

              {material.chapter && (
                <p className="text-xs text-gray-500 mt-1">📖 {material.chapter}</p>
              )}

              {material.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-3">{material.description}</p>
              )}

              <div className="flex justify-between items-center mt-3 pt-3 border-t text-xs text-gray-500">
                <span>👤 {material.uploadedBy?.name}</span>
                <span>📥 {material.downloads || 0}</span>
              </div>

              <div className="mt-3 space-y-2">
                {material.fileUrl && (
                  <div className="flex gap-2">
                    <button onClick={() => handleView(material)}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg text-sm">
                      👁️ View
                    </button>
                    <button onClick={() => handleDownload(material)}
                      className="flex-1 btn-primary text-sm">
                      📥 Download
                    </button>
                  </div>
                )}
                {material.videoUrl && (
                  <a href={material.videoUrl} target="_blank" rel="noopener noreferrer"
                    onClick={() => trackDownload(material._id)}
                    className="w-full bg-purple-500 text-white py-2 rounded-lg text-sm text-center block hover:bg-purple-600">
                    🎬 Watch Video
                  </a>
                )}
                {material.externalUrl && (
                  <a href={material.externalUrl} target="_blank" rel="noopener noreferrer"
                    onClick={() => trackDownload(material._id)}
                    className="w-full bg-green-500 text-white py-2 rounded-lg text-sm text-center block hover:bg-green-600">
                    🔗 Open Link
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
};

export default MyMaterials;
