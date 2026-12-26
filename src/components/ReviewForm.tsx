import { useSaveReview } from "@/api/OrderApi";
import { Order } from "@/types";
import { Star } from "lucide-react";
import { FormEvent, useState } from "react";
import LoadingButton from "./LoadingButton";
import Stars from "./Stars";
import { Button } from "./ui/button";
import { Label } from "./ui/label";

type Props = {
  order: Order;
};

const RATING_LABELS = ["Bad", "Not great", "Okay", "Good", "Excellent"];
const MAX_COMMENT = 500;

const ReviewForm = ({ order }: Props) => {
  const { review } = order;
  const { saveReview, isLoading } = useSaveReview();
  const [isEditing, setIsEditing] = useState(false);
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [comment, setComment] = useState(review?.comment ?? "");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    saveReview(
      { order, rating, comment },
      { onSuccess: () => setIsEditing(false) }
    );
  };

  const cancel = () => {
    setRating(review?.rating ?? 0);
    setComment(review?.comment ?? "");
    setIsEditing(false);
  };

  if (review && !isEditing) {
    return (
      <div className="flex items-start justify-between gap-3 rounded-lg bg-muted p-4 text-sm">
        <div className="min-w-0 space-y-1">
          <p className="flex flex-wrap items-center gap-x-2 font-semibold">
            Your review <Stars rating={review.rating} />
          </p>
          {review.comment && (
            <p className="whitespace-pre-line break-words">{review.comment}</p>
          )}
        </div>
        <Button
          variant="ghost"
          className="-my-2 -mr-2 px-3 text-primary"
          onClick={() => setIsEditing(true)}
        >
          Edit
        </Button>
      </div>
    );
  }

  const firstName = order.deliveryDetails.name.trim().split(/\s+/)[0];

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg bg-muted p-4">
      <fieldset>
        <legend className="text-sm font-semibold">How was your food?</legend>
        <div className="-ml-2.5 flex flex-wrap items-center">
          {RATING_LABELS.map((label, index) => {
            const star = index + 1;
            return (
              <label
                key={star}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
              >
                <input
                  type="radio"
                  name={`rating-${order._id}`}
                  value={star}
                  checked={rating === star}
                  onChange={() => setRating(star)}
                  className="sr-only"
                />
                <span className="sr-only">
                  {star} out of 5, {label}
                </span>
                <Star
                  size={28}
                  className={
                    star <= rating
                      ? "fill-orange-500 text-orange-500"
                      : "text-stone-400"
                  }
                />
              </label>
            );
          })}
          {rating > 0 && (
            <span className="ml-2 text-sm font-semibold">
              {RATING_LABELS[rating - 1]}
            </span>
          )}
        </div>
      </fieldset>
      {rating > 0 && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor={`comment-${order._id}`}>
              Tell others more (optional)
            </Label>
            <textarea
              id={`comment-${order._id}`}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={MAX_COMMENT}
              rows={3}
              className="block w-full rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="text-sm text-muted-foreground">
              Everyone can read this. It is shown with your first name,{" "}
              {firstName}.
            </p>
          </div>
          <div className="flex gap-3">
            {isLoading ? (
              <LoadingButton>Saving</LoadingButton>
            ) : (
              <Button type="submit">Save review</Button>
            )}
            <Button type="button" variant="ghost" onClick={cancel}>
              Cancel
            </Button>
          </div>
        </>
      )}
    </form>
  );
};

export default ReviewForm;
