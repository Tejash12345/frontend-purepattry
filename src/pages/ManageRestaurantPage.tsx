import {
  useCreateMyRestaurant,
  useGetMyRestaurant,
  useUpdateMyRestaurant,
} from "@/api/MyRestaurantApi";
import EmptyState from "@/components/EmptyState";
import RestaurantOrders from "@/components/RestaurantOrders";
import RestaurantSales from "@/components/RestaurantSales";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ManageRestaurantForm from "@/forms/manage-restaurant-form/ManageRestaurantForm";
import { usePageTitle } from "@/lib/usePageTitle";
import { ExternalLink, WifiOff } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";

const ManageRestaurantPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { createRestaurant, isLoading: isCreateLoading } =
    useCreateMyRestaurant();
  const { restaurant, isLoading, isError, refetch } = useGetMyRestaurant();
  const { updateRestaurant, isLoading: isUpdateLoading } =
    useUpdateMyRestaurant();

  usePageTitle("Manage restaurant");

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (isError && !restaurant) {
    return (
      <EmptyState
        icon={WifiOff}
        title="Unable to load your restaurant"
        description="Check your connection and try again."
      >
        <Button onClick={() => refetch()}>Try again</Button>
      </EmptyState>
    );
  }

  if (!restaurant) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Add your restaurant
          </h1>
          <p className="max-w-prose text-muted-foreground">
            Fill this in once and customers in your city can order. Your orders
            and sales will then show up on this page.
          </p>
        </div>
        <ManageRestaurantForm
          onSave={createRestaurant}
          isLoading={isCreateLoading}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <h1 className="min-w-0 break-words text-3xl font-extrabold tracking-tight">
          {restaurant.restaurantName}
        </h1>
        <Link
          to={`/detail/${restaurant._id}`}
          className="flex h-11 items-center gap-1.5 rounded-md text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          See it as a customer <ExternalLink size={16} />
        </Link>
      </div>
      <Tabs
        value={searchParams.get("tab") ?? "orders"}
        onValueChange={(tab) => setSearchParams({ tab }, { replace: true })}
      >
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="orders" className="flex-1">
            Orders
          </TabsTrigger>
          <TabsTrigger value="sales" className="flex-1">
            Sales
          </TabsTrigger>
          <TabsTrigger value="details" className="flex-1">
            Restaurant
          </TabsTrigger>
        </TabsList>
        <TabsContent value="orders">
          <RestaurantOrders />
        </TabsContent>
        <TabsContent value="sales">
          <RestaurantSales restaurant={restaurant} />
        </TabsContent>
        {/* Stays mounted, so looking at an order does not lose unsaved edits. */}
        <TabsContent
          value="details"
          forceMount
          className="data-[state=inactive]:hidden"
        >
          <ManageRestaurantForm
            // Starts again after a save, but not when a review changes the rating:
            // that would throw away what the owner is typing.
            key={restaurant.lastUpdated}
            restaurant={restaurant}
            onSave={updateRestaurant}
            isLoading={isUpdateLoading}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ManageRestaurantPage;
