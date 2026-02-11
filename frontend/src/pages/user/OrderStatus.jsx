import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { userAPI } from '../../services/api';

const OrderStatus = () => {
  const [searchParams] = useSearchParams();
  const successParam = searchParams.get('success');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await userAPI.getUserOrders();
      setOrders(response.data.data);
    } catch (err) {
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (orderId) => {
    try {
      const response = await userAPI.getOrderById(orderId);
      setSelectedOrder(response.data.data);
    } catch (err) {
      setError('Failed to load order details');
    }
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
            <h1>Order Status</h1>
            <p>Track your orders</p>
          </div>
          <div className="header-actions">
            <Link to="/user/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {successParam && (
          <div className="message success">
            Order placed successfully! Your order is being processed.
          </div>
        )}

        {error && <div className="message error">{error}</div>}

        {orders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>You have not placed any orders</p>
            <Link to="/user/dashboard" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td>{order.orderNumber}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>{order.items.length} item(s)</td>
                      <td>₹{order.totalAmount}</td>
                      <td>
                        <span className={`status-badge ${order.status.toLowerCase().replace(/ /g, '-')}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>{order.paymentMethod}</td>
                      <td>
                        <button
                          className="btn-small btn-primary"
                          onClick={() => handleViewDetails(order._id)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedOrder && (
              <div className="order-details-modal">
                <div className="modal-overlay" onClick={() => setSelectedOrder(null)} />
                <div className="modal-content">
                  <div className="modal-header">
                    <h2>Order Details - {selectedOrder.orderNumber}</h2>
                    <button className="modal-close" onClick={() => setSelectedOrder(null)}>
                      ×
                    </button>
                  </div>

                  <div className="modal-body">
                    <div className="order-info-section">
                      <h3>Order Information</h3>
                      <div className="info-grid">
                        <div className="info-item">
                          <strong>Order Date:</strong>{' '}
                          {new Date(selectedOrder.createdAt).toLocaleString()}
                        </div>
                        <div className="info-item">
                          <strong>Status:</strong>{' '}
                          <span className={`status-badge ${selectedOrder.status.toLowerCase().replace(/ /g, '-')}`}>
                            {selectedOrder.status}
                          </span>
                        </div>
                        <div className="info-item">
                          <strong>Payment Method:</strong> {selectedOrder.paymentMethod}
                        </div>
                        <div className="info-item">
                          <strong>Total Amount:</strong> ₹{selectedOrder.totalAmount}
                        </div>
                      </div>
                    </div>

                    <div className="order-info-section">
                      <h3>Shipping Details</h3>
                      <p><strong>Name:</strong> {selectedOrder.shippingDetails?.name}</p>
                      <p><strong>Email:</strong> {selectedOrder.shippingDetails?.email}</p>
                      <p><strong>Phone:</strong> {selectedOrder.shippingDetails?.phone}</p>
                      <p>
                        <strong>Address:</strong> {selectedOrder.shippingDetails?.address},{' '}
                        {selectedOrder.shippingDetails?.city}, {selectedOrder.shippingDetails?.state} -{' '}
                        {selectedOrder.shippingDetails?.pinCode}
                      </p>
                    </div>

                    <div className="order-info-section">
                      <h3>Order Items</h3>
                      {selectedOrder.vendor && (
                        <p className="vendor-info">
                          <strong>Vendor:</strong> {selectedOrder.vendor.name} ({selectedOrder.vendor.category})
                        </p>
                      )}
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Product</th>
                            <th>Quantity</th>
                            <th>Price</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedOrder.items.map((item, idx) => (
                            <tr key={idx}>
                              <td>{item.productName || item.product?.productName || 'Unknown'}</td>
                              <td>{item.quantity}</td>
                              <td>₹{item.price}</td>
                              <td>₹{item.price * item.quantity}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default OrderStatus;
