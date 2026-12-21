import PendingRows from '../../components/PendingRows';
import EmptyArt from '../../components/EmptyArt';
import { ClipboardList as PortalIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const MyAssignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [content, setContent] = useState('');

  useEffect(() => {
    fetchAssignments();
  }, []);

  async function fetchAssignments() {
    try {
      const res = await API.get('/assignments/my-assignments');
      setAssignments(res.data.data || []);
    } catch {
      toast.error('Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast.error('Please write your answer');
      return;
    }
    try {
      await API.post(`/assignments/${selectedAssignment._id}/submit`, { content });
      toast.success('Assignment submitted!');
      setShowSubmitModal(false);
      setContent('');
      fetchAssignments();
    } catch {
      toast.error('Submission failed');
    }
  };

  const openSubmit = (assignment) => {
    setSelectedAssignment(assignment);
    setContent(assignment.mySubmission?.content || '');
    setShowSubmitModal(true);
  };

  const isOverdue = (date) => new Date(date) < new Date();

  return (
    <Layout>
      <Navbar title="My Assignments" subtitle="View and submit your assignments" />

      {loading ? (
        <PendingRows/>
      ) : assignments.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><PortalIcon size={18}/></EmptyArt>
          <p className="text-gray-500">No assignments yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map(a => (
            <div key={a._id} className={`card hover:shadow-xl transition-shadow ${
              a.isSubmitted ? 'border-l-4 border-l-green-500' : isOverdue(a.dueDate) ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-blue-500'
            }`}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-gray-800">{a.title}</h3>
                  <p className="text-sm text-purple-600 mt-1">{a.subject}</p>
                </div>
                {a.isSubmitted ? (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                    Submitted
                  </span>
                ) : isOverdue(a.dueDate) ? (
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full font-medium">
                    Overdue
                  </span>
                ) : (
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                    Pending
                  </span>
                )}
              </div>

              <p className="text-sm text-gray-600 mt-2 line-clamp-3">{a.description}</p>

              <div className="mt-4 space-y-1 text-xs text-gray-500">
                <p>By: {a.createdBy?.name}</p>
                <p>Due: {new Date(a.dueDate).toLocaleString()}</p>
                <p>Marks: {a.totalMarks}</p>
              </div>

              {a.mySubmission?.marks !== undefined && (
                <div className="mt-3 p-3 bg-green-50 rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-green-700">Your Marks:</span>
                    <span className="font-bold text-green-700">
                      {a.mySubmission.marks}/{a.totalMarks}
                    </span>
                  </div>
                  {a.mySubmission.feedback && (
                    <p className="text-xs text-gray-600 mt-2">
                      <strong>Feedback:</strong> {a.mySubmission.feedback}
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={() => openSubmit(a)}
                disabled={isOverdue(a.dueDate) && !a.isSubmitted}
                className="w-full btn-primary mt-4 text-sm disabled:opacity-50"
              >
                {a.isSubmitted ? 'Edit Submission' : 'Submit Now'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Submit Modal */}
      {showSubmitModal && selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
            <div className="flex justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">Submit Assignment</h3>
                <p className="text-sm text-gray-500">{selectedAssignment.title}</p>
              </div>
              <button aria-label="Close" onClick={() => setShowSubmitModal(false)} className="text-2xl">×</button>
            </div>

            <div className="bg-blue-50 p-3 rounded-lg mb-4">
              <p className="text-sm"><strong>Subject:</strong> {selectedAssignment.subject}</p>
              <p className="text-sm"><strong>Description:</strong> {selectedAssignment.description}</p>
              <p className="text-sm mt-2"><strong>Due:</strong> {new Date(selectedAssignment.dueDate).toLocaleString()}</p>
            </div>

            <label className="block text-sm font-medium mb-2">Your Answer *</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input-field"
              rows={10}
              placeholder="Write your assignment answer here..."
            />

            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowSubmitModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSubmit} className="btn-primary">Submit</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default MyAssignments;
