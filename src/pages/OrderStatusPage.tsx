import { useGetMyOrders } from "@/api/OrderApi";
import OrderStatusDetail from "@/components/OrderStatusDetail";
import OrderStatusHeader from "@/components/OrderStatusHeader";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const OrderStatusPage = () => {
  const { orders, isLoading, isError } = useGetMyOrders();
  const [searchParams, setSearchParams] = useSearchParams();

  // Stripe returns here after a successful payment: empty that restaurant's
  // cart, then drop the parameters so a reload cannot empty a newer one.
  useEffect(() => {
    const paidRestaurantId = searchParams.get("restaurantId");
    if (searchParams.get("success") === "true" && paidRestaurantId) {
      sessionStorage.removeItem(`cartItems-${paidRestaurantId}`);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  if (isLoading) {
    return "Loading...";
  }

  if (isError) {
    return "Unable to load your orders. Retrying...";
  }

  if (!orders || orders.length === 0) {
    return "No orders found";
  }

  return (
    <div className="space-y-10">
      {orders.map((order) => (
        <div
          key={order._id}
          className="space-y-10 bg-gray-50 p-10 rounded-lg"
        >
          <OrderStatusHeader order={order} />
          <div className="grid gap-10 md:grid-cols-2">
            <OrderStatusDetail order={order} />
            <AspectRatio ratio={16 / 5}>
              <img
                src={order.restaurant.imageUrl}
                className="rounded-md object-cover h-full w-full"
              />
            </AspectRatio>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrderStatusPage;
