import { Link } from "react-router-dom";
import CartsButton from "./CartsButton";
import MobileNav from "./MobileNav";
import MainNav from "./MainNav";

const Header = () => {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="container mx-auto flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="flex h-11 items-center rounded-md text-2xl font-extrabold tracking-tight text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          PurePattry
        </Link>
        <div className="-mr-2.5 flex items-center gap-1">
          <div className="hidden md:block">
            <MainNav />
          </div>
          <CartsButton />
          <div className="md:hidden">
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
