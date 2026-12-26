import { CartItem } from "@/pages/DetailPage";
import { Restaurant } from "@/types";
import { CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Minus, Plus, Trash } from "lucide-react";

type Props = {
  restaurant: Restaurant;
  cartItems: CartItem[];
  setQuantity: (cartItem: CartItem, quantity: number) => void;
};

const OrderSummary = ({ restaurant, cartItems, setQuantity }: Props) => {
  const getTotalCost = () => {
    const totalInPence = cartItems.reduce(
      (total, cartItem) => total + cartItem.price * cartItem.quantity,
      0
    );

    const totalWithDelivery = totalInPence + restaurant.deliveryPrice;

    return (totalWithDelivery / 100).toFixed(2);
  };

  return (
    <>
      <CardHeader>
        <CardTitle className="text-2xl font-bold tracking-tight flex justify-between">
          <span>Your Order</span>
          <span>₹{getTotalCost()}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {cartItems.map((item) => (
          <div key={item._id} className="flex justify-between">
            <span className="flex items-center gap-1">
              <button
                type="button"
                aria-label={`Remove one ${item.name}`}
                onClick={() => setQuantity(item, item.quantity - 1)}
              >
                <Minus size={16} />
              </button>
              <Badge variant="outline">{item.quantity}</Badge>
              <button
                type="button"
                aria-label={`Add one ${item.name}`}
                className="mr-1"
                onClick={() => setQuantity(item, item.quantity + 1)}
              >
                <Plus size={16} />
              </button>
              {item.name}
            </span>
            <span className="flex items-center gap-1">
              <Trash
                className="cursor-pointer"
                color="red"
                size={20}
                aria-label={`Remove ${item.name}`}
                onClick={() => setQuantity(item, 0)}
              />
              ₹{((item.price * item.quantity) / 100).toFixed(2)}
            </span>
          </div>
        ))}
        <Separator />
        <div className="flex justify-between">
          <span>Delivery</span>
          <span>₹{(restaurant.deliveryPrice / 100).toFixed(2)}</span>
        </div>
        <Separator />
      </CardContent>
    </>
  );
};

export default OrderSummary;
