import { API_BASE_URL } from "@/config/env";
import { getErrorMessage } from "@/lib/utils";
import { Order, OrderStatus, Restaurant, RestaurantStats } from "@/types";
import { useAuth0 } from "@auth0/auth0-react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "sonner";

export const useGetMyRestaurant = () => {
  const { getAccessTokenSilently } = useAuth0();

  const getMyRestaurantRequest = async (): Promise<Restaurant | null> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/restaurant`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // The user has not created a restaurant yet.
    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error("Failed to get restaurant");
    }
    return response.json();
  };

  const {
    data: restaurant,
    isLoading,
    isError,
    refetch,
  } = useQuery("fetchMyRestaurant", getMyRestaurantRequest);

  return { restaurant, isLoading, isError, refetch };
};

export const useCreateMyRestaurant = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth0();

  const createMyRestaurantRequest = async (
    restaurantFormData: FormData
  ): Promise<Restaurant> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/restaurant`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: restaurantFormData,
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, "Unable to create restaurant")
      );
    }

    return response.json();
  };

  const { mutate: createRestaurant, isLoading } = useMutation(
    createMyRestaurantRequest,
    {
      onSuccess: (restaurant) => {
        toast.success("Restaurant created!");
        // The form now has a restaurant to edit, so the next save updates it.
        queryClient.setQueryData("fetchMyRestaurant", restaurant);
      },
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );

  return { createRestaurant, isLoading };
};

export const useUpdateMyRestaurant = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth0();

  const updateRestaurantRequest = async (
    restaurantFormData: FormData
  ): Promise<Restaurant> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/restaurant`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: restaurantFormData,
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, "Unable to update restaurant")
      );
    }

    return response.json();
  };

  const { mutate: updateRestaurant, isLoading } = useMutation(
    updateRestaurantRequest,
    {
      onSuccess: (restaurant) => {
        toast.success("Restaurant updated");
        queryClient.setQueryData("fetchMyRestaurant", restaurant);
      },
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );

  return { updateRestaurant, isLoading };
};

export const useGetMyRestaurantStats = (days: number) => {
  const { getAccessTokenSilently } = useAuth0();

  const getStatsRequest = async (): Promise<RestaurantStats> => {
    const accessToken = await getAccessTokenSilently();
    const params = new URLSearchParams({
      days: days.toString(),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });

    const response = await fetch(
      `${API_BASE_URL}/api/my/restaurant/stats?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to get sales");
    }

    return response.json();
  };

  const {
    data: stats,
    isLoading,
    isError,
    isPreviousData,
    refetch,
  } = useQuery(["fetchMyRestaurantStats", days], getStatsRequest, {
    keepPreviousData: true,
  });

  return { stats, isLoading, isError, isPreviousData, refetch };
};

export const useGetMyRestaurantOrders = () => {
  const { getAccessTokenSilently } = useAuth0();

  const getMyRestaurantOrdersRequest = async (): Promise<Order[]> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/restaurant/order`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (response.status === 404) {
      return [];
    }

    if (!response.ok) {
      throw new Error("Failed to fetch orders");
    }

    return response.json();
  };

  const { data: orders, errorUpdatedAt } = useQuery(
    "fetchMyRestaurantOrders",
    getMyRestaurantOrdersRequest,
    {
      refetchInterval: 15000,
    }
  );

  // See useGetMyOrders: polling resets the query's own error state.
  const isError = !orders && errorUpdatedAt > 0;

  return { orders, isLoading: !orders && !isError, isError };
};

type UpdateOrderStatusRequest = {
  orderId: string;
  status: OrderStatus;
};

export const useUpdateMyRestaurantOrder = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth0();

  const updateMyRestaurantOrder = async (
    updateStatusOrderRequest: UpdateOrderStatusRequest
  ) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(
      `${API_BASE_URL}/api/my/restaurant/order/${updateStatusOrderRequest.orderId}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: updateStatusOrderRequest.status }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update status");
    }

    return response.json();
  };

  const { mutate: updateRestaurantStatus, isLoading } = useMutation(
    updateMyRestaurantOrder,
    {
      onSuccess: () => {
        toast.success("Order updated");
        // Returned, so the button keeps its loading state until the list is up to date.
        return queryClient.invalidateQueries("fetchMyRestaurantOrders");
      },
      onError: () => {
        toast.error("Unable to update order");
      },
    }
  );

  return { updateRestaurantStatus, isLoading };
};
