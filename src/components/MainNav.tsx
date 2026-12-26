import { useLogin } from "@/auth/useLogin";
import { useAuth0 } from "@auth0/auth0-react";
import { NavLink } from "react-router-dom";
import { Button } from "./ui/button";
import UsernameMenu from "./UsernameMenu";

const LINKS = [
  { to: "/order-status", label: "Orders" },
  { to: "/favourites", label: "Favourites" },
];

const MainNav = () => {
  const { isAuthenticated, isLoading } = useAuth0();
  const login = useLogin();

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return (
      <Button variant="ghost" onClick={login}>
        Log In
      </Button>
    );
  }

  return (
    <nav aria-label="Main" className="flex items-center gap-1">
      {LINKS.map(({ to, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex h-11 items-center rounded-lg px-4 text-sm font-semibold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              isActive ? "text-primary" : ""
            }`
          }
        >
          {label}
        </NavLink>
      ))}
      <UsernameMenu />
    </nav>
  );
};

export default MainNav;
