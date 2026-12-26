import { countCartItems, removeCart, useCarts } from "@/lib/cart";
import { plural } from "@/lib/utils";
import { ChevronRight, ShoppingBag, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "./EmptyState";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";

const CartsButton = () => {
  const carts = Object.entries(useCarts()).sort(
    ([, a], [, b]) => b.updatedAt - a.updatedAt
  );
  const itemCount = carts.reduce(
    (total, [, cart]) => total + countCartItems(cart),
    0
  );

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={`Your carts, ${plural(itemCount, "item")}`}
        >
          <ShoppingBag size={22} />
          {itemCount > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
              {itemCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <div className="pr-10">
          <SheetTitle>Your carts</SheetTitle>
          <SheetDescription>
            One for each restaurant, saved on this device.
          </SheetDescription>
        </div>
        {carts.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Nothing here yet"
            description="Add a dish from a restaurant's menu and it will wait for you here."
          />
        ) : (
          <ul className="divide-y">
            {carts.map(([restaurantId, cart]) => (
              <li key={restaurantId} className="flex items-center gap-1">
                <SheetClose asChild>
                  <Link
                    to={`/detail/${restaurantId}`}
                    className="flex min-h-16 min-w-0 flex-1 items-center gap-2 rounded-lg py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {cart.restaurantName}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {plural(countCartItems(cart), "item")}
                      </span>
                    </span>
                    <ChevronRight
                      size={20}
                      className="shrink-0 text-muted-foreground"
                    />
                  </Link>
                </SheetClose>
                <Button
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-muted-foreground"
                  aria-label={`Empty the ${cart.restaurantName} cart`}
                  onClick={() => removeCart(restaurantId)}
                >
                  <Trash2 size={18} />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default CartsButton;
