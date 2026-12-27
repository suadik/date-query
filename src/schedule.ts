import { formatDate } from './dates';
import { isExcluded, parseExclusions } from './exclusions';
import type { Exclusion } from './exclusions';
import { formatCalendar } from './ics';
import type { CalendarOptions } from './ics';
import { parseMonthDay } from './monthDay';
import type { MonthDay } from './monthDay';
import { parseMove } from './move';
import type { MoveOptions, WorkingDay } from './move';
import { readDate } from './period';
import type { PeriodInput } from './period';
import { checkCount, parseRepeat } from './repeat';
import type { Interval, Repeat } from './repeat';
import type { Settings } from './settings';

export interface ScheduleOptions {
    /** The first due date, such as "2027-01-31". With `on`, the first date that can be used. */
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
    /**
     * The day of the week to repeat on in each month, such as "last fri", "2nd tue" or "first weekday".
     * The schedule then starts on the first one that is not before `start`.
     */
    on?: MonthDay;
}

export interface ScheduledDate {
    /** The date by the repeat rule alone, as YYYY-MM-DD. */
    due: string;
    /** The date to use, after any move, as YYYY-MM-DD. */
    date: string;
    /** Whether `date` is different from `due`. */
    moved: boolean;
}

export interface Schedule {
    /**
     * Add holidays, such as "2026-12-25". Use "25 dec" or "good friday" for one that comes back every year.
     * Whole months and years work too. They matter once the schedule moves or skips dates.
     */
    holidays(periods: PeriodInput | readonly PeriodInput[]): Schedule;
    /** Move dates that fall on a weekend or holiday. */
    moveTo(day: WorkingDay, options?: MoveOptions): Schedule;
    /** Drop dates that fall on a weekend or holiday, and add dates at the end to keep the count. */
    skipDaysOff(): Schedule;
    /** Drop dates that fall on a holiday, and add dates at the end to keep the count. Weekends stay. */
    skipHolidays(): Schedule;
    /** Every date in the schedule. */
    list(): ScheduledDate[];
    /** The first date to use that is after a date, or undefined when the schedule has ended by then. */
    next(date: string): ScheduledDate | undefined;
    /** Every date as the text of an .ics file, which calendar apps can open. Each is an all-day event. */
    toCalendar(options: CalendarOptions): string;
}

/** Turns a due date into the date to use, or undefined to skip it. */
type Adjust = (due: Date, isHoliday: (date: Date) => boolean) => Date | undefined;

const RANGE_ERROR = 'schedule goes outside the years 0000 to 9999, check that it can land on a working day';

function createSchedule(
    dueDate: Repeat,
    count: number,
    settings: Settings,
    adjust: Adjust = due => due,
    holidays: readonly Exclusion[] = [],
): Schedule {
    const change = (next: Adjust) => createSchedule(dueDate, count, settings, next, holidays);
    const isWeekend = (date: Date) => settings.weekend.has(date.getUTCDay());

    /** Works out the dates one at a time, in order. */
    function* dates(): Generator<ScheduledDate, void> {
        const isHoliday = (date: Date) => isExcluded(formatDate(date), holidays);

        // A schedule that skips every date ends when it leaves the calendar.
        for (let index = 0, found = 0; found < count; index++) {
            const dueOn = dueDate(index);
            const adjusted = adjust(dueOn, isHoliday);
            if (adjusted) {
                const due = formatDate(dueOn);
                const date = formatDate(adjusted);
                yield { due, date, moved: date !== due };
                found++;
            }
        }
    }

    return {
        holidays: periods => createSchedule(
            dueDate, count, settings, adjust, [...holidays, ...parseExclusions(periods, 'holiday', settings.year)],
        ),

        moveTo(day, options) {
            const move = parseMove(day, options, RANGE_ERROR);
            return change((due, isHoliday) => move(due, date => isWeekend(date) || isHoliday(date)));
        },

        skipDaysOff: () => change((due, isHoliday) => isWeekend(due) || isHoliday(due) ? undefined : due),
        skipHolidays: () => change((due, isHoliday) => isHoliday(due) ? undefined : due),

        list: () => [...dates()],

        next(text) {
            const after = formatDate(readDate(text));
            for (const scheduled of dates()) {
                // Moving dates never changes their order, so the first match is the next one.
                if (scheduled.date > after) {
                    return scheduled;
                }
            }
            return undefined;
        },

        toCalendar: options => formatCalendar([...dates()], options),
    };
}

/** Start a schedule that repeats from a date. */
export function parseSchedule(options: ScheduleOptions, settings: Settings): Schedule {
    const on = options.on === undefined ? undefined : parseMonthDay(options.on, settings.weekend);
    const dueDate = parseRepeat(options, RANGE_ERROR, on);
    checkCount(options.count);
    return createSchedule(dueDate, options.count, settings);
}
