// Mirrors Postgres numeric rounding (half away from zero) for non-negative amounts.
export function roundMoney(value: number) {
  return Math.round(Number((value * 100).toFixed(6))) / 100
}

export type PricedItem = { quantity: number; unit_price: number }

export function lineTotal(item: PricedItem) {
  return roundMoney(item.quantity * item.unit_price)
}

export function calculateTotals(items: PricedItem[], taxRate: number, depositPercent: number) {
  const subtotal = roundMoney(items.reduce((sum, item) => sum + lineTotal(item), 0))
  const tax_amount = roundMoney((subtotal * taxRate) / 100)
  const total = roundMoney(subtotal + tax_amount)
  const deposit_amount = roundMoney((total * depositPercent) / 100)
  return { subtotal, tax_amount, total, deposit_amount }
}
