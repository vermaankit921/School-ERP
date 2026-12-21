import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { BarChart3 as UiBarChart3, Calendar as UiCalendar, ClipboardList as UiClipboardList, Download as UiDownload, FileText as UiFileText, Inbox as UiInbox, Plus as UiPlus, Save as UiSave, School as UiSchool, Trash2 as UiTrash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showSubmissions, setShowSubmissions] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [gradingData, setGradingData] = useState({});

  const [formData, setFormData] = useState({
    title: '', description: '', subject: '',
    class: '', dueDate: '', totalMarks: 10,
  });

  useEffect(() => {
    fetchAssignments();
    fetchClasses();
  }, []);

  async function fetchAssignments() {
    try {
      const res = await API.get('/assignments');
      setAssignments(res.data.data || []);
    } catch {
      toast.error('Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  }

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
        console.warn('Unable to load data in Assignments');
      }
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/assignments', formData);
      toast.success('Assignment created!');
      setShowModal(false);
      fetchAssignments();
      setFormData({ title: '', description: '', subject: '', class: '', dueDate: '', totalMarks: 10 });
    } catch {
      toast.error('Failed to create');
    }
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this assignment?', 'Delete assignment', 'danger')) return;
    try {
      await API.delete(`/assignments/${id}`);
      toast.success('Deleted');
      fetchAssignments();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const viewSubmissions = async (assignment) => {
    try {
      const res = await API.get(`/assignments/${assignment._id}`);
      setSelectedAssignment(res.data.data);
      setShowSubmissions(true);
    } catch {
      toast.error('Failed to load');
    }
  };

  const handleGrade = async (studentId) => {
    try {
      const data = gradingData[studentId] || {};
      await API.post(`/assignments/${selectedAssignment._id}/grade`, {
        studentId,
        marks: data.marks || 0,
        feedback: data.feedback || '',
      });
      toast.success('Graded successfully!');
      viewSubmissions(selectedAssignment);
    } catch {
      toast.error('Failed to grade');
    }
  };

  const isOverdue = (date) => new Date(date) < new Date();

  return (
    <Layout>
      <Navbar title="Assignments" subtitle={`Total: ${assignments.length} assignments`} />

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <UiPlus className="erp-icon" aria-hidden="true"/> Create Assignment
        </button>
      </div>

      {loading ? (
        <PendingRows/>
      ) : assignments.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiClipboardList className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No assignments yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assignments.map(assignment => (
            <div key={assignment._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <span className="text-2xl"><UiClipboardList className="erp-icon" aria-hidden="true"/></span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  isOverdue(assignment.dueDate) ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                }`}>
                  {isOverdue(assignment.dueDate) ? 'Closed' : 'Active'}
                </span>
              </div>
              <h3 className="font-bold text-gray-800">{assignment.title}</h3>
              <p className="text-sm text-purple-600 mt-1">{assignment.subject}</p>
              <p className="text-xs text-gray-500 mt-2 line-clamp-2">{assignment.description}</p>

              <div className="mt-4 space-y-1 text-sm text-gray-600">
                <p><UiSchool className="erp-icon" aria-hidden="true"/> {formatClass(assignment.class?.name, assignment.class?.section)}</p>
                <p><UiCalendar className="erp-icon" aria-hidden="true"/> Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                <p><UiBarChart3 className="erp-icon" aria-hidden="true"/> Total: {assignment.totalMarks} marks</p>
                <p><UiFileText className="erp-icon" aria-hidden="true"/> Submissions: {assignment.submissions?.length || 0}</p>
              </div>

              <div className="mt-4 pt-4 border-t flex gap-2">
                <button onClick={() => viewSubmissions(assignment)} className="flex-1 btn-primary text-sm">
                  <UiDownload className="erp-icon" aria-hidden="true"/> View Submissions
                </button>
                <button aria-label="Delete" onClick={() => handleDelete(assignment._id)} className="text-red-600 hover:bg-red-50 px-3 rounded-lg text-sm">
                  <UiTrash2 className="erp-icon" aria-hidden="true"/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
            <div className="flex justify-between mb-6">
              <h3 className="text-lg font-semibold"><UiClipboardList className="erp-icon" aria-hidden="true"/> Create Assignment</h3>
              <button onClick={() => setShowModal(false)} className="text-2xl">×</button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <input aria-label="Title" type="text" value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea aria-label="Description" value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="input-field" rows={4} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Subject *</label>
                  <input aria-label="Subject" type="text" value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Class *</label>
                  <select aria-label="Class" value={formData.class}
                    onChange={(e) => setFormData({...formData, class: e.target.value})}
                    className="input-field" required>
                    <option value="">Select</option>
                    {classes.map(c => <option key={c._id} value={c._id}>{formatClass(c.name, c.section)}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Due Date *</label>
                  <input aria-label="Due Date" type="datetime-local" value={formData.dueDate}
                    onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                    className="input-field" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Total Marks *</label>
                  <input aria-label="Total Marks" type="number" value={formData.totalMarks}
                    onChange={(e) => setFormData({...formData, totalMarks: e.target.value})}
                    className="input-field" required />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions Modal */}
      {showSubmissions && selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold"><UiDownload className="erp-icon" aria-hidden="true"/> Submissions</h3>
                <p className="text-sm text-gray-500">{selectedAssignment.title}</p>
              </div>
              <button onClick={() => setShowSubmissions(false)} className="text-2xl">×</button>
            </div>

            {selectedAssignment.submissions?.length === 0 ? (
              <div className="text-center py-12">
                <EmptyArt><UiInbox className="erp-icon" aria-hidden="true"/></EmptyArt>
                <p className="text-gray-500">No submissions yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedAssignment.submissions.map((sub, i) => (
                  <div key={i} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold">{sub.student?.user?.name || 'Unknown'}</p>
                        <p className="text-xs text-gray-500">
                          Submitted: {new Date(sub.submittedAt).toLocaleString()}
                        </p>
                        <span className={`text-xs px-2 py-1 rounded-full mt-1 inline-block ${
                          sub.status === 'graded' ? 'bg-green-100 text-green-700' :
                          sub.status === 'late' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-blue-100 text-blue-700'
                        }`}>
                          {sub.status}
                        </span>
                      </div>
                      {sub.marks !== undefined && sub.marks !== null && (
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600">{sub.marks}/{selectedAssignment.totalMarks}</p>
                        </div>
                      )}
                    </div>

                    <div className="bg-gray-50 p-3 rounded-lg mb-3 text-sm">
                      <strong>Answer:</strong>
                      <p className="mt-1">{sub.content}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <input type="number" placeholder="Marks"
                        max={selectedAssignment.totalMarks}
                        defaultValue={sub.marks}
                        onChange={(e) => setGradingData({
                          ...gradingData,
                          [sub.student._id]: { ...gradingData[sub.student._id], marks: e.target.value }
                        })}
                        className="input-field text-sm" />
                      <input type="text" placeholder="Feedback"
                        defaultValue={sub.feedback}
                        onChange={(e) => setGradingData({
                          ...gradingData,
                          [sub.student._id]: { ...gradingData[sub.student._id], feedback: e.target.value }
                        })}
                        className="input-field text-sm col-span-1" />
                      <button onClick={() => handleGrade(sub.student._id)} className="btn-primary text-sm">
                        <UiSave className="erp-icon" aria-hidden="true"/> Grade
                      </button>
                    </div>

                    {sub.feedback && (
                      <div className="mt-2 text-xs bg-yellow-50 p-2 rounded">
                        <strong>Feedback:</strong> {sub.feedback}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Assignments;
