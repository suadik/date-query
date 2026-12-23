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

/** Every date on a weekday (0 = Sunday) from one date to another, including both. */
export function datesOnWeekday(weekday: number, first: Date, last: Date): string[] {
    const date = new Date(first);
    const dates: string[] = [];

    date.setUTCDate(date.getUTCDate() + ((weekday - date.getUTCDay() + 7) % 7));

    while (date <= last) {
        dates.push(formatDate(date));
        date.setUTCDate(date.getUTCDate() + 7);
    }

    return dates;
}
