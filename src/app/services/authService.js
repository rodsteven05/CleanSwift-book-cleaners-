const ROLE_REDIRECTS = {
  customer: "/customer-dashboard",
  cleaner: "/cleaner-dashboard",
  admin: "/admin-dashboard",
};

const SUPPORTED_ROLES = Object.keys(ROLE_REDIRECTS);

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function getRedirectPath(role) {
  return ROLE_REDIRECTS[role] ?? ROLE_REDIRECTS.customer;
}

export function redirectByRole(navigate, role) {
  navigate(getRedirectPath(role), { replace: true });
}

export function isSupportedRole(role) {
  return SUPPORTED_ROLES.includes(role);
}

export function getRoleLabel(role) {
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

export async function login({ email, password, name = "", role = "customer" }) {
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
