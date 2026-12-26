import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// An order has no total until Stripe confirms the payment.
export const formatOrderTotal = (totalAmount?: number) =>
  totalAmount === undefined
    ? "Awaiting payment"
    : `₹${(totalAmount / 100).toFixed(2)}`;
