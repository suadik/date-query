import { addDays, checkYear, daysInMonth, formatDate, utcDate } from './dates';
import { QueryError } from './error';
import { isExcluded, parseExclusions } from './exclusions';
import type { Exclusion } from './exclusions';
import { parseMove } from './move';
import type { Move, MoveOptions, WorkingDay } from './move';
import { readDate } from './period';
import type { PeriodInput } from './period';
import type { Settings } from './settings';

export type Days = `${number} day` | `${number} days`;

/** How long a customer has to pay: "30 days" from the invoice date, or "30 days from month end". */
export type Terms = Days | `${Days} from month end`;

export interface PaymentTerms {
    /**
     * Add holidays, such as "2026-12-25". Use "25 dec" or "good friday" for one that comes back every year.
     * Whole months, quarters and years work too. They matter once you move due dates.
     */
    holidays(periods: PeriodInput | readonly PeriodInput[]): PaymentTerms;
    /** Move due dates that fall on a weekend or holiday. */
    moveTo(day: WorkingDay, options?: MoveOptions): PaymentTerms;
    /** The date to pay an invoice by, from the date on the invoice. */
    dueDate(invoiceDate: string): string;
}

const RANGE_ERROR = 'due date goes outside the years 0000 to 9999';

/** Turns the date on an invoice into its due date. */
type AddTerms = (invoiceDate: Date) => Date;

function parseTerms(terms: Terms): AddTerms {
    const [, days, monthEnd] = /^(\d+) days?( from month end)?$/.exec(terms) ?? [];
    if (!days) {
        throw new QueryError('terms should be written as "30 days" or "30 days from month end"');
    }

    return invoiceDate => {
        const from = monthEnd
            ? utcDate(invoiceDate.getUTCFullYear(), invoiceDate.getUTCMonth(), daysInMonth(invoiceDate))
            : invoiceDate;
        return checkYear(addDays(from, Number(days)), RANGE_ERROR);
    };
}

function createTerms(
    addTerms: AddTerms,
    settings: Settings,
    move: Move = due => due,
    holidays: readonly Exclusion[] = [],
): PaymentTerms {
    const isDayOff = (date: Date) => settings.weekend.has(date.getUTCDay()) || isExcluded(formatDate(date), holidays);

    return {
        holidays: periods =>
            createTerms(addTerms, settings, move, [...holidays, ...parseExclusions(periods, 'holiday', settings.year)]),
        moveTo: (day, options) => createTerms(addTerms, settings, parseMove(day, options, RANGE_ERROR), holidays),
        dueDate: invoiceDate => formatDate(move(addTerms(readDate(invoiceDate)), isDayOff)),
    };
}

export function parsePaymentTerms(terms: Terms, settings: Settings): PaymentTerms {
    return createTerms(parseTerms(terms), settings);
}
