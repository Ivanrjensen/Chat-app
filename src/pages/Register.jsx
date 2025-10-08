import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser, extractApiError } from "../lib/api";
import "./Register.css";

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    avatar: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setOk("");
    try {
      await registerUser(form);
      setOk("Registrering lyckades! Du skickas till login…");
      setTimeout(() => nav("/login", { replace: true }), 800);
    } catch (err) {
      setError(extractApiError(err)); // Visar API-fel: "Username or email already exists"
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="register-wrap">
      <div className="register-card">
        <h1>Registrera</h1>
        <p className="register-sub">Skapa ett konto för att börja chatta.</p>

        <form className="register-form" onSubmit={onSubmit}>
          <input
            className="input"
            placeholder="Användarnamn"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />
          <input
            className="input"
            placeholder="E-post"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            className="input"
            type="password"
            placeholder="Lösenord"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <input
            className="input"
            placeholder="Avatar URL (valfritt)"
            value={form.avatar}
            onChange={(e) => setForm({ ...form, avatar: e.target.value })}
          />
          <button className="btn" disabled={loading}>
            {loading ? "Skapar konto..." : "Registrera"}
          </button>
        </form>

        {error && (
          <p style={{ color: "#ff7171", marginTop: "12px" }}>{error}</p>
        )}
        {ok && <p style={{ color: "#25d366", marginTop: "12px" }}>{ok}</p>}

        <p style={{ marginTop: "16px" }}>
          Har du konto? <Link to="/login">Logga in</Link>
        </p>
      </div>
    </div>
  );
}
