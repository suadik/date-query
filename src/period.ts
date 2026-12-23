import type { Month } from './dates';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** A year, or one month of a year. Months are numbered from 0. */
export interface Period {
    year: number;
    month?: number;
}

/** Parse "2020" or "mar 2020". Returns undefined when the month or year is not recognised. */
export function parsePeriod(text: string): Period | undefined {
    if (typeof text !== 'string') {
        throw { error: 'arg should be a string' };
    }

    const parts = text.split(' ');
    const year = parts.length > 1 ? parts[1] : parts[0];

    if (!/^\d{4}$/.test(year)) {
        return undefined;
    }
    if (parts.length === 1) {
        return { year: Number(year) };
    }

    const month = MONTHS.indexOf(parts[0]);
    return month === -1 ? undefined : { year: Number(year), month };
}

export function firstMonth({ year, month = 0 }: Period): Month {
    return { year, month };
}

export function lastMonth({ year, month = 11 }: Period): Month {
    return { year, month };
}
