// Minimal wrappers. Replace stubs with real API calls to Polygon/Finnhub.
export type Quote = { ticker: string; price: number; atr: number; advUsd: number };
export type Fundamentals = { marketCap: number; revRev: number; epsRev: number };
export type Calendar = { earningsInDays?: number; otherCatalyst?: string };
export type Tech = { above20: boolean; above50: boolean; hhhl: boolean; stretchPct: number };
export type Options = { weeklyImplMovePct: number };

export type StockSnapshot = {
  ticker: string;
  quote: Quote;
  fundamentals: Fundamentals;
  calendar: Calendar;
  tech: Tech;
  options: Options;
  relStr3m: number; // relative strength vs SPY over 1-3 months
};

export async function fetchUniverse(): Promise<string[]> {
  // Start with a liquid universe (S&P 1500 etc.). Replace with provider call.
  return ["NVDA","LRCX","META","AVGO","LULU","CELH","TSLA","SMCI","AMD","ANET","PANW","LLY"];
}

export async function fetchSnapshot(ticker: string): Promise<StockSnapshot> {
  // TODO: wire real data. For now, semi-realistic placeholders.
  const random = (a: number, b: number) => a + Math.random() * (b - a);
  return {
    ticker,
    quote: { ticker, price: random(20, 900), atr: random(1.5, 6.5), advUsd: random(60e6, 800e6) },
    fundamentals: { marketCap: random(2e9, 900e9), revRev: random(-0.05, 0.15), epsRev: random(-0.05, 0.20) },
    calendar: { earningsInDays: Math.random() < 0.25 ? Math.floor(random(1, 12)) : undefined, otherCatalyst: undefined },
    tech: { above20: Math.random() > 0.3, above50: Math.random() > 0.4, hhhl: Math.random() > 0.5, stretchPct: random(0, 0.18) },
    options: { weeklyImplMovePct: random(5, 16) },
    relStr3m: random(-0.2, 0.5)
  };
}
