import React from "react";
import ReactDOM from "react-dom/client";

import "./global.css";
import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./AppRoutes";
import Auth0ProviderWithNavigate from "./auth/Auth0ProviderWithNavigate";
import { QueryClient, QueryClientProvider } from "react-query";
import { Toaster } from "sonner";
import MissingConfig from "./components/MissingConfig";
import { missingEnv } from "./config/env";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {missingEnv.length > 0 ? (
      <MissingConfig names={missingEnv} />
    ) : (
      // Transitions delay route state until after Auth0 reports the login, which
      // loses the page the user logged in from.
      <Router useTransitions={false}>
        <QueryClientProvider client={queryClient}>
          <Auth0ProviderWithNavigate>
            <AppRoutes />
            <Toaster
              position="top-center"
              richColors
              closeButton
              // An open dialog switches off clicks everywhere else on the page.
              className="pointer-events-auto"
            />
          </Auth0ProviderWithNavigate>
        </QueryClientProvider>
      </Router>
    )}
  </React.StrictMode>
);
