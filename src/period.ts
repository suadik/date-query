import { formatDate, utcDate } from './dates';
import { QueryError } from './error';
import { monthIndex } from './names';

/** A year (2020 or "2020"), a month ("mar 2020" or "March 2020") or a date ("2020-03-10"). */
export type PeriodInput = string | number;

/** The first and last date of a year, a month or a single day. */
export interface Period {
    first: Date;
    last: Date;
}

/** Parse a date ("2020-03-10"). Returns undefined when it is written another way or does not exist. */
export function parseDate(text: string): Date | undefined {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
        return undefined;
    }
    const [year, month, day] = text.split('-').map(Number);
    const date = utcDate(year, month - 1, day);

    // Dates that do not exist, such as 2026-02-30, roll over to another date.
    return formatDate(date) === text ? date : undefined;
}

/**
 * Parse a year (2020 or "2020"), a month ("mar 2020" or "March 2020") or a date ("2020-03-10").
 * Returns undefined when the text is not recognised.
 */
export function parsePeriod(input: PeriodInput): Period | undefined {
    if (typeof input !== 'string' && typeof input !== 'number') {
        throw new QueryError('arg should be a string or a number');
    }

    const parts = String(input).trim().split(/\s+/);

    const date = parts.length === 1 ? parseDate(parts[0]) : undefined;
    if (date) {
        return { first: date, last: date };
    }

    const yearText = parts.length > 1 ? parts[1] : parts[0];
    if (!/^\d{4}$/.test(yearText)) {
        return undefined;
    }
    const year = Number(yearText);

    if (parts.length === 1) {
        return { first: utcDate(year, 0, 1), last: utcDate(year, 11, 31) };
    }

    const month = monthIndex(parts[0]);
    // Day 0 of the next month is the last day of this one.
    return month === -1 ? undefined : { first: utcDate(year, month, 1), last: utcDate(year, month + 1, 0) };
}
