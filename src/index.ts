import { parseBillingPeriods } from './billingPeriods';
import type * as billingPeriods from './billingPeriods';
import { DEFAULT_WEEKEND, parseDays, parseWeekend } from './days';
import type * as days from './days';
import { QueryError } from './error';
import { CALENDAR_YEAR, parseFinancialYear } from './financialYear';
import type * as financialYear from './financialYear';
import type * as ics from './ics';
import type * as monthDay from './monthDay';
import type * as move from './move';
import { parsePaymentTerms } from './paymentTerms';
import type * as paymentTerms from './paymentTerms';
import type * as period from './period';
import { createQuery } from './query';
import type * as query from './query';
import type * as repeat from './repeat';
import { parseSchedule } from './schedule';
import type * as schedule from './schedule';
import type { Settings } from './settings';
import { createWorkingDays } from './workingDays';
import type * as workingDays from './workingDays';

interface Getter {
    /** Find every matching date, as YYYY-MM-DD strings. */
    all(day: dq.Days): dq.DayQuery;
    /** Find the first matching date, or undefined when there is none. */
    first(day: dq.Days): dq.DayQuery<string | undefined>;
    /** Find the last matching date, or undefined when there is none. */
    last(day: dq.Days): dq.DayQuery<string | undefined>;
    /** Find the nth matching date, counting from 1, or undefined when there are fewer. */
    nth(n: number, day: dq.Days): dq.DayQuery<string | undefined>;
    /** Count the matching dates. */
    count(day: dq.Days): dq.DayQuery<number>;
}

interface DateQuery {
    get: Getter;
    /** Repeat a date, such as a payment every month. Finish with list(), next() or toCalendar(). */
    schedule(options: dq.ScheduleOptions): dq.Schedule;
    /** Split time into billing periods, such as a month each. Finish with list() or share(). */
    billingPeriods(options: dq.BillingPeriodOptions): dq.BillingPeriods;
    /** Work out when invoices are due, from terms such as "30 days". Finish with dueDate(). */
    paymentTerms(terms: dq.Terms): dq.PaymentTerms;
    /** Count forward or back in working days, which leave out weekends and any holidays you add. */
    workingDays(): dq.WorkingDays;
    /** Make a copy that uses other weekend days, such as ["fri", "sat"]. "weekday" becomes every other day. */
    withWeekend(day: dq.Day | readonly dq.Day[]): DateQuery;
    /**
     * Make a copy whose years, half-years and quarters start in another month, or on any day such as "6 april", so
     * that "q1 2027" can be April to June. Named months, such as "mar 2027", stay in their calendar year.
     */
    financialYear(options: dq.FinancialYearOptions): DateQuery;
}

function createDateQuery(settings: Settings): DateQuery {
    const { year } = settings;
    const parse = (day: dq.Days) => parseDays(day, settings.weekend);

    return {
        get: {
            // JavaScript callers can leave the day out of all(), which then matches nothing.
            all: day => createQuery(day ? parse(day) : new Set(), year, dates => dates),
            first: day => createQuery(parse(day), year, dates => dates[0]),
            last: day => createQuery(parse(day), year, dates => dates[dates.length - 1]),
            nth(n, day) {
                if (!Number.isInteger(n) || n < 1) {
                    throw new QueryError('n should be a whole number, 1 or more');
                }
                return createQuery(parse(day), year, dates => dates[n - 1]);
            },
            count: day => createQuery(parse(day), year, dates => dates.length),
        },
        schedule: options => parseSchedule(options, settings),
        billingPeriods: parseBillingPeriods,
        paymentTerms: terms => parsePaymentTerms(terms, settings),
        workingDays: () => createWorkingDays(settings),
        withWeekend: day => createDateQuery({ ...settings, weekend: parseWeekend(day) }),
        financialYear: options => createDateQuery({ ...settings, year: parseFinancialYear(options) }),
    };
}

const dq = createDateQuery({ weekend: DEFAULT_WEEKEND, year: CALENDAR_YEAR });

declare namespace dq {
    export type Day = days.Day;
    export type DayGroup = days.DayGroup;
    export type Days = days.Days;
    export type PeriodInput = period.PeriodInput;
    export type DayQuery<Result = string[]> = query.DayQuery<Result>;
    export type RangeQuery<Result = string[]> = query.RangeQuery<Result>;
    export type Month = financialYear.Month;
    export type YearStart = financialYear.YearStart;
    export type FinancialYearOptions = financialYear.FinancialYearOptions;
    export type Interval = repeat.Interval;
    export type MonthDay = monthDay.MonthDay;
    export type ScheduleOptions = schedule.ScheduleOptions;
    export type ScheduledDate = schedule.ScheduledDate;
    export type WorkingDay = move.WorkingDay;
    export type MoveOptions = move.MoveOptions;
    export type Schedule = schedule.Schedule;
    export type CalendarOptions = ics.CalendarOptions;
    export type BillingPeriodOptions = billingPeriods.BillingPeriodOptions;
    export type BillingPeriod = billingPeriods.BillingPeriod;
    export type BillingPeriods = billingPeriods.BillingPeriods;
    export type ShareOptions = billingPeriods.ShareOptions;
    export type PeriodShare = billingPeriods.PeriodShare;
    export type Terms = paymentTerms.Terms;
    export type PaymentTerms = paymentTerms.PaymentTerms;
    export type WorkingDays = workingDays.WorkingDays;
    export { DateQuery, Getter };
}

export = dq;
