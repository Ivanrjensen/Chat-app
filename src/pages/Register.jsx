import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../lib/api";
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
      await registerUser({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        avatar: form.avatar?.trim() || "https://i.pravatar.cc/200",
      });
      setOk("Konto skapat! Du skickas till inloggningen...");
      setTimeout(() => nav("/login", { replace: true }), 900);
    } catch (err) {
      const msg = err?.message || "Något gick fel.";
      setError(
        msg.includes("Username") || msg.includes("exists")
          ? "Username or email already exists"
          : msg
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card register-card">
      <h1>Skapa konto</h1>
      <p style={{ color: "var(--muted)" }}>
        Registrera dig för att börja chatta.
      </p>

      {/* ✨ Uppdaterad rad här */}
      <form className="register-form" onSubmit={onSubmit}>
        <input
          className="input"
          placeholder="Användarnamn"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          className="input"
          placeholder="E-post"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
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
        <input
          className="input"
          placeholder="Avatar URL (valfritt)"
          value={form.avatar}
          onChange={(e) => setForm({ ...form, avatar: e.target.value })}
        />
        <button className="btn btn-primary" disabled={loading}>
          {loading ? "Skapar..." : "Registrera"}
        </button>
      </form>

      {error && <p style={{ color: "#ff7171", marginTop: 12 }}>{error}</p>}
      {ok && <p style={{ color: "#25d366", marginTop: 12 }}>{ok}</p>}

      <p style={{ marginTop: 16 }}>
        Har du konto? <Link to="/login">Logga in</Link>
      </p>
    </div>
  );
}
