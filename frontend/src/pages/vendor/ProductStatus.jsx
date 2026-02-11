import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { vendorAPI } from '../../services/api';

const ProductStatus = () => {
  const [searchParams] = useSearchParams();
  const orderIdFromUrl = searchParams.get('orderId');

  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const statuses = ['Received', 'Ready for Shipping', 'Out For Delivery', 'Delivered'];

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (orderIdFromUrl && orders.length > 0) {
      const order = orders.find((o) => o._id === orderIdFromUrl);
      if (order) {
        setSelectedOrder(order);
        setNewStatus(order.status);
      }
    }
  }, [orderIdFromUrl, orders]);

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

  const handleOrderSelect = (e) => {
    const orderId = e.target.value;
    const order = orders.find((o) => o._id === orderId);
    setSelectedOrder(order);
    setNewStatus(order?.status || '');
    setError('');
    setSuccess('');
  };

  const handleStatusUpdate = async () => {
    if (!selectedOrder) {
      setError('Please select an order');
      return;
    }

    if (!newStatus) {
      setError('Please select a status');
      return;
    }

    try {
      await vendorAPI.updateOrderStatus(selectedOrder._id, { status: newStatus });
      setSuccess('Order status updated successfully!');

      setOrders(
        orders.map((o) =>
          o._id === selectedOrder._id ? { ...o, status: newStatus } : o
        )
      );

      setSelectedOrder({ ...selectedOrder, status: newStatus });

      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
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
            <h1>Product Status</h1>
            <p>Update order delivery status</p>
          </div>
          <div className="header-actions">
            <Link to="/vendor/orders" className="btn-secondary">
              View All Orders
            </Link>
            <Link to="/vendor/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}

        {orders.length === 0 ? (
          <div className="empty-state">
            <h3>No orders yet</h3>
            <p>Orders will appear here once customers start ordering</p>
          </div>
        ) : (
          <div className="status-update-section">
            <div className="form-group">
              <label>Select Order</label>
              <select
                value={selectedOrder?._id || ''}
                onChange={handleOrderSelect}
                className="form-select"
              >
                <option value="">-- Select an order --</option>
                {orders.map((order) => (
                  <option key={order._id} value={order._id}>
                    {order.orderNumber} - {order.user?.name} - ₹{order.totalAmount}
                  </option>
                ))}
              </select>
            </div>

            {selectedOrder && (
              <>
                <div className="order-details-card">
                  <h3>Order Details</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <strong>Order Number:</strong> {selectedOrder.orderNumber}
                    </div>
                    <div className="detail-item">
                      <strong>Customer:</strong> {selectedOrder.user?.name}
                    </div>
                    <div className="detail-item">
                      <strong>Amount:</strong> ₹{selectedOrder.totalAmount}
                    </div>
                    <div className="detail-item">
                      <strong>Payment Method:</strong> {selectedOrder.paymentMethod}
                    </div>
                    <div className="detail-item">
                      <strong>Order Date:</strong>{' '}
                      {new Date(selectedOrder.createdAt).toLocaleDateString()}
                    </div>
                    <div className="detail-item">
                      <strong>Current Status:</strong>{' '}
                      <span className={`status-badge ${selectedOrder.status.toLowerCase().replace(/ /g, '-')}`}>
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>

                  <h4>Shipping Details</h4>
                  <div className="shipping-details">
                    <p><strong>Name:</strong> {selectedOrder.shippingDetails?.name}</p>
                    <p><strong>Email:</strong> {selectedOrder.shippingDetails?.email}</p>
                    <p><strong>Phone:</strong> {selectedOrder.shippingDetails?.phone}</p>
                    <p>
                      <strong>Address:</strong> {selectedOrder.shippingDetails?.address},{' '}
                      {selectedOrder.shippingDetails?.city}, {selectedOrder.shippingDetails?.state} -{' '}
                      {selectedOrder.shippingDetails?.pinCode}
                    </p>
                  </div>

                  <h4>Order Items</h4>
                  <div className="table-container">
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
                            <td>{item.product?.productName || 'Unknown'}</td>
                            <td>{item.quantity}</td>
                            <td>₹{item.price}</td>
                            <td>₹{item.price * item.quantity}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="status-update-form">
                  <h3>Update Order Status</h3>
                  <div className="radio-group">
                    {statuses.map((status) => (
                      <label key={status} className="radio-label">
                        <input
                          type="radio"
                          name="status"
                          value={status}
                          checked={newStatus === status}
                          onChange={(e) => setNewStatus(e.target.value)}
                        />
                        <span className="radio-text">{status}</span>
                      </label>
                    ))}
                  </div>

                  <button
                    className="btn btn-primary"
                    onClick={handleStatusUpdate}
                    disabled={newStatus === selectedOrder.status}
                  >
                    {newStatus === selectedOrder.status
                      ? 'Status Already Set'
                      : 'Update Status'}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductStatus;
