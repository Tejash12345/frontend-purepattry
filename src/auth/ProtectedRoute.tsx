import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import Layout from "@/layouts/layout";
import { useAuth0 } from "@auth0/auth0-react";
import { LockKeyhole } from "lucide-react";
import { Outlet } from "react-router-dom";
import { useLogin } from "./useLogin";

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuth0();
  const login = useLogin();

  if (isAuthenticated) {
    return <Outlet />;
  }

  return (
    <Layout>
      {!isLoading && (
        <EmptyState
          icon={LockKeyhole}
          title="Log in to see this page"
          description="We will bring you straight back here."
        >
          <Button onClick={login}>Log In</Button>
        </EmptyState>
      )}
    </Layout>
  );
};

export default ProtectedRoute;
