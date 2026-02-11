import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/dashboard">Event Management System</Link>
      </div>

      <ul className="navbar-menu">
        <li>
          <Link to="/dashboard">Dashboard</Link>
        </li>

        {isAdmin() && (
          <li>
            <Link to="/maintenance">Maintenance</Link>
          </li>
        )}

        <li>
          <Link to="/reports">Reports</Link>
        </li>

        <li>
          <Link to="/transactions">Transactions</Link>
        </li>
      </ul>

      <div className="navbar-user">
        <span className="user-info">
          {user?.fullName} ({user?.role})
        </span>
        <button onClick={handleLogout} className="btn-secondary">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;