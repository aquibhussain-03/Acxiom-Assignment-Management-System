import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { userAPI } from '../../services/api';

const BrowseVendors = () => {
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category');

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchVendors();
  }, [category]);

  const fetchVendors = async () => {
    try {
      const response = await userAPI.getVendorsByCategory(category || '');
      setVendors(response.data.data);
    } catch (err) {
      setError('Failed to load vendors');
    } finally {
      setLoading(false);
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
            <h1>{category ? `${category} Vendors` : 'All Vendors'}</h1>
            <p>Browse and select vendors for your event</p>
          </div>
          <div className="header-actions">
            <Link to="/user/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}

        <div className="filter-section">
          <label>Filter by Category:</label>
          <select
            value={category || ''}
            onChange={(e) => {
              const newCategory = e.target.value;
              window.location.href = newCategory
                ? `/user/vendors?category=${newCategory}`
                : '/user/vendors';
            }}
            className="filter-select"
          >
            <option value="">All Categories</option>
            <option value="Catering">Catering</option>
            <option value="Florist">Florist</option>
            <option value="Decoration">Decoration</option>
            <option value="Lighting">Lighting</option>
          </select>
        </div>

        {vendors.length === 0 ? (
          <div className="empty-state">
            <h3>No vendors found</h3>
            <p>
              {category
                ? `No vendors available in ${category} category`
                : 'No vendors available at the moment'}
            </p>
          </div>
        ) : (
          <div className="vendor-grid">
            {vendors.map((vendor) => (
              <div key={vendor._id} className="vendor-card">
                <div className="vendor-header">
                  <h3>{vendor.name}</h3>
                  <span className="category-badge">{vendor.category}</span>
                </div>
                <div className="vendor-info">
                  {vendor.email && <p><strong>Email:</strong> {vendor.email}</p>}
                  {vendor.phone && <p><strong>Phone:</strong> {vendor.phone}</p>}
                  {vendor.address && <p><strong>Address:</strong> {vendor.address}</p>}
                </div>
                <div className="vendor-actions">
                  <Link
                    to={`/user/vendor-products/${vendor._id}`}
                    className="btn btn-primary"
                  >
                    View Products
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseVendors;
