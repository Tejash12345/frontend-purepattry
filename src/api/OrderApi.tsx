import { API_BASE_URL } from "@/config/env";
import { isActiveOrder } from "@/config/order-status-config";
import { addToCart } from "@/lib/cart";
import { getErrorMessage } from "@/lib/utils";
import { Order } from "@/types";
import { useAuth0 } from "@auth0/auth0-react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getRestaurantByIdRequest } from "./RestaurantApi";

export const useGetMyOrders = () => {
  const { getAccessTokenSilently } = useAuth0();

  const getMyOrdersRequest = async (): Promise<Order[]> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/order`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to get orders");
    }

    return response.json();
  };

  const { data: orders, errorUpdatedAt } = useQuery(
    "fetchMyOrders",
    getMyOrdersRequest,
    {
      // Quick while something can change, slow once everything has arrived.
      refetchInterval: (data) =>
        !data || data.some(isActiveOrder) ? 5000 : 30000,
    }
  );

  // Polling puts a failed query back into "loading", so rely on errorUpdatedAt
  // to keep the error on screen until a request succeeds.
  const isError = !orders && errorUpdatedAt > 0;

  return { orders, isLoading: !orders && !isError, isError };
};

type CheckoutSessionRequest = {
  cartItems: {
    menuItemId: string;
    name: string;
    quantity: string;
    shownPrice: number;
  }[];
  deliveryDetails: {
    email: string;
    name: string;
    addressLine1: string;
    city: string;
  };
  restaurantId: string;
  shownDeliveryPrice: number;
};

export const useCreateCheckoutSession = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth0();

  const createCheckoutSessionRequest = async (
    checkoutSessionRequest: CheckoutSessionRequest
  ) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(
      `${API_BASE_URL}/api/order/checkout/create-checkout-session`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(checkoutSessionRequest),
      }
    );

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, "Unable to create checkout session")
      );
    }

    return response.json();
  };

  const { mutate: createCheckoutSession, isLoading } = useMutation(
    createCheckoutSessionRequest,
    {
      onSuccess: (data: { url: string }) => {
        window.location.href = data.url;
      },
      onError: (error: Error, { restaurantId }) => {
        toast.error(error.message);
        // The menu may have changed since the page was opened. Returned, so the button
        // keeps its loading state until the page shows the current one.
        return queryClient.prefetchQuery(["fetchRestaurant", restaurantId], () =>
          getRestaurantByIdRequest(restaurantId)
        );
      },
    }
  );

  return {
    createCheckoutSession,
    isLoading,
  };
};

// Asks the server to check a payment with Stripe right away. The webhook does the same a
// little later, so a failure here needs no message: the page keeps checking.
export const useConfirmPayment = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth0();

  const { mutate: confirmPayment } = useMutation(
    async (sessionId: string) => {
      const accessToken = await getAccessTokenSilently();

      const response = await fetch(`${API_BASE_URL}/api/order/checkout/confirm`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sessionId }),
      });

      // A refused reference (400, 404) stays refused, so only other failures are retried.
      if (!response.ok && ![400, 404].includes(response.status)) {
        throw new Error("Unable to confirm the payment");
      }
    },
    {
      retry: 2,
      onSuccess: () => queryClient.invalidateQueries("fetchMyOrders"),
    }
  );

  return { confirmPayment };
};

type SaveReviewRequest = {
  order: Order;
  rating: number;
  comment: string;
};

export const useSaveReview = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth0();

  const saveReviewRequest = async ({
    order,
    rating,
    comment,
  }: SaveReviewRequest) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(
      `${API_BASE_URL}/api/order/${order._id}/review`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rating, comment }),
      }
    );

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, "Unable to save your review")
      );
    }
  };

  const { mutate: saveReview, isLoading } = useMutation(saveReviewRequest, {
    onSuccess: (_data, { order }) => {
      toast.success("Thank you, your review is saved");
      queryClient.invalidateQueries(["fetchRestaurant", order.restaurant._id]);
      queryClient.invalidateQueries([
        "fetchRestaurantReviews",
        order.restaurant._id,
      ]);
      return queryClient.invalidateQueries("fetchMyOrders");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  return { saveReview, isLoading };
};

// Fills the cart from a past order, using today's menu and prices.
export const useOrderAgain = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate: orderAgain, isLoading } = useMutation(
    ({ restaurant }: Order) =>
      queryClient.fetchQuery(["fetchRestaurant", restaurant._id], () =>
        getRestaurantByIdRequest(restaurant._id)
      ),
    {
      onSuccess: (restaurant, order) => {
        const items: { menuItemId: string; quantity: number }[] = [];
        const missing: string[] = [];

        order.cartItems.forEach(({ menuItemId, name, quantity }) => {
          const menuItem =
            restaurant.menuItems.find((item) => item._id === menuItemId) ??
            restaurant.menuItems.find((item) => item.name === name);

          if (menuItem) {
            items.push({ menuItemId: menuItem._id, quantity });
          } else {
            missing.push(name);
          }
        });

        addToCart(restaurant, items);
        navigate(`/detail/${restaurant._id}`);

        if (missing.length > 0) {
          toast.warning(`No longer on the menu: ${missing.join(", ")}`);
        } else {
          toast.success("Added to your cart");
        }
      },
      onError: () => {
        toast.error("Unable to load the menu. Please try again.");
      },
    }
  );

  return { orderAgain, isLoading };
};
