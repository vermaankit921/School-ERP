import {useLocation} from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthState';

const ProtectedRoute = ({ children }) => {
  const {pathname} = useLocation();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const portal = pathname.split('/')[1];
  const role = user.role === 'superadmin' ? 'admin' : user.role;
  if (['student','teacher','parent','admin'].includes(portal) && role !== portal) {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default ProtectedRoute;