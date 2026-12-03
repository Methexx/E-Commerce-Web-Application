export const MAX_QUANTITY = 10;
export const DELIVERY_FEE = 15;
/** Percentage off for signed-in customers, as promised by the "Sign up and get 20% off" banner. */
export const WELCOME_PERCENT = 20;

/** Rounds to 2 decimals, HALF_UP, as in Docs/API.md. */
export const roundMoney = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export const formatMoney = (value: number) =>
  `$${roundMoney(value).toFixed(2).replace(/\.00$/, "")}`;
