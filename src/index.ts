import { DEFAULT_WEEKEND, parseDays, parseWeekend } from './days';
import type * as days from './days';
import { QueryError } from './error';
import type * as period from './period';
import { createQuery } from './query';
import type * as query from './query';
import { parseSchedule } from './schedule';
import type * as schedule from './schedule';
import { createWorkingDays } from './workingDays';
import type * as workingDays from './workingDays';

interface Getter {
    /** Find every matching date, as YYYY-MM-DD strings. */
    all(day: dq.Days): dq.DayQuery;
    /** Find the first matching date, or undefined when there is none. */
    first(day: dq.Days): dq.DayQuery<string | undefined>;
    /** Find the last matching date, or undefined when there is none. */
    last(day: dq.Days): dq.DayQuery<string | undefined>;
    /** Find the nth matching date, counting from 1, or undefined when there are fewer. */
    nth(n: number, day: dq.Days): dq.DayQuery<string | undefined>;
    /** Count the matching dates. */
    count(day: dq.Days): dq.DayQuery<number>;
}

interface DateQuery {
    get: Getter;
    /** Repeat a date, such as a payment every month. Finish with list(). */
    schedule(options: dq.ScheduleOptions): dq.Schedule;
    /** Count forward or back in working days, which leave out weekends and any holidays you add. */
    workingDays(): dq.WorkingDays;
    /** Make a copy that uses other weekend days, such as ["fri", "sat"]. "weekday" becomes every other day. */
    withWeekend(day: dq.Day | readonly dq.Day[]): DateQuery;
}

function createDateQuery(weekend: ReadonlySet<number>): DateQuery {
    const parse = (day: dq.Days) => parseDays(day, weekend);

    return {
        get: {
            // JavaScript callers can leave the day out of all(), which then matches nothing.
            all: day => createQuery(day ? parse(day) : new Set(), dates => dates),
            first: day => createQuery(parse(day), dates => dates[0]),
            last: day => createQuery(parse(day), dates => dates[dates.length - 1]),
            nth(n, day) {
                if (!Number.isInteger(n) || n < 1) {
                    throw new QueryError('n should be a whole number, 1 or more');
                }
                return createQuery(parse(day), dates => dates[n - 1]);
            },
            count: day => createQuery(parse(day), dates => dates.length),
        },
        schedule: options => parseSchedule(options, weekend),
        workingDays: () => createWorkingDays(weekend),
        withWeekend: day => createDateQuery(parseWeekend(day)),
    };
}

const dq = createDateQuery(DEFAULT_WEEKEND);

declare namespace dq {
    export type Day = days.Day;
    export type DayGroup = days.DayGroup;
    export type Days = days.Days;
    export type PeriodInput = period.PeriodInput;
    export type DayQuery<Result = string[]> = query.DayQuery<Result>;
    export type RangeQuery<Result = string[]> = query.RangeQuery<Result>;
    export type Interval = schedule.Interval;
    export type ScheduleOptions = schedule.ScheduleOptions;
    export type ScheduledDate = schedule.ScheduledDate;
    export type WorkingDay = schedule.WorkingDay;
    export type MoveOptions = schedule.MoveOptions;
    export type Schedule = schedule.Schedule;
    export type WorkingDays = workingDays.WorkingDays;
    export { DateQuery, Getter };
}

export = dq;
