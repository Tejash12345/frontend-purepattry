import { formatPrice } from "@/lib/utils";
import { Restaurant } from "@/types";
import { Bike, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import FavouriteButton from "./FavouriteButton";
import Rating from "./Rating";
import RestaurantImage from "./RestaurantImage";

type Props = {
  restaurant: Restaurant;
  isFavourite: boolean;
  onToggleFavourite: () => void;
  searchQuery?: string;
};

const SearchResultCard = ({
  restaurant,
  isFavourite,
  onToggleFavourite,
  searchQuery,
}: Props) => {
  // Says why this restaurant is in the results when a dish matched the search.
  const matchingDish =
    searchQuery &&
    restaurant.menuItems.find(({ name }) =>
      name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

  return (
    <article className="group relative flex h-full gap-4 sm:flex-col sm:gap-3">
      <RestaurantImage
        src={restaurant.imageUrl}
        width={400}
        className="h-28 w-28 shrink-0 rounded-xl sm:aspect-[16/9] sm:h-auto sm:w-full"
      />
      <div className="min-w-0 flex-1">
        <h2 className="break-words pr-11 sm:pr-0 text-lg font-bold leading-snug tracking-tight">
          <Link
            to={`/detail/${restaurant._id}`}
            className="after:absolute after:inset-0 after:rounded-xl group-hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-offset-2"
          >
            {restaurant.restaurantName}
          </Link>
        </h2>
        <p className="truncate pr-11 text-sm text-muted-foreground sm:pr-0">
          {restaurant.cuisines.join(", ")}
        </p>
        <ul className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <li>
            <Rating restaurant={restaurant} />
          </li>
          <li className="flex items-center gap-1">
            <Clock size={15} className="text-primary" />
            {restaurant.estimatedDeliveryTime} min
          </li>
          <li className="flex items-center gap-1">
            <Bike size={16} className="text-primary" />
            <span className="sr-only">Delivery</span>
            {formatPrice(restaurant.deliveryPrice)}
          </li>
        </ul>
        {matchingDish && (
          <p className="mt-1.5 truncate text-sm">
            {matchingDish.name}, {formatPrice(matchingDish.price)}
          </p>
        )}
      </div>
      <FavouriteButton
        restaurantName={restaurant.restaurantName}
        isFavourite={isFavourite}
        onToggle={onToggleFavourite}
        className="absolute right-0 top-0 z-10 border-transparent sm:right-2 sm:top-2"
      />
    </article>
  );
};

export default SearchResultCard;
