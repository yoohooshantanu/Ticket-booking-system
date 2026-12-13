/**
 * Formats integer minor units (paise) into Indian Rupees with two decimal places (e.g., 150000 -> "₹1,500.00").
 */
export function formatPrice(amountInPaise: number): string {
  const rupees = amountInPaise / 100;
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
