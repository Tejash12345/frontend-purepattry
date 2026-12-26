import { useGetMyRestaurantOrders } from "@/api/MyRestaurantApi";
import { ORDER_STATUS } from "@/config/order-status-config";
import { OrderStatus } from "@/types";
import { ReceiptText, WifiOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import EmptyState from "./EmptyState";
import OrderItemCard from "./OrderItemCard";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

type Filter = "active" | OrderStatus;

const ACTIVE_STATUSES: OrderStatus[] = ["paid", "inProgress", "outForDelivery"];

// Active first, then in the order the work is done. Unpaid comes last.
const FILTERS: { value: Filter; label: string }[] = [
  { value: "active", label: "All active" },
  ...ORDER_STATUS.filter(({ value }) => value !== "placed"),
  ...ORDER_STATUS.filter(({ value }) => value === "placed"),
];

const RestaurantOrders = () => {
  const { orders, isLoading, isError } = useGetMyRestaurantOrders();
  const [filter, setFilter] = useState<Filter>("active");
  const knownPaidIds = useRef<Set<string>>();

  // Tells the kitchen about orders that were paid since the last check.
  useEffect(() => {
    if (!orders) {
      return;
    }
    const paidOrders = orders.filter(({ status }) => status === "paid");
    const known = knownPaidIds.current;
    if (known) {
      paidOrders
        .filter(({ _id }) => !known.has(_id))
        .forEach(({ deliveryDetails }) =>
          toast.info(`New order from ${deliveryDetails.name}`)
        );
    }
    knownPaidIds.current = new Set([
      ...(known ?? []),
      ...paidOrders.map(({ _id }) => _id),
    ]);
  }, [orders]);

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-11 w-full max-w-md" />
        <Skeleton className="h-56 rounded-xl" />
        <Skeleton className="h-56 rounded-xl" />
      </div>
    );
  }

  if (isError || !orders) {
    return (
      <EmptyState
        icon={WifiOff}
        title="Unable to load your orders"
        description="Check your connection. We keep trying."
      />
    );
  }

  const withFilter = (value: Filter) =>
    orders.filter(({ status }) =>
      value === "active" ? ACTIVE_STATUSES.includes(status) : status === value
    );
  const visibleOrders = withFilter(filter);

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Show orders"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {FILTERS.map(({ value, label }) => (
          <Button
            key={value}
            variant={filter === value ? "default" : "outline"}
            aria-pressed={filter === value}
            className="shrink-0 rounded-full px-4"
            onClick={() => setFilter(value)}
          >
            {label}
            <span className="tabular-nums opacity-80">
              {withFilter(value).length}
            </span>
          </Button>
        ))}
      </div>
      {visibleOrders.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No orders here"
          description="New orders show up by themselves, usually within 15 seconds of the payment."
        />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {visibleOrders.map((order) => (
            <OrderItemCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RestaurantOrders;
