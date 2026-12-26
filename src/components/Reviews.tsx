import { useGetRestaurantReviews } from "@/api/RestaurantApi";
import { formatDate, plural } from "@/lib/utils";
import LoadingButton from "./LoadingButton";
import Stars from "./Stars";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

type Props = {
  restaurantId: string;
};

const Reviews = ({ restaurantId }: Props) => {
  const {
    reviews,
    summary,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useGetRestaurantReviews(restaurantId);

  return (
    <section aria-labelledby="reviews-title" className="space-y-5">
      <h2 id="reviews-title" className="text-2xl font-bold tracking-tight">
        Reviews
      </h2>
      {isLoading && <Skeleton className="h-28" />}
      {isError && !reviews && (
        <div className="flex flex-wrap items-center gap-3">
          <p>Unable to load the reviews.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      )}
      {summary?.count === 0 && (
        <p className="text-muted-foreground">
          No reviews yet. Customers can write one after their order is
          delivered.
        </p>
      )}
      {!!summary?.count && (
        <div className="flex flex-col gap-5 rounded-xl border p-5 sm:flex-row sm:items-center sm:gap-8">
          <div className="shrink-0">
            <p className="text-4xl font-extrabold tabular-nums">
              {summary.average.toFixed(1)}
            </p>
            <Stars rating={summary.average} />
            <p className="mt-1 text-sm text-muted-foreground">
              {plural(summary.count, "review")}
            </p>
          </div>
          <ul className="flex-1 space-y-1.5">
            {summary.breakdown.map(({ rating, count }) => (
              <li key={rating} className="flex items-center gap-3 text-sm">
                <span className="w-14 shrink-0">{plural(rating, "star")}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full rounded-full bg-orange-500"
                    style={{ width: `${(count / summary.count) * 100}%` }}
                  />
                </span>
                <span className="w-6 shrink-0 text-right tabular-nums text-muted-foreground">
                  {count}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!!reviews?.length && (
        <ul className="divide-y">
          {reviews.map((review) => (
            <li
              key={`${review.createdAt}-${review.name}`}
              className="space-y-1 py-4 first:pt-0"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-semibold">{review.name}</span>
                <Stars rating={review.rating} size={14} />
                <span className="text-muted-foreground">
                  {formatDate(review.createdAt)}
                </span>
              </div>
              {review.comment && (
                <p className="max-w-prose whitespace-pre-line break-words">
                  {review.comment}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {isFetchingNextPage ? (
        <LoadingButton variant="outline" />
      ) : (
        hasNextPage && (
          <Button variant="outline" onClick={() => fetchNextPage()}>
            Show more reviews
          </Button>
        )
      )}
    </section>
  );
};

export default Reviews;
