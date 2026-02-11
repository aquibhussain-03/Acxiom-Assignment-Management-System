import { useState } from 'react';
import { maintenanceAPI } from '../../services/api';
import { validateForm } from '../../utils/validation';

const AddMembership = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    username: '', // Optional: if empty, auto-generated
    membershipType: '6months', // Default selection
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error for this field
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: '',
      });
    }
  };

  const validate = () => {
    const validationRules = {
      fullName: { required: true, label: 'Full Name' },
      email: { required: true, email: true, label: 'Email' },
      phone: { required: true, phone: true, label: 'Phone' },
      address: { required: true, label: 'Address' },
      membershipType: { required: true, label: 'Membership Type' },
    };

    const result = validateForm(formData, validationRules);
    setErrors(result.errors);
    return result.isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!validate()) {
      setMessage('Please fill all required fields correctly');
      return;
    }

    setLoading(true);

    try {
      const response = await maintenanceAPI.addMembership(formData);

      if (response.data.success) {
        const { membershipNumber } = response.data.data;
        const { username, userCreated } = response.data;

        let msg = `Membership created successfully! Membership Number: ${membershipNumber}`;
        if (userCreated && username) {
          msg += `\n\nNew user account created:\nUsername: ${username}\nPassword: Password123\n\n(Please inform the user to change their password after first login)`;
        }

        setMessage(msg);

        // Reset form
        setFormData({
          fullName: '',
          email: '',
          phone: '',
          address: '',
          username: '',
          membershipType: '6months',
        });
        setErrors({});
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create membership');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      address: '',
      username: '',
      membershipType: '6months',
    });
    setErrors({});
    setMessage('');
  };

  return (
    <div className="page-container">
      <h2>Add Membership</h2>

      {message && (
        <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-container">
        <div className="form-group">
          <label htmlFor="fullName">Full Name *</label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className={errors.fullName ? 'error' : ''}
          />
          {errors.fullName && <span className="error-text">{errors.fullName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={errors.email ? 'error' : ''}
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="username">Username (optional)</label>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={errors.username ? 'error' : ''}
            placeholder="Leave empty to auto-generate"
          />
          <small style={{ color: '#666', fontSize: '0.85em' }}>
            If left empty, username will be auto-generated from email
          </small>
          {errors.username && <span className="error-text">{errors.username}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone (10 digits) *</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={errors.phone ? 'error' : ''}
            maxLength="10"
          />
          {errors.phone && <span className="error-text">{errors.phone}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="address">Address *</label>
          <textarea
            id="address"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className={errors.address ? 'error' : ''}
            rows="3"
          />
          {errors.address && <span className="error-text">{errors.address}</span>}
        </div>

        <div className="form-group">
          <label>Membership Type *</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="membershipType"
                value="6months"
                checked={formData.membershipType === '6months'}
                onChange={handleChange}
              />
              6 Months
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="membershipType"
                value="1year"
                checked={formData.membershipType === '1year'}
                onChange={handleChange}
              />
              1 Year
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="membershipType"
                value="2years"
                checked={formData.membershipType === '2years'}
                onChange={handleChange}
              />
              2 Years
            </label>
          </div>
          {errors.membershipType && <span className="error-text">{errors.membershipType}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create Membership'}
          </button>
          <button type="button" className="btn-secondary" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMembership;