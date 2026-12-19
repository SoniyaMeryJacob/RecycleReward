import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, useNavigate } from "react-router-dom";

import {
  Recycle,
  LayoutDashboard,
  LogOut,
  Layers,
  Gift,
  Users,
  Truck,
  Coins,
  Menu,
  X,
} from "lucide-react";

import { logout } from "../features/auth/authSlice";
import { apiSlice } from "../services/apiSlice";

import "./DashboardLayout.css";

function DashboardLayout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(apiSlice.util.resetApiState());
    navigate("/login", { replace: true });
  };

  return (
    <div className="dashboard-layout">
      <aside className={`dashboard-sidebar ${menuOpen ? "menu-open" : ""}`}>
        <div className="sidebar-brand">
          <Recycle size={30} />
          <h2>RecycleRewards</h2>

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="dashboard-sidebar-menu"
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        <div className="sidebar-menu" id="dashboard-sidebar-menu">
          <nav className="sidebar-nav">
            <NavLink to={`/${user.role}/dashboard`} onClick={closeMenu}>
              <LayoutDashboard size={20} />
              Dashboard
            </NavLink>

            {user.role === "admin" && (
              <>
                <NavLink to="/admin/categories" onClick={closeMenu}>
                  <Layers size={20} />
                  Waste Categories
                </NavLink>

                <NavLink to="/admin/rewards" onClick={closeMenu}>
                  <Gift size={20} />
                  Rewards
                </NavLink>

                <NavLink to="/admin/users" onClick={closeMenu}>
                  <Users size={20} />
                  Users & Partners
                </NavLink>

                <NavLink to="/admin/pickups" onClick={closeMenu}>
                  <Truck size={20} />
                  Pickup Requests
                </NavLink>
              </>
            )}

            {user.role === "resident" && (
              <>
                <NavLink to="/resident/pickups" onClick={closeMenu}>
                  <Truck size={20} />
                  My Pickups
                </NavLink>

                <NavLink to="/resident/wallet" onClick={closeMenu}>
                  <Coins size={20} />
                  My Wallet
                </NavLink>

                <NavLink to="/resident/rewards" onClick={closeMenu}>
                  <Gift size={20} />
                  Rewards Store
                </NavLink>
              </>
            )}

            {user.role === "partner" && (
              <NavLink to="/partner/pickups" onClick={closeMenu}>
                <Truck size={20} />
                Manage Pickups
              </NavLink>
            )}
          </nav>

          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h3>Welcome, {user?.name}</h3>

            <span className="user-role">{user?.role}</span>
          </div>

          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;
