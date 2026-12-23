import { datesOnWeekday } from './dates';
import { QueryError } from './error';
import { dayIndex } from './names';
import { parsePeriod } from './period';

type DayName =
    | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'
    | 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';

/** A day of the week, such as "tue", "Tue" or "Tuesday". */
type Day = DayName | Capitalize<DayName> | Uppercase<DayName>;

interface RangeQuery {
    /** End of the range, inclusive: a year (2020), a month ("mar 2020") or a date ("2020-03-10"). */
    to(end: string | number): string[];
}

interface DayQuery {
    /** Search one year (2020), one month ("mar 2020") or one date ("2020-03-10"). */
    in(period: string | number): string[];
    /** Start of the range, inclusive: a year (2019), a month ("feb 2019") or a date ("2019-02-10"). */
    from(start: string | number): RangeQuery;
}

interface Getter {
    /** Find every occurrence of a day of the week. Dates are returned as YYYY-MM-DD strings. */
    all(day: Day): DayQuery;
}

function parseDay(day: string): number {
    if (typeof day !== 'string') {
        throw new QueryError('day should be a string');
    }

    const weekday = dayIndex(day);
    if (weekday === -1) {
        throw new QueryError('invalid day provided, use a name such as "tue" or "Tuesday"');
    }
    return weekday;
}

function find(weekday: number | undefined, start: string | number, end: string | number): string[] {
    const from = parsePeriod(start);
    const to = parsePeriod(end);

    // An unrecognised period, or a missing day, matches nothing.
    if (!from || !to || weekday === undefined) {
        return [];
    }
    if (from.first > to.last) {
        throw new QueryError('Invalid date range');
    }

    return datesOnWeekday(weekday, from.first, to.last);
}

const get: Getter = {
    all(day) {
        // JavaScript callers can leave the day out.
        const weekday = day ? parseDay(day) : undefined;

        return {
            in: period => find(weekday, period, period),
            from: start => ({
                to: end => find(weekday, start, end),
            }),
        };
    },
};

const dq = { get };

declare namespace dq {
    export { Day, DayQuery, Getter, RangeQuery };
}

export = dq;
