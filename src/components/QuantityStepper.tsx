import { Minus, Plus } from "lucide-react";

type Props = {
  name: string;
  quantity: number;
  onChange: (quantity: number) => void;
};

const BUTTON_CLASS =
  "flex h-11 w-11 items-center justify-center rounded-lg text-primary hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";

const QuantityStepper = ({ name, quantity, onChange }: Props) => {
  return (
    <div className="flex shrink-0 items-center rounded-lg border border-input">
      <button
        type="button"
        aria-label={`Remove one ${name}`}
        className={BUTTON_CLASS}
        onClick={() => onChange(quantity - 1)}
      >
        <Minus size={18} />
      </button>
      <span
        className="min-w-6 text-center text-sm font-bold tabular-nums"
        aria-live="polite"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label={`Add one ${name}`}
        className={BUTTON_CLASS}
        onClick={() => onChange(quantity + 1)}
      >
        <Plus size={18} />
      </button>
    </div>
  );
};

export default QuantityStepper;
