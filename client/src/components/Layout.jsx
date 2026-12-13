
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: '⌂' },
    { label: 'Laboratories', path: '/labs', icon: '⚗' },
    { label: 'Equipment', path: '/equipment', icon: '▣' },
    { label: 'My Bookings', path: '/my-bookings', icon: '▦' },
  ];

  const adminItems = [
    { label: 'Manage Bookings', path: '/admin/bookings', icon: '✓' },
    { label: 'Manage Labs', path: '/admin/labs', icon: '⚙' },
    { label: 'Manage Equipment', path: '/admin/equipment', icon: '▤' },
  ];

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">⚗</div>
          <div>
            <h2>LabReserve</h2>
            <span>Reserve · Research · Innovate</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-heading">WORKSPACE</p>

          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {user?.role === 'admin' && (
            <>
              <div className="nav-divider" />
              <p className="nav-heading">ADMINISTRATION</p>

              {adminItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-decoration">⚛</div>
          <p>College Laboratory</p>
          <p>Management System</p>
          <span>LabReserve v1.0</span>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search laboratories and equipment..."
              aria-label="Search laboratories and equipment"
            />
          </div>

          <div className="profile">
            <div className="profile-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="profile-details">
              <strong>{user?.name || 'User'}</strong>
              <span>{user?.role || 'Member'}</span>
            </div>
            <button
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </header>

        <section className="page-content">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default Layout;
