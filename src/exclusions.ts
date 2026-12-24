import { formatDate } from './dates';
import { QueryError } from './error';
import type { Year } from './financialYear';
import { parsePeriod } from './period';
import type { PeriodInput } from './period';

/** The first and last date of a period to avoid, as YYYY-MM-DD. */
export type Exclusion = [first: string, last: string];

/** `name` says what the periods are for, and is used in the error message. */
export function parseExclusions(periods: PeriodInput | readonly PeriodInput[], name: string, year: Year): Exclusion[] {
    const list = Array.isArray(periods) ? periods : [periods];

    return list.map(input => {
        const period = parsePeriod(input, year);
        // Ignoring a mistyped date would leave it in the result, so this is an error.
        if (!period) {
            throw new QueryError(`invalid ${name}: "${input}"`);
        }
        return [formatDate(period.first), formatDate(period.last)];
    });
}

export function isExcluded(date: string, exclusions: readonly Exclusion[]): boolean {
    // YYYY-MM-DD strings sort in date order.
    return exclusions.some(([first, last]) => date >= first && date <= last);
}
