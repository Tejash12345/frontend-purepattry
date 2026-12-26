import { setCartQuantities } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { CartItem, Restaurant } from "@/types";
import QuantityStepper from "./QuantityStepper";
import { Separator } from "./ui/separator";

type Props = {
  restaurant: Restaurant;
  cartItems: CartItem[];
};

const OrderSummary = ({ restaurant, cartItems }: Props) => {
  if (cartItems.length === 0) {
    return (
      <p className="text-muted-foreground">
        Your cart is empty. Add a dish from the menu to start.
      </p>
    );
  }

  const itemsTotal = cartItems.reduce(
    (total, { price, quantity }) => total + price * quantity,
    0
  );

  return (
    <div className="space-y-4">
      <ul className="space-y-4">
        {cartItems.map((item) => (
          <li key={item._id} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="break-words text-sm font-semibold">{item.name}</p>
              <p className="text-sm text-muted-foreground">
                {formatPrice(item.price * item.quantity)}
              </p>
            </div>
            <QuantityStepper
              name={item.name}
              quantity={item.quantity}
              onChange={(quantity) =>
                setCartQuantities(restaurant, { [item._id]: quantity })
              }
            />
          </li>
        ))}
      </ul>
      <Separator />
      <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-sm">
        <dt className="text-muted-foreground">Dishes</dt>
        <dd className="text-right tabular-nums">{formatPrice(itemsTotal)}</dd>
        <dt className="text-muted-foreground">Delivery</dt>
        <dd className="text-right tabular-nums">
          {formatPrice(restaurant.deliveryPrice)}
        </dd>
        <dt className="mt-2 text-base font-bold">Total</dt>
        <dd className="mt-2 text-right text-base font-bold tabular-nums">
          {formatPrice(itemsTotal + restaurant.deliveryPrice)}
        </dd>
      </dl>
    </div>
  );
};

export default OrderSummary;
