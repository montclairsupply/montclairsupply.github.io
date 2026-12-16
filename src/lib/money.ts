// Prices show in South African Rand as "R 1 250.00". Hand-formatted so server and browser agree.
export function formatZar(amount: string | number): string {
  const value = typeof amount === "number" ? amount : Number.parseFloat(amount);
  if (!Number.isFinite(value)) return "";
  const [whole = "0", cents = "00"] = value.toFixed(2).split(".");
  return `R ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, " ")}.${cents}`;
}
