
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../services/auth";
import { useAuth } from "../context/AuthContext";
import { isNuEmail } from "../utils/email";
import "./Login.css";

function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const registrationSuccess =
    location.state?.registrationSuccess;
  const returnTo = location.state?.returnTo;
  const adminReturnTo = [
    "/admin",
    "/admin/products",
    "/admin/orders",
  ].includes(returnTo)
    ? returnTo
    : "/admin";
  const customerReturnTo = ["/checkout", "/orders"].includes(returnTo)
    ? returnTo
    : "/shop";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) {
      return;
    }

    if (!isNuEmail(email)) {
      setError(
        "Use your NU email address ending in @nu.edu.ph."
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      const data = await loginUser(
        email.trim(),
        password
      );

      if (!data.token || !data.user) {
        throw new Error("Invalid login response.");
      }

      // Save the session and update shared authentication state.
      signIn(data.token, data.user);

      setPassword("");

      if (data.user.role === "admin") {
        navigate(adminReturnTo, { replace: true });
      } else {
        navigate(customerReturnTo, { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="login-page"
      id="main-content"
      tabIndex="-1"
    >
      <div className="login-container">
        <div className="login-heading">
          <h1>Welcome back</h1>
          <p>Sign in to your account</p>
        </div>

        <form
          className="login-form"
          onSubmit={handleSubmit}
        >
          {registrationSuccess && (
            <p className="login-success" role="status">
              {registrationSuccess}
            </p>
          )}

          <div className="login-field">
            <label htmlFor="login-email">
              Email
            </label>

            <input
              id="login-email"
              type="email"
              placeholder="name@nu.edu.ph"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              disabled={loading}
              aria-describedby={
                error ? "login-error" : "login-email-hint"
              }
            />
            <small id="login-email-hint">
              Use your NU email address ending in @nu.edu.ph.
            </small>
          </div>

          <div className="login-field">
            <label htmlFor="login-password">
              Password
            </label>

            <div className="password-input-control">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                disabled={loading}
                aria-describedby={error ? "login-error" : undefined}
              />
              <button
                type="button"
                className="password-visibility-toggle"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                aria-pressed={showPassword}
                onClick={() =>
                  setShowPassword((visible) => !visible)
                }
                disabled={loading}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {error && (
            <p
              id="login-error"
              className="login-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="login-submit-button"
            disabled={loading}
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

          <p className="login-signup-link">
            Don't have an account?{" "}
            <Link
              to="/register"
              state={
                ["/checkout", "/orders"].includes(returnTo)
                  ? { returnTo }
                  : undefined
              }
            >
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

export default Login;
