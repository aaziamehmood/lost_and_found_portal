import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login({ setIsLoggedIn, setIsAdmin }) {
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      // backend should return { token, user: { ..., isAdmin: true/false } }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // update app state
      setIsLoggedIn(true);
      setIsAdmin(data.user.role === "admin");

      // redirect based on role
      if (data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError("Network error, please try again.");
    }
  };

  const handleReset = async () => {
    setResetMessage("");
    if (!resetEmail || !resetPassword) {
      setResetMessage("Please enter email and new password.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, newPassword: resetPassword }),
      });

      const data = await res.json();
      setResetMessage(data.message || "Done");

      if (res.ok) {
        // optional: setResetMode(false);
      }
    } catch (err) {
      setResetMessage("Error resetting password, try again.");
    }
  };

  return (
    <section style={{ marginTop: "90px" }}>
      <div className="form-card">
        <h2 className="form-title">Welcome back</h2>
        <p className="form-subtitle">
          Log in to view your dashboard, track items and manage reports.
        </p>

        {error && (
          <p style={{ color: "red", marginBottom: "0.5rem" }}>{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">University email</label>
            <input
              className="form-input"
              type="email"
              name="email"
              placeholder="you@university.edu"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-field">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-footer">
            <button type="submit" className="btn btn-primary">
              Login
            </button>
            <span style={{ fontSize: "0.85rem" }}>
              No account?{" "}
              <Link
                to="/register"
                style={{ color: "var(--color-primary)", fontWeight: 500 }}
              >
                Sign up
              </Link>
            </span>
          </div>
        </form>

        <button
          type="button"
          onClick={() => setResetMode((prev) => !prev)}
          style={{
            marginTop: "0.75rem",
            fontSize: "0.85rem",
            background: "none",
            border: "none",
            color: "var(--color-primary)",
            cursor: "pointer",
            padding: 0,
          }}
        >
          {resetMode ? "Close reset password" : "Forgot password?"}
        </button>

        {resetMode && (
          <div style={{ marginTop: "0.75rem" }}>
            <div className="form-field">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="you@university.edu"
              />
            </div>
            <div className="form-field">
              <label className="form-label">New password</label>
              <input
                className="form-input"
                type="password"
                value={resetPassword}
                onChange={(e) => setResetPassword(e.target.value)}
                placeholder="Enter new password"
              />
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
            >
              Reset password
            </button>
            {resetMessage && (
              <p style={{ fontSize: "0.8rem", marginTop: "0.35rem" }}>
                {resetMessage}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default Login;
