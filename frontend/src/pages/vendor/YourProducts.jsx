import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { vendorAPI } from '../../services/api';

const YourProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await vendorAPI.getProducts();
      setProducts(response.data.data);
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await vendorAPI.deleteProduct(id);
        setProducts(products.filter((p) => p._id !== id));
      } catch (err) {
        setError('Failed to delete product');
      }
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setEditForm({
      productName: product.productName,
      price: product.price,
      image: product.image,
      description: product.description || '',
      stock: product.stock,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleUpdateSubmit = async (id) => {
    try {
      const updateData = {
        ...editForm,
        price: parseFloat(editForm.price),
        stock: parseInt(editForm.stock),
      };
      const response = await vendorAPI.updateProduct(id, updateData);
      setProducts(products.map((p) => (p._id === id ? response.data.data : p)));
      setEditingId(null);
      setEditForm({});
    } catch (err) {
      setError('Failed to update product');
    }
  };

  const handleEditChange = (e) => {
    setEditForm({
      ...editForm,
      [e.target.name]: e.target.value,
    });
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
            <h1>Your Items</h1>
            <p>Manage your product inventory</p>
          </div>
          <div className="header-actions">
            <Link to="/vendor/add-product" className="btn btn-primary">
              Add New Product
            </Link>
            <Link to="/vendor/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}

        {products.length === 0 ? (
          <div className="empty-state">
            <h3>No products yet</h3>
            <p>Start by adding your first product</p>
            <Link to="/vendor/add-product" className="btn btn-primary">
              Add Product
            </Link>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    {editingId === product._id ? (
                      <>
                        <td>
                          <input
                            type="text"
                            name="image"
                            value={editForm.image}
                            onChange={handleEditChange}
                            placeholder="Image URL"
                            className="edit-input"
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            name="productName"
                            value={editForm.productName}
                            onChange={handleEditChange}
                            className="edit-input"
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            name="price"
                            value={editForm.price}
                            onChange={handleEditChange}
                            className="edit-input"
                            min="0"
                            step="0.01"
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            name="stock"
                            value={editForm.stock}
                            onChange={handleEditChange}
                            className="edit-input"
                            min="0"
                            required
                          />
                        </td>
                        <td>{product.category}</td>
                        <td>
                          <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                            {product.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn-small btn-success"
                            onClick={() => handleUpdateSubmit(product._id)}
                          >
                            Save
                          </button>
                          <button className="btn-small btn-secondary" onClick={handleCancelEdit}>
                            Cancel
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>
                          {product.image ? (
                            <img src={product.image} alt={product.productName} className="product-thumbnail" />
                          ) : (
                            <div className="product-thumbnail-placeholder">No Image</div>
                          )}
                        </td>
                        <td>{product.productName}</td>
                        <td>₹{product.price}</td>
                        <td>{product.stock}</td>
                        <td>{product.category}</td>
                        <td>
                          <span className={`status-badge ${product.isActive ? 'active' : 'inactive'}`}>
                            {product.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <button className="btn-small btn-primary" onClick={() => handleEdit(product)}>
                            Edit
                          </button>
                          <button className="btn-small btn-danger" onClick={() => handleDelete(product._id)}>
                            Delete
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default YourProducts;
