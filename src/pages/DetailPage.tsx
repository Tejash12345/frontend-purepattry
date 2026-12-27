import { useFavourites } from "@/api/MyUserApi";
import { useCreateCheckoutSession } from "@/api/OrderApi";
import { useGetRestaurant } from "@/api/RestaurantApi";
import CartBar from "@/components/CartBar";
import CheckoutButton from "@/components/CheckoutButton";
import EmptyState from "@/components/EmptyState";
import Menu from "@/components/Menu";
import OrderSummary from "@/components/OrderSummary";
import RestaurantImage from "@/components/RestaurantImage";
import RestaurantInfo from "@/components/RestaurantInfo";
import Reviews from "@/components/Reviews";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserFormData } from "@/forms/user-profile-form/UserProfileForm";
import { getCartItems, setCartQuantities, useCarts } from "@/lib/cart";
import { usePageTitle } from "@/lib/usePageTitle";
import { formatPrice, plural } from "@/lib/utils";
import { CartItem, Restaurant } from "@/types";
import { Info, UtensilsCrossed } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const getPriceChanges = (
  previous: Restaurant,
  current: Restaurant,
  cartItems: CartItem[]
) =>
  [
    ...cartItems.map(({ _id, name, price }) => ({
      name,
      price,
      oldPrice: previous.menuItems.find((item) => item._id === _id)?.price,
    })),
    {
      name: "Delivery",
      price: current.deliveryPrice,
      oldPrice: previous.deliveryPrice,
    },
  ].flatMap(({ name, price, oldPrice }) =>
    oldPrice === undefined || oldPrice === price
      ? []
      : `${name} is now ${formatPrice(price)} instead of ${formatPrice(
          oldPrice
        )}`
  );

const DetailPage = () => {
  const { restaurantId } = useParams();
  const [searchParams] = useSearchParams();
  const { restaurant, isLoading, isNotFound, refetch } =
    useGetRestaurant(restaurantId);
  const { createCheckoutSession, isLoading: isCheckoutLoading } =
    useCreateCheckoutSession();
  const { isFavourite, toggleFavourite } = useFavourites();
  const cart = useCarts()[restaurantId ?? ""];
  const shownRestaurant = useRef<Restaurant>();

  usePageTitle(restaurant?.restaurantName);

  // The owner took a dish off the menu while it was in this cart, or changed a price
  // since this page showed it.
  useEffect(() => {
    const previous = shownRestaurant.current;
    shownRestaurant.current = restaurant;
    if (!restaurant || !cart) {
      return;
    }
    const changes: string[] = [];
    const removedIds = Object.keys(cart.quantities).filter(
      (id) => !restaurant.menuItems.some((menuItem) => menuItem._id === id)
    );
    if (removedIds.length > 0 && previous === restaurant) {
      // Not gone but new: another tab or the AI helper added it from a newer menu.
      refetch();
    } else if (removedIds.length > 0) {
      setCartQuantities(
        restaurant,
        Object.fromEntries(removedIds.map((id) => [id, 0]))
      );
      const removedNames = (previous?.menuItems ?? [])
        .filter(({ _id }) => removedIds.includes(_id))
        .map(({ name }) => name);
      changes.push(
        removedNames.length === removedIds.length
          ? `Removed from your cart, no longer on the menu: ${removedNames.join(
              ", "
            )}`
          : `Removed from your cart: ${plural(
              removedIds.length,
              "dish",
              "dishes"
            )} no longer on the menu`
      );
    }

    const cartItems = getCartItems(restaurant.menuItems, cart);
    if (previous?._id === restaurant._id && cartItems.length > 0) {
      changes.push(...getPriceChanges(previous, restaurant, cartItems));
    }

    if (changes.length > 0) {
      if (cartItems.length > 0) {
        const total = cartItems.reduce(
          (sum, { price, quantity }) => sum + price * quantity,
          restaurant.deliveryPrice
        );
        changes.push(`Your total is now ${formatPrice(total)}`);
      }
      toast.warning(`${changes.join(". ")}.`, { duration: 10000 });
    }
  }, [cart, restaurant, refetch]);

  if (isLoading) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Loading">
        <Skeleton className="aspect-[16/9] w-full sm:aspect-[16/5]" />
        <Skeleton className="h-10 w-3/4 max-w-md" />
        <Skeleton className="h-5 w-1/2 max-w-xs" />
        {[1, 2, 3, 4].map((row) => (
          <Skeleton key={row} className="h-16 lg:mr-[24rem]" />
        ))}
      </div>
    );
  }

  if (!restaurant) {
    return (
      <EmptyState
        icon={UtensilsCrossed}
        title={
          isNotFound ? "Restaurant not found" : "Unable to load this restaurant"
        }
        description={
          isNotFound
            ? "The link may be old, or the restaurant has left PurePattry."
            : "Check your connection and try again."
        }
      >
        {!isNotFound && <Button onClick={() => refetch()}>Try again</Button>}
        <Button variant="outline" asChild>
          <Link to="/">Find another restaurant</Link>
        </Button>
      </EmptyState>
    );
  }

  const cartItems = getCartItems(restaurant.menuItems, cart);

  const onCheckout = (userFormData: UserFormData) => {
    createCheckoutSession({
      cartItems: cartItems.map((cartItem) => ({
        menuItemId: cartItem._id,
        name: cartItem.name,
        quantity: cartItem.quantity.toString(),
        shownPrice: cartItem.price,
      })),
      restaurantId: restaurant._id,
      shownDeliveryPrice: restaurant.deliveryPrice,
      deliveryDetails: {
        name: userFormData.name,
        addressLine1: userFormData.addressLine1,
        city: userFormData.city,
        email: userFormData.email as string,
      },
    });
  };

  const cartContent = (
    <>
      <OrderSummary restaurant={restaurant} cartItems={cartItems} />
      <CheckoutButton
        disabled={cartItems.length === 0}
        onCheckout={onCheckout}
        isLoading={isCheckoutLoading}
      />
    </>
  );

  return (
    <div className="-mb-6 md:-mb-10">
      <RestaurantImage
        src={restaurant.imageUrl}
        width={1216}
        className="aspect-[16/9] rounded-xl sm:aspect-[16/5]"
      />
      {searchParams.get("cancelled") && (
        <p
          role="status"
          className="mt-4 flex items-start gap-3 rounded-lg bg-accent p-4 text-sm"
        >
          <Info size={18} className="mt-px shrink-0 text-primary" />
          You left the payment page, so nothing was charged. Your cart is still
          here.
        </p>
      )}
      <div className="grid gap-10 pt-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0 space-y-8 pb-10">
          <RestaurantInfo
            restaurant={restaurant}
            isFavourite={isFavourite(restaurant._id)}
            onToggleFavourite={() => toggleFavourite(restaurant._id)}
          />
          <Menu restaurant={restaurant} />
          <Reviews restaurantId={restaurant._id} />
        </div>
        <aside className="hidden pb-10 lg:block">
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] space-y-5 overflow-y-auto rounded-xl border p-5">
            <h2 className="text-lg font-bold">Your order</h2>
            {cartContent}
          </div>
        </aside>
      </div>
      <CartBar
        restaurantName={restaurant.restaurantName}
        cartItems={cartItems}
      >
        {cartContent}
      </CartBar>
    </div>
  );
};

export default DetailPage;
