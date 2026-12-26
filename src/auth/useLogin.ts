import { useAuth0 } from "@auth0/auth0-react";
import { useLocation } from "react-router-dom";

// Logs in and comes back to the page the user is on.
export const useLogin = () => {
  const { loginWithRedirect } = useAuth0();
  const { pathname, search } = useLocation();

  return () => loginWithRedirect({ appState: { returnTo: pathname + search } });
};
