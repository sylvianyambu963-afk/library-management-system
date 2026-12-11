export function calculateFine(
  dueDate: Date | string,
  returnDate: Date | string,
  ratePerDay = 1.5,
): number {
  const due = new Date(dueDate).getTime();
  const returned = new Date(returnDate).getTime();
  const diffDays = Math.ceil((returned - due) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 0;
  return Number((diffDays * ratePerDay).toFixed(2));
}
