import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const ManageMemberships = () => {
  const [memberships, setMemberships] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    vendor: '',
    planType: 'Basic',
    amount: '',
    startDate: '',
    endDate: '',
    isActive: true,
  });

  const planTypes = ['Basic', 'Premium', 'Enterprise'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [membershipRes, vendorRes] = await Promise.all([
        adminAPI.getMemberships(),
        adminAPI.getAllVendors(),
      ]);
      setMemberships(membershipRes.data.data);
      setVendors(vendorRes.data.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleEdit = (membership) => {
    setEditingId(membership._id);
    setFormData({
      vendor: membership.vendor._id,
      planType: membership.planType,
      amount: membership.amount,
      startDate: membership.startDate.split('T')[0],
      endDate: membership.endDate.split('T')[0],
      isActive: membership.isActive,
    });
  };

  const handleUpdateSubmit = async (membershipId) => {
    setError('');
    setSuccess('');

    try {
      const response = await adminAPI.updateVendorMembership(membershipId, {
        ...formData,
        amount: parseFloat(formData.amount),
      });
      setMemberships(memberships.map((m) => (m._id === membershipId ? response.data.data : m)));
      setEditingId(null);
      setFormData({
        vendor: '',
        planType: 'Basic',
        amount: '',
        startDate: '',
        endDate: '',
        isActive: true,
      });
      setSuccess('Membership updated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update membership');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({
      vendor: '',
      planType: 'Basic',
      amount: '',
      startDate: '',
      endDate: '',
      isActive: true,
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
            <h1>Vendor Memberships</h1>
            <p>Manage vendor membership plans</p>
          </div>
          <div className="header-actions">
            <Link to="/admin/add-membership" className="btn btn-primary">
              Add Membership
            </Link>
            <Link to="/admin/update-membership" className="btn btn-secondary">
              Update Membership
            </Link>
            <Link to="/admin/dashboard" className="btn-secondary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="content-area">
        {error && <div className="message error">{error}</div>}
        {success && <div className="message success">{success}</div>}

        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Vendor</th>
                <th>Plan Type</th>
                <th>Amount</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {memberships.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center">
                    No memberships found
                  </td>
                </tr>
              ) : (
                memberships.map((membership) => (
                  <tr key={membership._id}>
                    {editingId === membership._id ? (
                      <>
                        <td>
                          <select
                            name="vendor"
                            value={formData.vendor}
                            onChange={handleChange}
                            className="edit-input"
                            required
                          >
                            {vendors.map((vendor) => (
                              <option key={vendor._id} value={vendor._id}>
                                {vendor.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <select
                            name="planType"
                            value={formData.planType}
                            onChange={handleChange}
                            className="edit-input"
                            required
                          >
                            {planTypes.map((plan) => (
                              <option key={plan} value={plan}>
                                {plan}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            name="amount"
                            value={formData.amount}
                            onChange={handleChange}
                            className="edit-input"
                            min="0"
                            step="0.01"
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            className="edit-input"
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="date"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            className="edit-input"
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="checkbox"
                            name="isActive"
                            checked={formData.isActive}
                            onChange={handleChange}
                          />
                        </td>
                        <td>
                          <button
                            className="btn-small btn-success"
                            onClick={() => handleUpdateSubmit(membership._id)}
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
                        <td>{membership.vendor?.name || 'N/A'}</td>
                        <td>
                          <span className="plan-badge">{membership.planType}</span>
                        </td>
                        <td>₹{membership.amount}</td>
                        <td>{new Date(membership.startDate).toLocaleDateString()}</td>
                        <td>{new Date(membership.endDate).toLocaleDateString()}</td>
                        <td>
                          <span className={`status-badge ${membership.isActive ? 'active' : 'inactive'}`}>
                            {membership.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn-small btn-primary"
                            onClick={() => handleEdit(membership)}
                          >
                            Edit
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManageMemberships;
