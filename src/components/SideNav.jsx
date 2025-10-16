import React from "react";
import { useNavigate } from "react-router-dom";
import { loadAuth, clearAuth } from "../lib/auth";
import "./SideNav.css";

export default function SideNav() {
  const auth = loadAuth();
  const user = auth?.user || {};

  const name = user.username || "Användare";
  const email = user.email;
  const avatar = user.avatar || "https://i.pravatar.cc/96";

  const nav = useNavigate();

  function logout() {
    clearAuth();
    nav("/login", { replace: true });
  }

  return (
    <aside className="sidenav-root">
      <div className="sidenav-user">
        <img
          className="sidenav-avatar"
          src={avatar}
          alt={name}
          width="48"
          height="48"
          referrerPolicy="no-referrer"
        />
        <div>
          <div className="sidenav-username">{name}</div>
          {email && <div className="sidenav-email">{email}</div>}
        </div>
      </div>

      <div className="sidenav-spacer" />
      <button className="btn" onClick={logout}>
        Logga ut
      </button>
    </aside>
  );
}
