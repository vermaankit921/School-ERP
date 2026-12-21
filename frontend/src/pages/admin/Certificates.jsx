import { formatClass } from '../../utils/classLabel';
import EmptyArt from '../../components/EmptyArt';
import PendingRows from '../../components/PendingRows';
import { ClipboardList as UiClipboardList, FileBadge as UiFileBadge, FileText as UiFileText, GraduationCap as UiGraduationCap, IndianRupee as UiIndianRupee, RefreshCw as UiRefreshCw, Star as UiStar } from 'lucide-react';
import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Navbar from '../../components/Navbar';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import {
  generateBonafideCertificate,
  generateCharacterCertificate,
  generateTransferCertificate,
  generateMigrationCertificate,
  generateFeeCertificate,
} from '../../utils/certificateGenerator';

const Certificates = () => {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [certType, setCertType] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (search) {
      setFilteredStudents(students.filter(s =>
        s.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
        s.enrollmentNumber?.toLowerCase().includes(search.toLowerCase())
      ));
    } else {
      setFilteredStudents(students);
    }
  }, [search, students]);

  const fetchStudents = async () => {
    try {
      const res = await API.get('/students');
      setStudents(res.data.data || []);
    } catch (e) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const certificates = [
    { 
      id: 'bonafide', 
      label: 'Bonafide Certificate', 
      icon: <UiClipboardList className="erp-icon" aria-hidden="true"/>,
      color: 'bg-blue-500',
      description: 'Confirms student is studying in school',
      fields: ['purpose'],
    },
    { 
      id: 'character', 
      label: 'Character Certificate', 
      icon: <UiStar className="erp-icon" aria-hidden="true"/>,
      color: 'bg-purple-500',
      description: 'Certifies good moral character',
      fields: ['fromDate', 'toDate', 'conduct'],
    },
    { 
      id: 'transfer', 
      label: 'Transfer Certificate (TC)', 
      icon: <UiRefreshCw className="erp-icon" aria-hidden="true"/>,
      color: 'bg-orange-500',
      description: 'For transferring to another school',
      fields: ['reason', 'leavingDate', 'conduct', 'promoted'],
    },
    { 
      id: 'migration', 
      label: 'Migration Certificate', 
      icon: <UiGraduationCap className="erp-icon" aria-hidden="true"/>,
      color: 'bg-green-500',
      description: 'For migration to higher education',
      fields: ['academicYear'],
    },
    { 
      id: 'fee', 
      label: 'Fee Payment Certificate', 
      icon: <UiIndianRupee className="erp-icon" aria-hidden="true"/>,
      color: 'bg-yellow-500',
      description: 'Lists all paid fees',
      fields: [],
    },
  ];

  const openCertModal = (student, type) => {
    setSelectedStudent(student);
    setCertType(type);
    setAdditionalInfo({});
    setShowModal(true);
  };

  const generateCertificate = async () => {
    if (!selectedStudent) return;

    const studentData = {
      name: selectedStudent.user?.name,
      fatherName: selectedStudent.parent?.fatherName,
      motherName: selectedStudent.parent?.motherName,
      enrollmentNumber: selectedStudent.enrollmentNumber,
      rollNumber: selectedStudent.rollNumber,
      class: selectedStudent.class?.name,
      section: selectedStudent.section,
      dateOfBirth: selectedStudent.dateOfBirth,
      admissionDate: selectedStudent.admissionDate,
      nationality: 'Indian',
      religion: 'N/A',
      category: 'General',
    };

    try {
      if (certType === 'bonafide') {
        generateBonafideCertificate(studentData, additionalInfo);
      } else if (certType === 'character') {
        generateCharacterCertificate(studentData, additionalInfo);
      } else if (certType === 'transfer') {
        generateTransferCertificate(studentData, additionalInfo);
      } else if (certType === 'migration') {
        generateMigrationCertificate(studentData, additionalInfo);
      } else if (certType === 'fee') {
        const feesRes = await API.get(`/fees/student/${selectedStudent._id}`);
        generateFeeCertificate(studentData, feesRes.data.data || []);
      }
      
      toast.success('Certificate generated!');
      setShowModal(false);
    } catch (error) {
      toast.error('Failed to generate certificate');
      console.error(error);
    }
  };

  const currentCert = certificates.find(c => c.id === certType);

  return (
    <Layout>
      <Navbar title="Certificates" subtitle="Generate official certificates for students" />

      {/* Certificate Types */}
      <div className="card mb-6">
        <h3 className="font-semibold mb-4"><UiFileBadge className="erp-icon" aria-hidden="true"/> Available Certificates</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {certificates.map(cert => (
            <div key={cert.id} className="border-2 border-gray-200 dark:border-slate-700 rounded-lg p-4 hover:border-blue-400 transition-colors text-center">
              <div className={`w-12 h-12 rounded-lg ${cert.color} flex items-center justify-center text-2xl mx-auto mb-2`}>
                {cert.icon}
              </div>
              <p className="font-semibold text-sm">{cert.label}</p>
              <p className="text-xs text-gray-500 mt-1">{cert.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="card mb-4">
        <input type="text" placeholder="Search student by name or enrollment..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="input-field" />
      </div>

      {/* Students List */}
      {loading ? <PendingRows/> :
       filteredStudents.length === 0 ? (
        <div className="card text-center py-16">
          <EmptyArt><UiGraduationCap className="erp-icon" aria-hidden="true"/></EmptyArt>
          <p className="text-gray-500">No students found</p>
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table data-records="" className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Roll</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Class</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase">Certificates</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                {filteredStudents.map(student => (
                  <tr key={student._id} className="hover:bg-gray-50 dark:hover:bg-slate-700">
                    <td data-label="Roll" className="px-4 py-3 font-mono text-sm">{student.rollNumber}</td>
                    <td data-label="Student" className="px-4 py-3">
                      <p className="font-medium">{student.user?.name}</p>
                      <p className="text-xs text-gray-500">{student.enrollmentNumber}</p>
                    </td>
                    <td data-label="Class" className="px-4 py-3">
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                        {formatClass(student.class?.name, student.section)}
                      </span>
                    </td>
                    <td data-label="Certificates" className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {certificates.map(cert => (
                          <button key={cert.id}
                            onClick={() => openCertModal(student, cert.id)}
                            className={`${cert.color} text-white text-xs px-2 py-1 rounded hover:opacity-90`}
                            title={cert.label}>
                            {cert.icon}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && currentCert && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md">
            <div className="flex justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold">{currentCert.icon} {currentCert.label}</h3>
                <p className="text-sm text-gray-500">For: {selectedStudent.user?.name}</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-2xl">×</button>
            </div>

            {currentCert.fields.length === 0 ? (
              <p className="text-sm text-gray-500 mb-4">No additional information required.</p>
            ) : (
              <div className="space-y-3 mb-4">
                {currentCert.fields.includes('purpose') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Purpose</label>
                    <input aria-label="Purpose" type="text" value={additionalInfo.purpose || ''}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, purpose: e.target.value})}
                      className="input-field" placeholder="e.g., scholarship, passport" />
                  </div>
                )}
                
                {currentCert.fields.includes('fromDate') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">From Date</label>
                    <input aria-label="From Date" type="date" value={additionalInfo.fromDate || ''}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, fromDate: e.target.value})}
                      className="input-field" />
                  </div>
                )}
                
                {currentCert.fields.includes('toDate') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">To Date</label>
                    <input aria-label="To Date" type="date" value={additionalInfo.toDate || ''}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, toDate: e.target.value})}
                      className="input-field" />
                  </div>
                )}
                
                {currentCert.fields.includes('conduct') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Conduct</label>
                    <select aria-label="Conduct" value={additionalInfo.conduct || 'EXCELLENT'}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, conduct: e.target.value})}
                      className="input-field">
                      <option value="EXCELLENT">Excellent</option>
                      <option value="VERY GOOD">Very Good</option>
                      <option value="GOOD">Good</option>
                      <option value="SATISFACTORY">Satisfactory</option>
                    </select>
                  </div>
                )}

                {currentCert.fields.includes('reason') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Reason for Leaving</label>
                    <input aria-label="Reason for Leaving" type="text" value={additionalInfo.reason || ''}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, reason: e.target.value})}
                      className="input-field" placeholder="Parents' request" />
                  </div>
                )}

                {currentCert.fields.includes('leavingDate') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Date of Leaving</label>
                    <input aria-label="Date of Leaving" type="date" value={additionalInfo.leavingDate || ''}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, leavingDate: e.target.value})}
                      className="input-field" />
                  </div>
                )}

                {currentCert.fields.includes('promoted') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Promoted</label>
                    <select aria-label="Promoted" value={additionalInfo.promoted || 'YES'}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, promoted: e.target.value})}
                      className="input-field">
                      <option value="YES">Yes</option>
                      <option value="NO">No</option>
                    </select>
                  </div>
                )}

                {currentCert.fields.includes('academicYear') && (
                  <div>
                    <label className="block text-sm font-medium mb-1">Academic Year</label>
                    <input aria-label="Academic Year" type="text" value={additionalInfo.academicYear || ''}
                      onChange={(e) => setAdditionalInfo({...additionalInfo, academicYear: e.target.value})}
                      className="input-field" placeholder="YYYY-YYYY" />
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={generateCertificate} className="btn-primary">
                <UiFileText className="erp-icon" aria-hidden="true"/> Generate PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Certificates;
