import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { registerUser } from "../services/auth";
import { isNuEmail } from "../utils/email";
import "./Register.css";

function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = ["/checkout", "/orders"].includes(
    location.state?.returnTo
  )
    ? location.state.returnTo
    : undefined;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [campus, setCampus] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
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

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await registerUser({
        name: name.trim(),
        email: email.trim(),
        campus: campus.trim(),
        password,
      });

      navigate("/login", {
        replace: true,
        state: {
          registrationSuccess:
            "Your account has been created. Sign in to continue.",
          ...(returnTo ? { returnTo } : {}),
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="register-page"
      id="main-content"
      tabIndex="-1"
    >
      <div className="register-container">
        <header className="register-heading">
          <h1>Create your account</h1>
          <p>Join the Bulldog Exchange community</p>
        </header>

        <form className="register-form" onSubmit={handleSubmit}>
          <div className="register-field">
            <label htmlFor="register-name">Full name</label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              required
              maxLength={100}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError("");
              }}
              disabled={loading}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              placeholder="name@nu.edu.ph"
              autoComplete="email"
              required
              aria-describedby="register-email-hint"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              disabled={loading}
            />
            <small id="register-email-hint">
              Only NU email addresses ending in @nu.edu.ph are accepted.
            </small>
          </div>

          <div className="register-field">
            <label htmlFor="register-campus">Campus</label>
            <input
              id="register-campus"
              type="text"
              placeholder="e.g. Manila"
              autoComplete="organization"
              required
              maxLength={100}
              value={campus}
              onChange={(event) => {
                setCampus(event.target.value);
                setError("");
              }}
              disabled={loading}
            />
          </div>

          <div className="register-field">
            <label htmlFor="register-password">Password</label>
            <div className="password-input-control">
              <input
                id="register-password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                disabled={loading}
                aria-describedby="register-password-hint"
              />
              <button
                type="button"
                className="password-visibility-toggle"
                aria-label={
                  showPasswords
                    ? "Hide passwords"
                    : "Show passwords"
                }
                aria-pressed={showPasswords}
                onClick={() =>
                  setShowPasswords((visible) => !visible)
                }
                disabled={loading}
              >
                {showPasswords ? "Hide" : "Show"}
              </button>
            </div>
            <small id="register-password-hint">
              Use 12 to 128 characters.
            </small>
          </div>

          <div className="register-field">
            <label htmlFor="register-confirm-password">
              Confirm password
            </label>
            <div className="password-input-control">
              <input
                id="register-confirm-password"
                type={showPasswords ? "text" : "password"}
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                required
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setError("");
                }}
                disabled={loading}
                aria-invalid={
                  error === "Passwords do not match."
                }
                aria-describedby={
                  error === "Passwords do not match."
                    ? "register-error"
                    : undefined
                }
              />
            </div>
          </div>

          {error && (
            <p
              id="register-error"
              className="register-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            className="register-submit-button"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>

          <p className="register-login-link">
            Already have an account?{" "}
            <Link
              to="/login"
              state={returnTo ? { returnTo } : undefined}
            >
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

export default Register;
