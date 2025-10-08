import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../lib/api";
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
      const { token } = await loginUser(form);
      const decoded = decodeToken(token);
      const user = {
        id: decoded?.sub || decoded?.id,
        username: decoded?.username || form.username,
        email: decoded?.email,
        avatar: decoded?.avatar || "https://i.pravatar.cc/200",
      };
      saveAuth({ token, user });
      nav("/chat", { replace: true });
    } catch (err) {
      const msg = (err?.message || "").toLowerCase();
      setError(
        msg.includes("invalid")
          ? "Invalid credentials"
          : err?.message || "Något gick fel vid inloggning."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card login-card">
      <h1>Logga in</h1>

      <form className="login-form" onSubmit={onSubmit}>
        <input
          className="input"
          placeholder="Användarnamn"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          className="input"
          placeholder="Lösenord"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Loggar in..." : "Logga in"}
        </button>
      </form>

      {error && <p style={{ color: "#ff7171", marginTop: 12 }}>{error}</p>}

      <p style={{ marginTop: 16 }}>
        Ny här? <Link to="/register">Skapa konto</Link>
      </p>
    </div>
  );
}
