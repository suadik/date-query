import { datesOnWeekdays } from './dates';
import { QueryError } from './error';
import { isExcluded, parseExclusions } from './exclusions';
import type { Exclusion } from './exclusions';
import type { Year } from './financialYear';
import { parsePeriod } from './period';
import type { PeriodInput } from './period';

export interface RangeQuery<Result = string[]> {
    /** End of the range, inclusive: a year (2020), a quarter ("q1 2020"), a month ("mar 2020") or a date ("2020-03-10"). */
    to(end: PeriodInput): Result;
}

export interface DayQuery<Result = string[]> {
    /** Search one year (2020), one half-year ("h1 2020"), one quarter ("q1 2020"), one month ("mar 2020") or one date ("2020-03-10"). */
    in(period: PeriodInput): Result;
    /** Start of the range, inclusive: a year (2019), a quarter ("q1 2019"), a month ("feb 2019") or a date ("2019-02-10"). */
    from(start: PeriodInput): RangeQuery<Result>;
    /**
     * Leave out dates, such as holidays. Use "25 dec" or "good friday" for one that comes back every year.
     * Whole months and years can be left out too.
     */
    except(periods: PeriodInput | readonly PeriodInput[]): DayQuery<Result>;
}

/**
 * Build a query for some weekdays (0 = Sunday). `year` sets what a year or quarter stands for, and `pick` turns the
 * matching dates into the result.
 */
export function createQuery<Result>(
    weekdays: ReadonlySet<number>,
    year: Year,
    pick: (dates: string[]) => Result,
    exclusions: readonly Exclusion[] = [],
): DayQuery<Result> {
    function find(start: PeriodInput, end: PeriodInput): string[] {
        const from = parsePeriod(start, year);
        const to = parsePeriod(end, year);

        // A period that is not recognised matches nothing.
        if (!from || !to) {
            return [];
        }
        if (from.first > to.last) {
            throw new QueryError('Invalid date range');
        }

        return datesOnWeekdays(weekdays, from.first, to.last)
            .filter(date => !isExcluded(date, exclusions));
    }

    return {
        in: period => pick(find(period, period)),
        from: start => ({
            to: end => pick(find(start, end)),
        }),
        except: periods =>
            createQuery(weekdays, year, pick, [...exclusions, ...parseExclusions(periods, 'date to leave out', year)]),
    };
}
