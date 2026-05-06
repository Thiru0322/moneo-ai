import type { Category } from "@moneo/contracts";

const categoryRules: Array<[Category, RegExp]> = [
  ["food", /swiggy|zomato|blinkit|restaurant|cafe|coffee|pizza/i],
  ["travel", /makemytrip|goibibo|air india|indigo|vistara|hotel|booking/i],
  ["shopping", /amazon|flipkart|myntra|nykaa|ajio|meesho/i],
  ["bills", /airtel|jio|electricity|broadband|bescom|bill|gas/i],
  ["subscriptions", /netflix|spotify|prime|hotstar|youtube|subscription/i],
  ["salary", /salary|payroll|credited by/i],
  ["entertainment", /bookmyshow|pvr|inox|gaming|steam/i],
  ["health", /pharmacy|apollo|practo|hospital|clinic/i],
  ["transport", /uber|ola|rapido|metro|fuel|petrol/i]
];

export function categorize(text: string): Category {
  return categoryRules.find(([, regex]) => regex.test(text))?.[0] ?? "misc";
}
