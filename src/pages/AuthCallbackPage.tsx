import { useCreateMyUser } from "@/api/MyUserApi";
import { useAuth0 } from "@auth0/auth0-react";
import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user, isLoading, error } = useAuth0();
  const { createUser } = useCreateMyUser();

  const hasStarted = useRef(false);

  useEffect(() => {
    // Leaving before Auth0 has finished would drop the login it is processing.
    if (isLoading || hasStarted.current) {
      return;
    }
    hasStarted.current = true;

    const finishLogin = async () => {
      if (error) {
        toast.error(`Unable to log in: ${error.message}`);
      } else if (user?.sub && user.email) {
        try {
          await createUser({ auth0Id: user.sub, email: user.email });
        } catch {
          toast.error("Unable to set up your account. Please log in again.");
        }
      } else if (user) {
        toast.error("Your login did not share an email address.");
      }
      navigate(state?.returnTo || "/", { replace: true });
    };

    finishLogin();
  }, [createUser, error, isLoading, navigate, state, user]);

  return (
    <div
      role="status"
      className="flex min-h-dvh items-center justify-center gap-3 font-semibold"
    >
      <Loader2 className="animate-spin text-primary" />
      Logging you in
    </div>
  );
};

export default AuthCallbackPage;
