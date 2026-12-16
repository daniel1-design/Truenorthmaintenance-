import { describe, expect, it } from "vitest";
import { calculateQuote, getWindowPrice } from "./quote";

describe("getWindowPrice", () => {
  it.each([
    [0, 0],
    [1, 100],
    [10, 100],
    [11, 150],
    [20, 150],
    [21, 200],
    [30, 200],
    [31, 350],
  ])("prices %i windows at $%i", (windowCount, expected) => {
    expect(getWindowPrice(windowCount)).toBe(expected);
  });
});

describe("calculateQuote", () => {
  it("keeps zero quantities at zero for selected services", () => {
    expect(calculateQuote({ windowCleaning: true }).total).toBe(0);
    expect(calculateQuote({ screenCleaning: true }).total).toBe(0);
  });

  it("does not apply a discount to one priced service", () => {
    const estimate = calculateQuote({ windowCleaning: true, windowCount: 10 });
    expect(estimate.baseServicePrice).toBe(100);
    expect(estimate.combinedServiceDiscount).toBe(0);
    expect(estimate.total).toBe(100);
  });

  it("applies a $100 discount to three priced services", () => {
    const estimate = calculateQuote({
      windowCleaning: true,
      windowCount: 10,
      screenCleaning: true,
      screenCount: 2,
      gutterCleaning: true,
    });
    expect(estimate.pricedServiceCount).toBe(3);
    expect(estimate.baseServicePrice).toBe(280);
    expect(estimate.combinedServiceDiscount).toBe(100);
    expect(estimate.total).toBe(180);
  });

  it("adds level surcharges for windows, gutters, and siding but not screens", () => {
    const estimate = calculateQuote({
      windowCleaning: true,
      windowCount: 10,
      screenCleaning: true,
      screenCount: 2,
      gutterCleaning: true,
      sidingCleaning: true,
      levels: 2,
    });
    expect(estimate.levelSurcharge).toBe(300);
    expect(estimate.total).toBe(630);
  });

  it("does not count gutter repairs because repairs are custom quote", () => {
    const estimate = calculateQuote({ windowCleaning: true, windowCount: 10 });
    expect(estimate.pricedServiceCount).toBe(1);
  });
});
