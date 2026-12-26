import { API_BASE_URL } from "@/config/env";
import { useLogin } from "@/auth/useLogin";
import { Restaurant, User } from "@/types";
import { useAuth0 } from "@auth0/auth0-react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "sonner";

export const useGetMyUser = () => {
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();

  const getMyUserRequest = async (): Promise<User> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to fetch user");
    }

    return response.json();
  };

  const {
    data: currentUser,
    isLoading,
    isError,
    refetch,
  } = useQuery(
    "fetchCurrentUser",
    getMyUserRequest,
    {
      // Visitors who are not logged in have no profile to fetch.
      enabled: isAuthenticated,
      onError: (error: Error) => {
        toast.error(error.message);
      },
    }
  );

  return { currentUser, isLoading, isError, refetch };
};

type CreateUserRequest = {
  auth0Id: string;
  email: string;
};

export const useCreateMyUser = () => {
  const { getAccessTokenSilently } = useAuth0();

  const createMyUserRequest = async (user: CreateUserRequest) => {
    const accessToken = await getAccessTokenSilently();
    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(user),
    });

    if (!response.ok) {
      throw new Error("Failed to create user");
    }
  };

  const {
    mutateAsync: createUser,
    isLoading,
    isError,
    isSuccess,
  } = useMutation(createMyUserRequest);

  return {
    createUser,
    isLoading,
    isError,
    isSuccess,
  };
};

type UpdateMyUserRequest = {
  name: string;
  addressLine1: string;
  city: string;
  country: string;
};

export const useUpdateMyUser = ({ silent = false } = {}) => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently } = useAuth0();

  const updateMyUserRequest = async (formData: UpdateMyUserRequest) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/user`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    });

    if (!response.ok) {
      throw new Error("Failed to update user");
    }

    return response.json();
  };

  const { mutate: updateUser, isLoading } = useMutation(updateMyUserRequest, {
    onSuccess: () => {
      if (!silent) {
        toast.success("Profile updated");
      }
      queryClient.invalidateQueries("fetchCurrentUser");
    },
    onError: (error: Error) => {
      if (!silent) {
        toast.error(error.message);
      }
    },
  });

  return { updateUser, isLoading };
};

export const useFavourites = () => {
  const queryClient = useQueryClient();
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();
  const { currentUser } = useGetMyUser();
  const login = useLogin();

  const setFavouriteRequest = async ({
    restaurantId,
    favourite,
  }: {
    restaurantId: string;
    favourite: boolean;
  }) => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(
      `${API_BASE_URL}/api/my/user/favourites/${restaurantId}`,
      {
        method: favourite ? "PUT" : "DELETE",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update favourites");
    }
  };

  const { mutate: setFavourite } = useMutation(setFavouriteRequest, {
    // The heart changes at once; the server's answer follows.
    onMutate: async ({ restaurantId, favourite }) => {
      await queryClient.cancelQueries("fetchCurrentUser");
      queryClient.setQueryData<User | undefined>("fetchCurrentUser", (user) => {
        if (!user) {
          return user;
        }
        const others = (user.favourites ?? []).filter(
          (id) => id !== restaurantId
        );
        return {
          ...user,
          favourites: favourite ? [...others, restaurantId] : others,
        };
      });
    },
    onError: () => {
      toast.error("Unable to update your favourites. Please try again.");
    },
    onSettled: () => {
      queryClient.invalidateQueries("fetchCurrentUser");
      queryClient.invalidateQueries("fetchMyFavourites");
    },
  });

  const isFavourite = (restaurantId: string) =>
    !!currentUser?.favourites?.includes(restaurantId);

  const toggleFavourite = (restaurantId: string) => {
    if (!isAuthenticated) {
      toast("Log in to save your favourite restaurants", {
        action: { label: "Log in", onClick: login },
      });
      return;
    }
    setFavourite({ restaurantId, favourite: !isFavourite(restaurantId) });
  };

  return { isFavourite, toggleFavourite };
};

export const useGetMyFavourites = () => {
  const { getAccessTokenSilently } = useAuth0();

  const getMyFavouritesRequest = async (): Promise<Restaurant[]> => {
    const accessToken = await getAccessTokenSilently();

    const response = await fetch(`${API_BASE_URL}/api/my/user/favourites`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to get favourites");
    }

    return response.json();
  };

  const {
    data: favourites,
    isLoading,
    isError,
    refetch,
  } = useQuery("fetchMyFavourites", getMyFavouritesRequest);

  return { favourites, isLoading, isError, refetch };
};
