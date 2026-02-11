import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const AddMembership = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [formData, setFormData] = useState({
    vendor: '',
    planType: 'Basic',
    amount: '',
    duration: '6', // Default 6 months
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      // Calculate dates based on duration
      const startDate = new Date();
      const endDate = new Date();

      if (formData.duration === '6') {
        endDate.setMonth(endDate.getMonth() + 6);
      } else if (formData.duration === '12') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else if (formData.duration === '24') {
        endDate.setFullYear(endDate.getFullYear() + 2);
      }

      const membershipData = {
        vendor: formData.vendor,
        planType: formData.planType,
        amount: parseFloat(formData.amount),
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        isActive: true,
      };

      await adminAPI.addVendorMembership(membershipData);
      navigate('/admin/memberships');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add membership');
      setSubmitting(false);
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
            <h1>Add Membership</h1>
            <p>Create new vendor membership</p>
          </div>
          <div className="header-actions">
            <Link to="/admin/dashboard" className="btn-primary">
              Back to Dashboard
            </Link>
            <Link to="/admin/memberships" className="btn btn-secondary">
              Back to Memberships
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}

        <div className="form-container">
          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-group">
              <label>Select Vendor <span className="required">*</span></label>
              <select
                name="vendor"
                value={formData.vendor}
                onChange={handleChange}
                required
              >
                <option value="">-- Select Vendor --</option>
                {vendors.map((vendor) => (
                  <option key={vendor._id} value={vendor._id}>
                    {vendor.name} ({vendor.category})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Plan Type <span className="required">*</span></label>
              <select
                name="planType"
                value={formData.planType}
                onChange={handleChange}
                required
              >
                <option value="Basic">Basic</option>
                <option value="Premium">Premium</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>

            <div className="form-group">
              <label>Amount (₹) <span className="required">*</span></label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label>Membership Duration <span className="required">*</span></label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="duration"
                    value="6"
                    checked={formData.duration === '6'}
                    onChange={handleChange}
                    required
                  />
                  <span className="radio-text">6 Months</span>
                </label>

                <label className="radio-label">
                  <input
                    type="radio"
                    name="duration"
                    value="12"
                    checked={formData.duration === '12'}
                    onChange={handleChange}
                  />
                  <span className="radio-text">1 Year</span>
                </label>

                <label className="radio-label">
                  <input
                    type="radio"
                    name="duration"
                    value="24"
                    checked={formData.duration === '24'}
                    onChange={handleChange}
                  />
                  <span className="radio-text">2 Years</span>
                </label>
              </div>
              <small>Default: 6 months selected</small>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Adding Membership...' : 'Add Membership'}
              </button>
              <Link to="/admin/memberships" className="btn btn-secondary">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddMembership;
