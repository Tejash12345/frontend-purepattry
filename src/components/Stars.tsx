import { Star } from "lucide-react";

type Props = {
  rating: number;
  size?: number;
};

const STARS = [1, 2, 3, 4, 5];

const Stars = ({ rating, size = 16 }: Props) => {
  return (
    <span
      className="relative inline-flex align-middle"
      role="img"
      aria-label={`${rating} out of 5`}
    >
      {STARS.map((star) => (
        <Star key={star} size={size} className="shrink-0 text-stone-400" />
      ))}
      {/* The same stars filled in and cut off at the rating, so 4.5 looks like 4.5. */}
      <span
        className="absolute inset-y-0 left-0 flex overflow-hidden"
        style={{ width: `${(rating / STARS.length) * 100}%` }}
      >
        {STARS.map((star) => (
          <Star
            key={star}
            size={size}
            className="shrink-0 fill-orange-500 text-orange-500"
          />
        ))}
      </span>
    </span>
  );
};

export default Stars;
