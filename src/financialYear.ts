import type { AnyCase } from './days';
import { QueryError } from './error';
import { monthIndex } from './names';
import { parseDayOfYear } from './yearlyDate';
import type { DayOfYear } from './yearlyDate';

type MonthName =
    | 'jan' | 'feb' | 'mar' | 'apr' | 'may' | 'jun' | 'jul' | 'aug' | 'sep' | 'oct' | 'nov' | 'dec'
    | 'january' | 'february' | 'march' | 'april' | 'june'
    | 'july' | 'august' | 'september' | 'october' | 'november' | 'december';

/** A month, such as "apr", "Apr" or "April". */
export type Month = AnyCase<MonthName>;

/** A day that every year has, such as "6 april". */
export type YearStart = `${number} ${Month}`;

interface StartsIn {
    /** The month that the year starts in, such as "april". It starts on the first day. */
    startsIn: Month;
    startsOn?: undefined;
}

interface StartsOn {
    /** The day that the year starts on, such as "6 april". Quarters and half-years start on the same day of a month. */
    startsOn: YearStart;
    startsIn?: undefined;
}

/** When the year starts, as `startsIn` or `startsOn`, and what it is named after. */
export type FinancialYearOptions = (StartsIn | StartsOn) & {
    /**
     * Which calendar year gives the financial year its name. A year from July 2026 to June 2027 is 2026
     * by its "start", which is the default, and 2027 by its "end".
     */
    namedAfter?: 'start' | 'end';
};

/** Which 12 months a year stands for. */
export interface Year {
    /** The month it starts in (0 = January). */
    firstMonth: number;
    /** The day of the month it starts on. */
    firstDay: number;
    /** What to add to the year in its name to get the calendar year it starts in. */
    offset: number;
}

export const CALENDAR_YEAR: Year = { firstMonth: 0, firstDay: 1, offset: 0 };

function parseStart({ startsIn, startsOn }: FinancialYearOptions): DayOfYear {
    if (startsOn === undefined) {
        const month = typeof startsIn === 'string' ? monthIndex(startsIn) : -1;
        if (month === -1) {
            throw new QueryError('startsIn should be a month such as "april"');
        }
        return { month, day: 1 };
    }

    if (startsIn !== undefined) {
        throw new QueryError('use startsIn or startsOn, not both');
    }
    const start = typeof startsOn === 'string' ? parseDayOfYear(startsOn) : undefined;
    // Most years don't have a 29 February to start on.
    if (!start || (start.month === 1 && start.day === 29)) {
        throw new QueryError('startsOn should be a day that every year has, such as "6 april"');
    }
    return start;
}

export function parseFinancialYear(options: FinancialYearOptions): Year {
    const { month, day } = parseStart(options);
    const { namedAfter = 'start' } = options;
    if (namedAfter !== 'start' && namedAfter !== 'end') {
        throw new QueryError('namedAfter should be "start" or "end"');
    }
    // A year that starts on 1 January also ends in the year it starts in.
    const endsInSameYear = month === 0 && day === 1;
    return { firstMonth: month, firstDay: day, offset: namedAfter === 'end' && !endsInSameYear ? -1 : 0 };
}
