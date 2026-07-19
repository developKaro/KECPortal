import { NavLink } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import CelebrationIcon from "@mui/icons-material/Celebration";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import BusinessIcon from "@mui/icons-material/Business";
import BadgeIcon from "@mui/icons-material/Badge";
import PaymentsIcon from "@mui/icons-material/Payments";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import SettingsIcon from "@mui/icons-material/Settings";

const menuStyle = ({ isActive }) => ({
  fontWeight: isActive ? 600 : 500,
});

const SideBarMenu = ({ collapsed }) => {
  return (
    <nav className="sidebar-menu">

      <NavLink to="/" style={menuStyle}>
        <DashboardIcon />
        {!collapsed && <span>Dashboard</span>}
      </NavLink>

      <NavLink to="/Customer" style={menuStyle}>
        <PeopleIcon />
        {!collapsed && <span>Customers</span>}
      </NavLink>

      <NavLink to="/Event" style={menuStyle}>
        <CelebrationIcon />
        {!collapsed && <span>Events</span>}
      </NavLink>

      <NavLink to="/Vendor" style={menuStyle}>
        <BusinessIcon />
        {!collapsed && <span>Vendors</span>}
      </NavLink>

      <NavLink to="/Investor" style={menuStyle}>
        <AccountBalanceWalletIcon />
        {!collapsed && <span>Investors</span>}
      </NavLink>

      <NavLink to="/Employee" style={menuStyle}>
        <BadgeIcon />
        {!collapsed && <span>Employees</span>}
      </NavLink>

      <NavLink to="/Payment" style={menuStyle}>
        <PaymentsIcon />
        {!collapsed && <span>Payments</span>}
      </NavLink>

      <NavLink to="/Expense" style={menuStyle}>
        <ReceiptLongIcon />
        {!collapsed && <span>Expenses</span>}
      </NavLink>

      <NavLink to="/Settings" style={menuStyle}>
        <SettingsIcon />
        {!collapsed && <span>Settings</span>}
      </NavLink>

    </nav>
  );
};

export default SideBarMenu;