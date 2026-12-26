import { useIsAiEnabled } from "@/api/AiApi";
import { setCartQuantities, useCarts } from "@/lib/cart";
import { Restaurant } from "@/types";
import { Search, X } from "lucide-react";
import { useState } from "react";
import DishHelper from "./DishHelper";
import MenuItem from "./MenuItem";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

type Props = {
  restaurant: Restaurant;
};

// Short menus are quicker to read than to search.
const SEARCH_FROM = 6;

const Menu = ({ restaurant }: Props) => {
  const [search, setSearch] = useState("");
  const isAiEnabled = useIsAiEnabled();
  const quantities = useCarts()[restaurant._id]?.quantities ?? {};

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const menuItems = restaurant.menuItems.filter(({ name }) =>
    words.every((word) => name.toLowerCase().includes(word))
  );

  return (
    <section aria-labelledby="menu-title">
      <div className="flex min-h-11 items-center justify-between gap-4">
        <h2 id="menu-title" className="text-2xl font-bold tracking-tight">
          Menu
        </h2>
        {isAiEnabled && restaurant.menuItems.length > 0 && (
          <DishHelper restaurant={restaurant} />
        )}
      </div>
      {restaurant.menuItems.length >= SEARCH_FROM && (
        <div className="sticky top-16 z-10 -mx-1 bg-background px-1 py-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search this menu"
              placeholder="Search this menu"
              className="px-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Clear search"
                className="absolute right-0 top-0"
                onClick={() => setSearch("")}
              >
                <X size={18} />
              </Button>
            )}
          </div>
        </div>
      )}
      <ul className="divide-y">
        {menuItems.map((menuItem) => (
          <MenuItem
            key={menuItem._id}
            menuItem={menuItem}
            quantity={quantities[menuItem._id] ?? 0}
            setQuantity={(quantity) =>
              setCartQuantities(restaurant, { [menuItem._id]: quantity })
            }
          />
        ))}
      </ul>
      {menuItems.length === 0 && (
        <p className="py-8 text-muted-foreground" role="status">
          {search
            ? `No dish matches "${search.trim()}".`
            : "This restaurant has not added any dishes yet."}
        </p>
      )}
    </section>
  );
};

export default Menu;
