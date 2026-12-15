const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" })

export const formatMoney = (value: number) => currency.format(value)
export const formatShortDate = (value: string | Date) => shortDate.format(new Date(value))
