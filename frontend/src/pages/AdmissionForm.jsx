import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';

const AdmissionForm = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [applicationNumber, setApplicationNumber] = useState('');
  
  const [formData, setFormData] = useState({
    // Student Info
    studentName: '', dateOfBirth: '', gender: 'male',
    bloodGroup: '', nationality: 'Indian', religion: '',
    category: 'General',
    
    // Previous Education
    previousSchool: '', previousClass: '', previousPercentage: '',
    
    // Apply For
    appliedClass: '', appliedSection: 'A',
    academicYear: '2024-2025',
    
    // Contact
    email: '', phone: '',
    address: { street: '', city: '', state: '', pincode: '' },
    
    // Father
    fatherName: '', fatherOccupation: '', fatherPhone: '', fatherEmail: '',
    
    // Mother
    motherName: '', motherOccupation: '', motherPhone: '', motherEmail: '',
    
    // Guardian
    guardianName: '', guardianRelation: '', guardianPhone: '',
  });

  const handleChange = (field, value, nested) => {
    if (nested) {
      setFormData(prev => ({
        ...prev,
        [nested]: { ...prev[nested], [field]: value },
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await API.post('/admissions/apply', formData);
      setApplicationNumber(res.data.data.applicationNumber);
      setStep(4); // Success step
      toast.success('Application submitted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-slate-900 dark:to-slate-800 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <Link to="/login" className="text-blue-600 hover:underline text-sm">← Back to Login</Link>
          <div className="mt-4">
            <span className="text-5xl">🎓</span>
            <h1 className="text-3xl font-bold mt-2 dark:text-white">Admission Application</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Fill in your details to apply for admission</p>
          </div>
        </div>

        {/* Progress Steps */}
        {step < 4 && (
          <div className="card mb-6">
            <div className="flex justify-between items-center">
              {[1, 2, 3].map(s => (
                <div key={s} className="flex-1 text-center">
                  <div className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center font-bold ${
                    step >= s ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {step > s ? '✓' : s}
                  </div>
                  <p className="text-xs">
                    {s === 1 ? 'Student Info' : s === 2 ? 'Parents & Contact' : 'Review & Submit'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* STEP 1: Student Info */}
          {step === 1 && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">📋 Student Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Student Full Name *</label>
                  <input type="text" value={formData.studentName} required
                    onChange={(e) => handleChange('studentName', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Date of Birth *</label>
                  <input type="date" value={formData.dateOfBirth} required
                    onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Gender *</label>
                  <select value={formData.gender} required
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="input-field">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Blood Group</label>
                  <select value={formData.bloodGroup}
                    onChange={(e) => handleChange('bloodGroup', e.target.value)}
                    className="input-field">
                    <option value="">Select</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Nationality</label>
                  <input type="text" value={formData.nationality}
                    onChange={(e) => handleChange('nationality', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Religion</label>
                  <input type="text" value={formData.religion}
                    onChange={(e) => handleChange('religion', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={formData.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                    className="input-field">
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Apply for Class *</label>
                  <input type="text" value={formData.appliedClass} required
                    placeholder="e.g., 10, 11"
                    onChange={(e) => handleChange('appliedClass', e.target.value)}
                    className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Section Preference</label>
                  <input type="text" value={formData.appliedSection}
                    onChange={(e) => handleChange('appliedSection', e.target.value)}
                    className="input-field" />
                </div>
              </div>

              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold mb-3">📚 Previous Education</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Previous School</label>
                    <input type="text" value={formData.previousSchool}
                      onChange={(e) => handleChange('previousSchool', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Previous Class</label>
                    <input type="text" value={formData.previousClass}
                      onChange={(e) => handleChange('previousClass', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Percentage (%)</label>
                    <input type="number" value={formData.previousPercentage}
                      onChange={(e) => handleChange('previousPercentage', e.target.value)}
                      className="input-field" min="0" max="100" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <button type="button" onClick={nextStep} className="btn-primary">
                  Next: Parent Info →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Parents & Contact */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="card">
                <h2 className="text-xl font-bold mb-4">📞 Contact Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Email *</label>
                    <input type="email" value={formData.email} required
                      onChange={(e) => handleChange('email', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone *</label>
                    <input type="text" value={formData.phone} required
                      onChange={(e) => handleChange('phone', e.target.value)}
                      className="input-field" />
                  </div>
                </div>

                <h3 className="font-semibold mt-4 mb-2">🏠 Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Street</label>
                    <input type="text" value={formData.address.street}
                      onChange={(e) => handleChange('street', e.target.value, 'address')}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">City</label>
                    <input type="text" value={formData.address.city}
                      onChange={(e) => handleChange('city', e.target.value, 'address')}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">State</label>
                    <input type="text" value={formData.address.state}
                      onChange={(e) => handleChange('state', e.target.value, 'address')}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">PIN Code</label>
                    <input type="text" value={formData.address.pincode}
                      onChange={(e) => handleChange('pincode', e.target.value, 'address')}
                      className="input-field" />
                  </div>
                </div>
              </div>

              <div className="card">
                <h2 className="text-xl font-bold mb-4">👨 Father's Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Father's Name *</label>
                    <input type="text" value={formData.fatherName} required
                      onChange={(e) => handleChange('fatherName', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Occupation</label>
                    <input type="text" value={formData.fatherOccupation}
                      onChange={(e) => handleChange('fatherOccupation', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input type="text" value={formData.fatherPhone}
                      onChange={(e) => handleChange('fatherPhone', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input type="email" value={formData.fatherEmail}
                      onChange={(e) => handleChange('fatherEmail', e.target.value)}
                      className="input-field" />
                  </div>
                </div>
              </div>

              <div className="card">
                <h2 className="text-xl font-bold mb-4">👩 Mother's Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Mother's Name *</label>
                    <input type="text" value={formData.motherName} required
                      onChange={(e) => handleChange('motherName', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Occupation</label>
                    <input type="text" value={formData.motherOccupation}
                      onChange={(e) => handleChange('motherOccupation', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Phone</label>
                    <input type="text" value={formData.motherPhone}
                      onChange={(e) => handleChange('motherPhone', e.target.value)}
                      className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <input type="email" value={formData.motherEmail}
                      onChange={(e) => handleChange('motherEmail', e.target.value)}
                      className="input-field" />
                  </div>
                </div>
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={prevStep} className="btn-secondary">
                  ← Previous
                </button>
                <button type="button" onClick={nextStep} className="btn-primary">
                  Next: Review →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Review */}
          {step === 3 && (
            <div className="card">
              <h2 className="text-xl font-bold mb-4">✅ Review Your Application</h2>
              
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">📋 Student Info</h3>
                  <p className="text-sm"><strong>Name:</strong> {formData.studentName}</p>
                  <p className="text-sm"><strong>DOB:</strong> {formData.dateOfBirth}</p>
                  <p className="text-sm"><strong>Gender:</strong> {formData.gender}</p>
                  <p className="text-sm"><strong>Apply for:</strong> Class {formData.appliedClass} - {formData.appliedSection}</p>
                </div>

                <div className="bg-green-50 dark:bg-green-900 dark:bg-opacity-20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">📞 Contact</h3>
                  <p className="text-sm"><strong>Email:</strong> {formData.email}</p>
                  <p className="text-sm"><strong>Phone:</strong> {formData.phone}</p>
                </div>

                <div className="bg-orange-50 dark:bg-orange-900 dark:bg-opacity-20 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">👨‍👩‍👧 Parents</h3>
                  <p className="text-sm"><strong>Father:</strong> {formData.fatherName} ({formData.fatherOccupation})</p>
                  <p className="text-sm"><strong>Mother:</strong> {formData.motherName} ({formData.motherOccupation})</p>
                </div>
              </div>

              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 mt-4 rounded">
                <p className="text-sm text-yellow-800">
                  ⚠️ <strong>Note:</strong> Once submitted, you cannot edit this application. Please review carefully.
                </p>
              </div>

              <div className="flex justify-between mt-6">
                <button type="button" onClick={prevStep} className="btn-secondary">
                  ← Edit Application
                </button>
                <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
                  {loading ? '⏳ Submitting...' : '✅ Submit Application'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Success */}
          {step === 4 && (
            <div className="card text-center py-12">
              <div className="text-7xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Application Submitted!</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">Your admission application has been received.</p>
              
              <div className="bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20 p-6 rounded-lg max-w-md mx-auto mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Your Application Number:</p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{applicationNumber}</p>
                <p className="text-xs text-gray-500 mt-2">Save this for future reference</p>
              </div>

              <div className="space-y-2 mb-6 text-sm text-gray-600 dark:text-gray-400">
                <p>✅ A confirmation email has been sent to <strong>{formData.email}</strong></p>
                <p>✅ Our admission team will review your application</p>
                <p>✅ You will be notified within 3-5 business days</p>
              </div>

              <div className="flex gap-3 justify-center">
                <Link to="/check-admission-status" className="btn-secondary">
                  📋 Check Status
                </Link>
                <Link to="/login" className="btn-primary">
                  🔐 Go to Login
                </Link>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default AdmissionForm;