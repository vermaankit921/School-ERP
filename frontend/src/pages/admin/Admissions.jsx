import { scheduleLoad } from '../../utils/scheduleLoad';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { useState, useEffect, useCallback } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import {
  Search, Filter, Eye, Trash2, X, User,
  Users, Phone, GraduationCap, FileText,
  CheckCircle2, Clock, XCircle, HelpCircle, UserPlus, ShieldAlert
} from 'lucide-react';

/* ---------- Shared UI Components ---------- */

const Panel = ({ children, className = '' }) => (
  <div className={`bg-[#09090b] border border-white/[0.08] rounded-2xl ${className}`}>
    {children}
  </div>
);

const StatusBadge = ({ status }) => {
  const configs = {
    pending: { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', dot: 'bg-amber-400' },
    under_review: { color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', dot: 'bg-blue-400' },
    approved: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20', dot: 'bg-emerald-400' },
    rejected: { color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/20', dot: 'bg-red-400' },
    waitlisted: { color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20', dot: 'bg-purple-400' },
  };

  const config = configs[status] || configs.pending;
  const label = status.replace('_', ' ');

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] font-medium capitalize ${config.bg} ${config.color} border ${config.border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></span>
      {label}
    </span>
  );
};

/* ---------- Main Page ---------- */

const Admissions = () => {
  const [admissions, setAdmissions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [reviewData, setReviewData] = useState({ status: '', reviewNotes: '', rejectionReason: '' });

  const fetchAdmissions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter) params.append('status', filter);
      if (search) params.append('search', search);

      const res = await API.get(`/admissions?${params}`);
      setAdmissions(res.data.data || []);
      setStats(res.data.stats || {});
    } catch {
      toast.error('Failed to fetch admissions');
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    return scheduleLoad(fetchAdmissions);
  }, [fetchAdmissions]);

  const openDetail = (admission) => {
    setSelectedAdmission(admission);
    setReviewData({
      status: admission.status,
      reviewNotes: admission.reviewNotes || '',
      rejectionReason: admission.rejectionReason || ''
    });
    setShowDetailModal(true);
  };

  const handleReview = async () => {
    if (reviewData.status !== selectedAdmission.status &&
        !await decide('Change the application for '+selectedAdmission.studentName+' to '+reviewData.status.replace('_',' ')+'?', 'Update status', reviewData.status==='rejected'?'danger':'confirm')) return;
    try {
      await API.put(`/admissions/${selectedAdmission._id}/status`, reviewData);
      toast.success(`Application updated to ${reviewData.status.replace('_', ' ')}!`);
      setShowDetailModal(false);
      fetchAdmissions();
    } catch {
      toast.error('Failed to update application');
    }
  };

  const handleConvertToStudent = async () => {
    if (!await decide('Create student account from this admission?', 'Create student account')) return;
    try {
      const res = await API.post(`/admissions/${selectedAdmission._id}/convert`);
      toast.success('Student account created successfully!');
      await decide(`Student created!\n\nEmail: ${res.data.data.loginCredentials.email}\nPassword: ${res.data.data.loginCredentials.password}\nEnrollment: ${res.data.data.loginCredentials.enrollmentNumber}\n\nPlease save these credentials securely.`, 'Done', 'info');
      setShowDetailModal(false);
      fetchAdmissions();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create student account');
    }
  };

  const handleDelete = async (id) => {
    if (!await decide('Are you sure you want to delete this application? This action cannot be undone.', 'Delete application', 'danger')) return;
    try {
      await API.delete(`/admissions/${id}`);
      toast.success('Application deleted');
      fetchAdmissions();
    } catch {
      toast.error('Failed to delete application');
    }
  };

  const statCards = [
    { label: 'Total', value: stats.total || 0, icon: FileText, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
    { label: 'Pending', value: stats.pending || 0, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-400/10' },
    { label: 'Reviewing', value: stats.underReview || 0, icon: HelpCircle, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { label: 'Approved', value: stats.approved || 0, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { label: 'Rejected', value: stats.rejected || 0, icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10' },
  ];

  return (
    <Layout>
      <Navbar title="Admissions Pipeline" subtitle="Review and manage new student applications." />

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Panel key={i} className="p-5 flex flex-col justify-between hover:bg-white/[0.02] transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center border border-white/[0.05]`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <div>
                <p className="text-2xl font-semibold text-white tracking-tight leading-none mb-1">{stat.value}</p>
                <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{stat.label}</p>
              </div>
            </Panel>
          );
        })}
      </div>

      {/* Main Content Area */}
      <Panel className="flex flex-col flex-1 min-h-[500px]">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/[0.08] flex flex-col sm:flex-row gap-4 items-center justify-between bg-white/[0.01] rounded-t-2xl">
          <div className="relative w-full sm:w-80 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
            <input
              type="text"
              placeholder="Search by name, app no, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#09090b] border border-white/[0.1] rounded-lg text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all"
            />
          </div>
          <div className="relative w-full sm:w-48 group">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors pointer-events-none" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-[#09090b] border border-white/[0.1] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all appearance-none cursor-pointer"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="under_review">Under Review</option>
              <option value="waitlisted">Waitlisted</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto flex-1">
          {loading ? (
            <PendingRows compact/>
          ) : admissions.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <EmptyArt><FileText/></EmptyArt>
              <p className="text-sm font-medium text-zinc-300">No applications found</p>
              <p className="text-xs text-zinc-500 mt-1">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <table data-records="" className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02]">
                  <th className="py-3 px-4 text-xs font-medium text-zinc-400">App No.</th>
                  <th className="py-3 px-4 text-xs font-medium text-zinc-400">Applicant</th>
                  <th className="py-3 px-4 text-xs font-medium text-zinc-400">Target Class</th>
                  <th className="py-3 px-4 text-xs font-medium text-zinc-400">Contact</th>
                  <th className="py-3 px-4 text-xs font-medium text-zinc-400">Status</th>
                  <th className="py-3 px-4 text-xs font-medium text-zinc-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {admissions.map(adm => (
                  <tr key={adm._id} className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors">
                    <td data-label="App No." className="py-3 px-4">
                      <span className="text-xs font-mono text-zinc-500 bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                        {adm.applicationNumber}
                      </span>
                    </td>
                    <td data-label="Applicant" className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 text-xs font-medium shrink-0">
                          {adm.studentName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-zinc-200 leading-tight">{adm.studentName}</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">Parent: {adm.fatherName}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Target Class" className="py-3 px-4">
                      <span className="text-sm text-zinc-300 font-medium">
                        {adm.appliedClass}-{adm.appliedSection}
                      </span>
                    </td>
                    <td data-label="Contact" className="py-3 px-4">
                      <p className="text-sm text-zinc-300 leading-tight">{adm.email}</p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">{adm.phone}</p>
                    </td>
                    <td data-label="Status" className="py-3 px-4">
                      <StatusBadge status={adm.status} />
                    </td>
                    <td data-label="Actions" className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openDetail(adm)}
                          className="p-1.5 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-md transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(adm._id)}
                          className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"
                          title="Delete Application"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Panel>

      {/* Application Detail & Review Modal */}
      {showDetailModal && selectedAdmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm">
          <div
            className="bg-[#09090b] border border-white/[0.1] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-fade-in-up"
            style={{ animationDuration: '0.2s' }}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/[0.08] bg-white/[0.02]">
              <div>
                <h3 className="text-lg font-medium text-white tracking-tight">Application Review</h3>
                <p className="text-xs text-zinc-500 mt-1 font-mono">ID: {selectedAdmission.applicationNumber}</p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 overflow-y-auto flex-1 space-y-6 custom-scrollbar">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Student Info */}
                <div className="bg-white/[0.02] border border-white/[0.05] p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/[0.05]">
                    <User className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-sm font-medium text-zinc-200">Applicant Details</h4>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between"><span className="text-zinc-500">Name:</span> <span className="text-zinc-200 font-medium">{selectedAdmission.studentName}</span></div>
                    <div className="flex justify-between"><span className="text-zinc-500">DOB:</span> <span className="text-zinc-200">{new Date(selectedAdmission.dateOfBirth).toLocaleDateString()}</span></div>
                    <div className="flex justify-between"><span className="text-zinc-500">Gender:</span> <span className="text-zinc-200">{selectedAdmission.gender}</span></div>
                    <div className="flex justify-between"><span className="text-zinc-500">Class applied:</span> <span className="text-zinc-200 font-medium">{selectedAdmission.appliedClass}-{selectedAdmission.appliedSection}</span></div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="bg-white/[0.02] border border-white/[0.05] p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/[0.05]">
                    <Phone className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-sm font-medium text-zinc-200">Contact Details</h4>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between"><span className="text-zinc-500">Email:</span> <span className="text-zinc-200">{selectedAdmission.email}</span></div>
                    <div className="flex justify-between"><span className="text-zinc-500">Phone:</span> <span className="text-zinc-200">{selectedAdmission.phone}</span></div>
                    {selectedAdmission.address?.city && (
                      <div className="pt-2 mt-2 border-t border-white/[0.05]">
                        <span className="block text-zinc-500 mb-1">Address:</span>
                        <span className="text-zinc-300 leading-relaxed block">
                          {selectedAdmission.address.street}, {selectedAdmission.address.city},<br/>
                          {selectedAdmission.address.state} - {selectedAdmission.address.pincode}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Parent Info */}
              <div className="bg-white/[0.02] border border-white/[0.05] p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/[0.05]">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <h4 className="text-sm font-medium text-zinc-200">Guardian Information</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 block">Father</span>
                    <p className="text-zinc-200 font-medium mb-1">{selectedAdmission.fatherName}</p>
                    <p className="text-zinc-400">{selectedAdmission.fatherOccupation}</p>
                    <p className="text-zinc-400 mt-1">{selectedAdmission.fatherPhone}</p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 block">Mother</span>
                    <p className="text-zinc-200 font-medium mb-1">{selectedAdmission.motherName}</p>
                    <p className="text-zinc-400">{selectedAdmission.motherOccupation}</p>
                    <p className="text-zinc-400 mt-1">{selectedAdmission.motherPhone}</p>
                  </div>
                </div>
              </div>

              {/* Previous Education (If available) */}
              {selectedAdmission.previousSchool && (
                <div className="bg-white/[0.02] border border-white/[0.05] p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/[0.05]">
                    <GraduationCap className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-sm font-medium text-zinc-200">Academic History</h4>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div><span className="block text-zinc-500 mb-1">School</span> <span className="text-zinc-200">{selectedAdmission.previousSchool}</span></div>
                    <div><span className="block text-zinc-500 mb-1">Previous Class</span> <span className="text-zinc-200">{selectedAdmission.previousClass}</span></div>
                    <div><span className="block text-zinc-500 mb-1">Score</span> <span className="text-zinc-200">{selectedAdmission.previousPercentage}%</span></div>
                  </div>
                </div>
              )}

              {/* Administrator Action Area */}
              <div className="bg-indigo-500/[0.02] border border-indigo-500/10 p-5 rounded-xl">

                {selectedAdmission.createdStudent ? (
                  <div className="flex flex-col items-center justify-center py-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    </div>
                    <h4 className="text-base font-medium text-emerald-400 mb-1">Student Account Active</h4>
                    <p className="text-sm text-zinc-400">An active student profile has already been generated for this approved application.</p>
                  </div>
                ) : (
                  <>
                    <h4 className="text-sm font-medium text-indigo-300 mb-4 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4" /> Official Decision
                    </h4>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Application Status</label>
                        <select aria-label="Application Status"
                          value={reviewData.status}
                          onChange={(e) => setReviewData({...reviewData, status: e.target.value})}
                          className="w-full px-3 py-2.5 bg-[#09090b] border border-white/[0.1] rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all appearance-none cursor-pointer"
                        >
                          <option value="pending">⏳ Pending</option>
                          <option value="under_review">🔍 Under Review</option>
                          <option value="waitlisted">📋 Waitlisted</option>
                          <option value="approved">✅ Approved</option>
                          <option value="rejected">❌ Rejected</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-400 mb-1.5">Internal Admin Notes</label>
                        <textarea aria-label="Internal Admin Notes"
                          value={reviewData.reviewNotes}
                          onChange={(e) => setReviewData({...reviewData, reviewNotes: e.target.value})}
                          className="w-full px-3 py-2 bg-[#09090b] border border-white/[0.1] rounded-lg text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 transition-all resize-none"
                          rows={2}
                          placeholder="Add private notes regarding this decision..."
                        />
                      </div>

                      {reviewData.status === 'rejected' && (
                        <div className="animate-fade-in-up" style={{animationDuration: '0.2s'}}>
                          <label className="block text-xs font-medium text-red-400 mb-1.5">Reason for Rejection (Sent to Parent)</label>
                          <textarea aria-label="Reason for Rejection (Sent to Parent)"
                            value={reviewData.rejectionReason}
                            onChange={(e) => setReviewData({...reviewData, rejectionReason: e.target.value})}
                            className="w-full px-3 py-2 bg-red-500/5 border border-red-500/20 rounded-lg text-sm text-white placeholder-red-900/50 focus:outline-none focus:border-red-500/50 transition-all resize-none"
                            rows={2}
                            placeholder="Provide a clear reason for rejecting the application..."
                          />
                        </div>
                      )}

                      <div className="pt-2 flex flex-col sm:flex-row gap-3">
                        <button
                          onClick={handleReview}
                          className="flex-1 bg-white/10 hover:bg-white/15 text-white py-2.5 px-4 rounded-lg text-sm font-medium transition-colors border border-white/[0.05]"
                        >
                          Save Decision
                        </button>

                        {selectedAdmission.status === 'approved' && reviewData.status === 'approved' && (
                          <button
                            onClick={handleConvertToStudent}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
                          >
                            <UserPlus className="w-4 h-4" /> Convert to Student
                          </button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Admissions;
