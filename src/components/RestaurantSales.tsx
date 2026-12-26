import { useGetMyRestaurantStats } from "@/api/MyRestaurantApi";
import { formatPrice, plural } from "@/lib/utils";
import { Restaurant } from "@/types";
import { WifiOff } from "lucide-react";
import { useState } from "react";
import EmptyState from "./EmptyState";
import SalesChart from "./SalesChart";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

type Props = {
  restaurant: Restaurant;
};

const RANGES = [7, 30, 90];

const RestaurantSales = ({ restaurant }: Props) => {
  const [days, setDays] = useState(RANGES[0]);
  const { stats, isError, isPreviousData, refetch } =
    useGetMyRestaurantStats(days);

  if (!stats) {
    return isError ? (
      <EmptyState
        icon={WifiOff}
        title="Unable to load your sales"
        description="Check your connection and try again."
      >
        <Button onClick={() => refetch()}>Try again</Button>
      </EmptyState>
    ) : (
      <div className="space-y-4" aria-busy="true" aria-label="Loading">
        <Skeleton className="h-11 w-64" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  const { revenue, orders, previous, daily, topItems } = stats;

  const comparedTo = (now: number, before: number, value: string) =>
    now === before
      ? `Same as the ${stats.days} days before`
      : `${value} ${now > before ? "more" : "less"} than the ${
          stats.days
        } days before`;

  const tiles = [
    {
      label: "Sales",
      value: formatPrice(revenue),
      detail: comparedTo(
        revenue,
        previous.revenue,
        formatPrice(Math.abs(revenue - previous.revenue))
      ),
    },
    {
      label: "Paid orders",
      value: orders.toString(),
      detail: comparedTo(
        orders,
        previous.orders,
        Math.abs(orders - previous.orders).toString()
      ),
    },
    {
      label: "Average order",
      value: orders ? formatPrice(Math.round(revenue / orders)) : "–",
      detail: "Dishes and delivery together",
    },
    {
      label: "Rating",
      value: restaurant.ratingCount
        ? restaurant.ratingAverage!.toFixed(1)
        : "New",
      detail: restaurant.ratingCount
        ? `From ${plural(restaurant.ratingCount, "review")}, all time`
        : "No reviews yet",
    },
  ];

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Period" className="flex gap-2">
        {RANGES.map((range) => (
          <Button
            key={range}
            variant={days === range ? "default" : "outline"}
            aria-pressed={days === range}
            className="rounded-full px-4"
            onClick={() => setDays(range)}
          >
            {range} days
          </Button>
        ))}
      </div>
      <div
        className={`space-y-6 transition-opacity ${
          isPreviousData ? "opacity-60" : ""
        }`}
      >
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
          {tiles.map(({ label, value, detail }) => (
            <div key={label} className="bg-background p-4 sm:p-5">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 break-words text-2xl font-extrabold tracking-tight">
                {value}
              </dd>
              <dd className="mt-1 text-xs text-muted-foreground sm:text-sm">
                {detail}
              </dd>
            </div>
          ))}
        </dl>
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
          <section
            aria-labelledby="daily-sales-title"
            className="min-w-0 space-y-2 rounded-xl border p-4 sm:p-5"
          >
            <h2 id="daily-sales-title" className="text-lg font-bold">
              Sales per day
            </h2>
            <SalesChart key={stats.days} daily={daily} />
          </section>
          <section
            aria-labelledby="top-dishes-title"
            className="space-y-3 rounded-xl border p-4 sm:p-5"
          >
            <h2 id="top-dishes-title" className="text-lg font-bold">
              Most ordered dishes
            </h2>
            {topItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No paid orders in this period.
              </p>
            ) : (
              <ol className="divide-y text-sm">
                {topItems.map(({ name, quantity }) => (
                  <li key={name} className="flex justify-between gap-4 py-2.5">
                    <span className="min-w-0 break-words">{name}</span>
                    <span className="font-semibold tabular-nums">
                      {quantity}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default RestaurantSales;
