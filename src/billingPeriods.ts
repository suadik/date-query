import { addDays, daysBetween, formatDate } from './dates';
import { QueryError } from './error';
import { readDate } from './period';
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

export interface ShareOptions {
    /** The first day used, such as the day a customer joins. Without it, the period is used from its start. */
    from?: string;
    /** The last day used, such as the day a customer leaves. Without it, the period is used to its end. */
    to?: string;
}

export interface PeriodShare {
    /** The number of days used, including the first and last. */
    days: number;
    /** The number of days in the whole period. */
    of: number;
    /** `days` divided by `of`, to multiply the price by. It is not rounded. */
    share: number;
}

export interface BillingPeriods {
    /** Every period, in order. */
    list(): BillingPeriod[];
    /** How much of a period is used when a customer joins or leaves partway through it. */
    share(options: ShareOptions): PeriodShare;
}

/** Works out the periods one at a time, in order. */
function* periodsFrom(startOf: Repeat, count: number): Generator<BillingPeriod, void> {
    for (let index = 0; index < count; index++) {
        const start = startOf(index);
        const next = startOf(index + 1);
        yield { start: formatDate(start), end: formatDate(addDays(next, -1)), days: daysBetween(start, next) };
    }
}

function findShare(periods: Iterable<BillingPeriod>, { from, to }: ShareOptions = {}): PeriodShare {
    const date = from ?? to;
    if (date === undefined) {
        throw new QueryError('share needs a from date, a to date or both');
    }
    const first = from === undefined ? undefined : readDate(from);
    const last = to === undefined ? undefined : readDate(to);
    if (first && last && first > last) {
        throw new QueryError('Invalid date range');
    }

    for (const { start, end, days: of } of periods) {
        // YYYY-MM-DD strings sort in date order.
        if (date < start) {
            break;
        }
        if (date <= end) {
            if (to !== undefined && to > end) {
                throw new QueryError('from and to should be in the same billing period');
            }
            const days = daysBetween(first ?? readDate(start), last ?? readDate(end)) + 1;
            return { days, of, share: days / of };
        }
    }
    throw new QueryError(`${date} is not in these billing periods, check start and count`);
}

export function parseBillingPeriods(options: BillingPeriodOptions): BillingPeriods {
    const startOf = parseRepeat(options, 'billing periods go outside the years 0000 to 9999');
    checkCount(options.count);
    const periods = () => periodsFrom(startOf, options.count);
    return {
        list: () => [...periods()],
        share: shareOptions => findShare(periods(), shareOptions),
    };
}
