import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="card error-card">
        <h2>Access Denied</h2>
        <p>This route requires the &quot;{allowedRoles.join(', ')}&quot; role. Your role is &quot;{role}&quot;.</p>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
