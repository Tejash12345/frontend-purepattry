import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useFormContext } from "react-hook-form";
import FormSection from "./FormSection";

type FieldProps = {
  name: string;
  label: string;
  placeholder?: string;
  inputMode?: "decimal" | "numeric";
  className?: string;
};

const DetailsField = ({
  name,
  label,
  placeholder,
  inputMode,
  className,
}: FieldProps) => {
  const { control } = useFormContext();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input {...field} inputMode={inputMode} placeholder={placeholder} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

const DetailsSection = () => {
  return (
    <FormSection
      title="Details"
      description="What customers see first, and what a delivery costs."
    >
      <div className="grid items-start gap-5 sm:grid-cols-2">
        <DetailsField
          name="restaurantName"
          label="Name"
          className="sm:col-span-2"
        />
        <DetailsField name="city" label="City" />
        <DetailsField name="country" label="Country" />
        <DetailsField
          name="deliveryPrice"
          label="Delivery price (₹)"
          placeholder="30"
          inputMode="decimal"
        />
        <DetailsField
          name="estimatedDeliveryTime"
          label="Delivery time (minutes)"
          placeholder="30"
          inputMode="numeric"
        />
      </div>
    </FormSection>
  );
};

export default DetailsSection;
