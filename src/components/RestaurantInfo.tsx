import { formatPrice } from "@/lib/utils";
import { Restaurant } from "@/types";
import { Bike, Clock, MapPin } from "lucide-react";
import FavouriteButton from "./FavouriteButton";
import Rating from "./Rating";

type Props = {
  restaurant: Restaurant;
  isFavourite: boolean;
  onToggleFavourite: () => void;
};

const RestaurantInfo = ({
  restaurant,
  isFavourite,
  onToggleFavourite,
}: Props) => {
  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-4">
        <h1 className="min-w-0 break-words text-3xl font-extrabold tracking-tight md:text-4xl">
          {restaurant.restaurantName}
        </h1>
        <FavouriteButton
          restaurantName={restaurant.restaurantName}
          isFavourite={isFavourite}
          onToggle={onToggleFavourite}
        />
      </div>
      <p className="text-muted-foreground">{restaurant.cuisines.join(", ")}</p>
      <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <li>
          <Rating restaurant={restaurant} />
        </li>
        <li className="flex items-center gap-1.5">
          <Clock size={16} className="text-primary" />
          {restaurant.estimatedDeliveryTime} min
        </li>
        <li className="flex items-center gap-1.5">
          <Bike size={16} className="text-primary" />
          {formatPrice(restaurant.deliveryPrice)} delivery
        </li>
        <li className="flex items-center gap-1.5">
          <MapPin size={16} className="text-primary" />
          {restaurant.city}, {restaurant.country}
        </li>
      </ul>
    </div>
  );
};

export default RestaurantInfo;
