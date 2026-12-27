import { Order, OrderStatus } from "@/types";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  getExpectedArrival,
  NEXT_STEP,
  ORDER_STATUS,
} from "@/config/order-status-config";
import { useUpdateMyRestaurantOrder } from "@/api/MyRestaurantApi";
import { formatDate, formatPrice, formatTime } from "@/lib/utils";
import { Button } from "./ui/button";
import LoadingButton from "./LoadingButton";
import Stars from "./Stars";

type Props = {
  order: Order;
};

const OrderItemCard = ({ order }: Props) => {
  const { updateRestaurantStatus, isLoading } = useUpdateMyRestaurantOrder();
  const nextStep = NEXT_STEP[order.status];
  // A paid order cannot go back to "Not paid yet".
  const statuses = ORDER_STATUS.filter(
    ({ value }) =>
      value !== "placed" ||
      value === order.status ||
      order.totalAmount === undefined
  );

  const handleStatusChange = (newStatus: OrderStatus) => {
    updateRestaurantStatus({ orderId: order._id, status: newStatus });
  };

  return (
    <article className="space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="break-words text-lg font-bold">
            {order.deliveryDetails.name}
          </h3>
          <p className="break-words text-sm text-muted-foreground">
            {order.deliveryDetails.addressLine1}, {order.deliveryDetails.city}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold tabular-nums">
            {order.totalAmount === undefined
              ? "Not paid"
              : formatPrice(order.totalAmount)}
          </p>
          <p className="text-sm text-muted-foreground">
            {formatDate(order.createdAt)}, {formatTime(order.createdAt)}
          </p>
        </div>
      </div>

      <ul className="space-y-1.5 border-t pt-4">
        {order.cartItems.map((cartItem) => (
          <li key={cartItem.menuItemId} className="flex gap-3">
            <span className="min-w-7 font-bold tabular-nums">
              {cartItem.quantity} ×
            </span>
            {cartItem.name}
          </li>
        ))}
      </ul>

      {nextStep && (
        <p className="text-sm text-muted-foreground">
          Expected by the customer around{" "}
          {formatTime(getExpectedArrival(order))}
        </p>
      )}
      {order.status === "placed" && (
        <p className="rounded-lg bg-accent p-3 text-sm">
          Stripe has not confirmed a payment for this order. Wait for it before
          you start cooking.
        </p>
      )}
      {order.review && (
        <div className="space-y-1 rounded-lg bg-muted p-3 text-sm">
          <Stars rating={order.review.rating} />
          {order.review.comment && (
            <p className="whitespace-pre-line break-words">
              {order.review.comment}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5 sm:w-52">
          <Label htmlFor={`status-${order._id}`}>Status</Label>
          <Select
            value={order.status}
            disabled={isLoading}
            onValueChange={(value) => handleStatusChange(value as OrderStatus)}
          >
            <SelectTrigger id={`status-${order._id}`}>
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent position="popper">
              {statuses.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {nextStep &&
          (isLoading ? (
            <LoadingButton className="sm:min-w-52">Updating</LoadingButton>
          ) : (
            <Button
              className="sm:min-w-52"
              onClick={() => handleStatusChange(nextStep.status)}
            >
              {nextStep.label}
            </Button>
          ))}
      </div>
    </article>
  );
};

export default OrderItemCard;
