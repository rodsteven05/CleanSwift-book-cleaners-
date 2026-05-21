import type { NavigateFunction } from "react-router";

type Role = "customer" | "cleaner" | "admin";

const ROLE_REDIRECTS: Record<Role, string> = {
  customer: "/customer-dashboard",
  cleaner: "/cleaner-dashboard",
  admin: "/admin-dashboard",
};

const SUPPORTED_ROLES = Object.keys(ROLE_REDIRECTS) as Role[];

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function getRedirectPath(role: string): string {
  return ROLE_REDIRECTS[role as Role] ?? ROLE_REDIRECTS.customer;
}

export function redirectByRole(navigate: NavigateFunction, role: string): void {
  navigate(getRedirectPath(role), { replace: true });
}

export function isSupportedRole(role: string): role is Role {
  return SUPPORTED_ROLES.includes(role as Role);
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case "customer":
      return "Customer";
    case "cleaner":
      return "Cleaner";
    case "admin":
      return "Admin";
    default:
      return "Customer";
  }
}

export async function login({
  email,
  password,
  name = "",
  role = "customer",
}: {
  email: string;
  password: string;
  name?: string;
  role?: string;
}) {
  const trimmedEmail = String(email ?? "").trim();
  const trimmedPassword = String(password ?? "").trim();
  const normalizedRole = isSupportedRole(role) ? role : "customer";

  if (!trimmedEmail) {
    throw new Error("Email is required.");
  }

  if (!trimmedPassword) {
    throw new Error("Password is required.");
  }

  await delay(500);

  return {
    role: normalizedRole,
    user: {
      name: String(name ?? "").trim() || trimmedEmail.split("@")[0] || "User",
      email: trimmedEmail,
      role: normalizedRole,
    },
  };
}
