import { addDays, formatDate, utcDate } from './dates';
import { QueryError } from './error';
import type { Year } from './financialYear';
import { onDayOfMonth } from './monthDay';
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

/** The first month, counted from the start of the year, and the number of months in "q1" or "h1". */
function parsePartOfYear(text: string): [first: number, length: number] | undefined {
    const [, quarter, half] = /^(?:q([1-4])|h([12]))$/i.exec(text) ?? [];
    if (quarter) {
        return [(Number(quarter) - 1) * 3, 3];
    }
    return half ? [(Number(half) - 1) * 6, 6] : undefined;
}

/**
 * A number of months that start on a day of the month, or on the last day of a shorter one. Returns undefined when they
 * are outside the years that YYYY-MM-DD can hold.
 */
function monthsFrom(year: number, month: number, length: number, day = 1): Period | undefined {
    const findStart = onDayOfMonth(day);
    const first = findStart(utcDate(year, month, 1));
    const last = addDays(findStart(utcDate(year, month + length, 1)), -1);
    return first.getUTCFullYear() >= 0 && last.getUTCFullYear() <= 9999 ? { first, last } : undefined;
}

/**
 * Parse a year (2020 or "2020"), a half-year ("h1 2020"), a quarter ("q1 2020"), a month ("mar 2020" or "March 2020")
 * or a date ("2020-03-10"). Returns undefined when the text is not recognised.
 *
 * `financialYear` sets when years, half-years and quarters start. Named months stay in their calendar year.
 */
export function parsePeriod(input: PeriodInput, financialYear: Year): Period | undefined {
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

    const month = parts.length > 1 ? monthIndex(parts[0]) : -1;
    if (month !== -1) {
        return monthsFrom(year, month, 1);
    }

    const partOfYear = parts.length > 1 ? parsePartOfYear(parts[0]) : [0, 12];
    if (!partOfYear) {
        return undefined;
    }
    const [first, length] = partOfYear;
    return monthsFrom(year + financialYear.offset, financialYear.firstMonth + first, length, financialYear.firstDay);
}
