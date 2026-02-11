import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="landing-page">
      <div className="landing-header">
        <h1 className="landing-title">Event Management System</h1>
        <p className="landing-subtitle">Your Complete Vendor Marketplace Solution</p>
      </div>

      <div className="landing-grid">
        {/* User Section */}
        <div className="landing-role-card user-card">
          <div className="role-icon">👤</div>
          <h2>User</h2>
          <p className="role-description">Browse vendors, shop products, and manage your orders</p>
          <div className="role-actions">
            <Link to="/user/login" className="role-btn role-btn-primary">
              Login
            </Link>
            <Link to="/user/signup" className="role-btn role-btn-secondary">
              Sign Up
            </Link>
          </div>
        </div>

        {/* Vendor Section */}
        <div className="landing-role-card vendor-card">
          <div className="role-icon">🏪</div>
          <h2>Vendor</h2>
          <p className="role-description">Manage products, track orders, and grow your business</p>
          <div className="role-actions">
            <Link to="/vendor/login" className="role-btn role-btn-primary">
              Login
            </Link>
            <Link to="/vendor/signup" className="role-btn role-btn-secondary">
              Sign Up
            </Link>
          </div>
        </div>

        {/* Admin Section */}
        <div className="landing-role-card admin-card">
          <div className="role-icon">⚙️</div>
          <h2>Admin</h2>
          <p className="role-description">Manage users, vendors, and system settings</p>
          <div className="role-actions">
            <Link to="/admin/login" className="role-btn role-btn-primary">
              Login
            </Link>
            <Link to="/admin/signup" className="role-btn role-btn-secondary">
              Sign Up
            </Link>
          </div>
        </div>
      </div>

      <div className="landing-footer">
        <p>Choose your role to get started</p>
        <div className="quick-login-section">
          <p className="or-divider">OR</p>
          <Link to="/login" className="quick-login-btn">
            Quick Login (All Roles)
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
