export type QuoteInputs = {
  windowCount?: number;
  screenCount?: number;
  levels?: number;
  windowCleaning?: boolean;
  screenCleaning?: boolean;
  gutterCleaning?: boolean;
  sidingCleaning?: boolean;
};

export type QuoteEstimate = {
  windowPrice: number;
  screenPrice: number;
  gutterPrice: number;
  sidingPrice: number;
  baseServicePrice: number;
  levelSurcharge: number;
  combinedServiceDiscount: number;
  pricedServiceCount: number;
  total: number;
};

export function getWindowPrice(windowCount: number): number {
  if (windowCount <= 0) return 0;
  if (windowCount <= 10) return 100;
  if (windowCount <= 20) return 150;
  if (windowCount <= 30) return 200;
  return 350;
}

export function calculateQuote({
  windowCount = 0,
  screenCount = 0,
  levels = 0,
  windowCleaning = false,
  screenCleaning = false,
  gutterCleaning = false,
  sidingCleaning = false,
}: QuoteInputs): QuoteEstimate {
  const pricedServiceCount = [windowCleaning, screenCleaning, gutterCleaning, sidingCleaning].filter(Boolean).length;
  const windowPrice = windowCleaning ? getWindowPrice(windowCount) : 0;
  const screenPrice = screenCleaning ? Math.max(0, screenCount) * 15 : 0;
  const gutterPrice = gutterCleaning ? 150 : 0;
  const sidingPrice = sidingCleaning ? 200 : 0;
  const baseServicePrice = windowPrice + screenPrice + gutterPrice + sidingPrice;
  const levelSurcharge = Math.max(0, levels) * 50 * [windowCleaning, gutterCleaning, sidingCleaning].filter(Boolean).length;
  const combinedServiceDiscount = pricedServiceCount > 1 ? (pricedServiceCount - 1) * 50 : 0;

  return {
    windowPrice,
    screenPrice,
    gutterPrice,
    sidingPrice,
    baseServicePrice,
    levelSurcharge,
    combinedServiceDiscount,
    pricedServiceCount,
    total: baseServicePrice + levelSurcharge - combinedServiceDiscount,
  };
}
