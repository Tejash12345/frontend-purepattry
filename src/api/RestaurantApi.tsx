import { API_BASE_URL } from "@/config/env";
import { SearchState } from "@/pages/SearchPage";
import {
  City,
  Restaurant,
  RestaurantReviewsResponse,
  RestaurantSearchResponse,
} from "@/types";
import { useInfiniteQuery, useQuery } from "react-query";

export const getRestaurantByIdRequest = async (
  restaurantId?: string
): Promise<Restaurant> => {
  const response = await fetch(
    `${API_BASE_URL}/api/restaurant/${restaurantId}`
  );

  if (!response.ok) {
    throw new Error(
      response.status === 404 ? "Not found" : "Failed to get restaurant"
    );
  }

  return response.json();
};

export const useGetRestaurant = (restaurantId?: string) => {
  const {
    data: restaurant,
    isLoading,
    error,
    refetch,
  } = useQuery<Restaurant, Error>(
    ["fetchRestaurant", restaurantId],
    () => getRestaurantByIdRequest(restaurantId),
    {
      enabled: !!restaurantId,
      // Asking again does not bring back a restaurant that does not exist.
      retry: (failureCount, error) =>
        error.message !== "Not found" && failureCount < 3,
    }
  );

  return {
    restaurant,
    isLoading,
    isNotFound: error?.message === "Not found",
    refetch,
  };
};

export const useGetRestaurantReviews = (restaurantId: string) => {
  const getReviewsRequest = async ({
    pageParam = 1,
  }): Promise<RestaurantReviewsResponse> => {
    const response = await fetch(
      `${API_BASE_URL}/api/restaurant/${restaurantId}/reviews?page=${pageParam}`
    );

    if (!response.ok) {
      throw new Error("Failed to get reviews");
    }

    return response.json();
  };

  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(
    ["fetchRestaurantReviews", restaurantId],
    getReviewsRequest,
    {
      getNextPageParam: ({ pagination: { page, pages } }) =>
        page < pages ? page + 1 : undefined,
    }
  );

  return {
    reviews: data?.pages.flatMap((page) => page.data),
    summary: data?.pages[0].summary,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  };
};

export const useGetCities = () => {
  const getCitiesRequest = async (): Promise<City[]> => {
    const response = await fetch(`${API_BASE_URL}/api/restaurant/cities`);

    if (!response.ok) {
      throw new Error("Failed to get cities");
    }

    return response.json();
  };

  const { data: cities, isLoading } = useQuery("fetchCities", getCitiesRequest);

  return { cities, isLoading };
};

export const useSearchRestaurants = (
  searchState: SearchState,
  city?: string
) => {
  const createSearchRequest = async (): Promise<RestaurantSearchResponse> => {
    const params = new URLSearchParams();
    params.set("searchQuery", searchState.searchQuery);
    params.set("page", searchState.page.toString());
    params.set("selectedCuisines", searchState.selectedCuisines.join(","));
    params.set("sortOption", searchState.sortOption);

    const response = await fetch(
      `${API_BASE_URL}/api/restaurant/search/${encodeURIComponent(
        city as string
      )}?${params.toString()}`
    );

    // For a city without restaurants the API answers 404 with an empty page.
    if (!response.ok && response.status !== 404) {
      throw new Error("Failed to search restaurants");
    }

    return response.json();
  };

  const {
    data: results,
    isLoading,
    isPreviousData,
    refetch,
  } = useQuery(["searchRestaurants", city, searchState], createSearchRequest, {
    enabled: !!city,
    // Keeps the list on screen while a filter or page change loads.
    keepPreviousData: true,
  });

  return {
    results,
    isLoading,
    isPreviousData,
    refetch,
  };
};
