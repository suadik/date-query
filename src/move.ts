import { addDays, checkYear, formatDate } from './dates';
import { QueryError } from './error';

export type WorkingDay = 'next working day' | 'previous working day';

export interface MoveOptions {
    /** Move the other way when the date would land in a different month. */
    sameMonth?: boolean;
}

/** Moves a date that is a day off. */
export type Move = (due: Date, isDayOff: (date: Date) => boolean) => Date;

/** A move that never finds a working day in the calendar throws `rangeError`. */
export function parseMove(day: WorkingDay, { sameMonth = false }: MoveOptions = {}, rangeError: string): Move {
    if (day !== 'next working day' && day !== 'previous working day') {
        throw new QueryError('moveTo should be "next working day" or "previous working day"');
    }
    const step = day === 'next working day' ? 1 : -1;

    return (due, isDayOff) => {
        const find = (direction: number) => {
            let date = due;
            while (isDayOff(date)) {
                date = checkYear(addDays(date, direction), rangeError);
            }
            return date;
        };
        const isAllowed = (date: Date) => !sameMonth || formatDate(date).slice(0, 7) === formatDate(due).slice(0, 7);

        const date = find(step);
        if (isAllowed(date)) {
            return date;
        }
        const other = find(-step);
        if (!isAllowed(other)) {
            throw new QueryError(`no working day in the same month as ${formatDate(due)}`);
        }
        return other;
    };
}
