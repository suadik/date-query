/** A month of a year, numbered from 0. */
export interface Month {
    year: number;
    month: number;
}

/** The first day of a month, in UTC so that the local time zone never shifts the date. */
function startOfMonth({ year, month }: Month): Date {
    const date = new Date(0);
    date.setUTCFullYear(year, month, 1);
    return date;
}

/** Every date on a weekday (0 = Sunday) from the start of one month to the end of another. */
export function datesOnWeekday(weekday: number, first: Month, last: Month): string[] {
    const date = startOfMonth(first);
    const end = startOfMonth({ year: last.year, month: last.month + 1 });
    const dates: string[] = [];

    date.setUTCDate(1 + ((weekday - date.getUTCDay() + 7) % 7));

    while (date < end) {
        dates.push(date.toISOString().slice(0, 10));
        date.setUTCDate(date.getUTCDate() + 7);
    }

    return dates;
}
