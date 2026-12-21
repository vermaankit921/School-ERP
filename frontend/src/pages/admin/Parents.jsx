import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { decide } from '../../components/decision';
import { BarChart3 as UiBarChart3, Briefcase as UiBriefcase, CheckCircle as UiCheckCircle, Info as UiInfo, Lightbulb as UiLightbulb, Link2 as UiLink2, Mail as UiMail, Phone as UiPhone, Plus as UiPlus, Search as UiSearch, Trash2 as UiTrash2, Users as UiUsers, XCircle as UiXCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const Parents = () => {
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', phone: '',
    relation: 'father', occupation: '', annualIncome: 0,
    emergencyContact: '', childrenIds: [],
  });

  useEffect(() => {
    fetchParents();
    fetchStudents();
  }, []);

  const fetchParents = async () => {
    try {
      const res = await API.get('/parents');
      setParents(res.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch parents');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const res = await API.get('/students');
      setStudents(res.data.data || []);
    } catch (e) {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/parents', formData);
      toast.success('Parent added successfully!');
      setShowModal(false);
      fetchParents();
      setFormData({
        name: '', email: '', password: '', phone: '',
        relation: 'father', occupation: '', annualIncome: 0,
        emergencyContact: '', childrenIds: [],
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add parent');
    }
  };

  const handleDelete = async (id) => {
    if (!await decide('Delete this parent? This cannot be undone!', 'Delete parent', 'danger')) return;
    try {
      await API.delete(`/parents/${id}`);
      toast.success('Parent deleted');
      fetchParents();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const toggleChild = (childId) => {
    setFormData(prev => ({
      ...prev,
      childrenIds: prev.childrenIds.includes(childId)
        ? prev.childrenIds.filter(id => id !== childId)
        : [...prev.childrenIds, childId],
    }));
  };

  const openLinkModal = (parent) => {
    setSelectedParent(parent);
    setShowLinkModal(true);
  };

  const filtered = parents.filter(p =>
    p.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Layout>
      <Navbar title="Parents" subtitle={`Total: ${parents.length} parents`} />

      <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-4 rounded">
        <p className="text-sm text-blue-700">
          <UiInfo className="erp-icon" aria-hidden="true"/> <strong>Note:</strong> Only admins can create parent accounts and link/unlink children.
        </p>
      </div>

      <div className="card mb-4">
        <div className="flex justify-between gap-4 flex-wrap">
          <input type="text" placeholder="Search parents..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-field max-w-md" />
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <UiPlus className="erp-icon" aria-hidden="true"/> Add New Parent
          </button>
        </div>
      </div>

      {loading ? (
        <PendingRows/>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiUsers className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No parents found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(parent => (
            <div key={parent._id} className="card hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center text-white text-xl font-bold">
                  {parent.user?.name?.charAt(0)}
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800">{parent.user?.name}</h3>
                  <p className="text-xs text-gray-500 capitalize">{parent.relation}</p>
                </div>
              </div>

              <div className="space-y-2 text-sm mb-4">
                <p><UiMail className="erp-icon" aria-hidden="true"/> {parent.user?.email}</p>
                <p><UiPhone className="erp-icon" aria-hidden="true"/> {parent.user?.phone || 'N/A'}</p>
                <p><UiBriefcase className="erp-icon" aria-hidden="true"/> {parent.occupation || 'N/A'}</p>
              </div>

              <div className="bg-orange-50 p-3 rounded-lg mb-3">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs font-semibold text-orange-800">
                    <UiUsers className="erp-icon" aria-hidden="true"/> Children ({parent.children?.length || 0})
                  </p>
                </div>
                {parent.children?.length > 0 ? (
                  <div className="space-y-1 max-h-24 overflow-y-auto">
                    {parent.children.map(c => (
                      <div key={c._id} className="text-xs bg-white p-2 rounded flex justify-between items-center">
                        <span>{c.user?.name || 'Unknown'}</span>
                        <span className="text-gray-500">{formatClass(c.class?.name)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-orange-600">No children linked</p>
                )}
              </div>

              <div className="flex gap-2">
                <button onClick={() => openLinkModal(parent)} className="flex-1 btn-primary text-sm">
                  <UiLink2 className="erp-icon" aria-hidden="true"/> Manage Children
                </button>
                <button aria-label="Delete" onClick={() => handleDelete(parent._id)}
                  className="text-red-600 hover:bg-red-50 px-3 rounded-lg text-sm">
                  <UiTrash2 className="erp-icon" aria-hidden="true"/>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Parent Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold"><UiPlus className="erp-icon" aria-hidden="true"/> Add New Parent</h3>
              <button onClick={() => setShowModal(false)} className="text-2xl text-gray-500">×</button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name *</label>
                <input aria-label="Full Name" type="text" value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email *</label>
                <input aria-label="Email" type="email" value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password *</label>
                <input aria-label="Password" type="password" value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="input-field" required minLength={6} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Phone *</label>
                <input aria-label="Phone" type="text" value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Relation *</label>
                <select aria-label="Relation" value={formData.relation}
                  onChange={(e) => setFormData({...formData, relation: e.target.value})}
                  className="input-field" required>
                  <option value="father">Father</option>
                  <option value="mother">Mother</option>
                  <option value="guardian">Guardian</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Occupation</label>
                <input aria-label="Occupation" type="text" value={formData.occupation}
                  onChange={(e) => setFormData({...formData, occupation: e.target.value})}
                  className="input-field" />
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-500 bg-blue-50 p-2 rounded">
                  <UiLightbulb className="erp-icon" aria-hidden="true"/> You can link children after creating the parent account, using the search feature.
                </p>
              </div>
              <div className="col-span-2 flex justify-end gap-2 pt-4 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create Parent</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Link/Manage Children Modal */}
      {showLinkModal && selectedParent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <ManageChildrenModal
            parent={selectedParent}
            students={students}
            onClose={() => setShowLinkModal(false)}
            onUpdate={async () => {
              fetchParents();
              const res = await API.get(`/parents/${selectedParent._id}`);
              setSelectedParent(res.data.data);
            }}
          />
        </div>
      )}
    </Layout>
  );
};

// ============================================
// ManageChildrenModal Component (with Search)
// ============================================
const ManageChildrenModal = ({ parent, students, onClose, onUpdate }) => {
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [filterSection, setFilterSection] = useState('');
  const [filterGender, setFilterGender] = useState('');
  const [linkingId, setLinkingId] = useState(null);

  const uniqueClasses = [...new Set(
    students
      .filter(s => s.class)
      .map(s => JSON.stringify({ id: s.class._id, name: s.class.name, section: s.class.section }))
  )].map(s => JSON.parse(s));

  const uniqueSections = [...new Set(students.map(s => s.section).filter(Boolean))];

  const handleLinkChild = async (studentId) => {
    setLinkingId(studentId);
    try {
      await API.post(`/parents/${parent._id}/link-child`, { childId: studentId });
      toast.success('✅ Child linked successfully!');
      await onUpdate();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to link');
    } finally {
      setLinkingId(null);
    }
  };

  const handleUnlinkChild = async (childId) => {
    if (!await decide('Unlink this child from parent?', 'Unlink child', 'danger')) return;
    try {
      await API.post(`/parents/${parent._id}/unlink-child`, { childId });
      toast.success('Child unlinked');
      await onUpdate();
    } catch (error) {
      toast.error('Failed to unlink');
    }
  };

  const linkedIds = parent.children?.map(c => c._id) || [];
  let availableStudents = students.filter(s => !linkedIds.includes(s._id));

  if (search) {
    const searchLower = search.toLowerCase();
    availableStudents = availableStudents.filter(s =>
      s.user?.name?.toLowerCase().includes(searchLower) ||
      s.enrollmentNumber?.toLowerCase().includes(searchLower) ||
      s.user?.email?.toLowerCase().includes(searchLower) ||
      String(s.rollNumber).includes(searchLower)
    );
  }

  if (filterClass) availableStudents = availableStudents.filter(s => s.class?._id === filterClass);
  if (filterSection) availableStudents = availableStudents.filter(s => s.section === filterSection);
  if (filterGender) availableStudents = availableStudents.filter(s => s.gender === filterGender);

  const clearFilters = () => {
    setSearch('');
    setFilterClass('');
    setFilterSection('');
    setFilterGender('');
  };

  const hasActiveFilters = search || filterClass || filterSection || filterGender;

  return (
    <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 pb-3 border-b">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2">
            <span><UiLink2 className="erp-icon" aria-hidden="true"/></span> Manage Children
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            For: <strong>{parent.user?.name}</strong> ({parent.relation})
          </p>
        </div>
        <button onClick={onClose} className="text-2xl text-gray-500 hover:text-gray-700">×</button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Currently Linked */}
        <div className="mb-6">
          <h4 className="font-semibold mb-3 text-sm flex items-center gap-2">
            <span className="text-green-600"><UiUsers className="erp-icon" aria-hidden="true"/></span>
            Currently Linked ({parent.children?.length || 0})
          </h4>
          {parent.children?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {parent.children.map(child => (
                <div key={child._id} className="flex justify-between items-center p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-green-200 flex items-center justify-center text-green-700 font-bold flex-shrink-0">
                      {child.user?.name?.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{child.user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {formatClass(child.class?.name, child.section)} • Roll #{child.rollNumber}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => handleUnlinkChild(child._id)}
                    className="text-red-600 hover:bg-red-100 px-2 py-1 rounded text-xs whitespace-nowrap ml-2">
                    <UiXCircle className="erp-icon" aria-hidden="true"/> Unlink
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 bg-gray-50 rounded-lg">
              <p className="text-gray-500 text-sm">No children linked yet</p>
            </div>
          )}
        </div>

        {/* Search & Filters */}
        <div className="border-t pt-4 mb-4">
          <h4 className="font-semibold mb-3 text-sm flex items-center gap-2">
            <span className="text-blue-600"><UiSearch className="erp-icon" aria-hidden="true"/></span>
            Search & Link Students
          </h4>

          <div className="mb-3">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><UiSearch className="erp-icon" aria-hidden="true"/></span>
              <input type="text"
                placeholder="Search by name, enrollment, email, or roll..."
                value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              {search && (
                <button onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2">
            <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">📚 All Classes</option>
              {uniqueClasses.map(c => (
                <option key={c.id} value={c.id}>{formatClass(c.name, c.section)}</option>
              ))}
            </select>

            <select value={filterSection} onChange={(e) => setFilterSection(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">🏫 All Sections</option>
              {uniqueSections.map(s => <option key={s} value={s}>Section {s}</option>)}
            </select>

            <select value={filterGender} onChange={(e) => setFilterGender(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">👥 All Genders</option>
              <option value="male">♂ Male</option>
              <option value="female">♀ Female</option>
              <option value="other">⚧ Other</option>
            </select>

            <button onClick={clearFilters} disabled={!hasActiveFilters}
              className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 disabled:opacity-50">
              <UiTrash2 className="erp-icon" aria-hidden="true"/> Clear Filters
            </button>
          </div>

          <div className="flex justify-between items-center text-xs text-gray-500 px-1">
            <span>
              <UiBarChart3 className="erp-icon" aria-hidden="true"/> Showing <strong>{availableStudents.length}</strong> of <strong>{students.length - linkedIds.length}</strong> available
            </span>
            {hasActiveFilters && (
              <span className="text-blue-600">
                ✓ {[search, filterClass, filterSection, filterGender].filter(Boolean).length} filter(s) active
              </span>
            )}
          </div>
        </div>

        {/* Student Cards */}
        {availableStudents.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            {students.length - linkedIds.length === 0 ? (
              <>
                <EmptyArt><UiCheckCircle className="erp-icon" aria-hidden="true"/></EmptyArt>
                <p className="text-gray-700 font-medium">All students are linked!</p>
              </>
            ) : (
              <>
                <EmptyArt><UiSearch className="erp-icon" aria-hidden="true"/></EmptyArt>
                <p className="text-gray-700 font-medium">No students match your filters</p>
                <button onClick={clearFilters} className="mt-3 text-blue-600 hover:underline text-sm">
                  Clear all filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto pr-2">
            {availableStudents.map(student => (
              <div key={student._id}
                className="flex justify-between items-center p-3 border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md transition-all bg-white">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {student.user?.name?.charAt(0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">{student.user?.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500 truncate">{student.enrollmentNumber}</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-500">Roll #{student.rollNumber}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                        {formatClass(student.class?.name, student.section)}
                      </span>
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full capitalize">
                        {student.gender}
                      </span>
                    </div>
                  </div>
                </div>
                <button onClick={() => handleLinkChild(student._id)}
                  disabled={linkingId === student._id}
                  className="ml-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium rounded-lg disabled:opacity-50 flex-shrink-0">
                  {linkingId === student._id ? '⏳' : '🔗 Link'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-4 mt-4 border-t">
        <p className="text-xs text-gray-500">
          <UiLightbulb className="erp-icon" aria-hidden="true"/> Tip: Use filters to find students quickly
        </p>
        <button onClick={onClose} className="btn-primary">
          ✓ Done
        </button>
      </div>
    </div>
  );
};

export default Parents;