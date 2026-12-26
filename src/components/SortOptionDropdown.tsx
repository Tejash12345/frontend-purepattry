import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

type Props = {
  onChange: (value: string) => void;
  sortOption: string;
};

const SORT_OPTIONS = [
  {
    label: "Best match",
    value: "bestMatch",
  },
  {
    label: "Rating",
    value: "rating",
  },
  {
    label: "Delivery price",
    value: "deliveryPrice",
  },
  {
    label: "Delivery time",
    value: "estimatedDeliveryTime",
  },
];

const SortOptionDropdown = ({ onChange, sortOption }: Props) => {
  return (
    <Select value={sortOption} onValueChange={onChange}>
      <SelectTrigger
        aria-label="Sort by"
        className="min-w-0 flex-1 font-semibold lg:w-52 lg:flex-none"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SORT_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default SortOptionDropdown;
