import React from "react";
import { useNavigate } from "react-router-dom";
import { clearAuth, loadAuth } from "../lib/auth";
import "./SideNav.css";

export default function SideNav() {
  const nav = useNavigate();
  const auth = loadAuth();

  function logout() {
    clearAuth();
    nav("/login", { replace: true });
  }

  return (
    <div className="sidenav-root">
      <div className="sidenav-user">
        <img
          className="sidenav-avatar"
          src={auth?.user?.avatar || "https://i.pravatar.cc/200"}
          alt="avatar"
        />
        <div>
          <div className="sidenav-username">
            {auth?.user?.username || "Användare"}
          </div>
          <div className="sidenav-email">{auth?.user?.email}</div>
        </div>
      </div>

      <div className="sidenav-spacer" />
      <button className="btn" onClick={logout}>
        Logga ut
      </button>
    </div>
  );
}
