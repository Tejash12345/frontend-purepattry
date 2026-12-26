import { ORDER_STATUS } from "@/config/order-status-config";
import { formatTime } from "@/lib/utils";
import { Order, OrderStatus } from "@/types";
import { Bike, Check, CookingPot, House, ReceiptText } from "lucide-react";

type Props = {
  order: Order;
};

const STEPS: { status: OrderStatus; label: string; icon: typeof Check }[] = [
  { status: "paid", label: "Paid", icon: ReceiptText },
  { status: "inProgress", label: "Preparing", icon: CookingPot },
  { status: "outForDelivery", label: "On the way", icon: Bike },
  { status: "delivered", label: "Delivered", icon: House },
];

const indexOf = (status: OrderStatus) =>
  ORDER_STATUS.findIndex(({ value }) => value === status);

const OrderTracker = ({ order }: Props) => {
  const current = indexOf(order.status);

  // The last time, because a restaurant can correct a status it set by mistake.
  const getTimeOf = (status: OrderStatus) =>
    order.statusHistory?.filter((change) => change.status === status).at(-1)
      ?.at;

  return (
    <ol className="grid gap-y-0 md:grid-cols-4">
      {STEPS.map(({ status, label, icon: Icon }, index) => {
        const isReached = indexOf(status) <= current;
        const isCurrent = status === order.status;
        const isLast = index === STEPS.length - 1;
        const time = isReached && getTimeOf(status);

        return (
          <li
            key={status}
            aria-current={isCurrent ? "step" : undefined}
            className="relative flex gap-4 pb-6 last:pb-0 md:flex-col md:gap-3 md:pb-0"
          >
            {!isLast && (
              <span
                className={`absolute left-[1.1875rem] top-10 h-[calc(100%-2.5rem)] w-0.5 md:left-10 md:top-[1.1875rem] md:h-0.5 md:w-[calc(100%-2.5rem)] ${
                  indexOf(status) < current ? "bg-primary" : "bg-border"
                }`}
              />
            )}
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                isReached
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground"
              } ${isCurrent ? "ring-4 ring-orange-200" : ""}`}
            >
              {isReached && !isCurrent ? (
                <Check size={20} strokeWidth={3} />
              ) : (
                <Icon size={20} />
              )}
            </span>
            <span className="pt-2 md:pt-0">
              <span
                className={`block font-semibold ${
                  isReached ? "" : "text-muted-foreground"
                }`}
              >
                {label}
                {isReached && <span className="sr-only">, done</span>}
              </span>
              {time && (
                <span className="text-sm text-muted-foreground">
                  {formatTime(time)}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default OrderTracker;
