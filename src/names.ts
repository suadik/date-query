const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

const MONTHS = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
];

/** Match a full name or its first three letters, in any case. Returns -1 when there is no match. */
function indexOfName(names: string[], text: string): number {
    const name = text.toLowerCase();
    return names.findIndex(full => name === full || name === full.slice(0, 3));
}

/** The number of a day of the week (0 = Sunday), or -1. */
export const dayIndex = (text: string): number => indexOfName(DAYS, text);

/** The number of a month (0 = January), or -1. */
export const monthIndex = (text: string): number => indexOfName(MONTHS, text);
