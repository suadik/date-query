import { formatDate, utcDate } from './dates';
import { QueryError } from './error';
import { isExcluded, parseExclusions } from './exclusions';
import type { Exclusion } from './exclusions';
import { parseDate } from './period';
import type { PeriodInput } from './period';

type Unit = 'day' | 'week' | 'month' | 'year';

/** How often a schedule repeats: "month", "2 weeks", "3 months". */
export type Interval = Unit | `${number} ${Unit}` | `${number} ${Unit}s`;

export interface ScheduleOptions {
    /** The first due date, such as "2027-01-31". */
    start: string;
    /** How often it repeats: "day", "week", "month", "year", or several, such as "2 weeks". */
    every: Interval;
    /** How many dates to return. */
    count: number;
    /**
     * The day of the month to repeat on, for a schedule that starts in a month too short to have it.
     * Without it, the schedule repeats on the day it starts.
     */
    day?: number;
}

export interface ScheduledDate {
    /** The date by the repeat rule alone, as YYYY-MM-DD. */
    due: string;
    /** The date to use, after any move, as YYYY-MM-DD. */
    date: string;
    /** Whether `date` is different from `due`. */
    moved: boolean;
}

export type WorkingDay = 'next working day' | 'previous working day';

export interface MoveOptions {
    /** Move the other way when the date would land in a different month. */
    sameMonth?: boolean;
}

export interface Schedule {
    /** Add holidays. Whole months and years work too. They matter once the schedule moves or skips dates. */
    holidays(periods: PeriodInput | readonly PeriodInput[]): Schedule;
    /** Move dates that fall on a weekend or holiday. */
    moveTo(day: WorkingDay, options?: MoveOptions): Schedule;
    /** Drop dates that fall on a weekend or holiday, and add dates at the end to keep the count. */
    skipDaysOff(): Schedule;
    /** Drop dates that fall on a holiday, and add dates at the end to keep the count. Weekends stay. */
    skipHolidays(): Schedule;
    /** Every date in the schedule. */
    list(): ScheduledDate[];
}

/** Turns a due date into the date to use, or undefined to skip it. */
type Adjust = (due: Date, isHoliday: (date: Date) => boolean) => Date | undefined;

function addDays(date: Date, days: number): Date {
    return utcDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days);
}

/** Throws outside the years that YYYY-MM-DD can hold, which also ends a schedule that skips every date. */
function checkYear(date: Date): Date {
    const year = date.getUTCFullYear();
    if (!(year >= 0 && year <= 9999)) {
        throw new QueryError('schedule goes outside the years 0000 to 9999, check that it can land on a working day');
    }
    return date;
}

/** Returns a function that gives the due date at a position, counting from 0. */
function parseRepeat({ start, every, day }: ScheduleOptions): (index: number) => Date {
    const first = typeof start === 'string' ? parseDate(start) : undefined;
    if (!first) {
        throw new QueryError('start should be a date such as "2027-01-31"');
    }

    const [, amountText = '1', unit] = /^(?:(\d+) )?(day|week|month|year)s?$/.exec(every) ?? [];
    const amount = Number(amountText);
    if (!unit || amount < 1) {
        throw new QueryError('every should be an interval such as "month" or "2 weeks"');
    }

    if (unit === 'day' || unit === 'week') {
        if (day !== undefined) {
            throw new QueryError('day only works with months and years');
        }
        const days = unit === 'week' ? amount * 7 : amount;
        return index => addDays(first, index * days);
    }

    if (day !== undefined && !(Number.isInteger(day) && day >= 1 && day <= 31)) {
        throw new QueryError('day should be a whole number from 1 to 31');
    }
    const months = unit === 'year' ? amount * 12 : amount;
    const dayOfMonth = day ?? first.getUTCDate();

    // Counting from the start each time keeps the 31st after a shorter month.
    const dueDate = (index: number) => {
        const month = first.getUTCMonth() + index * months;
        // Day 0 of the next month is the last day of this one.
        const lastDay = utcDate(first.getUTCFullYear(), month + 1, 0).getUTCDate();
        return utcDate(first.getUTCFullYear(), month, Math.min(dayOfMonth, lastDay));
    };

    if (dueDate(0).getTime() !== first.getTime()) {
        throw new QueryError(`start should fall on day ${day}, or on the last day of a shorter month`);
    }
    return dueDate;
}

function createSchedule(
    dueDate: (index: number) => Date,
    count: number,
    weekend: ReadonlySet<number>,
    adjust: Adjust = due => due,
    holidays: readonly Exclusion[] = [],
): Schedule {
    const change = (next: Adjust) => createSchedule(dueDate, count, weekend, next, holidays);
    const isWeekend = (date: Date) => weekend.has(date.getUTCDay());

    return {
        holidays: periods =>
            createSchedule(dueDate, count, weekend, adjust, [...holidays, ...parseExclusions(periods, 'holiday')]),

        moveTo(day, { sameMonth = false } = {}) {
            if (day !== 'next working day' && day !== 'previous working day') {
                throw new QueryError('moveTo should be "next working day" or "previous working day"');
            }
            const step = day === 'next working day' ? 1 : -1;

            return change((due, isHoliday) => {
                const find = (direction: number) => {
                    let date = due;
                    while (isWeekend(date) || isHoliday(date)) {
                        date = checkYear(addDays(date, direction));
                    }
                    return date;
                };
                const isAllowed = (date: Date) => !sameMonth || formatDate(date).slice(0, 7) === formatDate(due).slice(0, 7);

                const date = find(step);
                if (isAllowed(date)) {
                    return date;
                }
                const other = find(-step);
                if (!isAllowed(other)) {
                    throw new QueryError(`no working day in the same month as ${formatDate(due)}`);
                }
                return other;
            });
        },

        skipDaysOff: () => change((due, isHoliday) => isWeekend(due) || isHoliday(due) ? undefined : due),
        skipHolidays: () => change((due, isHoliday) => isHoliday(due) ? undefined : due),

        list() {
            const isHoliday = (date: Date) => isExcluded(formatDate(date), holidays);
            const dates: ScheduledDate[] = [];

            for (let index = 0; dates.length < count; index++) {
                const dueOn = checkYear(dueDate(index));
                const adjusted = adjust(dueOn, isHoliday);
                if (adjusted) {
                    const due = formatDate(dueOn);
                    const date = formatDate(adjusted);
                    dates.push({ due, date, moved: date !== due });
                }
            }
            return dates;
        },
    };
}

/** Start a schedule that repeats from a date. `weekend` holds the numbers (0 = Sunday) of the weekend days. */
export function parseSchedule(options: ScheduleOptions, weekend: ReadonlySet<number>): Schedule {
    const dueDate = parseRepeat(options);
    if (!Number.isInteger(options.count) || options.count < 1) {
        throw new QueryError('count should be a whole number, 1 or more');
    }
    return createSchedule(dueDate, options.count, weekend);
}
