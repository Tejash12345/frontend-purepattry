import { formatPrice, plural } from "@/lib/utils";
import { CartItem } from "@/types";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";

type Props = {
  restaurantName: string;
  cartItems: CartItem[];
  children: React.ReactNode;
};

// The cart on phones and tablets: a bar that stays in reach while the menu scrolls.
const CartBar = ({ restaurantName, cartItems, children }: Props) => {
  if (cartItems.length === 0) {
    return null;
  }

  const itemCount = cartItems.reduce(
    (total, { quantity }) => total + quantity,
    0
  );
  const itemsTotal = cartItems.reduce(
    (total, { price, quantity }) => total + price * quantity,
    0
  );

  return (
    <div className="sticky bottom-0 z-20 -mx-4 border-t bg-background px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:-mx-6 sm:px-6 lg:hidden">
      <Sheet>
        <SheetTrigger asChild>
          <Button size="lg" className="w-full justify-between px-5">
            <span>
              {plural(itemCount, "item")} · {formatPrice(itemsTotal)}
            </span>
            <span>View cart</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="space-y-5">
          <div className="pr-10">
            <SheetTitle>Your order</SheetTitle>
            <SheetDescription>{restaurantName}</SheetDescription>
          </div>
          {children}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default CartBar;
