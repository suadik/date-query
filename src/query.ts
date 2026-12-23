import { datesOnWeekdays, formatDate } from './dates';
import { QueryError } from './error';
import { parsePeriod } from './period';

/** A year (2020 or "2020"), a month ("mar 2020" or "March 2020") or a date ("2020-03-10"). */
export type PeriodInput = string | number;

export interface RangeQuery<Result = string[]> {
    /** End of the range, inclusive: a year (2020), a month ("mar 2020") or a date ("2020-03-10"). */
    to(end: PeriodInput): Result;
}

export interface DayQuery<Result = string[]> {
    /** Search one year (2020), one month ("mar 2020") or one date ("2020-03-10"). */
    in(period: PeriodInput): Result;
    /** Start of the range, inclusive: a year (2019), a month ("feb 2019") or a date ("2019-02-10"). */
    from(start: PeriodInput): RangeQuery<Result>;
    /** Leave out dates, such as holidays. Whole months and years can be left out too. */
    except(periods: PeriodInput | readonly PeriodInput[]): DayQuery<Result>;
}

/** The first and last date to leave out, as YYYY-MM-DD. */
type Exclusion = [first: string, last: string];

function parseExclusion(input: PeriodInput): Exclusion {
    const period = parsePeriod(input);
    // Ignoring a mistyped date would leave it in the result, so this is an error.
    if (!period) {
        throw new QueryError(`invalid date to leave out: "${input}"`);
    }
    return [formatDate(period.first), formatDate(period.last)];
}

/** Build a query for some weekdays (0 = Sunday). `pick` turns the matching dates into the result. */
export function createQuery<Result>(
    weekdays: ReadonlySet<number>,
    pick: (dates: string[]) => Result,
    exclusions: readonly Exclusion[] = [],
): DayQuery<Result> {
    function find(start: PeriodInput, end: PeriodInput): string[] {
        const from = parsePeriod(start);
        const to = parsePeriod(end);

        // A period that is not recognised matches nothing.
        if (!from || !to) {
            return [];
        }
        if (from.first > to.last) {
            throw new QueryError('Invalid date range');
        }

        // YYYY-MM-DD strings sort in date order.
        return datesOnWeekdays(weekdays, from.first, to.last)
            .filter(date => !exclusions.some(([first, last]) => date >= first && date <= last));
    }

    return {
        in: period => pick(find(period, period)),
        from: start => ({
            to: end => pick(find(start, end)),
        }),
        except(periods) {
            const list = Array.isArray(periods) ? periods : [periods];
            return createQuery(weekdays, pick, [...exclusions, ...list.map(parseExclusion)]);
        },
    };
}
