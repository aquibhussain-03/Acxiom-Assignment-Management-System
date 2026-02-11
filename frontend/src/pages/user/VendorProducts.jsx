import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { userAPI } from '../../services/api';

const VendorProducts = () => {
  const { vendorId } = useParams();
  const [products, setProducts] = useState([]);
  const [vendor, setVendor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [vendorId]);

  const fetchProducts = async () => {
    try {
      const response = await userAPI.getVendorProducts(vendorId);
      setProducts(response.data.data);
      if (response.data.data.length > 0) {
        setVendor(response.data.data[0].vendor);
      }
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId, productName) => {
    try {
      await userAPI.addToCart({ productId: productId, quantity: 1 });
      setSuccess(`${productName} added to cart!`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add to cart');
      setTimeout(() => setError(''), 3000);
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
            <h1>{vendor?.name || 'Vendor Products'}</h1>
            <p>{vendor?.category} - Browse and add products to cart</p>
          </div>
          <div className="header-actions">
            <Link to="/user/dashboard" className="btn-primary">
              Back to Dashboard
            </Link>
            <Link to="/user/cart" className="btn btn-primary">
              View Cart
            </Link>
            <Link to="/user/vendors" className="btn-secondary">
              Back to Vendors
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}

        {products.length === 0 ? (
          <div className="empty-state">
            <h3>No products available</h3>
            <p>This vendor has not added any products yet</p>
          </div>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div key={product._id} className="product-card">
                {product.image ? (
                  <img src={product.image} alt={product.productName} className="product-image" />
                ) : (
                  <div className="product-image-placeholder">No Image</div>
                )}
                <div className="product-content">
                  <h3>{product.productName}</h3>
                  {product.description && <p className="product-description">{product.description}</p>}
                  <div className="product-meta">
                    <span className="product-price">₹{product.price}</span>
                    <span className="product-stock">
                      {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </span>
                  </div>
                  {product.isActive && product.stock > 0 ? (
                    <button
                      className="btn btn-primary"
                      onClick={() => handleAddToCart(product._id, product.productName)}
                    >
                      Add to Cart
                    </button>
                  ) : (
                    <button className="btn btn-disabled" disabled>
                      {!product.isActive ? 'Unavailable' : 'Out of Stock'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorProducts;
