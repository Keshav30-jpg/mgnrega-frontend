import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function handleLogin(e) {
    e.preventDefault();
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const match = users.find((u) => u.email === email && u.password === password);

    if (match) {
      localStorage.setItem("user", JSON.stringify(match));
      setUser(match);
      navigate("/dashboard");
    } else {
      setError("Invalid email or password");
    }
  }

  return (
    <div className="auth-container">
      <h2>🔐 Login</h2>
      <form onSubmit={handleLogin}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        {error && <p className="error">{error}</p>}

        <button type="submit" className="btn-primary">Login</button>
      </form>
      <p className="link-text">
        Don’t have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}
