import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navClass = (path) =>
    `nav-link ${location.pathname === path ? 'active' : ''}`;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon" aria-hidden="true">SP</span>
        <Link to="/" className="brand-link">
          SwiftParcel
        </Link>
        <span className="student-tag">24CE023</span>
      </div>

      <div className="navbar-links">
        {!token && (
          <Link to="/" className={navClass('/')}>
            Login / Register
          </Link>
        )}
        {token && (
          <>
            <Link to="/book" className={navClass('/book')}>
              Book Parcel
            </Link>
            <Link to="/my-parcels" className={navClass('/my-parcels')}>
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className={navClass('/agent')}>
                Agent Panel
              </Link>
            )}
          </>
        )}
      </div>

      {token && (
        <div className="navbar-user">
          <div className="user-pill">
            <span>{customer?.name}</span>
            <span className="user-role-tag">{role}</span>
          </div>
          <button
            type="button"
            className="btn btn-nav-logout"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default NavBar;
