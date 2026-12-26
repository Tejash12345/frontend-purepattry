import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { SheetClose } from "./ui/sheet";
import { useAuth0 } from "@auth0/auth0-react";

const MobileNavLinks = () => {
  const { logout } = useAuth0();
  return (
    <>
      <SheetClose asChild>
        <Link
          to="/order-status"
          className="flex bg-white items-center font-bold hover:text-orange-500"
        >
          Order Status
        </Link>
      </SheetClose>
      <SheetClose asChild>
        <Link
          to="/manage-restaurant"
          className="flex bg-white items-center font-bold hover:text-orange-500"
        >
          My Restaurant
        </Link>
      </SheetClose>
      <SheetClose asChild>
        <Link
          to="/user-profile"
          className="flex bg-white items-center font-bold hover:text-orange-500"
        >
          User Profile
        </Link>
      </SheetClose>
      <Button
        onClick={() =>
          logout({ logoutParams: { returnTo: window.location.origin } })
        }
        className="flex items-center px-3 font-bold hover:bg-gray-500"
      >
        Log Out
      </Button>
    </>
  );
};

export default MobileNavLinks;
