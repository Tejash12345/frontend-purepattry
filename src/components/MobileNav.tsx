import { Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { Button } from "./ui/button";
import { useAuth0 } from "@auth0/auth0-react";
import { useLogin } from "@/auth/useLogin";
import MobileNavLinks from "./MobileNavLinks";

const MobileNav = () => {
  const { isAuthenticated, user } = useAuth0();
  const login = useLogin();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu">
          <Menu size={24} />
        </Button>
      </SheetTrigger>
      <SheetContent className="space-y-5">
        <div className="pr-10">
          <SheetTitle>
            {isAuthenticated ? "Your account" : "Welcome to PurePattry"}
          </SheetTitle>
          <SheetDescription className={isAuthenticated ? "truncate" : ""}>
            {isAuthenticated
              ? user?.email
              : "Log in to order, save favourites and follow a delivery."}
          </SheetDescription>
        </div>
        {isAuthenticated ? (
          <MobileNavLinks />
        ) : (
          <Button onClick={login} className="w-full">
            Log In
          </Button>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;
