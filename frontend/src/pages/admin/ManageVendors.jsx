import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const ManageVendors = () => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    category: 'Catering',
    phone: '',
    address: '',
  });

  const categories = ['Catering', 'Florist', 'Decoration', 'Lighting'];

  useEffect(() => {
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      const response = await adminAPI.getAllVendors();
      setVendors(response.data.data);
    } catch (err) {
      setError('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await adminAPI.addVendor(formData);
      setVendors([...vendors, response.data.data]);
      setFormData({
        name: '',
        email: '',
        password: '',
        category: 'Catering',
        phone: '',
        address: '',
      });
      setShowAddForm(false);
      setSuccess('Vendor added successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add vendor');
    }
  };

  const handleEdit = (vendor) => {
    setEditingId(vendor._id);
    setFormData({
      name: vendor.name,
      email: vendor.email,
      password: '',
      category: vendor.category,
      phone: vendor.phone || '',
      address: vendor.address || '',
    });
  };

  const handleUpdateSubmit = async (vendorId) => {
    setError('');
    setSuccess('');

    try {
      const updateData = { ...formData };
      if (!updateData.password) {
        delete updateData.password;
      }

      const response = await adminAPI.updateVendor(vendorId, updateData);
      setVendors(vendors.map((v) => (v._id === vendorId ? response.data.data : v)));
      setEditingId(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        category: 'Catering',
        phone: '',
        address: '',
      });
      setSuccess('Vendor updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update vendor');
    }
  };

  const handleDelete = async (vendorId) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      try {
        await adminAPI.deleteVendor(vendorId);
        setVendors(vendors.filter((v) => v._id !== vendorId));
        setSuccess('Vendor deleted successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to delete vendor');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      category: 'Catering',
      phone: '',
      address: '',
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
            <h1>Manage Vendors</h1>
            <p>View and manage all registered vendors</p>
          </div>
          <div className="header-actions">
            <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
              {showAddForm ? 'Cancel' : 'Add New Vendor'}
            </button>
            <Link to="/admin/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}

        {showAddForm && (
          <div className="form-container">
            <h3>Add New Vendor</h3>
            <form onSubmit={handleAddSubmit} className="admin-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Business Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter business name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password (min 6 characters)"
                    required
                    minLength={6}
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select name="category" value={formData.category} onChange={handleChange} required>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter address"
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary">
                Add Vendor
              </button>
            </form>
          </div>
        )}

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Business Name</th>
                <th>Email</th>
                <th>Category</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((vendor) => (
                <tr key={vendor._id}>
                  {editingId === vendor._id ? (
                    <>
                      <td>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="edit-input"
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="edit-input"
                          required
                        />
                      </td>
                      <td>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleChange}
                          className="edit-input"
                          required
                        >
                          {categories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="edit-input"
                        />
                      </td>
                      <td>
                        <span className={`status-badge ${vendor.isActive ? 'active' : 'inactive'}`}>
                          {vendor.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn-small btn-success"
                          onClick={() => handleUpdateSubmit(vendor._id)}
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
                      <td>{vendor.name}</td>
                      <td>{vendor.email}</td>
                      <td>
                        <span className="category-badge">{vendor.category}</span>
                      </td>
                      <td>{vendor.phone || 'N/A'}</td>
                      <td>
                        <span className={`status-badge ${vendor.isActive ? 'active' : 'inactive'}`}>
                          {vendor.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button className="btn-small btn-primary" onClick={() => handleEdit(vendor)}>
                          Edit
                        </button>
                        <button className="btn-small btn-danger" onClick={() => handleDelete(vendor._id)}>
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
      </div>
    </div>
  );
};

export default ManageVendors;
