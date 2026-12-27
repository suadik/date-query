import { addDays, daysInMonth, formatDate, utcDate } from './dates';
import { monthIndex } from './names';

/** A day that comes back every year. Months are numbered from 0. */
export interface DayOfYear {
    month: number;
    day: number;
}

/** How many days after Easter Sunday each holiday is. */
const EASTER_HOLIDAYS: ReadonlyMap<string, number> = new Map([
    ['maundy thursday', -3],
    ['good friday', -2],
    ['easter', 0],
    ['easter sunday', 0],
    ['easter monday', 1],
    ['ascension day', 39],
    ['whit monday', 50],
    ['corpus christi', 60],
]);

/** Parse a day and a month ("25 dec"). Returns undefined for a day that no year has, such as "31 apr". */
export function parseDayOfYear(text: string): DayOfYear | undefined {
    const [, dayText, monthText] = /^(\d{1,2})\s+([a-z]+)$/i.exec(text.trim()) ?? [];
    if (!dayText) {
        return undefined;
    }
    const day = Number(dayText);
    const month = monthIndex(monthText);
    // 2000 is a leap year, so "29 feb" is accepted.
    if (month === -1 || day < 1 || day > daysInMonth(utcDate(2000, month, 1))) {
        return undefined;
    }
    return { month, day };
}

/** Easter Sunday in Western churches, by the anonymous Gregorian algorithm. */
function easterSunday(year: number): Date {
    const century = Math.floor(year / 100);
    const yearOfCentury = year % 100;
    const moonCycle = year % 19;
    const moonDrift = Math.floor((century - Math.floor((century + 8) / 25) + 1) / 3);
    const fullMoon = (19 * moonCycle + century - Math.floor(century / 4) - moonDrift + 15) % 30;
    const toSunday =
        (32 + 2 * (century % 4) + 2 * Math.floor(yearOfCentury / 4) - fullMoon - (yearOfCentury % 4)) % 7;
    const correction = Math.floor((moonCycle + 11 * fullMoon + 22 * toSunday) / 451);
    // Counted in days from 22 March, the earliest that Easter can be.
    return utcDate(year, 2, 22 + fullMoon + toSunday - 7 * correction);
}

/**
 * Parse a holiday that comes back every year: a day ("25 dec") or one that moves with Easter ("good friday").
 * Returns a check for whether a date (YYYY-MM-DD) is that holiday, or undefined when the text is not recognised.
 */
export function parseYearlyDate(text: string): ((date: string) => boolean) | undefined {
    const daysAfterEaster = EASTER_HOLIDAYS.get(text.trim().toLowerCase().replace(/\s+/g, ' '));
    if (daysAfterEaster !== undefined) {
        return date => date === formatDate(addDays(easterSunday(Number(date.slice(0, 4))), daysAfterEaster));
    }

    const dayOfYear = parseDayOfYear(text);
    if (!dayOfYear) {
        return undefined;
    }
    const monthAndDay = formatDate(utcDate(2000, dayOfYear.month, dayOfYear.day)).slice(5);
    return date => date.slice(5) === monthAndDay;
}
