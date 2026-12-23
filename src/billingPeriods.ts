import { addDays, daysBetween, formatDate } from './dates';
import { checkCount, parseRepeat } from './repeat';
import type { Interval, Repeat } from './repeat';

export interface BillingPeriodOptions {
    /** The first day of the first period, such as "2027-01-15". */
    start: string;
    /** How long each period is: "day", "week", "month", "year", or several, such as "3 months". */
    every: Interval;
    /** How many periods to return. */
    count: number;
    /**
     * The day of the month that periods start on, when the first month is too short to have it.
     * Without it, every period starts on the same day as the first.
     */
    day?: number;
}

export interface BillingPeriod {
    /** The first day, as YYYY-MM-DD. */
    start: string;
    /** The last day, as YYYY-MM-DD. The next period starts on the day after. */
    end: string;
    /** The number of days, including the first and last. */
    days: number;
}

export interface BillingPeriods {
    /** Every period, in order. */
    list(): BillingPeriod[];
}

function listPeriods(startOf: Repeat, count: number): BillingPeriod[] {
    return Array.from({ length: count }, (_, index) => {
        const start = startOf(index);
        const next = startOf(index + 1);
        return { start: formatDate(start), end: formatDate(addDays(next, -1)), days: daysBetween(start, next) };
    });
}

export function parseBillingPeriods(options: BillingPeriodOptions): BillingPeriods {
    const startOf = parseRepeat(options, 'billing periods go outside the years 0000 to 9999');
    checkCount(options.count);
    return { list: () => listPeriods(startOf, options.count) };
}
