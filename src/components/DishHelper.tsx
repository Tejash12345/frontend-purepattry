import { useSuggestDishes } from "@/api/AiApi";
import { useLogin } from "@/auth/useLogin";
import { addToCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { Restaurant } from "@/types";
import { useAuth0 } from "@auth0/auth0-react";
import { Info, WandSparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import LoadingButton from "./LoadingButton";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Label } from "./ui/label";

type Props = {
  restaurant: Restaurant;
};

const DishHelper = ({ restaurant }: Props) => {
  const { isAuthenticated } = useAuth0();
  const login = useLogin();
  const [isOpen, setIsOpen] = useState(false);
  const [request, setRequest] = useState("");
  const { suggestDishes, suggestion, error, isLoading, reset } =
    useSuggestDishes();

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    suggestDishes({ restaurantId: restaurant._id, request });
  };

  const handleAddToCart = () => {
    addToCart(restaurant, suggestion!.items);
    toast.success("Added to your cart");
    setIsOpen(false);
    setRequest("");
    reset();
  };

  const isOverBudget =
    !!suggestion?.budget && suggestion.total > suggestion.budget;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="shrink-0">
          <WandSparkles size={18} className="text-primary" />
          Help me choose
        </Button>
      </DialogTrigger>
      <DialogContent>
        <div className="space-y-1 pr-10">
          <DialogTitle className="text-xl">Help me choose</DialogTitle>
          <DialogDescription>
            Say what you need, and an AI picks dishes from this menu.
          </DialogDescription>
        </div>

        {!isAuthenticated ? (
          <Button onClick={login}>Log in to ask</Button>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="dish-request">What do you need?</Label>
              <textarea
                id="dish-request"
                value={request}
                onChange={(event) => setRequest(event.target.value)}
                required
                minLength={3}
                maxLength={300}
                rows={2}
                placeholder="Breakfast for 4 under ₹500"
                className="block w-full rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <p className="text-sm text-muted-foreground">
                Your text goes to an AI service. Leave out personal details.
              </p>
            </div>
            {isLoading ? (
              <LoadingButton className="w-full">Choosing dishes</LoadingButton>
            ) : (
              <Button
                type="submit"
                variant={suggestion ? "outline" : "default"}
                className="w-full"
              >
                {error ? "Try again" : suggestion ? "Ask again" : "Suggest dishes"}
              </Button>
            )}
          </form>
        )}

        <div aria-live="polite" className="empty:hidden">
          {error && !isLoading && (
            <p className="text-sm font-medium text-destructive">
              {error.message}
            </p>
          )}
          {suggestion && !isLoading && (
            <div className="space-y-4 border-t pt-4">
              {suggestion.asksAboutHealth && (
                <p className="flex items-start gap-3 rounded-lg bg-accent p-3 text-sm">
                  <Info size={18} className="mt-px shrink-0 text-primary" />
                  The AI only sees names and prices, not ingredients. For
                  allergies and diets, ask the restaurant before you order and
                  check the label.
                </p>
              )}
              {suggestion.items.length === 0 ? (
                <p>
                  Nothing on this menu seems to fit. Try saying it another way.
                </p>
              ) : (
                <>
                  <ul className="space-y-3">
                    {suggestion.items.map((item) => (
                      <li
                        key={item.menuItemId}
                        className="flex justify-between gap-4 text-sm"
                      >
                        <span className="min-w-0">
                          <span className="block break-words font-semibold">
                            {item.quantity} × {item.name}
                          </span>
                          {item.reason && (
                            <span className="block break-words text-muted-foreground">
                              {item.reason}
                            </span>
                          )}
                        </span>
                        <span className="tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <dl className="grid grid-cols-[1fr_auto] gap-y-1 border-t pt-3 text-sm">
                    <dt className="text-muted-foreground">Delivery</dt>
                    <dd className="text-right tabular-nums">
                      {formatPrice(suggestion.deliveryPrice)}
                    </dd>
                    <dt className="text-base font-bold">Total</dt>
                    <dd className="text-right text-base font-bold tabular-nums">
                      {formatPrice(suggestion.total)}
                    </dd>
                  </dl>
                  {isOverBudget && (
                    <p className="text-sm font-medium text-destructive">
                      This is{" "}
                      {formatPrice(suggestion.total - suggestion.budget!)} over
                      your {formatPrice(suggestion.budget!)}. Take something out
                      in the cart, or ask again.
                    </p>
                  )}
                  <Button className="w-full" onClick={handleAddToCart}>
                    Add to cart
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    Chosen by AI, which can be wrong and does not know the
                    ingredients. Prices come from the restaurant's menu.
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DishHelper;
