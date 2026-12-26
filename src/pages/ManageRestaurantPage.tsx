import {
  useCreateMyRestaurant,
  useGetMyRestaurant,
  useGetMyRestaurantOrders,
  useUpdateMyRestaurant,
} from "@/api/MyRestaurantApi";
import OrderItemCard from "@/components/OrderItemCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import ManageRestaurantForm from "@/forms/manage-restaurant-form/ManageRestaurantForm";
import { OrderStatus } from "@/types";

const ACTIVE_STATUSES: OrderStatus[] = ["paid", "inProgress", "outForDelivery"];

const ManageRestaurantPage = () => {
  const { createRestaurant, isLoading: isCreateLoading } =
    useCreateMyRestaurant();
  const {
    restaurant,
    isLoading: isRestaurantLoading,
    isError: isRestaurantError,
    refetch: refetchRestaurant,
  } = useGetMyRestaurant();
  const { updateRestaurant, isLoading: isUpdateLoading } =
    useUpdateMyRestaurant();

  const {
    orders,
    isLoading: isOrdersLoading,
    isError: isOrdersError,
  } = useGetMyRestaurantOrders();

  const activeOrders = orders?.filter((order) =>
    ACTIVE_STATUSES.includes(order.status)
  );

  const isEditing = !!restaurant;

  return (
    <Tabs defaultValue="orders">
      <TabsList>
        <TabsTrigger value="orders">Orders</TabsTrigger>
        <TabsTrigger value="manage-restaurant">Manage Restaurant</TabsTrigger>
      </TabsList>
      <TabsContent
        value="orders"
        className="space-y-5 bg-gray-50 p-10 rounded-lg"
      >
        {isOrdersLoading && <span>Loading...</span>}
        {isOrdersError && <span>Unable to load your orders. Retrying...</span>}
        {activeOrders && (
          <h2 className="text-2xl font-bold">
            {activeOrders.length} active orders
          </h2>
        )}
        {orders?.map((order) => (
          <OrderItemCard key={order._id} order={order} />
        ))}
      </TabsContent>
      <TabsContent value="manage-restaurant">
        {isRestaurantLoading ? (
          <span>Loading...</span>
        ) : isRestaurantError && !restaurant ? (
          <div className="flex items-center gap-4">
            <span>Unable to load your restaurant.</span>
            <Button variant="outline" onClick={() => refetchRestaurant()}>
              Try again
            </Button>
          </div>
        ) : (
          <ManageRestaurantForm
            restaurant={restaurant ?? undefined}
            onSave={isEditing ? updateRestaurant : createRestaurant}
            isLoading={isCreateLoading || isUpdateLoading}
          />
        )}
      </TabsContent>
    </Tabs>
  );
};

export default ManageRestaurantPage;
