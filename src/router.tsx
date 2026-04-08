import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { AppLayout } from "./shared/components/organisms/AppLayout/AppLayout";
import { HomePage } from "./pages/home/HomePage";
import { AgentsPage } from "./pages/agents/AgentsPage";
import { ConversationsPage } from "./pages/conversations/ConversationsPage";
import { ClientsPage } from "./pages/clients/ClientsPage";
import { SettingsPage } from "./pages/settings/SettingsPage";
import { LoginPage } from "./pages/auth/LoginPage";
import { OrganizationDetailsPage } from "./pages/organization/OrganizationDetailsPage";
import { MetaOauthCallbackPage } from "./pages/organization/MetaOauthCallbackPage";

const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/oauth/meta/callback", element: <MetaOauthCallbackPage /> },
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/agentes", element: <AgentsPage /> },
      { path: "/conversas", element: <ConversationsPage /> },
      { path: "/clientes", element: <ClientsPage /> },
      { path: "/organizacao", element: <OrganizationDetailsPage /> },
      { path: "/configuracoes", element: <SettingsPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
