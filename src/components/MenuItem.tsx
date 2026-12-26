import { formatPrice } from "@/lib/utils";
import { MenuItem as MenuItemType } from "@/types";
import { Plus } from "lucide-react";
import QuantityStepper from "./QuantityStepper";
import { Button } from "./ui/button";

type Props = {
  menuItem: MenuItemType;
  quantity: number;
  setQuantity: (quantity: number) => void;
};

const MenuItem = ({ menuItem, quantity, setQuantity }: Props) => {
  return (
    <li className="flex items-center justify-between gap-4 py-4">
      <div className="min-w-0">
        <h3 className="break-words font-semibold">{menuItem.name}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {formatPrice(menuItem.price)}
        </p>
      </div>
      {quantity > 0 ? (
        <QuantityStepper
          name={menuItem.name}
          quantity={quantity}
          onChange={setQuantity}
        />
      ) : (
        <Button
          type="button"
          variant="outline"
          className="w-[7.25rem] shrink-0 text-primary"
          aria-label={`Add ${menuItem.name}`}
          onClick={() => setQuantity(1)}
        >
          <Plus size={18} /> Add
        </Button>
      )}
    </li>
  );
};

export default MenuItem;
