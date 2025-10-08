import React from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import "./styles.css";
import App from "./App";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Chat from "./pages/Chat";
import { loadAuth, isTokenValid } from "./lib/auth";

function AuthRoute({ children }) {
  const auth = loadAuth();
  if (!auth?.token || !isTokenValid(auth.token)) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
function PublicOnly({ children }) {
  const auth = loadAuth();
  if (auth?.token && isTokenValid(auth.token)) {
    return <Navigate to="/chat" replace />;
  }
  return children;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: <Navigate to="/chat" replace />,
      },
      {
        path: "/login",
        element: (
          <PublicOnly>
            <Login />
          </PublicOnly>
        ),
      },
      {
        path: "/register",
        element: (
          <PublicOnly>
            <Register />
          </PublicOnly>
        ),
      },
      {
        path: "/chat",
        element: (
          <AuthRoute>
            <Chat />
          </AuthRoute>
        ),
      },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);

