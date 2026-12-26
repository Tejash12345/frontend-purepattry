import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import FormSection from "./FormSection";
import MenuItemInput from "./MenuItemInput";

const MenuSection = () => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  // Errors about the list as a whole; each item shows its own.
  const listError = errors.menuItems?.root?.message ?? errors.menuItems?.message;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "menuItems",
  });

  return (
    <FormSection
      title="Menu"
      description="Each dish with its price. Carts always use the price you save here."
    >
      <div className="space-y-3">
        {fields.length > 0 && (
          <div
            aria-hidden
            className="grid grid-cols-[1fr_5.5rem_2.75rem] gap-2 text-sm font-medium sm:grid-cols-[1fr_8rem_2.75rem] sm:gap-3"
          >
            <span>Dish</span>
            <span>Price (₹)</span>
          </div>
        )}
        <ul className="space-y-2">
          {fields.map((field, index) => (
            <MenuItemInput
              key={field.id}
              index={index}
              removeMenuItem={() => remove(index)}
            />
          ))}
        </ul>
        {fields.length === 0 && typeof listError === "string" && (
          <p className="text-[0.8rem] font-medium text-destructive">
            {listError}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          onClick={() => append({ name: "", price: "" })}
        >
          <Plus size={18} /> Add dish
        </Button>
      </div>
    </FormSection>
  );
};

export default MenuSection;
