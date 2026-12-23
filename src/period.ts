import { formatDate, utcDate } from './dates';
import { QueryError } from './error';
import { monthIndex } from './names';

/**
 * A year (2020 or "2020"), a half-year ("h1 2020"), a quarter ("q1 2020"), a month ("mar 2020" or "March 2020")
 * or a date ("2020-03-10").
 */
export type PeriodInput = string | number;

/** The first and last date of a year, a half-year, a quarter, a month or a single day. */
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

/** Parse a date from a caller, who can pass anything in JavaScript. */
export function readDate(text: string): Date {
    const date = typeof text === 'string' ? parseDate(text) : undefined;
    if (!date) {
        throw new QueryError('date should be a date such as "2027-01-31"');
    }
    return date;
}

/** The first month (0 = January) and the number of months in "q1", "h1" or a month name. */
function parseMonths(text: string): [first: number, length: number] | undefined {
    const [, quarter, half] = /^(?:q([1-4])|h([12]))$/i.exec(text) ?? [];
    if (quarter) {
        return [(Number(quarter) - 1) * 3, 3];
    }
    if (half) {
        return [(Number(half) - 1) * 6, 6];
    }
    const month = monthIndex(text);
    return month === -1 ? undefined : [month, 1];
}

/**
 * Parse a year (2020 or "2020"), a half-year ("h1 2020"), a quarter ("q1 2020"), a month ("mar 2020" or "March 2020")
 * or a date ("2020-03-10"). Returns undefined when the text is not recognised.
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

    const months = parseMonths(parts[0]);
    if (!months) {
        return undefined;
    }
    const [month, length] = months;
    // Day 0 of the month after the period is its last day.
    return { first: utcDate(year, month, 1), last: utcDate(year, month + length, 0) };
}
