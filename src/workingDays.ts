import { addDays, formatDate } from './dates';
import { QueryError } from './error';
import { isExcluded, parseExclusions } from './exclusions';
import type { Exclusion } from './exclusions';
import { parseDate } from './period';
import type { PeriodInput } from './period';

export interface WorkingDays {
    /** Add holidays. Whole months, quarters and years work too. */
    holidays(periods: PeriodInput | readonly PeriodInput[]): WorkingDays;
    /**
     * The date a number of working days after a date, or before it when the number is negative.
     * Counting starts on the day after, and 0 returns the date itself.
     */
    add(date: string, days: number): string;
    /** The first working day after a date. */
    next(date: string): string;
    /** The last working day before a date. */
    previous(date: string): string;
    /** Whether a date is not on a weekend or holiday. */
    isWorkingDay(date: string): boolean;
}

function readDate(text: string): Date {
    const date = typeof text === 'string' ? parseDate(text) : undefined;
    if (!date) {
        throw new QueryError('date should be a date such as "2027-01-31"');
    }
    return date;
}

/** `weekend` holds the numbers (0 = Sunday) of the weekend days. */
export function createWorkingDays(weekend: ReadonlySet<number>, holidays: readonly Exclusion[] = []): WorkingDays {
    const isWorking = (date: Date) => !weekend.has(date.getUTCDay()) && !isExcluded(formatDate(date), holidays);

    function add(text: string, days: number): string {
        let date = readDate(text);
        if (!Number.isInteger(days)) {
            throw new QueryError('days should be a whole number');
        }

        const step = Math.sign(days);
        for (let left = Math.abs(days); left > 0;) {
            date = addDays(date, step);
            const year = date.getUTCFullYear();
            // YYYY-MM-DD can't hold other years. This also ends a search when every day is a holiday.
            if (year < 0 || year > 9999) {
                throw new QueryError('no such working day in the years 0000 to 9999');
            }
            if (isWorking(date)) {
                left--;
            }
        }
        return formatDate(date);
    }

    return {
        holidays: periods => createWorkingDays(weekend, [...holidays, ...parseExclusions(periods, 'holiday')]),
        add,
        next: date => add(date, 1),
        previous: date => add(date, -1),
        isWorkingDay: date => isWorking(readDate(date)),
    };
}
