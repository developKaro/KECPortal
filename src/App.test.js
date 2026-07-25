import { formatCurrency } from "./utils/format";

test("formats portal currency values", () => {
  expect(formatCurrency(125000)).toContain("1,25,000");
});
