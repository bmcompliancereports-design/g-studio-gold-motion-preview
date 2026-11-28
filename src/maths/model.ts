/**
 * DO THE MATHS — illustrative decision model.
 * Every number here is an input or a stated assumption. Nothing is a promise or a client result.
 */

export type Currency = 'USD' | 'PHP';

/** Illustrative conversion used only to translate the example presets. Not a live rate. */
export const PHP_PER_USD = 58;

export const WEEKS_PER_MONTH = 52 / 12;

export interface Inputs {
  staff: number;
  hoursPerWeek: number; // per person
  hourlyCost: number;
  subscriptions: number; // per month
  monthlyVolume: number; // inquiries / orders / bookings
  missedPct: number; // % of volume lost to poor systems
  valuePerItem: number; // average value of one inquiry / order / booking
  buildCost: number; // proposed one-time build
}

export interface Assumptions {
  hoursRecoveredPct: number; // share of lost admin time a custom system gives back
  subsReplacedPct: number; // share of current subscriptions the build replaces
  missedRecoveredPct: number; // share of missed opportunities recovered
  marginPct: number; // share of each missed sale that is profit (missed revenue ≠ lost profit)
  runningMonthly: number; // hosting + upkeep of the custom build, per month
}

export interface Field<K extends string> {
  key: K;
  label: string;
  hint: string;
  min: number;
  max: number;
  step: number;
  unit: 'people' | 'hours' | 'money' | 'count' | 'pct';
}

export const INPUT_FIELDS: Field<keyof Inputs>[] = [
  { key: 'staff', label: 'Staff involved', hint: 'People who handle the admin', min: 1, max: 50, step: 1, unit: 'people' },
  { key: 'hoursPerWeek', label: 'Hours lost per week', hint: 'Per person — re-typing, chasing, reconciling', min: 0, max: 40, step: 0.5, unit: 'hours' },
  { key: 'hourlyCost', label: 'Hourly labour cost', hint: 'Fully loaded, per person', min: 0, max: 200, step: 0.5, unit: 'money' },
  { key: 'subscriptions', label: 'Monthly platform fees', hint: 'Tools and subscriptions you pay for now', min: 0, max: 5000, step: 5, unit: 'money' },
  { key: 'monthlyVolume', label: 'Monthly inquiries / orders / bookings', hint: 'What comes in each month', min: 0, max: 5000, step: 10, unit: 'count' },
  { key: 'missedPct', label: 'Missed due to poor systems', hint: 'Slow replies, lost messages, no online booking', min: 0, max: 40, step: 0.5, unit: 'pct' },
  { key: 'valuePerItem', label: 'Average value of one', hint: 'Typical order, booking or job value', min: 0, max: 20000, step: 1, unit: 'money' },
  { key: 'buildCost', label: 'One-time build estimate', hint: 'Proposed custom website or web app', min: 0, max: 100000, step: 50, unit: 'money' },
];

export const ASSUMPTION_FIELDS: Field<keyof Assumptions>[] = [
  { key: 'hoursRecoveredPct', label: 'Admin time recovered', hint: 'Share of lost hours the system gives back', min: 0, max: 100, step: 5, unit: 'pct' },
  { key: 'subsReplacedPct', label: 'Subscriptions replaced', hint: 'Share of current fees the build makes unnecessary', min: 0, max: 100, step: 5, unit: 'pct' },
  { key: 'missedRecoveredPct', label: 'Missed opportunities recovered', hint: 'Share of missed items won back', min: 0, max: 100, step: 5, unit: 'pct' },
  { key: 'marginPct', label: 'Profit margin on missed items', hint: 'Missed revenue is not lost profit — only this share counts', min: 0, max: 100, step: 5, unit: 'pct' },
  { key: 'runningMonthly', label: 'Running cost of the build', hint: 'Hosting and upkeep, per month', min: 0, max: 2000, step: 5, unit: 'money' },
];

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  hoursRecoveredPct: 60,
  subsReplacedPct: 70,
  missedRecoveredPct: 40,
  marginPct: 30,
  runningMonthly: 35,
};

export interface Preset {
  id: string;
  label: string;
  noun: string; // what "volume" means for this business
  usd: Inputs;
  marginPct: number;
}

