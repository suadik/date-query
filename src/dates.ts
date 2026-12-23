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
