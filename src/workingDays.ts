import { addDays, checkYear, formatDate } from './dates';
import { QueryError } from './error';
import { isExcluded, parseExclusions } from './exclusions';
import type { Exclusion } from './exclusions';
import { readDate } from './period';
import type { PeriodInput } from './period';
import type { Settings } from './settings';

export interface WorkingDays {
    /**
     * Add holidays, such as "2026-12-25". Use "25 dec" or "good friday" for one that comes back every year.
     * Whole months, quarters and years work too.
     */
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

export function createWorkingDays(settings: Settings, holidays: readonly Exclusion[] = []): WorkingDays {
    const isWorking = (date: Date) => !settings.weekend.has(date.getUTCDay()) && !isExcluded(formatDate(date), holidays);

    function add(text: string, days: number): string {
        let date = readDate(text);
        if (!Number.isInteger(days)) {
            throw new QueryError('days should be a whole number');
        }

        const step = Math.sign(days);
        for (let left = Math.abs(days); left > 0;) {
            // This also ends a search when every day is a holiday.
            date = checkYear(addDays(date, step), 'no such working day in the years 0000 to 9999');
            if (isWorking(date)) {
                left--;
            }
        }
        return formatDate(date);
    }

    return {
        holidays: periods =>
            createWorkingDays(settings, [...holidays, ...parseExclusions(periods, 'holiday', settings.year)]),
        add,
        next: date => add(date, 1),
        previous: date => add(date, -1),
        isWorkingDay: date => isWorking(readDate(date)),
    };
}
