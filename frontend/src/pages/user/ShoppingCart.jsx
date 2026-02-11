import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { userAPI } from '../../services/api';

const ShoppingCart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const response = await userAPI.getCart();
      setCart(response.data.data);
    } catch (err) {
      setError('Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      const response = await userAPI.updateCartItem(itemId, { quantity: newQuantity });
      setCart(response.data.data);
    } catch (err) {
      setError('Failed to update quantity');
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      const response = await userAPI.removeFromCart(itemId);
      setCart(response.data.data);
    } catch (err) {
      setError('Failed to remove item');
    }
  };

  const handleCheckout = () => {
    navigate('/user/checkout');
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
            <h1>Shopping Cart</h1>
            <p>Review your items before checkout</p>
          </div>
          <div className="header-actions">
            <Link to="/user/dashboard" className="btn-primary">
              Back to Dashboard
            </Link>
            <Link to="/user/vendors" className="btn-secondary">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}

        {!cart || cart.items.length === 0 ? (
          <div className="empty-state">
            <h3>Your cart is empty</h3>
            <p>Browse vendors and add products to your cart</p>
            <Link to="/user/dashboard" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-container">
              <div className="cart-items">
                {cart.items.map((item) => (
                  <div key={item._id} className="cart-item">
                    <div className="cart-item-image">
                      {item.product?.image ? (
                        <img src={item.product.image} alt={item.product.productName} />
                      ) : (
                        <div className="product-thumbnail-placeholder">No Image</div>
                      )}
                    </div>
                    <div className="cart-item-details">
                      <h3>{item.product?.productName}</h3>
                      <p className="cart-item-vendor">
                        Vendor: {item.product?.vendor?.name}
                      </p>
                      <p className="cart-item-category">
                        Category: {item.product?.category}
                      </p>
                      <p className="cart-item-price">₹{item.product?.price} each</p>
                    </div>
                    <div className="cart-item-quantity">
                      <label>Quantity:</label>
                      <div className="quantity-controls">
                        <button
                          className="quantity-btn"
                          onClick={() => handleUpdateQuantity(item._id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          -
                        </button>
                        <span className="quantity-value">{item.quantity}</span>
                        <button
                          className="quantity-btn"
                          onClick={() => handleUpdateQuantity(item._id, item.quantity + 1)}
                          disabled={item.quantity >= item.product?.stock}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-total">
                      <strong>₹{item.product?.price * item.quantity}</strong>
                    </div>
                    <div className="cart-item-actions">
                      <button
                        className="btn-small btn-danger"
                        onClick={() => handleRemoveItem(item._id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary">
                <h3>Order Summary</h3>
                <div className="summary-row">
                  <span>Subtotal:</span>
                  <span>₹{cart.totalAmount}</span>
                </div>
                <div className="summary-row">
                  <span>Items:</span>
                  <span>{cart.items.length}</span>
                </div>
                <div className="summary-row total">
                  <strong>Total:</strong>
                  <strong>₹{cart.totalAmount}</strong>
                </div>
                <button className="btn btn-primary btn-block" onClick={handleCheckout}>
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ShoppingCart;
