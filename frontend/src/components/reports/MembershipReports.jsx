import React, { useState, useEffect } from 'react';
import { reportsAPI } from '../../services/api';

const MembershipReports = () => {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [filters, setFilters] = useState({
    status: '',
    membershipType: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await reportsAPI.getMembershipReports(filters);

      if (response.data.success) {
        setReports(response.data.data);
        setStats(response.data.stats);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchReports();
  };

  const handleReset = () => {
    setFilters({
      status: '',
      membershipType: '',
      startDate: '',
      endDate: '',
    });
    setTimeout(() => fetchReports(), 100);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US');
  };

  return (
    <div className="page-container">
      <h2>Membership Reports</h2>

      {message && <div className="message error">{message}</div>}

      {/* Statistics */}
      {stats && (
        <div className="stats-container">
          <div className="stat-card">
            <h4>Total Memberships</h4>
            <p className="stat-value">{stats.total}</p>
          </div>
          <div className="stat-card">
            <h4>Active</h4>
            <p className="stat-value">{stats.active}</p>
          </div>
          <div className="stat-card">
            <h4>Expired</h4>
            <p className="stat-value">{stats.expired}</p>
          </div>
          <div className="stat-card">
            <h4>Cancelled</h4>
            <p className="stat-value">{stats.cancelled}</p>
          </div>
          <div className="stat-card">
            <h4>Total Revenue</h4>
            <p className="stat-value">${stats.totalRevenue}</p>
          </div>
        </div>
      )}

      {/* Filters */}
      <form onSubmit={handleFilterSubmit} className="filter-form">
        <div className="filter-group">
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="membershipType">Type</label>
          <select
            id="membershipType"
            name="membershipType"
            value={filters.membershipType}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="6months">6 Months</option>
            <option value="1year">1 Year</option>
            <option value="2years">2 Years</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="startDate">Start Date</label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="endDate">End Date</label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
          />
        </div>

        <div className="filter-actions">
          <button type="submit" className="btn-primary">
            Apply Filters
          </button>
          <button type="button" className="btn-secondary" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      {/* Reports Table */}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Membership #</th>
                <th>Name</th>
                <th>Email</th>
                <th>Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {reports.length > 0 ? (
                reports.map((membership) => (
                  <tr key={membership._id}>
                    <td>{membership.membershipNumber}</td>
                    <td>{membership.fullName}</td>
                    <td>{membership.email}</td>
                    <td>{membership.membershipType}</td>
                    <td>{formatDate(membership.startDate)}</td>
                    <td>{formatDate(membership.endDate)}</td>
                    <td>${membership.amount}</td>
                    <td>
                      <span className={`status-badge ${membership.status}`}>
                        {membership.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center' }}>
                    No memberships found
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

export default MembershipReports;