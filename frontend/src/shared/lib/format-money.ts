export function formatMoney(
  value:
    | string
    | number
    | null
    | undefined,
) {
  if (
    value === null
    || value === undefined
  ) {
    return "-"
  }

  const number = Number(value)

  return `${new Intl.NumberFormat(
    "fa-IR",
  ).format(number)} تومان`
}
