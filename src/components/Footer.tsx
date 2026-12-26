import { Link } from "react-router-dom";

const LINKS = [
  { to: "/order-status", label: "Your orders" },
  { to: "/favourites", label: "Favourites" },
  { to: "/manage-restaurant", label: "For restaurants" },
];

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto flex flex-col gap-2 py-8 md:flex-row md:items-center md:justify-between">
        <span className="text-xl font-extrabold tracking-tight">
          PurePattry
        </span>
        <nav aria-label="Footer" className="-mx-3 flex flex-wrap">
          {LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="flex h-11 items-center rounded-lg px-3 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
};

export default Footer;
