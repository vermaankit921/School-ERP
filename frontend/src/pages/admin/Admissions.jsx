import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Admissions = () => {
  const [admissions, setAdmissions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [reviewData, setReviewData] = useState({ status: '', reviewNotes: '', rejectionReason: '' });

  useEffect(() => {
    fetchAdmissions();
  }, [filter, search]);

  const fetchAdmissions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter) params.append('status', filter);
      if (search) params.append('search', search);
      
      const res = await API.get(`/admissions?${params}`);
      setAdmissions(res.data.data || []);
      setStats(res.data.stats || {});
    } catch (e) {
      toast.error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  };

  const openDetail = (admission) => {
    setSelectedAdmission(admission);
    setReviewData({ status: admission.status, reviewNotes: admission.reviewNotes || '', rejectionReason: admission.rejectionReason || '' });
    setShowDetailModal(true);
  };

  const handleReview = async () => {
    try {
      await API.put(`/admissions/${selectedAdmission._id}/status`, reviewData);
      toast.success(`Application ${reviewData.status}!`);
      setShowDetailModal(false);
      fetchAdmissions();
    } catch (e) {
      toast.error('Failed to update');
    }
  };

  const handleConvertToStudent = async () => {
    if (!window.confirm('Create student account from this admission?')) return;
    try {
      const res = await API.post(`/admissions/${selectedAdmission._id}/convert`);
      toast.success(res.data.message);
      alert(`Student created!\n\nEmail: ${res.data.data.loginCredentials.email}\nPassword: ${res.data.data.loginCredentials.password}\nEnrollment: ${res.data.data.loginCredentials.enrollmentNumber}\n\nPlease save these credentials!`);
      setShowDetailModal(false);
      fetchAdmissions();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await API.delete(`/admissions/${id}`);
      toast.success('Deleted');
      fetchAdmissions();
    } catch (e) {
      toast.error('Failed');
    }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    under_review: 'bg-blue-100 text-blue-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    waitlisted: 'bg-purple-100 text-purple-700',
  };

  return (
    <Layout>
      <Navbar title="Admissions Management" subtitle="Review and manage admission applications" />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <p className="text-3xl font-bold">{stats.total || 0}</p>
          <p className="text-sm opacity-90">Total</p>
        </div>
        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <p className="text-3xl font-bold">{stats.pending || 0}</p>
          <p className="text-sm opacity-90">Pending</p>
        </div>
        <div className="card bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <p className="text-3xl font-bold">{stats.underReview || 0}</p>
          <p className="text-sm opacity-90">Under Review</p>
        </div>
        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <p className="text-3xl font-bold">{stats.approved || 0}</p>
          <p className="text-sm opacity-90">Approved</p>
        </div>
        <div className="card bg-gradient-to-br from-red-500 to-red-600 text-white">
          <p className="text-3xl font-bold">{stats.rejected || 0}</p>
          <p className="text-sm opacity-90">Rejected</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="flex gap-4 flex-wrap">
          <input type="text" placeholder="🔍 Search by name, application no, email..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-field flex-1 min-w-[200px]" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}
            className="input-field max-w-xs">
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="under_review">Under Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="waitlisted">Waitlisted</option>
          </select>
        </div>
      </div>

      {/* List */}
      {loading ? <div className="card text-center py-8">Loading...</div> :
       admissions.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-6xl mb-4">📋</p>
          <p className="text-gray-500">No admissions found</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">App No.</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Class</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Contact</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {admissions.map(adm => (
                  <tr key={adm._id} className="hover:bg-gray-50 dark:hover:bg-slate-700">
                    <td className="px-4 py-3 text-xs font-mono">{adm.applicationNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{adm.studentName}</p>
                      <p className="text-xs text-gray-500">{adm.fatherName}</p>
                    </td>
                    <td className="px-4 py-3">{adm.appliedClass}-{adm.appliedSection}</td>
                    <td className="px-4 py-3 text-sm">
                      <p>{adm.email}</p>
                      <p className="text-xs text-gray-500">{adm.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusColors[adm.status]}`}>
                        {adm.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(adm.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => openDetail(adm)} className="text-blue-600 hover:underline text-sm mr-2">
                        👁️ View
                      </button>
                      <button onClick={() => handleDelete(adm._id)} className="text-red-600 hover:underline text-sm">
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedAdmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold">Application Details</h3>
                <p className="text-sm text-gray-500 font-mono">{selectedAdmission.applicationNumber}</p>
              </div>
              <button onClick={() => setShowDetailModal(false)} className="text-2xl">×</button>
            </div>

            {/* Student Info */}
            <div className="mb-4 bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">👨‍🎓 Student Information</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p><strong>Name:</strong> {selectedAdmission.studentName}</p>
                <p><strong>DOB:</strong> {new Date(selectedAdmission.dateOfBirth).toLocaleDateString()}</p>
                <p><strong>Gender:</strong> {selectedAdmission.gender}</p>
                <p><strong>Blood Group:</strong> {selectedAdmission.bloodGroup || 'N/A'}</p>
                <p><strong>Class:</strong> {selectedAdmission.appliedClass}-{selectedAdmission.appliedSection}</p>
                <p><strong>Category:</strong> {selectedAdmission.category}</p>
              </div>
            </div>

            {/* Previous Education */}
            {selectedAdmission.previousSchool && (
              <div className="mb-4 bg-purple-50 dark:bg-purple-900 dark:bg-opacity-20 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">📚 Previous Education</h4>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <p><strong>School:</strong> {selectedAdmission.previousSchool}</p>
                  <p><strong>Class:</strong> {selectedAdmission.previousClass}</p>
                  <p><strong>Percentage:</strong> {selectedAdmission.previousPercentage}%</p>
                </div>
              </div>
            )}

            {/* Parents */}
            <div className="mb-4 bg-orange-50 dark:bg-orange-900 dark:bg-opacity-20 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">👨‍👩‍👧 Parents</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium">Father:</p>
                  <p>{selectedAdmission.fatherName}</p>
                  <p className="text-xs">{selectedAdmission.fatherOccupation}</p>
                  <p className="text-xs">📞 {selectedAdmission.fatherPhone}</p>
                </div>
                <div>
                  <p className="font-medium">Mother:</p>
                  <p>{selectedAdmission.motherName}</p>
                  <p className="text-xs">{selectedAdmission.motherOccupation}</p>
                  <p className="text-xs">📞 {selectedAdmission.motherPhone}</p>
                </div>
              </div>
            </div>

            {/* Contact */}
            <div className="mb-4 bg-green-50 dark:bg-green-900 dark:bg-opacity-20 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">📞 Contact</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p><strong>Email:</strong> {selectedAdmission.email}</p>
                <p><strong>Phone:</strong> {selectedAdmission.phone}</p>
                {selectedAdmission.address?.city && (
                  <p className="col-span-2"><strong>Address:</strong> {selectedAdmission.address.street}, {selectedAdmission.address.city}, {selectedAdmission.address.state} - {selectedAdmission.address.pincode}</p>
                )}
              </div>
            </div>

            {/* Review Section */}
            {!selectedAdmission.createdStudent && (
              <div className="mb-4 border-t pt-4">
                <h4 className="font-semibold mb-2">✅ Review Application</h4>
                <div className="space-y-3">
                  <select value={reviewData.status}
                    onChange={(e) => setReviewData({...reviewData, status: e.target.value})}
                    className="input-field">
                    <option value="pending">Pending</option>
                    <option value="under_review">Under Review</option>
                    <option value="approved">✅ Approve</option>
                    <option value="rejected">❌ Reject</option>
                    <option value="waitlisted">📋 Waitlist</option>
                  </select>

                  <textarea value={reviewData.reviewNotes}
                    onChange={(e) => setReviewData({...reviewData, reviewNotes: e.target.value})}
                    className="input-field" rows={2}
                    placeholder="Review notes (internal)" />

                  {reviewData.status === 'rejected' && (
                    <textarea value={reviewData.rejectionReason}
                      onChange={(e) => setReviewData({...reviewData, rejectionReason: e.target.value})}
                      className="input-field" rows={2}
                      placeholder="Rejection reason (will be emailed to applicant)" />
                  )}

                  <button onClick={handleReview} className="btn-primary w-full">
                    💾 Update Status
                  </button>
                </div>
              </div>
            )}

            {/* Convert to Student */}
            {selectedAdmission.status === 'approved' && !selectedAdmission.createdStudent && (
              <div className="mt-4 border-t pt-4">
                <button onClick={handleConvertToStudent}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-medium">
                  🎓 Create Student Account
                </button>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  This will create a student login with auto-generated credentials
                </p>
              </div>
            )}

            {selectedAdmission.createdStudent && (
              <div className="mt-4 bg-green-50 p-3 rounded-lg text-center">
                <p className="text-sm text-green-700">
                  ✅ Student account already created
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Admissions;