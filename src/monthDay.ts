import { addDays, daysInMonth } from './dates';
import { parseDays } from './days';
import type { AnyCase, Day, DayGroup } from './days';
import { QueryError } from './error';

type Position = AnyCase<'first' | 'second' | 'third' | 'fourth' | 'last'> | '1st' | '2nd' | '3rd' | '4th';

/** A day of the week in a month, such as "last fri", "2nd Tuesday" or "first weekday". */
export type MonthDay = `${Position} ${Day | DayGroup}`;

/** Finds a day in the month that starts on a date. */
export type FindInMonth = (month: Date) => Date;

const POSITIONS = [['first', '1st'], ['second', '2nd'], ['third', '3rd'], ['fourth', '4th']];

/** Find the same day of each month (1 to 31), or the last day of a shorter month. */
export const onDayOfMonth = (day: number): FindInMonth =>
    month => addDays(month, Math.min(day, daysInMonth(month)) - 1);

/** `weekend` holds the numbers (0 = Sunday) of the weekend days. */
export function parseMonthDay(text: MonthDay, weekend: ReadonlySet<number>): FindInMonth {
    const [position, day, ...rest] = String(text).trim().toLowerCase().split(/\s+/);
    const index = POSITIONS.findIndex(names => names.includes(position));
    if ((index === -1 && position !== 'last') || !day || rest.length > 0) {
        throw new QueryError('on should be "first", "second", "third", "fourth" or "last" and a day, such as "last fri"');
    }
    const weekdays = parseDays(day as Day, weekend);

    return month => {
        // Every month has each day of the week at least four times, so there is always a match.
        const matches = Array.from({ length: daysInMonth(month) }, (_, days) => addDays(month, days))
            .filter(date => weekdays.has(date.getUTCDay()));
        return position === 'last' ? matches[matches.length - 1] : matches[index];
    };
}
