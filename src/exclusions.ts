import { formatDate } from './dates';
import { QueryError } from './error';
import type { Year } from './financialYear';
import { parsePeriod } from './period';
import type { PeriodInput } from './period';
import { parseYearlyDate } from './yearlyDate';

/** Checks whether to avoid a date, written as YYYY-MM-DD. */
export type Exclusion = (date: string) => boolean;

function parseExclusion(input: PeriodInput, year: Year): Exclusion | undefined {
    const period = parsePeriod(input, year);
    if (!period) {
        return parseYearlyDate(String(input));
    }
    const first = formatDate(period.first);
    const last = formatDate(period.last);
    // YYYY-MM-DD strings sort in date order.
    return date => date >= first && date <= last;
}

/** `name` says what the periods are for, and is used in the error message. */
export function parseExclusions(periods: PeriodInput | readonly PeriodInput[], name: string, year: Year): Exclusion[] {
    const list = Array.isArray(periods) ? periods : [periods];

    return list.map(input => {
        const exclusion = parseExclusion(input, year);
        // Ignoring a mistyped date would leave it in the result, so this is an error.
        if (!exclusion) {
            throw new QueryError(`invalid ${name}: "${input}"`);
        }
        return exclusion;
    });
}

export function isExcluded(date: string, exclusions: readonly Exclusion[]): boolean {
    return exclusions.some(isMatch => isMatch(date));
}
