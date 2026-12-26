import { formatPrice } from "@/lib/utils";
import { Order } from "@/types";

type Props = {
  order: Order;
};

const OrderReceipt = ({ order }: Props) => {
  const { cartItems, deliveryDetails, deliveryPrice, totalAmount } = order;

  return (
    <div className="grid gap-6 text-sm md:grid-cols-2">
      <div>
        <h4 className="mb-2 font-bold">Your order</h4>
        <ul className="space-y-1">
          {cartItems.map((item) => (
            <li key={item.menuItemId} className="flex justify-between gap-4">
              <span>
                {item.quantity} × {item.name}
              </span>
              {item.price !== undefined && (
                <span className="tabular-nums">
                  {formatPrice(item.price * item.quantity)}
                </span>
              )}
            </li>
          ))}
          {deliveryPrice !== undefined && (
            <li className="flex justify-between gap-4 text-muted-foreground">
              <span>Delivery</span>
              <span className="tabular-nums">{formatPrice(deliveryPrice)}</span>
            </li>
          )}
          {totalAmount !== undefined && (
            <li className="flex justify-between gap-4 !mt-3 border-t pt-3 text-base font-bold">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(totalAmount)}</span>
            </li>
          )}
        </ul>
      </div>
      <div>
        <h4 className="mb-2 font-bold">Delivering to</h4>
        <p>{deliveryDetails.name}</p>
        <p className="break-words text-muted-foreground">
          {deliveryDetails.addressLine1}, {deliveryDetails.city}
        </p>
      </div>
    </div>
  );
};

export default OrderReceipt;
