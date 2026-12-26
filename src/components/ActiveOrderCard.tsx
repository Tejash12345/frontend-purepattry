import { getExpectedArrival } from "@/config/order-status-config";
import { formatTime } from "@/lib/utils";
import { Order } from "@/types";
import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import OrderReceipt from "./OrderReceipt";
import OrderTracker from "./OrderTracker";
import RestaurantImage from "./RestaurantImage";

type Props = {
  order: Order;
};

const getHeadline = (order: Order) => {
  const { restaurantName } = order.restaurant;

  if (order.status === "placed") {
    return {
      title: "Waiting for your payment",
      detail:
        "This page updates by itself once the payment is confirmed. If you left the payment page, nothing was charged.",
    };
  }

  const arrival = getExpectedArrival(order);
  const minutes = Math.ceil((arrival.getTime() - Date.now()) / 60000);
  const step =
    order.status === "paid"
      ? `Waiting for ${restaurantName} to accept your order.`
      : order.status === "inProgress"
      ? `${restaurantName} is preparing your food.`
      : "Your food is on the way.";

  if (minutes <= 0) {
    return {
      title: "Taking longer than planned",
      detail: `${step} It was expected around ${formatTime(arrival)}.`,
    };
  }

  return {
    title: `Arriving in about ${minutes} min`,
    detail: `${step} Expected around ${formatTime(
      arrival
    )}, going by the restaurant's own delivery time.`,
  };
};

const ActiveOrderCard = ({ order }: Props) => {
  const { title, detail } = getHeadline(order);

  return (
    <article className="space-y-6 rounded-xl border p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <RestaurantImage
          src={order.restaurant.imageUrl}
          width={48}
          className="h-12 w-12 shrink-0 rounded-lg"
        />
        <h3 className="min-w-0 break-words font-semibold">
          <Link
            to={`/detail/${order.restaurant._id}`}
            className="relative inline-block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline"
          >
            {order.restaurant.restaurantName}
          </Link>
        </h3>
      </div>
      <div className="space-y-1">
        <p className="flex items-center gap-3 text-2xl font-extrabold tracking-tight md:text-3xl">
          {order.status === "placed" && (
            <Loader2 className="shrink-0 animate-spin text-primary" />
          )}
          {title}
        </p>
        <p className="max-w-prose text-muted-foreground">{detail}</p>
      </div>
      {order.status !== "placed" && <OrderTracker order={order} />}
      <div className="border-t pt-5">
        <OrderReceipt order={order} />
      </div>
    </article>
  );
};

export default ActiveOrderCard;
