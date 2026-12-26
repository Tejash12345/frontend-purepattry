import { FormField, FormItem, FormMessage } from "@/components/ui/form";
import { cuisineList } from "@/config/restaurant-options-config";
import { useFormContext } from "react-hook-form";
import CuisineCheckbox from "./CuisineCheckbox";
import FormSection from "./FormSection";

const CuisinesSection = () => {
  const { control } = useFormContext();

  return (
    <FormSection
      title="Cuisines"
      description="Customers filter by these, so pick everything you serve."
    >
      <FormField
        control={control}
        name="cuisines"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormMessage />
            <div className="flex flex-wrap gap-2">
              {cuisineList.map((cuisineItem) => (
                <CuisineCheckbox
                  key={cuisineItem}
                  cuisine={cuisineItem}
                  field={field}
                />
              ))}
            </div>
          </FormItem>
        )}
      />
    </FormSection>
  );
};

export default CuisinesSection;
