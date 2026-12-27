import { useConfirmPayment, useGetMyOrders } from "@/api/OrderApi";
import ActiveOrderCard from "@/components/ActiveOrderCard";
import EmptyState from "@/components/EmptyState";
import PastOrderCard from "@/components/PastOrderCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getStatusLabel, isActiveOrder } from "@/config/order-status-config";
import { removeCart } from "@/lib/cart";
import { usePageTitle } from "@/lib/usePageTitle";
import { OrderStatus } from "@/types";
import { ReceiptText, WifiOff } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const OrderStatusPage = () => {
  const { orders, isLoading, isError } = useGetMyOrders();
  const { confirmPayment } = useConfirmPayment();
  const [searchParams, setSearchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const confirmedSession = useRef("");
  const seenStatuses = useRef(new Map<string, OrderStatus>());

  usePageTitle("Your orders");

  // Stripe returns here after a successful payment: empty that restaurant's
  // cart, then drop the parameters so a reload cannot empty a newer one.
  useEffect(() => {
    const paidRestaurantId = searchParams.get("restaurantId");
    if (searchParams.get("success") === "true" && paidRestaurantId) {
      removeCart(paidRestaurantId);
      setSearchParams(sessionId ? { session_id: sessionId } : {}, {
        replace: true,
      });
    }
  }, [searchParams, setSearchParams, sessionId]);

  // The payment reference stays in the address until the server has answered, so a
  // reload or a new login tries again.
  useEffect(() => {
    if (sessionId && confirmedSession.current !== sessionId) {
      confirmedSession.current = sessionId;
      confirmPayment(sessionId, {
        onSuccess: () => setSearchParams({}, { replace: true }),
      });
    }
  }, [sessionId, setSearchParams, confirmPayment]);

  // Says what changed since the last time the orders were checked.
  useEffect(() => {
    orders?.forEach(({ _id, status, restaurant }) => {
      const seen = seenStatuses.current.get(_id);
      if (seen && seen !== status) {
        toast.info(
          status === "paid"
            ? "Payment received. Your order is with the restaurant."
            : `${restaurant.restaurantName}: ${getStatusLabel(
                status
              ).toLowerCase()}`
        );
      }
      seenStatuses.current.set(_id, status);
    });
  }, [orders]);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        icon={WifiOff}
        title="Unable to load your orders"
        description="Check your connection. We keep trying."
      />
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="No orders yet"
        description="Once you order, you can follow the delivery here."
      >
        <Button asChild>
          <Link to="/">Find a restaurant</Link>
        </Button>
      </EmptyState>
    );
  }

  const activeOrders = orders.filter(isActiveOrder);
  const pastOrders = orders.filter((order) => !isActiveOrder(order));

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Your orders</h1>
      {activeOrders.length > 0 && (
        <section aria-label="Orders on the way" className="space-y-4">
          {activeOrders.map((order) => (
            <ActiveOrderCard key={order._id} order={order} />
          ))}
        </section>
      )}
      {pastOrders.length > 0 && (
        <section aria-labelledby="past-orders-title" className="space-y-4">
          <h2 id="past-orders-title" className="text-xl font-bold">
            Past orders
          </h2>
          {pastOrders.map((order) => (
            <PastOrderCard key={order._id} order={order} />
          ))}
        </section>
      )}
    </div>
  );
};

export default OrderStatusPage;
