import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../../services/api';

const UpdateMembership = () => {
  const navigate = useNavigate();
  const [membershipNumber, setMembershipNumber] = useState('');
  const [membership, setMembership] = useState(null);
  const [action, setAction] = useState('extend'); // extend or cancel
  const [extensionDuration, setExtensionDuration] = useState('6'); // Default 6 months
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await adminAPI.getMemberships();
      const allMemberships = response.data.data;

      // Find membership by ID (using _id as membership number)
      const found = allMemberships.find((m) => m._id === membershipNumber);

      if (found) {
        setMembership(found);
      } else {
        setError('Membership not found with this number');
        setMembership(null);
      }
    } catch (err) {
      setError('Failed to lookup membership');
      setMembership(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (action === 'cancel') {
        // Cancel membership
        await adminAPI.updateVendorMembership(membership._id, {
          isActive: false,
        });
        setSuccess('Membership cancelled successfully!');
      } else {
        // Extend membership
        const currentEndDate = new Date(membership.endDate);
        const newEndDate = new Date(currentEndDate);

        if (extensionDuration === '6') {
          newEndDate.setMonth(newEndDate.getMonth() + 6);
        } else if (extensionDuration === '12') {
          newEndDate.setFullYear(newEndDate.getFullYear() + 1);
        } else if (extensionDuration === '24') {
          newEndDate.setFullYear(newEndDate.getFullYear() + 2);
        }

        await adminAPI.updateVendorMembership(membership._id, {
          endDate: newEndDate.toISOString().split('T')[0],
          isActive: true,
        });

        setSuccess('Membership extended successfully!');
      }

      // Refresh membership data
      setTimeout(() => {
        navigate('/admin/memberships');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update membership');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-content">
          <div className="header-title">
            <h1>Update Membership</h1>
            <p>Extend or cancel vendor membership</p>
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
        {success && <div className="message success">{success}</div>}

        {/* Lookup Form */}
        <div className="form-container">
          <h3>Lookup Membership</h3>
          <form onSubmit={handleLookup} className="lookup-form">
            <div className="form-group">
              <label>Membership Number <span className="required">*</span></label>
              <input
                type="text"
                value={membershipNumber}
                onChange={(e) => setMembershipNumber(e.target.value)}
                placeholder="Enter membership number (ID)"
                required
              />
              <small>Use the membership ID from the memberships list</small>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Looking up...' : 'Lookup Membership'}
            </button>
          </form>
        </div>

        {/* Membership Details & Update Form */}
        {membership && (
          <>
            <div className="membership-details-card">
              <h3>Membership Details</h3>
              <div className="details-grid">
                <div className="detail-item">
                  <strong>Membership Number:</strong> {membership._id}
                </div>
                <div className="detail-item">
                  <strong>Vendor:</strong> {membership.vendor?.name}
                </div>
                <div className="detail-item">
                  <strong>Category:</strong> {membership.vendor?.category}
                </div>
                <div className="detail-item">
                  <strong>Plan Type:</strong>
                  <span className="plan-badge">{membership.planType}</span>
                </div>
                <div className="detail-item">
                  <strong>Amount:</strong> ₹{membership.amount}
                </div>
                <div className="detail-item">
                  <strong>Start Date:</strong>{' '}
                  {new Date(membership.startDate).toLocaleDateString()}
                </div>
                <div className="detail-item">
                  <strong>End Date:</strong>{' '}
                  {new Date(membership.endDate).toLocaleDateString()}
                </div>
                <div className="detail-item">
                  <strong>Status:</strong>{' '}
                  <span className={`status-badge ${membership.isActive ? 'active' : 'inactive'}`}>
                    {membership.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className="form-container">
              <h3>Update Membership</h3>
              <form onSubmit={handleUpdate} className="admin-form">
                <div className="form-group">
                  <label>Select Action <span className="required">*</span></label>
                  <div className="radio-group">
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="action"
                        value="extend"
                        checked={action === 'extend'}
                        onChange={(e) => setAction(e.target.value)}
                      />
                      <span className="radio-text">Extend Membership</span>
                    </label>

                    <label className="radio-label">
                      <input
                        type="radio"
                        name="action"
                        value="cancel"
                        checked={action === 'cancel'}
                        onChange={(e) => setAction(e.target.value)}
                      />
                      <span className="radio-text">Cancel Membership</span>
                    </label>
                  </div>
                </div>

                {action === 'extend' && (
                  <div className="form-group">
                    <label>Extension Duration <span className="required">*</span></label>
                    <div className="radio-group">
                      <label className="radio-label">
                        <input
                          type="radio"
                          name="extensionDuration"
                          value="6"
                          checked={extensionDuration === '6'}
                          onChange={(e) => setExtensionDuration(e.target.value)}
                        />
                        <span className="radio-text">6 Months</span>
                      </label>

                      <label className="radio-label">
                        <input
                          type="radio"
                          name="extensionDuration"
                          value="12"
                          checked={extensionDuration === '12'}
                          onChange={(e) => setExtensionDuration(e.target.value)}
                        />
                        <span className="radio-text">1 Year</span>
                      </label>

                      <label className="radio-label">
                        <input
                          type="radio"
                          name="extensionDuration"
                          value="24"
                          checked={extensionDuration === '24'}
                          onChange={(e) => setExtensionDuration(e.target.value)}
                        />
                        <span className="radio-text">2 Years</span>
                      </label>
                    </div>
                    <small>Default: 6 months extension selected</small>
                  </div>
                )}

                {action === 'cancel' && (
                  <div className="warning-message">
                    <strong>Warning:</strong> This will deactivate the membership. Are you sure?
                  </div>
                )}

                <div className="form-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting
                      ? 'Updating...'
                      : action === 'extend'
                      ? 'Extend Membership'
                      : 'Cancel Membership'}
                  </button>
                  <Link to="/admin/memberships" className="btn btn-secondary">
                    Back
                  </Link>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UpdateMembership;
