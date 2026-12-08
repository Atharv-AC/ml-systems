export const available = (value) =>
  typeof value === "number" && Number.isFinite(value);
export const number = (value, digits = 2) =>
  available(value)
    ? value.toLocaleString("en-US", {
        maximumFractionDigits: digits,
        minimumFractionDigits: digits,
      })
    : "Not available";
export const money = (value) =>
  available(value)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(value)
    : "Not available";
export const date = (value) =>
  value && !Number.isNaN(new Date(value).getTime())
    ? new Date(value).toLocaleString()
    : "Not available";
export const modelName = (value) =>
  ({ rf: "Random Forest", ridge: "Ridge Regression" })[value] ||
  value ||
  "Not available";
