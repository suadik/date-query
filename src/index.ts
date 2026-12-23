import { parseDays } from './days';
import type * as days from './days';
import { QueryError } from './error';
import { createQuery } from './query';
import type * as query from './query';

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

const get: Getter = {
    // JavaScript callers can leave the day out of all(), which then matches nothing.
    all: day => createQuery(day ? parseDays(day) : new Set(), dates => dates),
    first: day => createQuery(parseDays(day), dates => dates[0]),
    last: day => createQuery(parseDays(day), dates => dates[dates.length - 1]),
    nth(n, day) {
        if (!Number.isInteger(n) || n < 1) {
            throw new QueryError('n should be a whole number, 1 or more');
        }
        return createQuery(parseDays(day), dates => dates[n - 1]);
    },
    count: day => createQuery(parseDays(day), dates => dates.length),
};

const dq = { get };

declare namespace dq {
    export type Day = days.Day;
    export type DayGroup = days.DayGroup;
    export type Days = days.Days;
    export type PeriodInput = query.PeriodInput;
    export type DayQuery<Result = string[]> = query.DayQuery<Result>;
    export type RangeQuery<Result = string[]> = query.RangeQuery<Result>;
    export { Getter };
}

export = dq;
