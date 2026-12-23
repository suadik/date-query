import { QueryError } from './error';

/** Midnight UTC on a date, so that the local time zone never shifts it. Months are numbered from 0. */
export function utcDate(year: number, month: number, day: number): Date {
    const date = new Date(0);
    date.setUTCFullYear(year, month, day);
    return date;
}

/** Format a date as YYYY-MM-DD. */
export function formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
}

/** The date a number of days later, or earlier when the number is negative. */
export function addDays(date: Date, days: number): Date {
    return utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
}

/** The number of days from one date to a later one. */
export function daysBetween(first: Date, last: Date): number {
    return (last.getTime() - first.getTime()) / 86_400_000;
}

/** The number of days in the month of a date. */
export function daysInMonth(date: Date): number {
    // Day 0 of the next month is the last day of this one.
    return utcDate(date.getUTCFullYear(), date.getUTCMonth() + 1, 0).getUTCDate();
}

/** Throws an error with this message for a date outside the years that YYYY-MM-DD can hold. */
export function checkYear(date: Date, message: string): Date {
    const year = date.getUTCFullYear();
    if (!(year >= 0 && year <= 9999)) {
        throw new QueryError(message);
    }
    return date;
}

/** Every date from one date to another, including both, that falls on one of the weekdays (0 = Sunday). */
export function datesOnWeekdays(weekdays: ReadonlySet<number>, first: Date, last: Date): string[] {
    const dates: string[] = [];

    for (const date = new Date(first); date <= last; date.setUTCDate(date.getUTCDate() + 1)) {
        if (weekdays.has(date.getUTCDay())) {
            dates.push(formatDate(date));
        }
    }

    return dates;
}
