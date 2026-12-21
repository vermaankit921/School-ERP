import { Camera, Lock, Save, ClipboardList, Phone } from 'lucide-react';
import { useState, useRef } from 'react';
import Layout from '../components/Layout';
import Navbar from '../components/Navbar';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, profile, login } = useAuth();
  const adminView = ['admin','superadmin'].includes(user?.role);
  const [activeTab, setActiveTab] = useState('profile');
  const [uploading, setUploading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const fileInputRef = useRef(null);

  const BACKEND_URL = 'http://localhost:5000';

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      return toast.error('Photo must be less than 2MB');
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('photo', file);

    try {
      const res = await API.post('/auth/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      // Update user in context
      const updatedUser = { ...user, profileImage: res.data.profileImage };
      const token = sessionStorage.getItem('token');
      login(updatedUser, token, profile);
      
      toast.success('📸 Profile photo updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put('/auth/update-profile', profileData);
      const token = sessionStorage.getItem('token');
      login(res.data.user, token, profile);
      toast.success('Profile updated!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (passwordData.newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }

    try {
      await API.put('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password changed!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    }
  };

  const roleColors = {
    admin: 'from-purple-500 to-purple-700',
    superadmin: 'from-purple-500 to-purple-700',
    teacher: 'from-blue-500 to-blue-700',
    student: 'from-green-500 to-green-700',
    parent: 'from-orange-500 to-orange-700',
  };

  return (
    <Layout>
      <Navbar title="My Profile" subtitle="Manage your account settings" />

      {/* Profile Header with Photo */}
      <div className={`card mb-6 bg-gradient-to-br ${roleColors[user?.role]} text-white`}>
        <div className="flex items-center gap-6 flex-wrap">
          {/* Photo with Upload */}
          <div className="relative group">
            {user?.profileImage ? (
  <img 
    src={user.profileImage.includes('cloudinary') ? user.profileImage : `${BACKEND_URL}${user.profileImage}`}
    alt={user.name}
    className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-xl"
    onError={(e) => {
      e.target.style.display = 'none';
      e.target.nextSibling.style.display = 'flex';
    }}
  />
) : null}
            <div className={`w-32 h-32 rounded-full bg-white bg-opacity-30 flex items-center justify-center text-5xl font-bold border-4 border-white shadow-xl ${user?.profileImage ? 'hidden' : 'flex'}`}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            
            {/* Upload Button */}
            <button 
              aria-label="Upload profile photo" onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 w-10 h-10 bg-white text-gray-800 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              title="Change photo">
              {uploading ? '…' : adminView ? <Camera size={16}/> : '📷'}
            </button>
            <input 
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </div>

          <div className="flex-1">
            <h2 className="text-3xl font-bold">{user?.name}</h2>
            <p className="opacity-90 mt-1">{user?.email}</p>
            <div className="flex gap-2 mt-3 flex-wrap">
              <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm capitalize">
                {user?.role}
              </span>
              {user?.phone && (
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">
                  {adminView ? <Phone className="erp-icon"/> : '📞'} {user.phone}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card mb-4 p-2">
        <div className="flex gap-2">
          {[
            { id: 'profile', label: '👤 Edit Profile' },
            { id: 'password', label: '🔒 Change Password' },
            { id: 'details', label: '📋 Account Details' },
          ].map(tab => (
            <button key={tab.id} aria-pressed={activeTab === tab.id} onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm ${
                activeTab === tab.id ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700'
              }`}>
              {adminView ? {profile:'Edit profile',password:'Password',details:'Details'}[tab.id] : tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Edit Profile Tab */}
      {activeTab === 'profile' && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Edit Profile Information</h3>
          <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-2xl">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input type="text" value={profileData.name}
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email (cannot change)</label>
              <input type="email" value={user?.email} className="input-field" disabled />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input type="text" value={profileData.phone}
                onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                className="input-field" placeholder="Phone number" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Address</label>
              <textarea value={profileData.address}
                onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                className="input-field" rows={3} placeholder="Your address..." />
            </div>
            <button type="submit" className="btn-primary">{adminView ? <Save className="erp-icon"/> : '💾'} Save Changes</button>
          </form>
        </div>
      )}

      {/* Password Tab */}
      {activeTab === 'password' && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">{adminView ? <Lock className="erp-icon"/> : '🔒'} Change Password</h3>
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium mb-1">Current Password *</label>
              <input type="password" value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">New Password *</label>
              <input type="password" value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                className="input-field" minLength={6} required />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Confirm New Password *</label>
              <input type="password" value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                className="input-field" required />
            </div>
            <button type="submit" className="btn-primary">{adminView ? <Lock className="erp-icon"/> : '🔐'} Change Password</button>
          </form>
        </div>
      )}

      {/* Account Details Tab */}
      {activeTab === 'details' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="font-semibold mb-4">{adminView ? <ClipboardList className="erp-icon"/> : '📋'} Account Information</h3>
            <div className="space-y-3 text-sm">
              <InfoRow label="Name" value={user?.name} />
              <InfoRow label="Email" value={user?.email} />
              <InfoRow label="Phone" value={user?.phone || 'Not set'} />
              <InfoRow label="Role" value={user?.role} capitalize />
              <InfoRow label="Status" value={adminView ? 'Active' : '✅ Active'} />
            </div>
          </div>

          {/* Student-specific */}
          {user?.role === 'student' && profile && (
            <div className="card">
              <h3 className="font-semibold mb-4">🎓 Academic Info</h3>
              <div className="space-y-3 text-sm">
                <InfoRow label="Enrollment" value={profile.enrollmentNumber} />
                <InfoRow label="Class" value={profile.class?.name || 'N/A'} />
                <InfoRow label="Section" value={profile.section} />
                <InfoRow label="Roll Number" value={profile.rollNumber} />
                <InfoRow label="Gender" value={profile.gender} capitalize />
              </div>
            </div>
          )}

          {/* Teacher-specific */}
          {user?.role === 'teacher' && profile && (
            <div className="card">
              <h3 className="font-semibold mb-4">👨‍🏫 Teaching Info</h3>
              <div className="space-y-3 text-sm">
                <InfoRow label="Employee ID" value={profile.employeeId} />
                <InfoRow label="Qualification" value={profile.qualification} />
                <InfoRow label="Subjects" value={profile.subjects?.join(', ')} />
                <InfoRow label="Experience" value={`${profile.experience} years`} />
              </div>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

const InfoRow = ({ label, value, capitalize }) => (
  <div className="flex justify-between border-b border-gray-100 dark:border-slate-700 pb-2">
    <span className="text-gray-600 dark:text-gray-400">{label}:</span>
    <span className={`font-medium ${capitalize ? 'capitalize' : ''}`}>{value}</span>
  </div>
);

export default Profile;