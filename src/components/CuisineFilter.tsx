import { CuisineCount } from "@/types";
import { Check } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";

type Props = {
  cuisines: CuisineCount[];
  selectedCuisines: string[];
  onChange: (cuisines: string[]) => void;
};

const COLLAPSED_COUNT = 10;

const CuisineFilter = ({ cuisines, selectedCuisines, onChange }: Props) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // A selected cuisine stays in the list, so it can always be switched off.
  const options = [
    ...selectedCuisines.map((name) => ({
      name,
      count: cuisines.find((cuisine) => cuisine.name === name)?.count ?? 0,
    })),
    ...cuisines.filter(({ name }) => !selectedCuisines.includes(name)),
  ];

  const toggleCuisine = (name: string) =>
    onChange(
      selectedCuisines.includes(name)
        ? selectedCuisines.filter((cuisine) => cuisine !== name)
        : [...selectedCuisines, name]
    );

  return (
    <fieldset className="space-y-1">
      <legend className="flex h-11 w-full items-center font-bold">
        Cuisines
      </legend>
      {options
        .slice(0, isExpanded ? options.length : COLLAPSED_COUNT)
        .map(({ name, count }) => {
          const isSelected = selectedCuisines.includes(name);
          return (
            <label
              key={name}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm hover:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring ${
                isSelected ? "font-semibold" : ""
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={isSelected}
                onChange={() => toggleCuisine(name)}
              />
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input"
                }`}
              >
                {isSelected && <Check size={14} strokeWidth={3} />}
              </span>
              <span className="flex-1">{name}</span>
              <span className="tabular-nums text-muted-foreground">{count}</span>
            </label>
          );
        })}
      {options.length > COLLAPSED_COUNT && (
        <Button
          type="button"
          variant="link"
          className="px-2"
          onClick={() => setIsExpanded((expanded) => !expanded)}
        >
          {isExpanded ? "Show fewer" : `Show all ${options.length}`}
        </Button>
      )}
    </fieldset>
  );
};

export default CuisineFilter;
