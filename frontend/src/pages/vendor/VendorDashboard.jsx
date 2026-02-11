import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { vendorAPI } from '../../services/api';

const VendorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await vendorAPI.getStats();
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
      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Welcome, {user?.name}</h1>
            <p>Vendor Dashboard - {user?.category}</p>
          </div>
          <div className="header-actions">
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <div className="nav-menu">
        <div className="nav-menu-content">
          <Link to="/vendor/products" className="nav-btn">
            Your Items
          </Link>
          <Link to="/vendor/add-product" className="nav-btn">
            Add New Item
          </Link>
          <Link to="/vendor/orders" className="nav-btn">
            Transactions
          </Link>
          <Link to="/vendor/product-status" className="nav-btn">
            Product Status
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="content-area">
        <h2 className="page-title">Dashboard Overview</h2>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Products</div>
            <div className="stat-value">{stats?.totalProducts || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Orders</div>
            <div className="stat-value">{stats?.totalOrders || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">₹{stats?.totalRevenue || 0}</div>
          </div>
        </div>

        {/* Recent Orders */}
        {stats?.recentOrders && stats.recentOrders.length > 0 && (
          <div>
            <h3 className="page-title">Recent Orders</h3>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td>{order.orderNumber}</td>
                      <td>{order.user?.name || 'N/A'}</td>
                      <td>₹{order.totalAmount}</td>
                      <td>
                        <span className={`status-badge ${order.status.toLowerCase().replace(' ', '-')}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {!stats?.recentOrders || stats.recentOrders.length === 0 && (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>Your orders will appear here once customers start ordering</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorDashboard;
