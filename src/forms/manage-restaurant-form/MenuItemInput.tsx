import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Trash2 } from "lucide-react";
import { useFormContext } from "react-hook-form";

type Props = {
  index: number;
  removeMenuItem: () => void;
};

const MenuItemInput = ({ index, removeMenuItem }: Props) => {
  const { control, watch } = useFormContext();

  return (
    <li className="grid grid-cols-[1fr_5.5rem_2.75rem] items-start gap-2 sm:grid-cols-[1fr_8rem_2.75rem] sm:gap-3">
      <FormField
        control={control}
        name={`menuItems.${index}.name`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">Dish {index + 1}</FormLabel>
            <FormControl>
              <Input {...field} placeholder="Masala Dosa" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name={`menuItems.${index}.price`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="sr-only">
              Price of dish {index + 1} in rupees
            </FormLabel>
            <FormControl>
              <Input {...field} inputMode="decimal" placeholder="80" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={removeMenuItem}
        aria-label={`Remove ${watch(`menuItems.${index}.name`) || "this dish"}`}
        className="mt-2 text-muted-foreground hover:text-destructive"
      >
        <Trash2 size={18} />
      </Button>
    </li>
  );
};

export default MenuItemInput;
