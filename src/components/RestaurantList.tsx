import { useFavourites } from "@/api/MyUserApi";
import { Restaurant } from "@/types";
import SearchResultCard from "./SearchResultCard";
import { Skeleton } from "./ui/skeleton";

type Props = {
  // Placeholders show until there is something to list.
  restaurants?: Restaurant[];
  searchQuery?: string;
  className?: string;
};

const RestaurantList = ({
  restaurants,
  searchQuery,
  className = "",
}: Props) => {
  const { isFavourite, toggleFavourite } = useFavourites();

  return (
    <ul
      aria-busy={!restaurants}
      className={`grid gap-6 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-8 xl:grid-cols-3 ${className}`}
    >
      {restaurants
        ? restaurants.map((restaurant) => (
            <li key={restaurant._id} className="min-w-0">
              <SearchResultCard
                restaurant={restaurant}
                searchQuery={searchQuery}
                isFavourite={isFavourite(restaurant._id)}
                onToggleFavourite={() => toggleFavourite(restaurant._id)}
              />
            </li>
          ))
        : [1, 2, 3, 4, 5, 6].map((card) => (
            <li key={card} className="flex gap-4 sm:flex-col sm:gap-3">
              <Skeleton className="h-28 w-28 shrink-0 rounded-xl sm:aspect-[16/9] sm:h-auto sm:w-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </li>
          ))}
    </ul>
  );
};

export default RestaurantList;
