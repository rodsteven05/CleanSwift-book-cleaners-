import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { LandingPage } from "./components/pages/LandingPage";
import { LoginPage } from "./components/pages/LoginPage";
import { DashboardPage } from "./components/pages/DashboardPage";
import { ServiceDetailsPage } from "./components/pages/ServiceDetailsPage";
import { BookingPage } from "./components/pages/BookingPage";
import { CleanerMatchingPage } from "./components/pages/CleanerMatchingPage";
import { CleanerDashboardPage } from "./components/pages/CleanerDashboardPage";
import { TrackingPage } from "./components/pages/TrackingPage";
import { PaymentPage } from "./components/pages/PaymentPage";
import { ConfirmationPage } from "./components/pages/ConfirmationPage";
import { ProfilePage } from "./components/pages/ProfilePage";
import { SubscriptionPage } from "./components/pages/SubscriptionPage";
import { NotificationsPage } from "./components/pages/NotificationsPage";
import { PaymentMethodPage } from "./components/pages/PaymentMethodPage";
import { AdminLoginPage } from "./components/pages/AdminLoginPage";
import { AdminDashboardPageEnhanced as AdminDashboardPage } from "./components/pages/AdminDashboardPageEnhanced";
import { ServicesPage } from "./components/pages/ServicesPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: LandingPage },
      { path: "login", Component: LoginPage },
      { path: "services", Component: ServicesPage },
      { path: "service/:id", Component: ServiceDetailsPage },
      { path: "dashboard", Component: DashboardPage },
      { path: "customer-dashboard", Component: DashboardPage },
      { path: "cleaner-dashboard", Component: CleanerDashboardPage },
      { path: "subscription", Component: SubscriptionPage },
      { path: "notifications", Component: NotificationsPage },
      {
        Component: ProtectedRoute,
        children: [
          { path: "book", Component: BookingPage },
          { path: "cleaner", Component: CleanerMatchingPage },
          { path: "tracking", Component: TrackingPage },
          { path: "payment", Component: PaymentPage },
          { path: "payment-method", Component: PaymentMethodPage },
          { path: "confirmation", Component: ConfirmationPage },
          { path: "profile", Component: ProfilePage },
        ],
      },
    ],
  },
  {
    path: "/admin-dashboard",
    Component: AdminDashboardPage,
  },
  {
    path: "/admin",
    children: [
      { path: "login", Component: AdminLoginPage },
      { path: "dashboard", Component: AdminDashboardPage },
    ],
  },
]);
