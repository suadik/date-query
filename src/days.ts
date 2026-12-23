import { QueryError } from './error';
import { dayIndex } from './names';

type DayName =
    | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'
    | 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';

type GroupName = 'weekday' | 'weekend';

type AnyCase<Name extends string> = Name | Capitalize<Name> | Uppercase<Name>;

/** A day of the week, such as "tue", "Tue" or "Tuesday". */
export type Day = AnyCase<DayName>;

/** "weekday" is Monday to Friday, and "weekend" is Saturday and Sunday. */
export type DayGroup = AnyCase<GroupName>;

/** One day or group, or a list of them. */
export type Days = Day | DayGroup | ReadonlyArray<Day | DayGroup>;

const GROUPS = new Map([
    ['weekday', [1, 2, 3, 4, 5]],
    ['weekend', [0, 6]],
]);

function parseDay(day: string): number[] {
    if (typeof day !== 'string') {
        throw new QueryError('day should be a string');
    }

    const group = GROUPS.get(day.toLowerCase());
    if (group) {
        return group;
    }

    const weekday = dayIndex(day);
    if (weekday === -1) {
        throw new QueryError('invalid day provided, use a name such as "tue" or "Tuesday"');
    }
    return [weekday];
}

/** The numbers (0 = Sunday) of the days of the week that match. */
export function parseDays(days: Days): Set<number> {
    const list: readonly string[] = typeof days === 'string' ? [days] : Array.isArray(days) ? days : [days];
    return new Set(list.flatMap(parseDay));
}
