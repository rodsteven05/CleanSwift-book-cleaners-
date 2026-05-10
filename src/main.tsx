
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import { AuthProvider } from "./app/components/AuthContext";
import "./styles/index.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error('Root element with id "root" was not found');
}

createRoot(root).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);
