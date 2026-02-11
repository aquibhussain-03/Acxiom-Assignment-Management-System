import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../../services/api';

const GuestList = () => {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    fetchGuests();
  }, []);

  const fetchGuests = async () => {
    try {
      const response = await userAPI.getUserGuests();
      setGuests(response.data.data);
    } catch (err) {
      setError('Failed to load guests');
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
    setSuccess('');

    try {
      const response = await userAPI.addGuest(formData);
      setGuests([...guests, response.data.data]);
      setFormData({ name: '', email: '', phone: '' });
      setSuccess('Guest added successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add guest');
    }
  };

  const handleDelete = async (guestId) => {
    if (window.confirm('Are you sure you want to remove this guest?')) {
      try {
        await userAPI.deleteGuest(guestId);
        setGuests(guests.filter((g) => g._id !== guestId));
        setSuccess('Guest removed successfully!');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError('Failed to remove guest');
      }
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
            <h1>Guest List</h1>
            <p>Manage your event guests</p>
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
        {success && <div className="message success">{success}</div>}

        <div className="guest-management-container">
          <div className="add-guest-section">
            <h2>Add New Guest</h2>
            <form onSubmit={handleSubmit} className="guest-form">
              <div className="form-group">
                <label>Guest Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter guest name"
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
                  placeholder="Enter email address"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Add Guest
              </button>
            </form>
          </div>

          <div className="guest-list-section">
            <h2>Your Guests ({guests.length})</h2>

            {guests.length === 0 ? (
              <div className="empty-state">
                <h3>No guests added yet</h3>
                <p>Start adding guests to your event</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Added On</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {guests.map((guest, index) => (
                      <tr key={guest._id}>
                        <td>{index + 1}</td>
                        <td>{guest.name}</td>
                        <td>{guest.email}</td>
                        <td>{guest.phone}</td>
                        <td>{new Date(guest.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            className="btn-small btn-danger"
                            onClick={() => handleDelete(guest._id)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuestList;
