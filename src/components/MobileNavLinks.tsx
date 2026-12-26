import { CircleUserRound, Heart, LogOut, ReceiptText, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { SheetClose } from "./ui/sheet";
import { useAuth0 } from "@auth0/auth0-react";

const LINKS = [
  { to: "/order-status", label: "Orders", icon: ReceiptText },
  { to: "/favourites", label: "Favourites", icon: Heart },
  { to: "/manage-restaurant", label: "My Restaurant", icon: Store },
  { to: "/user-profile", label: "User Profile", icon: CircleUserRound },
];

const ITEM_CLASS =
  "flex h-12 w-full items-center gap-3 rounded-lg px-3 font-semibold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const MobileNavLinks = () => {
  const { logout } = useAuth0();

  return (
    <nav aria-label="Main" className="-mx-3">
      {LINKS.map(({ to, label, icon: Icon }) => (
        <SheetClose key={to} asChild>
          <Link to={to} className={ITEM_CLASS}>
            <Icon size={20} className="text-primary" />
            {label}
          </Link>
        </SheetClose>
      ))}
      <button
        type="button"
        onClick={() =>
          logout({ logoutParams: { returnTo: window.location.origin } })
        }
        className={`${ITEM_CLASS} mt-2 text-muted-foreground`}
      >
        <LogOut size={20} />
        Log Out
      </button>
    </nav>
  );
};

export default MobileNavLinks;
