import { useGetMyFavourites } from "@/api/MyUserApi";
import EmptyState from "@/components/EmptyState";
import RestaurantList from "@/components/RestaurantList";
import { Button } from "@/components/ui/button";
import { usePageTitle } from "@/lib/usePageTitle";
import { Heart, WifiOff } from "lucide-react";
import { Link } from "react-router-dom";

const FavouritesPage = () => {
  const { favourites, isError, refetch } = useGetMyFavourites();

  usePageTitle("Favourites");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Favourites</h1>
      {isError && !favourites ? (
        <EmptyState
          icon={WifiOff}
          title="Unable to load your favourites"
          description="Check your connection and try again."
        >
          <Button onClick={() => refetch()}>Try again</Button>
        </EmptyState>
      ) : favourites?.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourites yet"
          description="Tap the heart on a restaurant and it will be here next time."
        >
          <Button asChild>
            <Link to="/">Find a restaurant</Link>
          </Button>
        </EmptyState>
      ) : (
        <RestaurantList restaurants={favourites} />
      )}
    </div>
  );
};

export default FavouritesPage;
