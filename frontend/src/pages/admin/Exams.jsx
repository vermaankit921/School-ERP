import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { BarChart3 as UiBarChart3, Calendar as UiCalendar, Clock as UiClock, FileText as UiFileText, Plus as UiPlus, Save as UiSave, School as UiSchool, Trash2 as UiTrash2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Exams = () => {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showMarksModal, setShowMarksModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [marksData, setMarksData] = useState({});

  const [formData, setFormData] = useState({
    name: '', examType: 'unit_test', class: '',
    subject: '', examDate: '', startTime: '', endTime: '',
    totalMarks: 100, passingMarks: 35,
  });

  useEffect(() => {
    fetchExams();
    fetchClasses();
  }, []);

  async function fetchExams() {
    try {
      const res = await API.get('/exams');
      setExams(res.data.data || []);
    } catch {
      toast.error('Failed to fetch exams');
    } finally {
      setLoading(false);
    }
  }

  async function fetchClasses() {
    try {
      const res = await API.get('/classes');
      setClasses(res.data.data || []);
    } catch {
      console.error('Failed to fetch classes');
    }
  }

  const fetchStudentsForClass = async (classId) => {
    try {
      const res = await API.get('/students');
      const filtered = res.data.data?.filter(s => s.class?._id === classId) || [];
      setStudents(filtered);

      // Initialize marks
      const initial = {};
      filtered.forEach(s => {
        initial[s._id] = { marksObtained: 0, remarks: '' };
      });
      setMarksData(initial);

      // Load existing results
      try {
        const examRes = await API.get(`/exams/${selectedExam._id}`);
        const existingResults = examRes.data.results || [];
        const updated = { ...initial };
        existingResults.forEach(r => {
          updated[r.student._id] = {
            marksObtained: r.marksObtained,
            remarks: r.remarks || '',
          };
        });
        setMarksData(updated);
      } catch {
        console.warn('Unable to load data in Exams');
      }
    } catch {
      toast.error('Failed to fetch students');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await API.post('/exams', formData);
      toast.success('Exam created successfully!');
      setShowCreateModal(false);
      fetchExams();
      setFormData({
        name: '', examType: 'unit_test', class: '',
        subject: '', examDate: '', startTime: '', endTime: '',
        totalMarks: 100, passingMarks: 35,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create exam');
    }
  };

  const handleUploadMarks = async (e) => {
    e.preventDefault();
    try {
      const marksArray = Object.entries(marksData).map(([studentId, data]) => ({
        studentId,
        marksObtained: parseFloat(data.marksObtained) || 0,
        remarks: data.remarks,
      }));

      await API.post('/exams/upload-marks', {
        examId: selectedExam._id,
        marksData: marksArray,
      });

      toast.success('Marks uploaded successfully!');
      setShowMarksModal(false);
      fetchExams();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload marks');
    }
  };

  const openMarksModal = async (exam) => {
    setSelectedExam(exam);
    await fetchStudentsForClass(exam.class._id);
    setShowMarksModal(true);
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this exam and all results?', 'Delete exam', 'danger')) return;
    try {
      await API.delete(`/exams/${id}`);
      toast.success('Exam deleted');
      fetchExams();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-700',
    ongoing: 'bg-yellow-100 text-yellow-700',
    completed: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <Layout>
      <Navbar title="Exams & Marks" subtitle={`Total: ${exams.length} exams`} />

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowCreateModal(true)} className="btn-primary flex items-center gap-2">
          <UiPlus className="erp-icon" aria-hidden="true"/> Schedule New Exam
        </button>
      </div>

      {loading ? (
        <PendingRows/>
      ) : exams.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiFileText className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500 text-lg">No exams scheduled</p>
          <p className="text-gray-400 text-sm mt-2">Click "Schedule New Exam" to create one</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {exams.map(exam => (
            <div key={exam._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="p-3 bg-purple-50 rounded-lg">
                  <span className="text-2xl"><UiFileText className="erp-icon" aria-hidden="true"/></span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium capitalize ${statusColors[exam.status]}`}>
                  {exam.status}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-800">{exam.name}</h3>
              <p className="text-sm text-purple-600 font-medium mt-1">{exam.subject}</p>

              <div className="mt-4 space-y-2 text-sm text-gray-600">
                <p><UiSchool className="erp-icon" aria-hidden="true"/> {formatClass(exam.class?.name, exam.class?.section)}</p>
                <p><UiCalendar className="erp-icon" aria-hidden="true"/> {new Date(exam.examDate).toLocaleDateString()}</p>
                <p><UiClock className="erp-icon" aria-hidden="true"/> {exam.startTime} - {exam.endTime}</p>
                <p><UiBarChart3 className="erp-icon" aria-hidden="true"/> Total: {exam.totalMarks} | Pass: {exam.passingMarks}</p>
              </div>

              <div className="mt-4 pt-4 border-t flex gap-2">
                <button
                  onClick={() => openMarksModal(exam)}
                  className="flex-1 btn-primary text-sm"
                >
                  <UiFileText className="erp-icon" aria-hidden="true"/> Upload Marks
                </button>
                <button aria-label="Delete"
                  onClick={() => handleDelete(exam._id)}
                  className="text-red-600 hover:bg-red-50 px-3 rounded-lg text-sm"
                >
                  <UiTrash2 className="erp-icon" aria-hidden="true"/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Exam Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Schedule New Exam</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-2xl">×</button>
            </div>
            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Exam Name *</label>
                <input aria-label="Exam Name" type="text" value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input-field" placeholder="Mid Term Exam" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Exam Type *</label>
                <select aria-label="Exam Type" value={formData.examType}
                  onChange={(e) => setFormData({...formData, examType: e.target.value})}
                  className="input-field" required>
                  <option value="unit_test">Unit Test</option>
                  <option value="mid_term">Mid Term</option>
                  <option value="final">Final Exam</option>
                  <option value="quiz">Quiz</option>
                  <option value="assignment">Assignment</option>
                </select>
              </div>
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
                <label className="block text-sm font-medium mb-1">Exam Date *</label>
                <input aria-label="Exam Date" type="date" value={formData.examDate}
                  onChange={(e) => setFormData({...formData, examDate: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Total Marks *</label>
                <input aria-label="Total Marks" type="number" value={formData.totalMarks}
                  onChange={(e) => setFormData({...formData, totalMarks: e.target.value})}
                  className="input-field" required />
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
              <div className="col-span-2">
                <label className="block text-sm font-medium mb-1">Passing Marks *</label>
                <input aria-label="Passing Marks" type="number" value={formData.passingMarks}
                  onChange={(e) => setFormData({...formData, passingMarks: e.target.value})}
                  className="input-field" required />
              </div>
              <div className="col-span-2 flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Schedule Exam</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Marks Modal */}
      {showMarksModal && selectedExam && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-semibold">Upload Marks</h3>
                <p className="text-sm text-gray-500">{selectedExam.name} - {selectedExam.subject}</p>
              </div>
              <button onClick={() => setShowMarksModal(false)} className="text-2xl">×</button>
            </div>

            <div className="bg-blue-50 p-3 rounded-lg mb-4 text-sm">
              <strong>Total Marks:</strong> {selectedExam.totalMarks} | <strong>Passing:</strong> {selectedExam.passingMarks}
            </div>

            <form onSubmit={handleUploadMarks}>
              {students.length === 0 ? (
                <p className="text-center py-8 text-gray-500">No students in this class</p>
              ) : (
                <div className="space-y-2 mb-4">
                  {students.map(student => (
                    <div key={student._id} className="flex items-center gap-4 p-3 border border-gray-100 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-gray-800">{student.user?.name}</p>
                        <p className="text-xs text-gray-500">Roll #{student.rollNumber}</p>
                      </div>
                      <input
                        type="number"
                        min="0"
                        max={selectedExam.totalMarks}
                        value={marksData[student._id]?.marksObtained || 0}
                        onChange={(e) => setMarksData({
                          ...marksData,
                          [student._id]: {
                            ...marksData[student._id],
                            marksObtained: e.target.value,
                          }
                        })}
                        className="w-20 input-field text-center"
                      />
                      <span className="text-gray-500">/ {selectedExam.totalMarks}</span>
                      <input
                        type="text"
                        placeholder="Remarks"
                        value={marksData[student._id]?.remarks || ''}
                        onChange={(e) => setMarksData({
                          ...marksData,
                          [student._id]: {
                            ...marksData[student._id],
                            remarks: e.target.value,
                          }
                        })}
                        className="w-40 input-field text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowMarksModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary" disabled={students.length === 0}>
                  <UiSave className="erp-icon" aria-hidden="true"/> Save Marks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Exams;
