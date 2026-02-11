import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const UnifiedLogin = () => {
  const [selectedRole, setSelectedRole] = useState('user');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password, selectedRole);

    if (result.success) {
      // Navigate to appropriate dashboard
      if (selectedRole === 'vendor') {
        navigate('/vendor/dashboard');
      } else if (selectedRole === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/user/dashboard');
      }
    } else {
      setError(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card unified-login">
        <div className="auth-header">
          <h1>Event Management System</h1>
          <h2>Login to Your Account</h2>
          <p>Select your role and login</p>
        </div>

        {/* Role Tabs */}
        <div className="role-tabs">
          <button
            className={`role-tab ${selectedRole === 'user' ? 'active' : ''}`}
            onClick={() => setSelectedRole('user')}
          >
            <span className="tab-icon">👤</span>
            <span>User</span>
          </button>
          <button
            className={`role-tab ${selectedRole === 'vendor' ? 'active' : ''}`}
            onClick={() => setSelectedRole('vendor')}
          >
            <span className="tab-icon">🏪</span>
            <span>Vendor</span>
          </button>
          <button
            className={`role-tab ${selectedRole === 'admin' ? 'active' : ''}`}
            onClick={() => setSelectedRole('admin')}
          >
            <span className="tab-icon">⚙️</span>
            <span>Admin</span>
          </button>
        </div>

        {error && <div className="message error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Logging in...' : `Login as ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account?{' '}
            {selectedRole === 'user' && <Link to="/user/signup">Sign up as User</Link>}
            {selectedRole === 'vendor' && <Link to="/vendor/signup">Sign up as Vendor</Link>}
            {selectedRole === 'admin' && <Link to="/admin/signup">Sign up as Admin</Link>}
          </p>
          <p>
            <Link to="/">Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default UnifiedLogin;
