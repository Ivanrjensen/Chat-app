import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import SideNav from "./components/SideNav";
import { loadAuth } from "./lib/auth";

export default function App() {
  const location = useLocation();
  const isAuthRoute = ["/login", "/register"].includes(location.pathname);
  const auth = loadAuth();

  return (
    <div className="layout">
      {!isAuthRoute && auth?.user && (
        <aside className="sidenav">
          <SideNav user={auth.user} />
        </aside>
      )}
      <main>
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
