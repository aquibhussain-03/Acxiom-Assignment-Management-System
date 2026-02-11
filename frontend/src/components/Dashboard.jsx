import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { reportsAPI } from '../services/api';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const response = await reportsAPI.getDashboardStats();

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US');
  };

  return (
    <div className="page-container">
      <h2>Dashboard</h2>
      <p className="welcome-text">
        Welcome back, <strong>{user?.fullName}</strong>! You are logged in as{' '}
        <strong>{user?.role}</strong>.
      </p>

      {loading ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          {/* Statistics Overview */}
          {stats && (
            <>
              <div className="stats-container">
                <div className="stat-card">
                  <h4>Total Memberships</h4>
                  <p className="stat-value">{stats.counts.totalMemberships}</p>
                </div>
                <div className="stat-card">
                  <h4>Active Memberships</h4>
                  <p className="stat-value">{stats.counts.activeMemberships}</p>
                </div>
                <div className="stat-card">
                  <h4>Total Events</h4>
                  <p className="stat-value">{stats.counts.totalEvents}</p>
                </div>
                <div className="stat-card">
                  <h4>Upcoming Events</h4>
                  <p className="stat-value">{stats.counts.upcomingEvents}</p>
                </div>
                <div className="stat-card">
                  <h4>Total Revenue</h4>
                  <p className="stat-value">${stats.revenue.totalRevenue}</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions">
                <h3>Quick Actions</h3>
                <div className="action-buttons">
                  {isAdmin() && (
                    <>
                      <Link to="/maintenance/add" className="action-btn">
                        Add Membership
                      </Link>
                      <Link to="/maintenance/update" className="action-btn">
                        Update Membership
                      </Link>
                    </>
                  )}
                  <Link to="/transactions" className="action-btn">
                    Register for Event
                  </Link>
                  <Link to="/reports" className="action-btn">
                    View Reports
                  </Link>
                </div>
              </div>

              {/* Recent Memberships */}
              {isAdmin() && stats.recentMemberships && stats.recentMemberships.length > 0 && (
                <div className="recent-section">
                  <h3>Recent Memberships</h3>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Membership #</th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Type</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentMemberships.map((membership) => (
                          <tr key={membership._id}>
                            <td>{membership.membershipNumber}</td>
                            <td>{membership.fullName}</td>
                            <td>{membership.email}</td>
                            <td>{membership.membershipType}</td>
                            <td>
                              <span className={`status-badge ${membership.status}`}>
                                {membership.status}
                              </span>
                            </td>
                            <td>{formatDate(membership.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Recent Transactions */}
              {stats.recentTransactions && stats.recentTransactions.length > 0 && (
                <div className="recent-section">
                  <h3>Recent Transactions</h3>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Transaction #</th>
                          <th>User</th>
                          <th>Event</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recentTransactions.map((transaction) => (
                          <tr key={transaction._id}>
                            <td>{transaction.transactionNumber}</td>
                            <td>{transaction.userId?.fullName || 'N/A'}</td>
                            <td>{transaction.eventId?.eventName || 'N/A'}</td>
                            <td>${transaction.amount}</td>
                            <td>
                              <span className={`status-badge ${transaction.attendanceStatus}`}>
                                {transaction.attendanceStatus}
                              </span>
                            </td>
                            <td>{formatDate(transaction.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;