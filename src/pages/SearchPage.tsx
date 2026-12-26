import { useSearchRestaurants } from "@/api/RestaurantApi";
import CuisineFilter from "@/components/CuisineFilter";
import EmptyState from "@/components/EmptyState";
import PaginationSelector from "@/components/PaginationSelector";
import RestaurantList from "@/components/RestaurantList";
import SearchBar from "@/components/SearchBar";
import SearchResultInfo from "@/components/SearchResultInfo";
import SortOptionDropdown from "@/components/SortOptionDropdown";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { usePageTitle } from "@/lib/usePageTitle";
import { plural } from "@/lib/utils";
import { SearchX, SlidersHorizontal, WifiOff, X } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";

export type SearchState = {
  searchQuery: string;
  page: number;
  selectedCuisines: string[];
  sortOption: string;
};

const SearchPage = () => {
  const { city } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  // Kept in the address, so Back, reload and a shared link all show the same list.
  const searchState: SearchState = {
    searchQuery: searchParams.get("q") ?? "",
    page: Math.max(1, Number(searchParams.get("page")) || 1),
    selectedCuisines: searchParams.getAll("cuisine"),
    sortOption: searchParams.get("sort") ?? "bestMatch",
  };

  const { results, isLoading, isPreviousData, refetch } = useSearchRestaurants(
    searchState,
    city
  );

  usePageTitle(`Restaurants in ${city}`);

  // Any other change starts again at page 1.
  const updateSearch = (changes: Partial<SearchState>) => {
    const next = { ...searchState, page: 1, ...changes };
    const params = new URLSearchParams();
    if (next.searchQuery) {
      params.set("q", next.searchQuery);
    }
    next.selectedCuisines.forEach((cuisine) =>
      params.append("cuisine", cuisine)
    );
    if (next.sortOption !== "bestMatch") {
      params.set("sort", next.sortOption);
    }
    if (next.page > 1) {
      params.set("page", next.page.toString());
    }
    setSearchParams(params);
  };

  const changePage = (page: number) => {
    updateSearch({ page });
    window.scrollTo({ top: 0 });
  };

  if (!city || (!results && !isLoading)) {
    return (
      <EmptyState
        icon={WifiOff}
        title="Unable to load restaurants"
        description="Check your connection and try again."
      >
        <Button onClick={() => refetch()}>Try again</Button>
      </EmptyState>
    );
  }

  const { selectedCuisines, searchQuery } = searchState;
  const hasFilters = selectedCuisines.length > 0 || !!searchQuery;
  // A city without restaurants has nothing to search, filter or sort.
  const isEmptyCity = results?.pagination.total === 0 && !hasFilters;

  const cuisineFilter = (
    <CuisineFilter
      cuisines={results?.cuisines ?? []}
      selectedCuisines={selectedCuisines}
      onChange={(cuisines) => updateSearch({ selectedCuisines: cuisines })}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
      <aside className="hidden lg:block">
        {!results ? <Skeleton className="h-96" /> : !isEmptyCity && cuisineFilter}
      </aside>
      <div className="min-w-0 space-y-5">
        {!isEmptyCity && (
          <SearchBar
            searchQuery={searchQuery}
            onSubmit={(form) =>
              updateSearch({ searchQuery: form.searchQuery.trim() })
            }
            placeHolder="Restaurant or dish"
            onReset={() => updateSearch({ searchQuery: "" })}
          />
        )}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {results ? (
            <SearchResultInfo total={results.pagination.total} city={city} />
          ) : (
            <Skeleton className="h-11 w-64" />
          )}
          <div className={isEmptyCity ? "hidden" : "flex gap-3"}>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="flex-1 lg:hidden">
                  <SlidersHorizontal size={18} />
                  Cuisines
                  {selectedCuisines.length > 0 &&
                    ` (${selectedCuisines.length})`}
                </Button>
              </SheetTrigger>
              <SheetContent side="bottom" className="flex flex-col pb-0">
                <div className="pr-10">
                  <SheetTitle>Filter restaurants</SheetTitle>
                  <SheetDescription>
                    Pick one or more cuisines. Each result serves all of them.
                  </SheetDescription>
                </div>
                {cuisineFilter}
                <div className="sticky bottom-0 -mx-5 border-t bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                  <SheetClose asChild>
                    <Button className="w-full">
                      Show {plural(results?.pagination.total ?? 0, "restaurant")}
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
            <SortOptionDropdown
              sortOption={searchState.sortOption}
              onChange={(sortOption) => updateSearch({ sortOption })}
            />
          </div>
        </div>

        {selectedCuisines.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {selectedCuisines.map((cuisine) => (
              <li key={cuisine}>
                <Button
                  variant="secondary"
                  className="rounded-full px-4"
                  aria-label={`Remove the ${cuisine} filter`}
                  onClick={() =>
                    updateSearch({
                      selectedCuisines: selectedCuisines.filter(
                        (name) => name !== cuisine
                      ),
                    })
                  }
                >
                  {cuisine} <X size={16} />
                </Button>
              </li>
            ))}
          </ul>
        )}

        {results?.data.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={hasFilters ? "Nothing matches" : `No restaurants in ${city}`}
            description={
              hasFilters
                ? "Try fewer cuisines or another word."
                : "PurePattry has not reached this city yet. Pick one from the list on the home page."
            }
          >
            {hasFilters ? (
              <Button
                onClick={() =>
                  updateSearch({ searchQuery: "", selectedCuisines: [] })
                }
              >
                Clear search and filters
              </Button>
            ) : (
              <Button asChild>
                <Link to="/">See the cities</Link>
              </Button>
            )}
          </EmptyState>
        ) : (
          <RestaurantList
            restaurants={results?.data}
            searchQuery={searchQuery}
            className={isPreviousData ? "opacity-60" : ""}
          />
        )}
        {results && (
          <PaginationSelector
            page={results.pagination.page}
            pages={results.pagination.pages}
            onPageChange={changePage}
          />
        )}
      </div>
    </div>
  );
};

export default SearchPage;
