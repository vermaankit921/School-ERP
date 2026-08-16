import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, X, GraduationCap, UserCog, School, FileText,
  DollarSign, ClipboardCheck, BookOpen, Users
} from 'lucide-react';

const QuickActions = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const adminActions = [
    { label: 'Add Student', icon: GraduationCap, color: 'bg-blue-500', link: '/admin/students' },
    { label: 'Add Teacher', icon: UserCog, color: 'bg-emerald-500', link: '/admin/teachers' },
    { label: 'Add Class', icon: School, color: 'bg-purple-500', link: '/admin/classes' },
    { label: 'Post Notice', icon: FileText, color: 'bg-red-500', link: '/admin/notices' },
  ];

  const teacherActions = [
    { label: 'Mark Attendance', icon: ClipboardCheck, color: 'bg-emerald-500', link: '/teacher/attendance' },
    { label: 'Upload Marks', icon: FileText, color: 'bg-blue-500', link: '/teacher/marks' },
    { label: 'Add Assignment', icon: BookOpen, color: 'bg-purple-500', link: '/teacher/assignments' },
  ];

  const studentActions = [
    { label: 'View Marks', icon: FileText, color: 'bg-blue-500', link: '/student/marks' },
    { label: 'My Attendance', icon: ClipboardCheck, color: 'bg-emerald-500', link: '/student/attendance' },
    { label: 'Pay Fees', icon: DollarSign, color: 'bg-orange-500', link: '/student/fees' },
  ];

  const parentActions = [
    { label: 'My Children', icon: Users, color: 'bg-orange-500', link: '/parent/children' },
    { label: 'Pay Fees', icon: DollarSign, color: 'bg-purple-500', link: '/parent/fees' },
  ];

  const getActions = () => {
    if (['admin', 'superadmin'].includes(user?.role)) return adminActions;
    if (user?.role === 'teacher') return teacherActions;
    if (user?.role === 'student') return studentActions;
    if (user?.role === 'parent') return parentActions;
    return [];
  };

  const actions = getActions();

  return (
    <div className="fixed bottom-6 right-6 z-30">
      {/* Action Buttons */}
      <div className={`flex flex-col gap-3 mb-3 transition-all duration-300 ${
        isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'
      }`}>
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <button
              key={i}
              onClick={() => { navigate(action.link); setIsOpen(false); }}
              className={`${action.color} text-white px-4 py-3 rounded-xl shadow-lg hover:scale-105 transition-all flex items-center gap-2.5 font-medium text-sm`}
              style={{ 
                animationDelay: `${i * 50}ms`,
                transitionDelay: isOpen ? `${i * 50}ms` : '0ms'
              }}
            >
              <Icon className="w-4 h-4" strokeWidth={2.5} />
              <span className="whitespace-nowrap">{action.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-primary-600 hover:bg-primary-700 text-white w-14 h-14 rounded-full shadow-xl hover:scale-110 transition-all flex items-center justify-center"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
      </button>
    </div>
  );
};

export default QuickActions;