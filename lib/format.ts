// Change currency / locale here for the whole site.
const fmt = new Intl.NumberFormat("en-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 });

export function formatPrice(n: number) {
  return fmt.format(n);
}
