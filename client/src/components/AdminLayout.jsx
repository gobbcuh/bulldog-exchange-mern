
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AdminLayout.css";

function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span>BULLDOG</span> EXCHANGE
          <small>ADMINISTRATION</small>
        </div>

        <nav className="admin-navigation">
          <NavLink to="/admin" end>
            Dashboard
          </NavLink>
          <NavLink to="/admin/products">
            Products
          </NavLink>
          <NavLink to="/admin/orders">
            Orders
          </NavLink>
          <Link to="/">View storefront</Link>
        </nav>

        <div className="admin-sidebar-footer">
          <div>
            <p>{user?.name || "Administrator"}</p>
            <span>Admin account</span>
          </div>
          <button type="button" onClick={handleSignOut}>
            Sign out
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
