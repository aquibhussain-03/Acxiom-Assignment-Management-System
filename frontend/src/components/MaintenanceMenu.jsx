import React from 'react';
import { Link, Outlet } from 'react-router-dom';

const MaintenanceMenu = () => {
  return (
    <div className="page-container">
      <h2>Maintenance Module</h2>
      <p className="info-text">Manage memberships and system data (Admin Access Only)</p>

      <div className="submenu">
        <Link to="/maintenance/add" className="submenu-link">
          Add Membership
        </Link>
        <Link to="/maintenance/update" className="submenu-link">
          Update Membership
        </Link>
      </div>

      <Outlet />
    </div>
  );
};

export default MaintenanceMenu;