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
    { label: 'Add Student', icon: GraduationCap, link: '/admin/students' },
    { label: 'Add Teacher', icon: UserCog, link: '/admin/teachers' },
    { label: 'Add Class', icon: School, link: '/admin/classes' },
    { label: 'Post Notice', icon: FileText, link: '/admin/notices' },
  ];

  const teacherActions = [
    { label: 'Mark Attendance', icon: ClipboardCheck, link: '/teacher/attendance' },
    { label: 'Upload Marks', icon: FileText, link: '/teacher/marks' },
    { label: 'Add Assignment', icon: BookOpen, link: '/teacher/assignments' },
  ];

  const studentActions = [
    { label: 'View Marks', icon: FileText, link: '/student/marks' },
    { label: 'My Attendance', icon: ClipboardCheck, link: '/student/attendance' },
    { label: 'Pay Fees', icon: DollarSign, link: '/student/fees' },
  ];

  const parentActions = [
    { label: 'My Children', icon: Users, link: '/parent/children' },
    { label: 'Pay Fees', icon: DollarSign, link: '/parent/fees' },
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
    <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-3">
      <div className={`flex flex-col items-end gap-2 transition-all duration-200 ${
        isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
      }`}>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              onClick={() => { navigate(action.link); setIsOpen(false); }}
              className="flex items-center gap-2.5 pl-3.5 pr-4 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-zinc-200 text-sm font-medium shadow-xl hover:bg-zinc-800 hover:text-white transition-colors"
            >
              <Icon className="w-4 h-4 text-zinc-400" />
              <span className="whitespace-nowrap">{action.label}</span>
            </button>
          );
        })}
      </div>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-white text-zinc-900 shadow-xl hover:bg-zinc-100 transition-colors flex items-center justify-center"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
      </button>
    </div>
  );
};

export default QuickActions;