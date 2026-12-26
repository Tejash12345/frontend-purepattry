import { useOrderAgain } from "@/api/OrderApi";
import { formatDate, formatPrice, formatTime } from "@/lib/utils";
import { Order } from "@/types";
import { ChevronDown, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";
import LoadingButton from "./LoadingButton";
import OrderReceipt from "./OrderReceipt";
import RestaurantImage from "./RestaurantImage";
import ReviewForm from "./ReviewForm";
import { Button } from "./ui/button";

type Props = {
  order: Order;
};

const PastOrderCard = ({ order }: Props) => {
  const { orderAgain, isLoading } = useOrderAgain();
  const isDelivered = order.status === "delivered";
  const isPaid = order.totalAmount !== undefined;

  return (
    <article className="space-y-4 rounded-xl border p-4 sm:p-5">
      <div className="flex gap-4">
        <RestaurantImage
          src={order.restaurant.imageUrl}
          width={64}
          className="h-16 w-16 shrink-0 rounded-lg"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 break-words font-bold">
              <Link
                to={`/detail/${order.restaurant._id}`}
                className="relative inline-block underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3 hover:underline"
              >
                {order.restaurant.restaurantName}
              </Link>
            </h3>
            {isPaid && (
              <span className="font-bold tabular-nums">
                {formatPrice(order.totalAmount!)}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {isDelivered ? "Delivered" : "Not paid"} ·{" "}
            {formatDate(order.createdAt)}, {formatTime(order.createdAt)}
          </p>
          <p className="mt-1 text-sm">
            {order.cartItems
              .map(({ quantity, name }) => `${quantity} × ${name}`)
              .join(", ")}
          </p>
        </div>
      </div>

      {isDelivered && isPaid && <ReviewForm order={order} />}

      <details className="group">
        <summary className="flex h-11 w-fit cursor-pointer list-none items-center gap-1 rounded-lg text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          Order details
          <ChevronDown
            size={16}
            className="transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="pb-2 pt-3">
          <OrderReceipt order={order} />
        </div>
      </details>

      {isLoading ? (
        <LoadingButton variant="outline" className="w-full sm:w-auto" />
      ) : (
        <Button
          variant="outline"
          className="w-full sm:w-auto"
          onClick={() => orderAgain(order)}
        >
          <RotateCcw size={16} /> Order again
        </Button>
      )}
    </article>
  );
};

export default PastOrderCard;
