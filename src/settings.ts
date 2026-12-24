import type { Year } from './financialYear';

/** What withWeekend() and financialYear() change. */
export interface Settings {
    /** The numbers (0 = Sunday) of the weekend days. */
    weekend: ReadonlySet<number>;
    /** What years, half-years and quarters stand for. */
    year: Year;
}
