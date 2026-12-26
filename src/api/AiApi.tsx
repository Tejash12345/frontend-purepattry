import { API_BASE_URL } from "@/config/env";
import { getErrorMessage } from "@/lib/utils";
import { DishSuggestion } from "@/types";
import { useAuth0 } from "@auth0/auth0-react";
import { useMutation, useQuery } from "react-query";

// The server decides whether there is an AI to ask. Without one nothing is shown.
export const useIsAiEnabled = () => {
  const getAiStatusRequest = async (): Promise<{ enabled: boolean }> => {
    const response = await fetch(`${API_BASE_URL}/api/ai`);

    if (!response.ok) {
      throw new Error("Failed to get AI status");
    }

    return response.json();
  };

  const { data } = useQuery("fetchAiStatus", getAiStatusRequest, {
    staleTime: Infinity,
    retry: false,
  });

  return !!data?.enabled;
};

type SuggestDishesRequest = {
  restaurantId: string;
  request: string;
};

export const useSuggestDishes = () => {
  const { getAccessTokenSilently } = useAuth0();

  const suggestDishesRequest = async (
    suggestion: SuggestDishesRequest
  ): Promise<DishSuggestion> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/ai/suggest-dishes`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(suggestion),
    });

    if (!response.ok) {
      throw new Error(
        await getErrorMessage(response, "Unable to get suggestions")
      );
    }

    return response.json();
  };

  const {
    mutate: suggestDishes,
    data: suggestion,
    error,
    isLoading,
    reset,
  } = useMutation<DishSuggestion, Error, SuggestDishesRequest>(
    suggestDishesRequest
  );

  return { suggestDishes, suggestion, error, isLoading, reset };
};
