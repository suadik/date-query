import { QueryError } from './error';
import { dayIndex } from './names';

type DayName =
    | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'
    | 'sunday' | 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday';

type GroupName = 'weekday' | 'weekend';

export type AnyCase<Name extends string> = Name | Capitalize<Name> | Uppercase<Name>;

/** A day of the week, such as "tue", "Tue" or "Tuesday". */
export type Day = AnyCase<DayName>;

/** "weekend" is Saturday and Sunday unless withWeekend() changes it. "weekday" is every other day. */
export type DayGroup = AnyCase<GroupName>;

/** One day or group, or a list of them. */
export type Days = Day | DayGroup | ReadonlyArray<Day | DayGroup>;

/** Saturday and Sunday. */
export const DEFAULT_WEEKEND: ReadonlySet<number> = new Set([0, 6]);

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

function toList<Item extends string>(items: Item | readonly Item[]): readonly Item[] {
    return Array.isArray(items) ? items : [items as Item];
}

function parseDay(day: string): number {
    if (typeof day !== 'string') {
        throw new QueryError('day should be a string');
    }

    const weekday = dayIndex(day);
    if (weekday === -1) {
        throw new QueryError('invalid day provided, use a name such as "tue" or "Tuesday"');
    }
    return weekday;
}

/** The numbers (0 = Sunday) of the days of the week that match. */
export function parseDays(days: Days, weekend: ReadonlySet<number>): Set<number> {
    return new Set(toList(days).flatMap(day => {
        switch (String(day).toLowerCase()) {
            case 'weekend':
                return ALL_DAYS.filter(number => weekend.has(number));
            case 'weekday':
                return ALL_DAYS.filter(number => !weekend.has(number));
            default:
                return parseDay(day);
        }
    }));
}

/** The numbers (0 = Sunday) of the days that make up the weekend. */
export function parseWeekend(days: Day | readonly Day[]): Set<number> {
    const weekend = new Set(toList(days).map(parseDay));
    if (weekend.size === 0 || weekend.size === ALL_DAYS.length) {
        throw new QueryError('weekend should have at least one day and leave at least one weekday');
    }
    return weekend;
}
