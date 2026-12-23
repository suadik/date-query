import { addDays, checkYear, utcDate } from './dates';
import { QueryError } from './error';
import { onDayOfMonth } from './monthDay';
import type { FindInMonth } from './monthDay';
import { parseDate } from './period';

type Unit = 'day' | 'week' | 'month' | 'year';

/** How often a date repeats: "month", "2 weeks", "3 months". */
export type Interval = Unit | `${number} ${Unit}` | `${number} ${Unit}s`;

/** Gives the date at a position, counting from 0. */
export type Repeat = (index: number) => Date;

/**
 * Read when a date repeats. It repeats on the day it starts, on another `day` of the month when it starts in a month
 * too short to have it, or `on` a day of the week in each month. A date outside the calendar throws `rangeError`.
 */
export function parseRepeat(
    { start, every, day }: { start: string, every: Interval, day?: number },
    rangeError: string,
    on?: FindInMonth,
): Repeat {
    const first = typeof start === 'string' ? parseDate(start) : undefined;
    if (!first) {
        throw new QueryError('start should be a date such as "2027-01-31"');
    }

    const [, amountText = '1', unit] = /^(?:(\d+) )?(day|week|month|year)s?$/.exec(every) ?? [];
    const amount = Number(amountText);
    if (!unit || amount < 1) {
        throw new QueryError('every should be an interval such as "month" or "2 weeks"');
    }
    if (day !== undefined && on) {
        throw new QueryError('use day or on, not both');
    }

    if (unit === 'day' || unit === 'week') {
        if (day !== undefined || on) {
            throw new QueryError(`${on ? 'on' : 'day'} only works with months and years`);
        }
        const days = unit === 'week' ? amount * 7 : amount;
        return index => checkYear(addDays(first, index * days), rangeError);
    }

    if (day !== undefined && !(Number.isInteger(day) && day >= 1 && day <= 31)) {
        throw new QueryError('day should be a whole number from 1 to 31');
    }
    const months = unit === 'year' ? amount * 12 : amount;
    const findDay = on ?? onDayOfMonth(day ?? first.getUTCDate());

    // Counting from the start each time keeps the 31st after a shorter month.
    const repeat = (index: number) => {
        const month = utcDate(first.getUTCFullYear(), first.getUTCMonth() + index * months, 1);
        return findDay(checkYear(month, rangeError));
    };

    if (on) {
        // The day can be earlier than the start in the first month, which then doesn't count.
        const skipped = repeat(0) < first ? 1 : 0;
        return index => repeat(index + skipped);
    }
    if (repeat(0).getTime() !== first.getTime()) {
        throw new QueryError(`start should fall on day ${day}, or on the last day of a shorter month`);
    }
    return repeat;
}

/** Check how many dates or periods to return. */
export function checkCount(count: number): void {
    if (!Number.isInteger(count) || count < 1) {
        throw new QueryError('count should be a whole number, 1 or more');
    }
}
