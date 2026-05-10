import { Navigate } from "react-router";

export function AdminLoginPage() {
  return <Navigate to="/login" replace state={{ role: "admin", mode: "login", from: "/admin/login" }} />;
}