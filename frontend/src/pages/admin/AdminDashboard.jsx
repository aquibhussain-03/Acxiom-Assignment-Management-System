import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { adminAPI } from '../../services/api';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await adminAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <h2>Loading...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Welcome, {user?.name}</h1>
            <p>Admin Dashboard - Event Management System</p>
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
          <Link to="/admin/users" className="nav-btn">
            Manage Users
          </Link>
          <Link to="/admin/vendors" className="nav-btn">
            Manage Vendors
          </Link>
          <Link to="/admin/memberships" className="nav-btn">
            Vendor Memberships
          </Link>
        </div>
      </div>

      <div className="content-area">
        <h2 className="page-title">Dashboard Overview</h2>

        {/* Maintenance Menu Section - Admin Access Only */}
        <div className="maintenance-menu-section">
          <h3 className="section-title">Maintenance Menu</h3>
          <p className="section-subtitle">Admin-only access to system maintenance features</p>
          <div className="action-grid">
            <Link to="/admin/users" className="admin-action-card">
              <div className="action-icon">👥</div>
              <h4>User Maintenance</h4>
              <p>Add, update, and manage user accounts</p>
            </Link>
            <Link to="/admin/vendors" className="admin-action-card">
              <div className="action-icon">🏪</div>
              <h4>Vendor Maintenance</h4>
              <p>Add, update, and manage vendor accounts</p>
            </Link>
            <Link to="/admin/memberships" className="admin-action-card">
              <div className="action-icon">💳</div>
              <h4>Membership Maintenance</h4>
              <p>Add, update, extend, and cancel memberships</p>
            </Link>
            <Link to="/admin/product-approval" className="admin-action-card">
              <div className="action-icon">✅</div>
              <h4>Product Approval</h4>
              <p>Review and approve vendor products before they go live</p>
              {stats?.pendingProducts > 0 && (
                <span className="notification-badge">{stats.pendingProducts}</span>
              )}
            </Link>
          </div>
        </div>

        {/* System Statistics */}
        <h3 className="section-title">System Statistics</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{stats?.totalUsers || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Vendors</div>
            <div className="stat-value">{stats?.totalVendors || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Products</div>
            <div className="stat-value">{stats?.totalProducts || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{stats?.totalOrders || 0}</div>
          </div>
        </div>

        {stats?.categoryBreakdown && (
          <div className="category-breakdown">
            <h3 className="section-title">Vendors by Category</h3>
            <div className="stats-grid">
              {Object.entries(stats.categoryBreakdown).map(([category, count]) => (
                <div key={category} className="stat-card">
                  <div className="stat-label">{category}</div>
                  <div className="stat-value">{count}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reports Section */}
        <div className="maintenance-menu-section">
          <h3 className="section-title">Reports & Analytics</h3>
          <p className="section-subtitle">Generate and view system reports</p>
          <div className="action-grid">
            <Link to="/admin/users" className="admin-action-card">
              <div className="action-icon">📊</div>
              <h4>User Report</h4>
              <p>View detailed user registration and activity reports</p>
            </Link>
            <Link to="/admin/vendors" className="admin-action-card">
              <div className="action-icon">📈</div>
              <h4>Vendor Report</h4>
              <p>Analyze vendor performance and product listings</p>
            </Link>
            <Link to="/admin/memberships" className="admin-action-card">
              <div className="action-icon">💰</div>
              <h4>Revenue Report</h4>
              <p>Track membership revenue and subscription trends</p>
            </Link>
            <div className="admin-action-card" style={{cursor: 'default', opacity: 0.7}}>
              <div className="action-icon">📦</div>
              <h4>Order Report</h4>
              <p>Monitor order statistics and fulfillment rates</p>
            </div>
          </div>
        </div>

        {/* Transactions Section */}
        <div className="maintenance-menu-section">
          <h3 className="section-title">Transactions</h3>
          <p className="section-subtitle">View and manage system transactions</p>
          <div className="action-grid">
            <div className="admin-action-card" style={{cursor: 'default', opacity: 0.7}}>
              <div className="action-icon">🛒</div>
              <h4>Order Transactions</h4>
              <p>View all customer orders and payment status</p>
            </div>
            <Link to="/admin/memberships" className="admin-action-card">
              <div className="action-icon">💳</div>
              <h4>Membership Transactions</h4>
              <p>Track membership payments and renewals</p>
            </Link>
            <div className="admin-action-card" style={{cursor: 'default', opacity: 0.7}}>
              <div className="action-icon">💵</div>
              <h4>Payment History</h4>
              <p>Complete payment history and transaction logs</p>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="maintenance-menu-section" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white'}}>
          <h3 className="section-title" style={{color: 'white'}}>System Information</h3>
          <div className="stats-grid">
            <div className="stat-card" style={{background: 'rgba(255, 255, 255, 0.15)', color: 'white'}}>
              <div className="stat-label" style={{color: 'rgba(255, 255, 255, 0.9)'}}>Active Memberships</div>
              <div className="stat-value" style={{color: 'white'}}>{stats?.totalMemberships || 0}</div>
            </div>
            <div className="stat-card" style={{background: 'rgba(255, 255, 255, 0.15)', color: 'white'}}>
              <div className="stat-label" style={{color: 'rgba(255, 255, 255, 0.9)'}}>Categories</div>
              <div className="stat-value" style={{color: 'white'}}>{stats?.categoryBreakdown ? Object.keys(stats.categoryBreakdown).length : 4}</div>
            </div>
            <div className="stat-card" style={{background: 'rgba(255, 255, 255, 0.15)', color: 'white'}}>
              <div className="stat-label" style={{color: 'rgba(255, 255, 255, 0.9)'}}>Products Listed</div>
              <div className="stat-value" style={{color: 'white'}}>{stats?.totalProducts || 0}</div>
            </div>
            <div className="stat-card" style={{background: 'rgba(255, 255, 255, 0.15)', color: 'white'}}>
              <div className="stat-label" style={{color: 'rgba(255, 255, 255, 0.9)'}}>Total Orders</div>
              <div className="stat-value" style={{color: 'white'}}>{stats?.totalOrders || 0}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
