import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { vendorAPI } from '../../services/api';

const VendorOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await vendorAPI.getOrders();
      setOrders(response.data.data);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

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
            <h1>Transactions</h1>
            <p>View and manage your orders</p>
          </div>
          <div className="header-actions">
            <Link to="/vendor/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}

        <div className="filter-section">
          <label>Filter by Status:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="filter-select">
            <option value="all">All Orders</option>
            <option value="Received">Received</option>
            <option value="Ready for Shipping">Ready for Shipping</option>
            <option value="Out For Delivery">Out For Delivery</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders found</h3>
            <p>
              {filter === 'all'
                ? 'You have no orders yet'
                : `No orders with status: ${filter}`}
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Products</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id}>
                    <td>{order.orderNumber}</td>
                    <td>
                      <div>
                        <strong>{order.user?.name || 'N/A'}</strong>
                        <br />
                        <small>{order.shippingDetails?.phone}</small>
                      </div>
                    </td>
                    <td>
                      <ul className="order-items-list">
                        {order.items.map((item, idx) => (
                          <li key={idx}>
                            {item.product?.productName || 'Unknown'} x {item.quantity}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td>₹{order.totalAmount}</td>
                    <td>
                      <span className={`status-badge ${order.status.toLowerCase().replace(/ /g, '-')}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>{order.paymentMethod}</td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link
                        to={`/vendor/product-status?orderId=${order._id}`}
                        className="btn-small btn-primary"
                      >
                        Update Status
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="summary-section">
          <h3>Summary</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Orders</div>
              <div className="stat-value">{filteredOrders.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Revenue</div>
              <div className="stat-value">
                ₹{filteredOrders.reduce((sum, order) => sum + order.totalAmount, 0)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VendorOrders;
