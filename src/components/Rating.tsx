import { Restaurant } from "@/types";
import { plural } from "@/lib/utils";
import { Star } from "lucide-react";

type Props = {
  restaurant: Pick<Restaurant, "ratingAverage" | "ratingCount">;
};

const Rating = ({ restaurant: { ratingAverage, ratingCount } }: Props) => {
  if (!ratingAverage || !ratingCount) {
    return (
      <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-sm font-semibold">
        New
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star size={16} className="fill-orange-500 text-orange-500" aria-hidden />
      <span className="sr-only">Rated</span>
      <span className="font-semibold">{ratingAverage.toFixed(1)}</span>
      <span className="text-muted-foreground" aria-hidden>
        ({ratingCount})
      </span>
      <span className="sr-only">
        out of 5, {plural(ratingCount, "review")}
      </span>
    </span>
  );
};

export default Rating;
