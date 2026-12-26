import { Check } from "lucide-react";
import { ControllerRenderProps, FieldValues } from "react-hook-form";

type Props = {
  cuisine: string;
  field: ControllerRenderProps<FieldValues, "cuisines">;
};

const CuisineCheckbox = ({ cuisine, field }: Props) => {
  const isSelected = field.value.includes(cuisine);

  return (
    <label
      className={`flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 ${
        isSelected
          ? "border-primary bg-accent font-semibold text-primary"
          : "border-input hover:bg-accent"
      }`}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={isSelected}
        onChange={() =>
          field.onChange(
            isSelected
              ? field.value.filter((value: string) => value !== cuisine)
              : [...field.value, cuisine]
          )
        }
      />
      {isSelected && <Check size={16} strokeWidth={3} />}
      {cuisine}
    </label>
  );
};

export default CuisineCheckbox;
