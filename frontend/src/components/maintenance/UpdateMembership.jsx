import React, { useState } from 'react';
import { maintenanceAPI } from '../../services/api';

const UpdateMembership = () => {
  const [membershipNumber, setMembershipNumber] = useState('');
  const [membership, setMembership] = useState(null);
  const [action, setAction] = useState('extend'); // extend or cancel
  const [extensionType, setExtensionType] = useState('6months'); // Default selection
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [message, setMessage] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!membershipNumber.trim()) {
      setMessage('Please enter membership number');
      return;
    }

    setSearching(true);

    try {
      const response = await maintenanceAPI.getMembershipByNumber(membershipNumber);

      if (response.data.success) {
        setMembership(response.data.data);
        setMessage('');
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Membership not found');
      setMembership(null);
    } finally {
      setSearching(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!membership) {
      setMessage('Please search for a membership first');
      return;
    }

    setLoading(true);

    try {
      const updateData = {
        membershipNumber: membership.membershipNumber,
        action,
      };

      if (action === 'extend') {
        updateData.extensionType = extensionType;
      }

      const response = await maintenanceAPI.updateMembership(updateData);

      if (response.data.success) {
        setMessage(response.data.message);
        setMembership(response.data.data);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to update membership');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMembershipNumber('');
    setMembership(null);
    setAction('extend');
    setExtensionType('6months');
    setMessage('');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <div className="page-container">
      <h2>Update Membership</h2>

      {message && (
        <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      {/* Search Form */}
      <form onSubmit={handleSearch} className="form-container">
        <div className="form-group">
          <label htmlFor="membershipNumber">Membership Number *</label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              id="membershipNumber"
              value={membershipNumber}
              onChange={(e) => setMembershipNumber(e.target.value)}
              placeholder="Enter membership number"
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn-primary" disabled={searching}>
              {searching ? 'Searching...' : 'Search'}
            </button>
          </div>
        </div>
      </form>

      {/* Membership Details */}
      {membership && (
        <div className="membership-details">
          <h3>Membership Details</h3>
          <div className="details-grid">
            <div className="detail-item">
              <strong>Membership Number:</strong>
              <span>{membership.membershipNumber}</span>
            </div>
            <div className="detail-item">
              <strong>Full Name:</strong>
              <span>{membership.fullName}</span>
            </div>
            <div className="detail-item">
              <strong>Email:</strong>
              <span>{membership.email}</span>
            </div>
            <div className="detail-item">
              <strong>Phone:</strong>
              <span>{membership.phone}</span>
            </div>
            <div className="detail-item">
              <strong>Address:</strong>
              <span>{membership.address}</span>
            </div>
            <div className="detail-item">
              <strong>Membership Type:</strong>
              <span>{membership.membershipType}</span>
            </div>
            <div className="detail-item">
              <strong>Start Date:</strong>
              <span>{formatDate(membership.startDate)}</span>
            </div>
            <div className="detail-item">
              <strong>End Date:</strong>
              <span>{formatDate(membership.endDate)}</span>
            </div>
            <div className="detail-item">
              <strong>Status:</strong>
              <span className={`status-badge ${membership.status}`}>
                {membership.status.toUpperCase()}
              </span>
            </div>
            <div className="detail-item">
              <strong>Amount:</strong>
              <span>${membership.amount}</span>
            </div>
          </div>

          {/* Update Form */}
          {membership.status !== 'cancelled' && (
            <form onSubmit={handleUpdate} className="form-container" style={{ marginTop: '20px' }}>
              <h3>Update Membership</h3>

              <div className="form-group">
                <label>Action *</label>
                <div className="radio-group">
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="action"
                      value="extend"
                      checked={action === 'extend'}
                      onChange={(e) => setAction(e.target.value)}
                    />
                    Extend Membership
                  </label>
                  <label className="radio-label">
                    <input
                      type="radio"
                      name="action"
                      value="cancel"
                      checked={action === 'cancel'}
                      onChange={(e) => setAction(e.target.value)}
                    />
                    Cancel Membership
                  </label>
                </div>
              </div>

              {action === 'extend' && (
                <div className="form-group">
                  <label>Extension Period *</label>
                  <div className="radio-group">
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="extensionType"
                        value="6months"
                        checked={extensionType === '6months'}
                        onChange={(e) => setExtensionType(e.target.value)}
                      />
                      6 Months
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="extensionType"
                        value="1year"
                        checked={extensionType === '1year'}
                        onChange={(e) => setExtensionType(e.target.value)}
                      />
                      1 Year
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="extensionType"
                        value="2years"
                        checked={extensionType === '2years'}
                        onChange={(e) => setExtensionType(e.target.value)}
                      />
                      2 Years
                    </label>
                  </div>
                </div>
              )}

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Updating...' : action === 'extend' ? 'Extend Membership' : 'Cancel Membership'}
                </button>
                <button type="button" className="btn-secondary" onClick={handleReset}>
                  Reset
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default UpdateMembership;