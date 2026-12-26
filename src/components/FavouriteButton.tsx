import { cn } from "@/lib/utils";
import { Heart } from "lucide-react";
import { Button } from "./ui/button";

type Props = {
  restaurantName: string;
  isFavourite: boolean;
  onToggle: () => void;
  className?: string;
};

const FavouriteButton = ({
  restaurantName,
  isFavourite,
  onToggle,
  className,
}: Props) => {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-pressed={isFavourite}
      aria-label={`Save ${restaurantName} as a favourite`}
      onClick={onToggle}
      className={cn("shrink-0 rounded-full border-border", className)}
    >
      <Heart
        size={20}
        className={isFavourite ? "fill-primary text-primary" : ""}
      />
    </Button>
  );
};

export default FavouriteButton;
