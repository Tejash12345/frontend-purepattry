import { Order, OrderStatus } from "@/types";

type OrderStatusInfo = {
  label: string;
  value: OrderStatus;
};

export const ORDER_STATUS: OrderStatusInfo[] = [
  { label: "Not paid yet", value: "placed" },
  { label: "New", value: "paid" },
  { label: "Preparing", value: "inProgress" },
  { label: "Out for delivery", value: "outForDelivery" },
  { label: "Delivered", value: "delivered" },
];

export const getStatusLabel = (status: OrderStatus) =>
  ORDER_STATUS.find(({ value }) => value === status)?.label ?? status;

// What the restaurant does next with an order in each status.
export const NEXT_STEP: Partial<
  Record<OrderStatus, { label: string; status: OrderStatus }>
> = {
  paid: { label: "Accept order", status: "inProgress" },
  inProgress: { label: "Send out for delivery", status: "outForDelivery" },
  outForDelivery: { label: "Mark as delivered", status: "delivered" },
};

const PAYMENT_GRACE_MS = 15 * 60 * 1000;

// An unpaid order counts as active for a while, because Stripe's confirmation can arrive
// after the customer is back. Later it is a checkout that was never finished.
export const isActiveOrder = ({ status, createdAt }: Order) =>
  status === "placed"
    ? Date.now() - new Date(createdAt).getTime() < PAYMENT_GRACE_MS
    : status !== "delivered";

// The restaurant's own delivery time, counted from the payment.
export const getExpectedArrival = (order: Order) => {
  const paidAt = order.statusHistory?.find(({ status }) => status === "paid");
  const minutes =
    order.estimatedDeliveryTime ?? order.restaurant.estimatedDeliveryTime;

  return new Date(
    new Date(paidAt?.at ?? order.createdAt).getTime() + minutes * 60 * 1000
  );
};
