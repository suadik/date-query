import { datesOnWeekday } from './dates';
import { firstMonth, lastMonth, parsePeriod } from './period';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

type Day = (typeof DAYS)[number];

interface RangeQuery {
    /** End of the range, inclusive: a year ("2020") or a month and year ("mar 2020"). */
    to(end: string): string[];
}

interface DayQuery {
    /** Search one year ("2020") or one month ("mar 2020"). */
    in(period: string): string[];
    /** Start of a range: a year ("2019") or a month and year ("feb 2019"). */
    from(start: string): RangeQuery;
}

interface Getter {
    /** Find every occurrence of a day of the week. Dates are returned as YYYY-MM-DD strings. */
    all(day: Day): DayQuery;
}

function checkDay(day: string): void {
    if (typeof day !== 'string') {
        throw { error: 'day should be a string' };
    }
    if (day.length !== 3) {
        throw { error: 'day should be three characters' };
    }
    if (!(DAYS as readonly string[]).includes(day)) {
        throw { error: 'invalid day provided, day format should be ie "tue"' };
    }
}

function find(day: Day, start: string, end: string): string[] {
    const from = parsePeriod(start);
    const to = parsePeriod(end);

    // An unrecognised month or year, or a missing day, matches nothing.
    if (!from || !to || !day) {
        return [];
    }

    const first = firstMonth(from);
    const last = lastMonth(to);

    if (first.year > last.year || (first.year === last.year && first.month > last.month)) {
        throw { error: 'Invalid date range' };
    }

    return datesOnWeekday(DAYS.indexOf(day), first, last);
}

const get: Getter = {
    all(day) {
        // JavaScript callers can leave the day out.
        if (day) {
            checkDay(day);
        }

        return {
            in: period => find(day, period, period),
            from: start => ({
                to: end => find(day, start, end),
            }),
        };
    },
};

const dq = { get };

declare namespace dq {
    export { Day, DayQuery, Getter, RangeQuery };
}

export = dq;
