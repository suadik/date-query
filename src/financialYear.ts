import type { AnyCase } from './days';
import { QueryError } from './error';
import { monthIndex } from './names';

type MonthName =
    | 'jan' | 'feb' | 'mar' | 'apr' | 'may' | 'jun' | 'jul' | 'aug' | 'sep' | 'oct' | 'nov' | 'dec'
    | 'january' | 'february' | 'march' | 'april' | 'june'
    | 'july' | 'august' | 'september' | 'october' | 'november' | 'december';

/** A month, such as "apr", "Apr" or "April". */
export type Month = AnyCase<MonthName>;

export interface FinancialYearOptions {
    /** The month that the year starts in, such as "april". It starts on the first day. */
    startsIn: Month;
    /**
     * Which calendar year gives the financial year its name. A year from July 2026 to June 2027 is 2026
     * by its "start", which is the default, and 2027 by its "end".
     */
    namedAfter?: 'start' | 'end';
}

/** Which 12 months a year stands for. */
export interface Year {
    /** The month it starts in (0 = January). */
    firstMonth: number;
    /** What to add to the year in its name to get the calendar year it starts in. */
    offset: number;
}

export const CALENDAR_YEAR: Year = { firstMonth: 0, offset: 0 };

export function parseFinancialYear({ startsIn, namedAfter = 'start' }: FinancialYearOptions): Year {
    const firstMonth = typeof startsIn === 'string' ? monthIndex(startsIn) : -1;
    if (firstMonth === -1) {
        throw new QueryError('startsIn should be a month such as "april"');
    }
    if (namedAfter !== 'start' && namedAfter !== 'end') {
        throw new QueryError('namedAfter should be "start" or "end"');
    }
    // A year that starts in January also ends in the year it starts in.
    return { firstMonth, offset: namedAfter === 'end' && firstMonth > 0 ? -1 : 0 };
}