/** Example scenarios in USD. Illustrative starting points only — not benchmarks, not client data. */
export const PRESETS: Preset[] = [
  {
    id: 'construction',
    label: 'Construction / estimating',
    noun: 'quote requests',
    usd: { staff: 4, hoursPerWeek: 6, hourlyCost: 18, subscriptions: 220, monthlyVolume: 40, missedPct: 10, valuePerItem: 3500, buildCost: 6500 },
    marginPct: 15,
  },
  {
    id: 'laundry',
    label: 'Laundry / garment care',
    noun: 'orders',
    usd: { staff: 3, hoursPerWeek: 5, hourlyCost: 6, subscriptions: 90, monthlyVolume: 600, missedPct: 6, valuePerItem: 12, buildCost: 3500 },
    marginPct: 35,
  },
  {
    id: 'kitchen',
    label: 'Food production / healthy kitchen',
    noun: 'orders',
    usd: { staff: 5, hoursPerWeek: 4, hourlyCost: 7, subscriptions: 150, monthlyVolume: 900, missedPct: 5, valuePerItem: 9, buildCost: 4500 },
    marginPct: 30,
  },
  {
    id: 'membership',
    label: 'Membership / subscription',
    noun: 'sign-ups and renewals',
    usd: { staff: 2, hoursPerWeek: 8, hourlyCost: 12, subscriptions: 300, monthlyVolume: 150, missedPct: 8, valuePerItem: 40, buildCost: 5000 },
    marginPct: 70,
  },
  {
    id: 'booking',
    label: 'Booking / appointments',
    noun: 'bookings',
    usd: { staff: 3, hoursPerWeek: 6, hourlyCost: 9, subscriptions: 120, monthlyVolume: 320, missedPct: 7, valuePerItem: 35, buildCost: 3800 },
    marginPct: 45,
  },
  {
    id: 'civic',
    label: 'LGU / civic service',
    noun: 'service requests',
    // Public service: no sales value, so only time and platform cost are counted.
    usd: { staff: 6, hoursPerWeek: 8, hourlyCost: 5, subscriptions: 0, monthlyVolume: 1200, missedPct: 4, valuePerItem: 0, buildCost: 5500 },
    marginPct: 0,
  },
];

export const MONEY_KEYS: (keyof Inputs)[] = ['hourlyCost', 'subscriptions', 'valuePerItem', 'buildCost'];

export function convertInputs(i: Inputs, from: Currency, to: Currency): Inputs {
  if (from === to) return i;
  const f = to === 'PHP' ? PHP_PER_USD : 1 / PHP_PER_USD;
  const out = { ...i };
  for (const k of MONEY_KEYS) out[k] = Math.round(i[k] * f * 100) / 100;
  return out;
}

export function scaleField<K extends string>(f: Field<K>, currency: Currency): Field<K> {
  if (f.unit !== 'money' || currency === 'USD') return f;
  return { ...f, max: f.max * PHP_PER_USD, step: Math.max(1, Math.round(f.step * PHP_PER_USD / 10) * 10 || 1) };
}

export interface Results {
  monthlyManual: number;
  yearlyManual: number;
  yearlySoftware: number;
  yearlyMissedProfit: number;
  totalAnnual: number;
  yearlySavings: number;
  yearlyRunning: number;
  netSavings: number;
  paybackMonths: number | null; // null = no payback under these assumptions
  threeYearNet: number;
  buildVsAnnual: number; // build cost as a multiple of annual inefficiency
}

export function compute(i: Inputs, a: Assumptions): Results {
  const monthlyManual = i.staff * i.hoursPerWeek * i.hourlyCost * WEEKS_PER_MONTH;
  const yearlyManual = monthlyManual * 12;
  const yearlySoftware = i.subscriptions * 12;
  const yearlyMissedProfit =
    i.monthlyVolume * (i.missedPct / 100) * i.valuePerItem * (a.marginPct / 100) * 12;
  const totalAnnual = yearlyManual + yearlySoftware + yearlyMissedProfit;
  const yearlySavings =
    yearlyManual * (a.hoursRecoveredPct / 100) +
    yearlySoftware * (a.subsReplacedPct / 100) +
    yearlyMissedProfit * (a.missedRecoveredPct / 100);
  const yearlyRunning = a.runningMonthly * 12;
  const netSavings = yearlySavings - yearlyRunning;
  const paybackMonths = netSavings > 0 ? (i.buildCost / netSavings) * 12 : null;
  const threeYearNet = netSavings * 3 - i.buildCost;
  const buildVsAnnual = totalAnnual > 0 ? i.buildCost / totalAnnual : Infinity;
  return {
    monthlyManual,
    yearlyManual,
    yearlySoftware,
    yearlyMissedProfit,
    totalAnnual,
    yearlySavings,
    yearlyRunning,
    netSavings,
    paybackMonths,
    threeYearNet,
    buildVsAnnual,
  };
}

export function money(v: number, currency: Currency, compact = false) {
  const abs = Math.abs(v);
  const useCompact = compact && abs >= 100000;
  return new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-PH', {
    style: 'currency',
    currency,
    maximumFractionDigits: useCompact ? 1 : 0,
    notation: useCompact ? 'compact' : 'standard',
  }).format(v);
}

export function payback(m: number | null) {
  if (m === null) return 'No payback';
  if (m < 1) return '< 1 month';
  if (m > 120) return '> 10 years';
  return `${m < 10 ? m.toFixed(1) : Math.round(m)} months`;
}
