
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthenticated, signOut } = useAuth();
  const { cart } = useCart();
  const uniqueCartItems = cart.length;

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "D";
  const cartLabel =
    uniqueCartItems > 0
      ? `Shopping cart, ${uniqueCartItems} different ${
          uniqueCartItems === 1 ? "item" : "items"
        }`
      : "Shopping cart, empty";

  function handleLogout() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <header className="site-header">
      <nav className="navbar">
        <Link className="navbar-brand" to="/">
          <span>BULLDOG</span>EXCHANGE
        </Link>

        <div className="navbar-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "active" : ""
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/shop"
            className={({ isActive }) =>
              isActive ? "active" : ""
            }
          >
            Shop
          </NavLink>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              isActive ? "active" : ""
            }
          >
            About
          </NavLink>

          {user?.role === "user" && (
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              Orders
            </NavLink>
          )}

          <NavLink
            className={({ isActive }) =>
              isActive ? "cart-link active" : "cart-link"
            }
            to="/cart"
            aria-label={cartLabel}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </svg>
            {uniqueCartItems > 0 && (
              <span className="cart-count" aria-hidden="true">
                {uniqueCartItems > 99 ? "99+" : uniqueCartItems}
              </span>
            )}
          </NavLink>

          {isAuthenticated ? (
            <div className="navbar-account">
              <span
                className="profile-avatar"
                title={user?.name || "Signed-in user"}
                aria-label={`Signed in as ${user?.name || "user"}`}
                role="img"
              >
                {initial}
              </span>

              <button
                type="button"
                className="navbar-logout"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link
              className="navbar-sign-in"
              to="/login"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
