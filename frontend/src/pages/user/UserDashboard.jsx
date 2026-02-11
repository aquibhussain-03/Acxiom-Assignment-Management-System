import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const categories = [
    { name: 'Catering', icon: '🍽️', color: '#ff6b6b' },
    { name: 'Florist', icon: '🌸', color: '#51cf66' },
    { name: 'Decoration', icon: '🎨', color: '#ffd43b' },
    { name: 'Lighting', icon: '💡', color: '#74c0fc' },
  ];

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Welcome, {user?.name}</h1>
            <p>User Dashboard - Event Management System</p>
          </div>
          <div className="header-actions">
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="nav-menu">
        <div className="nav-menu-content">
          <Link to="/user/cart" className="nav-btn">
            Shopping Cart
          </Link>
          <Link to="/user/orders" className="nav-btn">
            Order Status
          </Link>
          <Link to="/user/guest-list" className="nav-btn">
            Guest List
          </Link>
        </div>
      </div>

      <div className="content-area">
        <h2 className="page-title">Browse Vendors by Category</h2>
        <p className="page-subtitle">Select a category to view vendors and their products</p>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/user/vendors?category=${category.name}`}
              className="category-card"
              style={{ borderColor: category.color }}
            >
              <div className="category-icon" style={{ backgroundColor: category.color }}>
                {category.icon}
              </div>
              <h3>{category.name}</h3>
              <p>Browse {category.name.toLowerCase()} vendors</p>
            </Link>
          ))}
        </div>

        <div className="quick-actions">
          <h3>Quick Actions</h3>
          <div className="action-buttons">
            <Link to="/user/cart" className="action-card">
              <div className="action-icon">🛒</div>
              <h4>My Cart</h4>
              <p>View items in your cart</p>
            </Link>
            <Link to="/user/orders" className="action-card">
              <div className="action-icon">📦</div>
              <h4>Track Orders</h4>
              <p>Check your order status</p>
            </Link>
            <Link to="/user/guest-list" className="action-card">
              <div className="action-icon">👥</div>
              <h4>Guest List</h4>
              <p>Manage your guests</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
