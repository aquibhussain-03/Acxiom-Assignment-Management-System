import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const ProductApproval = () => {
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('pending'); // pending, approved, rejected, all
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [rejectionModal, setRejectionModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [filter]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = filter === 'pending'
        ? await adminAPI.getPendingProducts()
        : await adminAPI.getAllProducts();

      let filteredProducts = response.data.data;

      if (filter !== 'pending' && filter !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.approvalStatus === filter);
      }

      setProducts(filteredProducts);
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (productId) => {
    try {
      setError('');
      await adminAPI.approveProduct(productId);
      setSuccess('Product approved successfully!');
      setTimeout(() => setSuccess(''), 3000);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve product');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleReject = async (productId) => {
    try {
      setError('');
      await adminAPI.rejectProduct(productId, { rejectionReason });
      setSuccess('Product rejected successfully!');
      setRejectionModal(null);
      setRejectionReason('');
      setTimeout(() => setSuccess(''), 3000);
      fetchProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject product');
      setTimeout(() => setError(''), 3000);
    }
  };

  const openRejectionModal = (product) => {
    setRejectionModal(product);
    setRejectionReason('');
  };

  const closeRejectionModal = () => {
    setRejectionModal(null);
    setRejectionReason('');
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
            <h1>Product Approval</h1>
            <p>Review and approve vendor products</p>
          </div>
          <div className="header-actions">
            <Link to="/admin/dashboard" className="btn-primary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}

        {/* Filter Tabs */}
        <div className="filter-tabs">
          <button
            className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending ({products.filter(p => p.approvalStatus === 'pending').length})
          </button>
          <button
            className={`filter-tab ${filter === 'approved' ? 'active' : ''}`}
            onClick={() => setFilter('approved')}
          >
            Approved
          </button>
          <button
            className={`filter-tab ${filter === 'rejected' ? 'active' : ''}`}
            onClick={() => setFilter('rejected')}
          >
            Rejected
          </button>
          <button
            className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Products
          </button>
        </div>

        {products.length === 0 ? (
          <div className="empty-state">
            <h3>No products found</h3>
            <p>There are no {filter} products at the moment</p>
          </div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <div key={product._id} className="product-approval-card">
                <div className="product-image-container">
                  {product.image ? (
                    <img src={product.image} alt={product.productName} className="product-image" />
                  ) : (
                    <div className="product-no-image">No Image</div>
                  )}
                  <span className={`approval-badge ${product.approvalStatus}`}>
                    {product.approvalStatus}
                  </span>
                </div>

                <div className="product-details">
                  <h3>{product.productName}</h3>
                  <p className="product-vendor">
                    <strong>Vendor:</strong> {product.vendor?.name} ({product.vendor?.category})
                  </p>
                  <p className="product-category">
                    <strong>Category:</strong> {product.category}
                  </p>
                  <p className="product-price">₹{product.price}</p>
                  <p className="product-description">{product.description}</p>
                  <p className="product-stock">
                    <strong>Stock:</strong> {product.stock} units
                  </p>

                  {product.approvalStatus === 'rejected' && product.rejectionReason && (
                    <div className="rejection-reason">
                      <strong>Rejection Reason:</strong> {product.rejectionReason}
                    </div>
                  )}

                  {product.approvalStatus === 'pending' && (
                    <div className="approval-actions">
                      <button
                        className="btn btn-success"
                        onClick={() => handleApprove(product._id)}
                      >
                        Approve
                      </button>
                      <button
                        className="btn-danger"
                        onClick={() => openRejectionModal(product)}
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {product.approvalStatus === 'rejected' && (
                    <div className="approval-actions">
                      <button
                        className="btn btn-success"
                        onClick={() => handleApprove(product._id)}
                      >
                        Approve Now
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {rejectionModal && (
        <div className="order-details-modal">
          <div className="modal-overlay" onClick={closeRejectionModal} />
          <div className="modal-content">
            <div className="modal-header">
              <h2>Reject Product</h2>
              <button className="modal-close" onClick={closeRejectionModal}>
                ×
              </button>
            </div>

            <div className="modal-body">
              <h3>{rejectionModal.productName}</h3>
              <p>Vendor: {rejectionModal.vendor?.name}</p>

              <div className="form-group">
                <label>Rejection Reason <span className="required">*</span></label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Please provide a reason for rejection..."
                  rows="4"
                  required
                />
              </div>

              <div className="modal-actions">
                <button
                  className="btn-danger"
                  onClick={() => handleReject(rejectionModal._id)}
                  disabled={!rejectionReason.trim()}
                >
                  Confirm Rejection
                </button>
                <button className="btn btn-secondary" onClick={closeRejectionModal}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductApproval;