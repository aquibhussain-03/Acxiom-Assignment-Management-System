import React, { useState, useEffect } from 'react';
import { transactionsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const EventTransactions = () => {
  const { isAdmin } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [availableEvents, setAvailableEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const [registerData, setRegisterData] = useState({
    eventId: '',
    paymentMethod: 'cash',
  });

  useEffect(() => {
    fetchTransactions();
    fetchAvailableEvents();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);

    try {
      const response = isAdmin()
        ? await transactionsAPI.getAllTransactions()
        : await transactionsAPI.getMyTransactions();

      if (response.data.success) {
        setTransactions(response.data.data);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableEvents = async () => {
    try {
      const response = await transactionsAPI.getAvailableEvents();

      if (response.data.success) {
        setAvailableEvents(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch available events');
    }
  };

  const handleRegisterChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!registerData.eventId) {
      setMessage('Please select an event');
      return;
    }

    setLoading(true);

    try {
      const response = await transactionsAPI.registerForEvent(registerData);

      if (response.data.success) {
        setMessage('Successfully registered for event!');
        setShowRegisterForm(false);
        setRegisterData({
          eventId: '',
          paymentMethod: 'cash',
        });
        fetchTransactions();
        fetchAvailableEvents();
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to register for event');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async (transactionId) => {
    if (!window.confirm('Are you sure you want to cancel this registration?')) {
      return;
    }

    try {
      const response = await transactionsAPI.cancelRegistration(transactionId);

      if (response.data.success) {
        setMessage('Registration cancelled successfully');
        fetchTransactions();
        fetchAvailableEvents();
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to cancel registration');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US');
  };

  return (
    <div className="page-container">
      <h2>Event Transactions</h2>

      {message && (
        <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      {/* Register for Event Button */}
      <div style={{ marginBottom: '20px' }}>
        <button
          className="btn-primary"
          onClick={() => setShowRegisterForm(!showRegisterForm)}
        >
          {showRegisterForm ? 'Hide Registration Form' : 'Register for Event'}
        </button>
      </div>

      {/* Registration Form */}
      {showRegisterForm && (
        <form onSubmit={handleRegisterSubmit} className="form-container">
          <h3>Register for Event</h3>

          <div className="form-group">
            <label htmlFor="eventId">Select Event *</label>
            <select
              id="eventId"
              name="eventId"
              value={registerData.eventId}
              onChange={handleRegisterChange}
              required
            >
              <option value="">-- Select Event --</option>
              {availableEvents.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.eventName} - {formatDate(event.eventDate)} ({event.capacity - event.registeredCount} slots left)
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="paymentMethod">Payment Method *</label>
            <select
              id="paymentMethod"
              name="paymentMethod"
              value={registerData.paymentMethod}
              onChange={handleRegisterChange}
              required
            >
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="netbanking">Net Banking</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowRegisterForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Transactions Table */}
      <h3>My Transactions</h3>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction #</th>
                <th>Event</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length > 0 ? (
                transactions.map((transaction) => (
                  <tr key={transaction._id}>
                    <td>{transaction.transactionNumber}</td>
                    <td>{transaction.eventId?.eventName || 'N/A'}</td>
                    <td>{formatDate(transaction.registrationDate)}</td>
                    <td>${transaction.amount}</td>
                    <td>{transaction.paymentMethod}</td>
                    <td>
                      <span className={`status-badge ${transaction.attendanceStatus}`}>
                        {transaction.attendanceStatus}
                      </span>
                    </td>
                    <td>
                      {transaction.attendanceStatus === 'registered' && (
                        <button
                          className="btn-danger"
                          onClick={() => handleCancelRegistration(transaction._id)}
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center' }}>
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EventTransactions;