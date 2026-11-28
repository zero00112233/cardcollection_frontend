
const SUPPORTED_CURRENCIES = [
  "HUF",
  "EUR",
  "USD",
];

export function formatSalePrice(price, currency) {

  /* Nincs meghatározott ár */

  if (
    price === null ||
    price === undefined ||
    String(price).trim() === ""
  ) {
    return "Ár megegyezés szerint";
  }

  const amount = Number(price);

  const currencyCode = String(currency ?? "")
    .trim()
    .toUpperCase();

  /* Érvénytelen adatok kezelése */

  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !SUPPORTED_CURRENCIES.includes(currencyCode)
  ) {
    return "Ár egyeztetés szükséges";
  }

  /* Ár formázása */

  return new Intl.NumberFormat("hu-HU", {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
