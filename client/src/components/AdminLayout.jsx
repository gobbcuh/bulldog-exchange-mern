
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AdminLayout.css";

function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const initial =
    user?.name?.trim()?.charAt(0)?.toUpperCase() || "A";

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div
      className={`admin-shell${sidebarCollapsed ? " admin-shell--collapsed" : ""}`}
    >
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="admin-brand">
            <span className="admin-brand-mark" aria-hidden="true">
              BX
            </span>
            <div className="admin-brand-name">
              <div>
                <span>BULLDOG</span> EXCHANGE
              </div>
              <small>ADMINISTRATION</small>
            </div>
          </div>
          <button
            className="admin-sidebar-toggle"
            type="button"
            aria-label={
              sidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            aria-controls="admin-navigation"
            aria-expanded={!sidebarCollapsed}
            title={
              sidebarCollapsed
                ? "Expand sidebar"
                : "Collapse sidebar"
            }
            onClick={() =>
              setSidebarCollapsed((collapsed) => !collapsed)
            }
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d={
                  sidebarCollapsed
                    ? "m9 18 6-6-6-6"
                    : "m15 18-6-6 6-6"
                }
              />
            </svg>
          </button>
        </div>

        <nav className="admin-navigation" id="admin-navigation">
          <NavLink
            to="/admin"
            end
            aria-label="Dashboard"
            title="Dashboard"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="8" height="8" rx="1" />
              <rect x="13" y="3" width="8" height="5" rx="1" />
              <rect x="13" y="10" width="8" height="11" rx="1" />
              <rect x="3" y="13" width="8" height="8" rx="1" />
            </svg>
            <span className="admin-navigation-label">
              Dashboard
            </span>
          </NavLink>
          <NavLink
            to="/admin/products"
            aria-label="Products"
            title="Products"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m3 7 9-4 9 4-9 4-9-4Z" />
              <path d="M3 7v10l9 4 9-4V7" />
              <path d="M12 11v10" />
            </svg>
            <span className="admin-navigation-label">
              Products
            </span>
          </NavLink>
          <NavLink
            to="/admin/orders"
            aria-label="Orders"
            title="Orders"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 4h-3v17h14V4h-3" />
              <rect x="8" y="2" width="8" height="4" rx="1" />
              <path d="m8 12 2 2 5-5M8 18h8" />
            </svg>
            <span className="admin-navigation-label">
              Orders
            </span>
          </NavLink>
          <Link
            to="/"
            aria-label="View storefront"
            title="View storefront"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 10h18l-2-6H5l-2 6Z" />
              <path d="M5 10v10h14V10M9 20v-6h6v6" />
            </svg>
            <span className="admin-navigation-label">
              View storefront
            </span>
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-account">
            <span
              className="admin-account-avatar"
              role="img"
              aria-label={`Signed in as ${user?.name || "Administrator"}`}
              title={user?.name || "Administrator"}
            >
              {initial}
            </span>
            <div className="admin-account-details">
              <p>{user?.name || "Administrator"}</p>
              <span>Admin account</span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Sign out"
            title="Sign out"
            onClick={handleSignOut}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 17l5-5-5-5M15 12H3" />
              <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
            </svg>
            <span className="admin-sidebar-action-label">
              Sign out
            </span>
          </button>
        </div>
      </aside>

      <main
        className="admin-main"
        id="main-content"
        tabIndex="-1"
      >
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
