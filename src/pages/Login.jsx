import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser, extractApiError } from "../lib/api";
import { decodeToken, saveAuth } from "../lib/auth";
import "./Login.css";

export default function Login() {
  const nav = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await loginUser(form);
      let { token, user } = res || {};
      if (!user && token) {
        const decoded = decodeToken(token);
        user = {
          id: decoded?.sub,
          username: decoded?.username,
          email: decoded?.email,
          avatar: decoded?.avatar,
        };
      }
      if (!token || !user)
        throw new Error("Login-svar saknar token/användare");
      saveAuth({ token, user });
      nav("/chat", { replace: true });
    } catch (err) {
      setError(extractApiError(err)); // Visar "Invalid credentials"
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1>Logga in</h1>
        <p className="login-sub">Välkommen tillbaka 👋</p>

        <form className="login-form" onSubmit={onSubmit}>
          <input
            className="input"
            placeholder="Användarnamn"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
          <input
            className="input"
            type="password"
            placeholder="Lösenord"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button className="btn" disabled={loading}>
            {loading ? "Loggar in..." : "Logga in"}
          </button>
        </form>

        {error && (
          <p style={{ color: "#ff7171", marginTop: "12px" }}>{error}</p>
        )}

        <p style={{ marginTop: "16px" }}>
          Ny här? <Link to="/register">Skapa konto</Link>
        </p>
      </div>
    </div>
  );
}
