import { useGetCities } from "@/api/RestaurantApi";
import landingImage from "../assets/landing.webp";
import appDownloadImage from "../assets/appDownload.png";
import SearchBar, { SearchForm } from "@/components/SearchBar";
import { Skeleton } from "@/components/ui/skeleton";
import { countCartItems, useCarts } from "@/lib/cart";
import { plural } from "@/lib/utils";
import { ChevronRight, MapPin, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

const TILE_CLASS =
  "flex min-h-16 items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const HomePage = () => {
  const navigate = useNavigate();
  const { cities, isLoading: isCitiesLoading } = useGetCities();
  const carts = Object.entries(useCarts()).sort(
    ([, a], [, b]) => b.updatedAt - a.updatedAt
  );

  const handleSearchSubmit = (searchFormValues: SearchForm) => {
    navigate({
      pathname: `/search/${encodeURIComponent(
        searchFormValues.searchQuery.trim()
      )}`,
    });
  };

  return (
    <div className="flex flex-col gap-12">
      <div className="relative mx-auto -mt-16 flex w-full max-w-3xl flex-col gap-5 rounded-xl border bg-background px-4 py-7 text-center sm:px-10 sm:py-9 md:-mt-28">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Tuck into a takeaway today
          </h1>
          <p className="text-muted-foreground sm:text-lg">
            Food is just a click away!
          </p>
        </div>
        <SearchBar
          placeHolder="City or town"
          onSubmit={handleSearchSubmit}
          required
          suggestions={cities?.map(({ city }) => city)}
        />
      </div>

      {carts.length > 0 && (
        <section aria-labelledby="carts-title" className="space-y-4">
          <h2 id="carts-title" className="text-2xl font-bold tracking-tight">
            Finish your order
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {carts.map(([restaurantId, cart]) => (
              <li key={restaurantId}>
                <Link to={`/detail/${restaurantId}`} className={TILE_CLASS}>
                  <ShoppingBag size={22} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {cart.restaurantName}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {plural(countCartItems(cart), "item")} in your cart
                    </span>
                  </span>
                  <ChevronRight
                    size={20}
                    className="shrink-0 text-muted-foreground"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(isCitiesLoading || !!cities?.length) && (
        <section aria-labelledby="cities-title" className="space-y-4">
          <h2 id="cities-title" className="text-2xl font-bold tracking-tight">
            Where you can order
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {isCitiesLoading &&
              [1, 2, 3, 4].map((tile) => (
                <li key={tile}>
                  <Skeleton className="h-[4.75rem] rounded-xl" />
                </li>
              ))}
            {cities?.map(({ city, restaurants }) => (
              <li key={city}>
                <Link
                  to={`/search/${encodeURIComponent(city)}`}
                  className={TILE_CLASS}
                >
                  <MapPin size={22} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{city}</span>
                    <span className="text-sm text-muted-foreground">
                      {plural(restaurants, "restaurant")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid items-center gap-8 md:grid-cols-2">
        <img
          src={landingImage}
          alt="The PurePattry app on phones"
          width={1000}
          height={563}
          loading="lazy"
          className="w-full"
        />
        <div className="flex flex-col items-center gap-4 text-center md:items-start md:text-left">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
            Order takeaway even faster!
          </h2>
          <p className="max-w-prose text-muted-foreground">
            Download the PurePattry App for faster ordering and personalised
            recommendations
          </p>
          <img
            src={appDownloadImage}
            alt="App Store and Google Play"
            loading="lazy"
          />
        </div>
      </section>
    </div>
  );
};

export default HomePage;
