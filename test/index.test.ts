import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import dq from '../dist/index.js';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const ZONES = [
    'UTC', 'Africa/Accra', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo',
    'America/New_York', 'America/Los_Angeles', 'America/Sao_Paulo',
];

const originalZone = process.env.TZ;

afterEach(() => {
    if (originalZone === undefined) delete process.env.TZ;
    else process.env.TZ = originalZone;
});

/** Checks every day in the range, one at a time. Months are numbered from 0. */
function expected(day: string, y1: number, m1: number, y2: number, m2: number): string[] {
    const dates: string[] = [];
    for (let time = Date.UTC(y1, m1, 1); time < Date.UTC(y2, m2 + 1, 1); time += 86_400_000) {
        const date = new Date(time);
        if (DAYS[date.getUTCDay()] === day) dates.push(date.toISOString().slice(0, 10));
    }
    return dates;
}

test('includes the last day of the month', () => {
    assert.deepEqual(dq.get.all('tue').in('mar 2020'), [
        '2020-03-03', '2020-03-10', '2020-03-17', '2020-03-24', '2020-03-31',
    ]);
});

test('finds days in a range that starts with a year and ends with a month', () => {
    assert.deepEqual(dq.get.all('sun').from('2019').to('jan 2019'), [
        '2019-01-06', '2019-01-13', '2019-01-20', '2019-01-27',
    ]);
});

for (const zone of ZONES) {
    test(`every query form matches the calendar in ${zone}`, () => {
        process.env.TZ = zone;

        for (const day of DAYS) {
            const query = dq.get.all(day);

            for (let year = 2015; year < 2027; year++) {
                assert.deepEqual(query.in(`${year}`), expected(day, year, 0, year, 11));
                MONTHS.forEach((name, m) => {
                    assert.deepEqual(query.in(`${name} ${year}`), expected(day, year, m, year, m));
                });
            }

            for (const [y1, y2] of [[2019, 2019], [2019, 2020], [2018, 2021]]) {
                assert.deepEqual(query.from(`${y1}`).to(`${y2}`), expected(day, y1, 0, y2, 11));

                MONTHS.forEach((name, m) => {
                    assert.deepEqual(query.from(`${name} ${y1}`).to(`${y2}`), expected(day, y1, m, y2, 11));
                    assert.deepEqual(query.from(`${y1}`).to(`${name} ${y2}`), expected(day, y1, 0, y2, m));

                    MONTHS.forEach((endName, n) => {
                        if (y1 === y2 && n < m) return;
                        assert.deepEqual(
                            query.from(`${name} ${y1}`).to(`${endName} ${y2}`),
                            expected(day, y1, m, y2, n),
                        );
                    });
                });
            }
        }
    });
}

test('accepts full day names in any case', () => {
    const tuesdays = dq.get.all('tue').in('mar 2020');

    assert.deepEqual(dq.get.all('Tue').in('mar 2020'), tuesdays);
    assert.deepEqual(dq.get.all('tuesday').in('mar 2020'), tuesdays);
    assert.deepEqual(dq.get.all('Tuesday').in('mar 2020'), tuesdays);
    assert.deepEqual(dq.get.all('TUESDAY').in('mar 2020'), tuesdays);
});

test('accepts full names for every day and month', () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
    ];

    days.forEach((day, d) => {
        months.forEach((month, m) => {
            const dates = expected(DAYS[d], 2020, m, 2020, m);
            assert.deepEqual(dq.get.all(day).in(`${month} 2020`), dates);
            assert.deepEqual(dq.get.all(day).in(`${month.toUpperCase()} 2020`), dates);
        });
    });
});

test('accepts a number for the year', () => {
    assert.deepEqual(dq.get.all('tue').in(2020), dq.get.all('tue').in('2020'));
    assert.deepEqual(dq.get.all('tue').from(2019).to(2020), dq.get.all('tue').from('2019').to('2020'));
});

for (const zone of ZONES) {
    test(`exact dates match the calendar in ${zone}`, () => {
        process.env.TZ = zone;
        const year = expected('tue', 2020, 0, 2020, 11);

        for (let start = Date.UTC(2020, 1, 20); start < Date.UTC(2020, 2, 10); start += 86_400_000) {
            for (let end = start; end < start + 40 * 86_400_000; end += 86_400_000) {
                const from = new Date(start).toISOString().slice(0, 10);
                const to = new Date(end).toISOString().slice(0, 10);
                assert.deepEqual(
                    dq.get.all('tue').from(from).to(to),
                    year.filter(date => date >= from && date <= to),
                );
            }
        }
    });
}

test('includes both ends of an exact range', () => {
    assert.deepEqual(dq.get.all('tue').from('2020-03-10').to('2020-03-24'), [
        '2020-03-10', '2020-03-17', '2020-03-24',
    ]);
});

test('mixes exact dates with months and years', () => {
    assert.deepEqual(dq.get.all('tue').from('2020-03-18').to('Mar 2020'), ['2020-03-24', '2020-03-31']);
    assert.deepEqual(dq.get.all('tue').from(2020).to('2020-01-14'), ['2020-01-07', '2020-01-14']);
});

test('searches a single date', () => {
    assert.deepEqual(dq.get.all('tue').in('2020-03-10'), ['2020-03-10']);
    assert.deepEqual(dq.get.all('wed').in('2020-03-10'), []);
});

test('throws errors that also have the error property', () => {
    const invalidDay = 'invalid day provided, use a name such as "tue" or "Tuesday"';

    assert.throws(
        // @ts-expect-error not a day
        () => dq.get.all('tues'),
        (error: unknown) => {
            assert.ok(error instanceof Error);
            assert.equal(error.message, invalidDay);
            assert.equal((error as Error & { error: string }).error, invalidDay);
            return true;
        },
    );
});

test('rejects input of the wrong type', () => {
    // @ts-expect-error the day must be a string
    assert.throws(() => dq.get.all(2), { error: 'day should be a string' });
    // @ts-expect-error a period must be a string or a number
    assert.throws(() => dq.get.all('tue').in(null), { error: 'arg should be a string or a number' });
});

test('rejects a range that ends before it starts', () => {
    const query = dq.get.all('tue');
    assert.throws(() => query.from('2021').to('2019'), { error: 'Invalid date range' });
    assert.throws(() => query.from('mar 2020').to('feb 2020'), { error: 'Invalid date range' });
    assert.throws(() => query.from('2020-03-10').to('2020-03-09'), { error: 'Invalid date range' });
});

test('returns nothing for a period that is not recognised', () => {
    for (const period of ['sept 2020', 'hello', '2020-03', '2020-02-30', '2021-02-29', '2020-13-01', 20.5, NaN]) {
        assert.deepEqual(dq.get.all('tue').in(period), []);
    }
});

test('returns nothing when the day is left out', () => {
    // @ts-expect-error the day is required in TypeScript
    assert.deepEqual(dq.get.all().in('2020'), []);
});

for (const zone of ZONES) {
    test(`first, last, nth and count match the calendar in ${zone}`, () => {
        process.env.TZ = zone;

        for (const day of DAYS) {
            for (let year = 2019; year < 2027; year++) {
                MONTHS.forEach((name, m) => {
                    const month = `${name} ${year}`;
                    const dates = expected(day, year, m, year, m);

                    assert.equal(dq.get.first(day).in(month), dates[0]);
                    assert.equal(dq.get.last(day).in(month), dates.at(-1));
                    assert.equal(dq.get.count(day).in(month), dates.length);
                    for (let n = 1; n <= 6; n++) {
                        assert.equal(dq.get.nth(n, day).in(month), dates[n - 1]);
                    }
                });
            }
        }
    });

    test(`several days match the calendar in ${zone}`, () => {
        process.env.TZ = zone;
        const merged = (days: readonly string[]) => days.flatMap(day => expected(day, 2020, 0, 2021, 11)).sort();

        assert.deepEqual(dq.get.all(['mon', 'wed']).from(2020).to(2021), merged(['mon', 'wed']));
        assert.deepEqual(dq.get.all('weekend').from(2020).to(2021), merged(['sat', 'sun']));
        assert.deepEqual(
            dq.get.all('weekday').from(2020).to(2021),
            merged(['mon', 'tue', 'wed', 'thu', 'fri']),
        );
    });
}

test('finds one date in a range', () => {
    assert.equal(dq.get.first('fri').from('2026-12-05').to(2027), '2026-12-11');
    assert.equal(dq.get.last('fri').from('nov 2026').to('dec 2026'), '2026-12-25');
    assert.equal(dq.get.nth(2, 'tue').in('mar 2026'), '2026-03-10');
});

test('combines days, groups and repeats without duplicates', () => {
    assert.deepEqual(dq.get.all(['Weekend', 'Monday', 'mon', 'SUN']).from('2026-12-21').to('2026-12-28'), [
        '2026-12-21', '2026-12-26', '2026-12-27', '2026-12-28',
    ]);
    assert.deepEqual(dq.get.all([]).in(2026), []);
});

test('leaves out dates, months and years', () => {
    const mondays = dq.get.all('mon');

    assert.deepEqual(mondays.except('2026-12-28').in('dec 2026'), ['2026-12-07', '2026-12-14', '2026-12-21']);
    assert.deepEqual(mondays.except(['2026-12-07', '2026-12-28']).in('dec 2026'), ['2026-12-14', '2026-12-21']);
    assert.deepEqual(mondays.except('dec 2026').from('nov 2026').to('dec 2026'), mondays.in('nov 2026'));
    assert.deepEqual(mondays.except(2026).from(2026).to(2027), mondays.in(2027));
    assert.deepEqual(mondays.except([]).in(2026), mondays.in(2026));
});

test('leaves out days that come back every year', () => {
    const everyDay = dq.get.all(['weekday', 'weekend']);
    // The days that are missing from a range.
    const leftOut = (holidays: dq.PeriodInput | dq.PeriodInput[], from: dq.PeriodInput, to: dq.PeriodInput) => {
        const kept = new Set(everyDay.except(holidays).from(from).to(to));
        return everyDay.from(from).to(to).filter(date => !kept.has(date));
    };

    assert.deepEqual(leftOut('25 dec', 2026, 2028), ['2026-12-25', '2027-12-25', '2028-12-25']);
    for (const text of ['1 jan', '01 January', ' 1  JAN ']) {
        assert.deepEqual(leftOut(text, 2026, 2027), ['2026-01-01', '2027-01-01']);
    }
    assert.deepEqual(leftOut('29 feb', 2023, 2028), ['2024-02-29', '2028-02-29']);
    assert.deepEqual(leftOut(['25 dec', '2026-12-28', 'dec 2027'], 'dec 2026', 'dec 2027').length, 33);
    assert.deepEqual(
        leftOut(['maundy thursday', 'Good Friday', 'easter', 'EASTER MONDAY', 'ascension day', 'whit  monday', 'corpus christi'], 2027, 2027),
        ['2027-03-25', '2027-03-26', '2027-03-28', '2027-03-29', '2027-05-06', '2027-05-17', '2027-05-27'],
    );
});

test('finds Easter in any year', () => {
    const easters = [
        '1818-03-22', '1943-04-25', '1961-04-02', '2000-04-23', '2008-03-23', '2019-04-21', '2024-03-31', '2025-04-20',
        '2026-04-05', '2027-03-28', '2028-04-16', '2038-04-25', '2049-04-18', '2076-04-19', '2285-03-22', '4089-04-10',
    ];
    for (const easter of easters) {
        const [march, april] = [`mar ${easter.slice(0, 4)}`, `apr ${easter.slice(0, 4)}`];
        const sundays = dq.get.all('sun').from(march).to(april);
        for (const name of ['easter', 'Easter Sunday']) {
            assert.deepEqual(dq.get.all('sun').except(name).from(march).to(april), sundays.filter(date => date !== easter));
        }
    }
});

test('uses yearly holidays in schedules, due dates and working days', () => {
    const holidays = ['25 dec', '1 jan', 'good friday', 'easter monday'];

    const payments = dq.schedule({ start: '2026-12-25', every: 'year', count: 3 }).holidays(holidays);
    assert.deepEqual(datesOf(payments.moveTo('next working day')), ['2026-12-28', '2027-12-27', '2028-12-26']);
    assert.equal(dq.workingDays().holidays(holidays).next('2027-03-25'), '2027-03-30');
    assert.equal(dq.workingDays().holidays(holidays).isWorkingDay('2030-12-25'), false);
    assert.equal(
        dq.paymentTerms('30 days').holidays(holidays).moveTo('next working day').dueDate('2027-02-24'),
        '2027-03-30',
    );
});

test('rejects days that no year has, and only takes yearly days to leave out', () => {
    for (const text of ['31 apr', '30 feb', '0 jan', '32 dec', 'dec 25', '25', '25 dez', '25th dec', 'easter friday', 'constructor']) {
        assert.throws(() => dq.workingDays().holidays(text), { error: `invalid holiday: "${text}"` });
    }
    assert.deepEqual(dq.get.all('fri').in('25 dec'), []);
    assert.deepEqual(dq.get.all('fri').in('good friday'), []);
});

test('adds up repeated exceptions without changing the original query', () => {
    const mondays = dq.get.all('mon');
    const some = mondays.except('2026-12-07');

    assert.deepEqual(some.except('2026-12-28').in('dec 2026'), ['2026-12-14', '2026-12-21']);
    assert.deepEqual(some.in('dec 2026'), ['2026-12-14', '2026-12-21', '2026-12-28']);
    assert.equal(mondays.in('dec 2026').length, 4);
});

test('applies exceptions before picking or counting', () => {
    assert.equal(dq.get.first('mon').except('2026-12-07').in('dec 2026'), '2026-12-14');
    assert.equal(dq.get.last('fri').except('2026-12-25').in('dec 2026'), '2026-12-18');
    assert.equal(dq.get.nth(2, 'mon').except('2026-12-07').in('dec 2026'), '2026-12-21');
    assert.equal(dq.get.count('weekday').except(['2026-12-24', '2026-12-25']).in('dec 2026'), 21);
});

test('gives an empty result when nothing matches', () => {
    assert.equal(dq.get.first('tue').in('hello'), undefined);
    assert.equal(dq.get.last('wed').in('2020-03-10'), undefined);
    assert.equal(dq.get.nth(5, 'tue').in('feb 2026'), undefined);
    assert.equal(dq.get.count('tue').in('hello'), 0);
});

test('rejects invalid input to the new queries', () => {
    for (const n of [0, -1, 1.5, NaN]) {
        assert.throws(() => dq.get.nth(n, 'tue'), { error: 'n should be a whole number, 1 or more' });
    }
    // @ts-expect-error the day is required
    assert.throws(() => dq.get.first(), { error: 'day should be a string' });
    // @ts-expect-error not a day
    assert.throws(() => dq.get.all(['mon', 'tues']), /invalid day provided/);
    assert.throws(() => dq.get.all('mon').except('2026-02-30'), { error: 'invalid date to leave out: "2026-02-30"' });
});

test('exports its types', () => {
    const day: dq.Day = 'Tuesday';
    const query: dq.DayQuery = dq.get.all(day);
    const first: dq.DayQuery<string | undefined> = dq.get.first(day);
    const count: number = dq.get.count(day).in(2020);

    assert.equal(query.in(2020).length, count);
    assert.equal(first.in(2020), '2020-01-07');
});

test('uses the chosen weekend days', () => {
    const local = dq.withWeekend(['fri', 'Saturday']);
    const merged = (days: string[]) => days.flatMap(day => expected(day, 2026, 0, 2026, 11)).sort();

    assert.deepEqual(local.get.all('weekend').in(2026), merged(['fri', 'sat']));
    assert.deepEqual(local.get.all('weekday').in(2026), merged(['sun', 'mon', 'tue', 'wed', 'thu']));
    assert.equal(local.get.first('weekend').in('mar 2026'), '2026-03-06');
    assert.equal(local.get.last('weekday').in('mar 2026'), '2026-03-31');
    assert.equal(local.get.nth(2, 'weekend').in('mar 2026'), '2026-03-07');
    assert.equal(local.get.count('weekend').except('2026-03-06').in('mar 2026'), 7);
    assert.deepEqual(local.get.all('mon').in(2026), dq.get.all('mon').in(2026));
});

test('accepts a weekend of one day', () => {
    const local = dq.withWeekend('fri');

    assert.deepEqual(local.get.all('weekend').in(2026), dq.get.all('fri').in(2026));
    assert.equal(local.get.count('weekday').in(2026) + local.get.count('weekend').in(2026), 365);
});

test('keeps the default weekend when a copy changes it', () => {
    const local = dq.withWeekend(['fri', 'sat']);

    assert.deepEqual(dq.get.all('weekend').in(2026), dq.get.all(['sat', 'sun']).in(2026));
    assert.deepEqual(local.withWeekend('sun').get.all('weekend').in(2026), dq.get.all('sun').in(2026));
});

test('rejects an invalid weekend', () => {
    const size = { error: 'weekend should have at least one day and leave at least one weekday' };

    assert.throws(() => dq.withWeekend([]), size);
    assert.throws(() => dq.withWeekend(DAYS), size);
    // @ts-expect-error a group is not a day
    assert.throws(() => dq.withWeekend('weekend'), /invalid day provided/);
});

const DAY_MS = 86_400_000;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const datesOf = (schedule: dq.Schedule) => schedule.list().map(({ date }) => date);

test('moves installments to the next working day', () => {
    const installments = dq.schedule({ start: '2027-01-31', every: 'month', count: 6 });

    assert.deepEqual(installments.holidays(['2027-05-31']).moveTo('next working day').list(), [
        { due: '2027-01-31', date: '2027-02-01', moved: true },
        { due: '2027-02-28', date: '2027-03-01', moved: true },
        { due: '2027-03-31', date: '2027-03-31', moved: false },
        { due: '2027-04-30', date: '2027-04-30', moved: false },
        { due: '2027-05-31', date: '2027-06-01', moved: true },
        { due: '2027-06-30', date: '2027-06-30', moved: false },
    ]);
});

test('leaves dates where they fall until told to move or skip them', () => {
    const installments = dq.schedule({ start: '2027-01-31', every: 'month', count: 2 }).holidays('2027-02-28');

    assert.deepEqual(installments.list(), [
        { due: '2027-01-31', date: '2027-01-31', moved: false },
        { due: '2027-02-28', date: '2027-02-28', moved: false },
    ]);
});

test('moves back over a weekend and holidays', () => {
    const payroll = dq.schedule({ start: '2027-04-25', every: 'month', count: 3 })
        .holidays(['2027-04-23', '2027-05-25']).moveTo('previous working day');

    assert.deepEqual(datesOf(payroll), ['2027-04-22', '2027-05-24', '2027-06-25']);
});

test('keeps moved dates in the same month', () => {
    const last = dq.schedule({ start: '2027-01-31', every: 'month', count: 2 });
    assert.deepEqual(datesOf(last.moveTo('next working day', { sameMonth: true })), ['2027-01-29', '2027-02-26']);

    const first = dq.schedule({ start: '2027-05-01', every: 'month', count: 1 });
    assert.deepEqual(datesOf(first.moveTo('previous working day')), ['2027-04-30']);
    assert.deepEqual(datesOf(first.moveTo('previous working day', { sameMonth: true })), ['2027-05-03']);

    assert.throws(
        () => first.holidays('may 2027').moveTo('next working day', { sameMonth: true }).list(),
        { error: 'no working day in the same month as 2027-05-01' },
    );
});

test('skips dates and adds others to keep the count', () => {
    const daily = dq.schedule({ start: '2027-05-28', every: 'day', count: 3 }).holidays('2027-05-31');
    assert.deepEqual(datesOf(daily.skipDaysOff()), ['2027-05-28', '2027-06-01', '2027-06-02']);

    const saturdays = dq.schedule({ start: '2027-07-24', every: 'week', count: 3 }).holidays('aug 2027');
    assert.deepEqual(datesOf(saturdays.skipHolidays()), ['2027-07-24', '2027-07-31', '2027-09-04']);
    assert.throws(() => saturdays.skipDaysOff().list(), /check that it can land on a working day/);
});

test('repeats every few days, weeks, months or years', () => {
    const dates = (start: string, every: dq.Interval) => datesOf(dq.schedule({ start, every, count: 3 }));

    assert.deepEqual(dates('2027-01-08', '2 weeks'), ['2027-01-08', '2027-01-22', '2027-02-05']);
    assert.deepEqual(dates('2027-12-30', '1 day'), ['2027-12-30', '2027-12-31', '2028-01-01']);
    assert.deepEqual(dates('2027-08-31', '3 months'), ['2027-08-31', '2027-11-30', '2028-02-29']);
    assert.deepEqual(dates('2028-02-29', '2 years'), ['2028-02-29', '2030-02-28', '2032-02-29']);
});

test('repeats on a day that the first month does not have', () => {
    const from = (start: string, day?: number) => datesOf(dq.schedule({ start, every: 'month', count: 3, day }));

    assert.deepEqual(from('2027-02-28'), ['2027-02-28', '2027-03-28', '2027-04-28']);
    assert.deepEqual(from('2027-02-28', 31), ['2027-02-28', '2027-03-31', '2027-04-30']);
    assert.deepEqual(from('2027-02-28', 30), ['2027-02-28', '2027-03-30', '2027-04-30']);
    assert.throws(() => from('2027-03-28', 31), {
        error: 'start should fall on day 31, or on the last day of a shorter month',
    });
});

test('uses the chosen weekend in schedules', () => {
    const fridays = dq.withWeekend(['fri', 'sat']).schedule({ start: '2027-01-01', every: 'week', count: 2 });
    assert.deepEqual(datesOf(fridays.moveTo('next working day')), ['2027-01-03', '2027-01-10']);
});

test('changes a schedule without changing the original', () => {
    const base = dq.schedule({ start: '2027-05-29', every: 'week', count: 1 });
    const moved = base.moveTo('next working day');

    assert.deepEqual(datesOf(moved.holidays('2027-05-31').holidays(['2027-06-01'])), ['2027-06-02']);
    assert.deepEqual(datesOf(moved), ['2027-05-31']);
    assert.deepEqual(datesOf(moved.moveTo('previous working day')), ['2027-05-28']);
    assert.deepEqual(datesOf(base), ['2027-05-29']);
});

for (const zone of ZONES) {
    test(`schedules match the calendar in ${zone}`, () => {
        process.env.TZ = zone;
        const holidays = ['2024-12-25', '2024-12-26', '2025-01-01', '2025-04-18', '2025-04-21'];
        const isWorking = (time: number) =>
            ![0, 6].includes(new Date(time).getUTCDay()) && !holidays.includes(iso(time));

        for (let start = Date.UTC(2024, 0, 1); start < Date.UTC(2025, 0, 1); start += DAY_MS) {
            // Walk the calendar a day at a time and keep the start's day, or the last day of a shorter month.
            const day = new Date(start).getUTCDate();
            const due: number[] = [];
            for (let time = start; due.length < 14; time += DAY_MS) {
                const today = new Date(time).getUTCDate();
                const isLast = new Date(time + DAY_MS).getUTCDate() === 1;
                if (today === day || (isLast && today < day)) due.push(time);
            }
            const move = (step: number) => due.map(time => {
                while (!isWorking(time)) time += step * DAY_MS;
                return iso(time);
            });

            const schedule = dq.schedule({ start: iso(start), every: 'month', count: 14 }).holidays(holidays);
            assert.deepEqual(datesOf(schedule), due.map(iso));
            assert.deepEqual(datesOf(schedule.moveTo('next working day')), move(1));
            assert.deepEqual(datesOf(schedule.moveTo('previous working day')), move(-1));
            const kept = due.filter(isWorking).map(iso);
            assert.deepEqual(datesOf(schedule.skipDaysOff()).slice(0, kept.length), kept);
        }
    });
}

test('rejects invalid schedules', () => {
    const valid = { start: '2027-01-31', every: 'month', count: 3 } as const;
    const invalid = (options: object, error: string) =>
        assert.throws(() => dq.schedule({ ...valid, ...options }), { error });

    for (const start of ['2027-02-29', 'jan 2027', '', 2027, undefined]) {
        invalid({ start }, 'start should be a date such as "2027-01-31"');
    }
    for (const every of ['fortnight', '0 weeks', '1.5 months', '-1 days', '', undefined]) {
        invalid({ every }, 'every should be an interval such as "month" or "2 weeks"');
    }
    for (const count of [0, -1, 1.5, NaN, '3', undefined]) {
        invalid({ count }, 'count should be a whole number, 1 or more');
    }
    for (const day of [0, 32, 1.5]) {
        invalid({ day }, 'day should be a whole number from 1 to 31');
    }
    invalid({ every: 'week', day: 31 }, 'day only works with months and years');

    const schedule = dq.schedule(valid);
    assert.throws(() => schedule.holidays('2027-02-30'), { error: 'invalid holiday: "2027-02-30"' });
    // @ts-expect-error not a direction
    assert.throws(() => schedule.moveTo('next day'), { error: 'moveTo should be "next working day" or "previous working day"' });
    assert.throws(() => dq.schedule({ ...valid, start: '9999-12-31' }).list(), /outside the years/);
    assert.throws(
        () => dq.schedule({ start: '9999-12-31', every: 'day', count: 1 }).holidays(9999).moveTo('next working day').list(),
        /outside the years/,
    );
});

test('counts in working days', () => {
    const work = dq.workingDays().holidays(['2026-12-25']);

    assert.equal(work.add('2026-12-23', 5), '2026-12-31');
    assert.equal(work.add('2026-12-31', -5), '2026-12-23');
    assert.equal(work.next('2026-12-24'), '2026-12-28');
    assert.equal(work.previous('2026-12-28'), '2026-12-24');
    assert.equal(work.isWorkingDay('2026-12-24'), true);
    assert.equal(work.isWorkingDay('2026-12-25'), false);
    assert.equal(work.isWorkingDay('2026-12-26'), false);
});

test('counts working days from a day off', () => {
    const work = dq.workingDays();

    assert.equal(work.add('2026-12-26', 1), '2026-12-28');
    assert.equal(work.add('2026-12-26', -1), '2026-12-25');
    assert.equal(work.add('2026-12-26', 0), '2026-12-26');
});

test('uses the chosen weekend for working days', () => {
    const work = dq.withWeekend(['fri', 'sat']).workingDays();

    assert.equal(work.next('2026-12-24'), '2026-12-27');
    assert.equal(work.isWorkingDay('2026-12-27'), true);
    assert.equal(work.isWorkingDay('2026-12-25'), false);
});

test('adds up working-day holidays without changing the original', () => {
    const base = dq.workingDays();
    const some = base.holidays('2026-12-25');

    assert.equal(some.holidays(['2026-12-28']).next('2026-12-24'), '2026-12-29');
    assert.equal(some.next('2026-12-24'), '2026-12-28');
    assert.equal(base.next('2026-12-24'), '2026-12-25');
    assert.equal(base.holidays(['q1 2027', 'apr 2027']).next('2026-12-31'), '2027-05-03');
});

for (const zone of ZONES) {
    test(`working days match the calendar in ${zone}`, () => {
        process.env.TZ = zone;
        const holidays = ['2024-12-25', '2024-12-26', '2025-01-01', '2025-04-18', '2025-04-21'];
        const work = dq.workingDays().holidays(holidays);
        const working: string[] = [];
        for (let time = Date.UTC(2023, 10, 1); time < Date.UTC(2025, 3, 1); time += DAY_MS) {
            if (![0, 6].includes(new Date(time).getUTCDay()) && !holidays.includes(iso(time))) working.push(iso(time));
        }

        for (let time = Date.UTC(2024, 0, 1); time < Date.UTC(2025, 1, 1); time += DAY_MS) {
            const date = iso(time);
            const after = working.filter(day => day > date);
            const before = working.filter(day => day < date).reverse();

            assert.equal(work.isWorkingDay(date), working.includes(date));
            assert.equal(work.next(date), after[0]);
            assert.equal(work.previous(date), before[0]);
            for (const days of [1, 2, 5, 10, 30]) {
                assert.equal(work.add(date, days), after[days - 1]);
                assert.equal(work.add(date, -days), before[days - 1]);
            }
        }
    });
}

test('rejects invalid working-day input', () => {
    const work = dq.workingDays();

    for (const date of ['2027-02-29', 'jan 2027', '', 2027, undefined]) {
        const error = { error: 'date should be a date such as "2027-01-31"' };
        assert.throws(() => work.add(date as string, 1), error);
        assert.throws(() => work.next(date as string), error);
        assert.throws(() => work.previous(date as string), error);
        assert.throws(() => work.isWorkingDay(date as string), error);
    }
    for (const days of [1.5, NaN, Infinity, '3', undefined]) {
        assert.throws(() => work.add('2027-01-31', days as number), { error: 'days should be a whole number' });
    }
    assert.throws(() => work.holidays('2027-02-30'), { error: 'invalid holiday: "2027-02-30"' });

    const range = { error: 'no such working day in the years 0000 to 9999' };
    assert.throws(() => work.next('9999-12-31'), range);
    assert.throws(() => work.previous('0000-01-01'), range);
    assert.throws(() => dq.workingDays().holidays(9999).next('9998-12-31'), range);
});

test('searches quarters and half-years', () => {
    const periods = [
        ['q1', 0, 2], ['q2', 3, 5], ['q3', 6, 8], ['q4', 9, 11], ['h1', 0, 5], ['h2', 6, 11],
    ] as const;

    for (const year of [2024, 2027]) {
        for (const [name, first, last] of periods) {
            for (const day of DAYS) {
                const dates = expected(day, year, first, year, last);
                assert.deepEqual(dq.get.all(day).in(`${name} ${year}`), dates);
                assert.deepEqual(dq.get.all(day).in(`${name.toUpperCase()} ${year}`), dates);
            }
        }
    }
    assert.equal(dq.get.last('fri').in('q1 2027'), '2027-03-26');
});

test('uses quarters and half-years in ranges, exceptions and holidays', () => {
    const mondays = dq.get.all('mon');

    assert.deepEqual(mondays.from('q4 2026').to('h1 2027'), mondays.from('oct 2026').to('jun 2027'));
    assert.deepEqual(mondays.except('q1 2027').in('h1 2027'), mondays.in('q2 2027'));

    const schedule = dq.schedule({ start: '2027-03-31', every: 'month', count: 1 }).holidays('h1 2027');
    assert.deepEqual(datesOf(schedule.moveTo('next working day')), ['2027-07-01']);
});

test('returns nothing for a quarter or half-year that does not exist', () => {
    for (const period of ['q0 2027', 'q5 2027', 'h3 2027', 'q 2027', 'q1', 'q1 27', 'q11 2027']) {
        assert.deepEqual(dq.get.all('tue').in(period), []);
    }
});

const HOLIDAYS = ['2024-12-25', '2024-12-26', '2025-01-01', '2025-04-18', '2025-04-21'];
const isWorkingTime = (time: number) =>
    ![0, 6].includes(new Date(time).getUTCDay()) && !HOLIDAYS.includes(iso(time));

test('repeats on a day of the week in each month', () => {
    const on = (day: dq.MonthDay, start = '2027-01-01', every: dq.Interval = 'month') =>
        datesOf(dq.schedule({ start, every, on: day, count: 3 }));

    assert.deepEqual(on('last fri'), ['2027-01-29', '2027-02-26', '2027-03-26']);
    assert.deepEqual(on('2nd tue'), ['2027-01-12', '2027-02-09', '2027-03-09']);
    assert.deepEqual(on('Second Tuesday'), on('2nd tue'));
    assert.deepEqual(on('first weekday'), ['2027-01-01', '2027-02-01', '2027-03-01']);
    assert.deepEqual(on('last weekday'), ['2027-01-29', '2027-02-26', '2027-03-31']);
    assert.deepEqual(on('4th thu', '2027-11-01', 'year'), ['2027-11-25', '2028-11-23', '2029-11-22']);
});

test('starts on the first day of the week that is not before the start', () => {
    const on = (start: string, every: dq.Interval) =>
        datesOf(dq.schedule({ start, every, on: 'last fri', count: 2 }));

    assert.deepEqual(on('2027-01-29', 'month'), ['2027-01-29', '2027-02-26']);
    assert.deepEqual(on('2027-01-30', 'month'), ['2027-02-26', '2027-03-26']);
    // The start still sets which months are used.
    assert.deepEqual(on('2027-01-30', '3 months'), ['2027-04-30', '2027-07-30']);
});

test('moves and skips dates that repeat on a day of the week', () => {
    const payroll = dq.schedule({ start: '2026-12-01', every: 'month', on: 'last fri', count: 2 }).holidays('2026-12-25');

    assert.deepEqual(payroll.moveTo('previous working day').list(), [
        { due: '2026-12-25', date: '2026-12-24', moved: true },
        { due: '2027-01-29', date: '2027-01-29', moved: false },
    ]);
    assert.deepEqual(datesOf(payroll.skipDaysOff()), ['2027-01-29', '2027-02-26']);
});

test('uses the chosen weekend for a weekday in each month', () => {
    const local = dq.withWeekend(['fri', 'sat']);
    const on = (day: dq.MonthDay) => datesOf(local.schedule({ start: '2027-04-01', every: 'month', on: day, count: 2 }));

    assert.deepEqual(on('last weekday'), ['2027-04-29', '2027-05-31']);
    assert.deepEqual(on('first weekend'), ['2027-04-02', '2027-05-01']);
});

test('splits time into billing periods', () => {
    const list = (options: dq.BillingPeriodOptions) => dq.billingPeriods(options).list();

    assert.deepEqual(list({ start: '2027-01-15', every: 'month', count: 3 }), [
        { start: '2027-01-15', end: '2027-02-14', days: 31 },
        { start: '2027-02-15', end: '2027-03-14', days: 28 },
        { start: '2027-03-15', end: '2027-04-14', days: 31 },
    ]);
    assert.deepEqual(list({ start: '2027-01-31', every: 'month', count: 3 }), [
        { start: '2027-01-31', end: '2027-02-27', days: 28 },
        { start: '2027-02-28', end: '2027-03-30', days: 31 },
        { start: '2027-03-31', end: '2027-04-29', days: 30 },
    ]);
    assert.deepEqual(list({ start: '2027-02-28', every: 'month', day: 31, count: 2 }), [
        { start: '2027-02-28', end: '2027-03-30', days: 31 },
        { start: '2027-03-31', end: '2027-04-29', days: 30 },
    ]);
    assert.deepEqual(list({ start: '2028-01-01', every: 'year', count: 1 }), [
        { start: '2028-01-01', end: '2028-12-31', days: 366 },
    ]);
    assert.deepEqual(list({ start: '2027-01-01', every: 'day', count: 1 }), [
        { start: '2027-01-01', end: '2027-01-01', days: 1 },
    ]);
});

test('works out when invoices are due', () => {
    const net30 = dq.paymentTerms('30 days');
    assert.equal(net30.dueDate('2027-01-15'), '2027-02-14');
    assert.equal(net30.moveTo('next working day').dueDate('2027-01-15'), '2027-02-15');
    assert.equal(net30.moveTo('previous working day').dueDate('2027-01-15'), '2027-02-12');
    assert.equal(net30.holidays('2027-02-15').moveTo('next working day').dueDate('2027-01-15'), '2027-02-16');
    assert.equal(net30.holidays('2027-02-14').dueDate('2027-01-15'), '2027-02-14');

    const monthEnd = dq.paymentTerms('30 days from month end');
    assert.equal(monthEnd.dueDate('2027-01-15'), '2027-03-02');
    assert.equal(monthEnd.dueDate('2027-01-31'), '2027-03-02');
    assert.equal(dq.paymentTerms('0 days from month end').dueDate('2028-02-10'), '2028-02-29');
    assert.equal(dq.paymentTerms('1 day').dueDate('2027-12-31'), '2028-01-01');
    assert.equal(dq.paymentTerms('0 days').dueDate('2027-01-15'), '2027-01-15');
});

test('keeps moved invoice dates in the same month and uses the chosen weekend', () => {
    const terms = dq.paymentTerms('0 days from month end');

    assert.equal(terms.moveTo('next working day').dueDate('2027-01-10'), '2027-02-01');
    assert.equal(terms.moveTo('next working day', { sameMonth: true }).dueDate('2027-01-10'), '2027-01-29');

    const local = dq.withWeekend(['fri', 'sat']).paymentTerms('0 days').moveTo('next working day');
    assert.equal(local.dueDate('2027-01-01'), '2027-01-03');
    assert.equal(local.dueDate('2027-01-03'), '2027-01-03');
});

test('changes payment terms without changing the original', () => {
    const base = dq.paymentTerms('30 days');
    const moved = base.moveTo('next working day');

    assert.equal(moved.holidays('2027-02-15').holidays('2027-02-16').dueDate('2027-01-15'), '2027-02-17');
    assert.equal(moved.dueDate('2027-01-15'), '2027-02-15');
    assert.equal(base.dueDate('2027-01-15'), '2027-02-14');
});

for (const zone of ZONES) {
    test(`billing dates match the calendar in ${zone}`, () => {
        process.env.TZ = zone;
        const calendar: number[] = [];
        for (let time = Date.UTC(2024, 0, 1); time < Date.UTC(2026, 6, 1); time += DAY_MS) calendar.push(time);
        const monthOf = (time: number) => iso(time).slice(0, 7);
        const dates = calendar.map(iso);
        const months = new Map<string, number[]>();
        for (const time of calendar) months.set(monthOf(time), [...months.get(monthOf(time)) ?? [], time]);
        const positions = [['first', 0], ['2nd', 1], ['third', 2], ['4th', 3], ['last', -1]] as const;
        const terms = [0, 1, 14, 30, 60, 90].map(days => ({
            days,
            plain: dq.paymentTerms(`${days} days`),
            monthEnd: dq.paymentTerms(`${days} days from month end`).holidays(HOLIDAYS).moveTo('next working day'),
        }));

        const weekdays = DAYS.flatMap((day, number) => positions.map(([name, index]) => ({
            on: `${name} ${day}` as const,
            matches: [...months.values()]
                .map(times => iso(times.filter(time => new Date(time).getUTCDay() === number).at(index)!)),
        })));

        for (const start of calendar.slice(0, 366)) {
            for (const { on, matches } of weekdays) {
                assert.deepEqual(
                    datesOf(dq.schedule({ start: iso(start), every: 'month', on, count: 3 })),
                    matches.filter(date => date >= iso(start)).slice(0, 3),
                );
            }

            const starts = datesOf(dq.schedule({ start: iso(start), every: 'month', count: 7 }));
            const periods = dq.billingPeriods({ start: iso(start), every: 'month', count: 6 }).list();
            assert.deepEqual(periods.map(period => period.start), starts.slice(0, 6));
            periods.forEach(({ start: from, end, days }, index) => {
                const inside = dates.filter(date => date >= from && date < starts[index + 1]);
                assert.equal(end, inside.at(-1));
                assert.equal(days, inside.length);
            });

            const lastOfMonth = months.get(monthOf(start))!.at(-1)!;
            for (const { days, plain, monthEnd } of terms) {
                assert.equal(plain.dueDate(iso(start)), iso(start + days * DAY_MS));
                let due = lastOfMonth + days * DAY_MS;
                while (!isWorkingTime(due)) due += DAY_MS;
                assert.equal(monthEnd.dueDate(iso(start)), iso(due));
            }
        }
    });
}

test('rejects an invalid day of the week in a month', () => {
    const invalid = (options: object, error: string) =>
        assert.throws(() => dq.schedule({ start: '2027-01-01', every: 'month', count: 3, ...options }), { error });

    for (const on of ['fri', 'last', 'fifth fri', '5th fri', '0 fri', 'last fri mar', '', 5, null]) {
        invalid({ on }, 'on should be "first", "second", "third", "fourth" or "last" and a day, such as "last fri"');
    }
    invalid({ on: 'last fry' }, 'invalid day provided, use a name such as "tue" or "Tuesday"');
    invalid({ on: 'last fri', every: '2 weeks' }, 'on only works with months and years');
    invalid({ on: 'last fri', day: 31 }, 'use day or on, not both');
    // @ts-expect-error there is not always a fifth one
    assert.throws(() => dq.schedule({ start: '2027-01-01', every: 'month', on: '5th fri', count: 3 }));
    assert.throws(
        () => dq.schedule({ start: '9999-12-31', every: 'month', on: 'last thu', count: 1 }).list(),
        /outside the years/,
    );
});

test('rejects invalid billing periods', () => {
    const invalid = (options: object, error: string) =>
        assert.throws(() => dq.billingPeriods({ start: '2027-01-31', every: 'month', count: 3, ...options }), { error });

    invalid({ start: 'jan 2027' }, 'start should be a date such as "2027-01-31"');
    invalid({ every: 'fortnight' }, 'every should be an interval such as "month" or "2 weeks"');
    invalid({ count: 0 }, 'count should be a whole number, 1 or more');
    invalid({ day: 30 }, 'start should fall on day 30, or on the last day of a shorter month');
    invalid({ every: 'week', day: 31 }, 'day only works with months and years');
    assert.throws(
        () => dq.billingPeriods({ start: '9999-12-01', every: 'month', count: 1 }).list(),
        { error: 'billing periods go outside the years 0000 to 9999' },
    );
});

test('works out the share of a billing period that is used', () => {
    const monthly = dq.billingPeriods({ start: '2027-01-01', every: 'month', count: 3 });

    assert.deepEqual(monthly.share({ from: '2027-01-22' }), { days: 10, of: 31, share: 10 / 31 });
    assert.deepEqual(monthly.share({ to: '2027-02-07' }), { days: 7, of: 28, share: 0.25 });
    assert.deepEqual(monthly.share({ from: '2027-03-10', to: '2027-03-10' }), { days: 1, of: 31, share: 1 / 31 });
    assert.deepEqual(monthly.share({ from: '2027-01-01' }), { days: 31, of: 31, share: 1 });
    assert.deepEqual(monthly.share({ to: '2027-03-31' }), { days: 31, of: 31, share: 1 });

    const fromThe31st = dq.billingPeriods({ start: '2027-01-31', every: 'month', count: 2 });
    assert.deepEqual(fromThe31st.share({ from: '2027-02-27' }), { days: 1, of: 28, share: 1 / 28 });
    assert.deepEqual(fromThe31st.share({ to: '2027-02-28' }), { days: 1, of: 31, share: 1 / 31 });
});

for (const zone of ZONES) {
    test(`shares match the days in each period in ${zone}`, () => {
        process.env.TZ = zone;
        for (const every of ['week', 'month', '3 months', 'year'] as const) {
            const periods = dq.billingPeriods({ start: '2027-01-31', every, count: 4 });
            for (const { start, days: of } of periods.list()) {
                const dates = Array.from({ length: of }, (_, day) => iso(Date.parse(start) + day * DAY_MS));
                dates.forEach((date, index) => {
                    const left = of - index;
                    assert.deepEqual(periods.share({ from: date }), { days: left, of, share: left / of });
                    assert.deepEqual(periods.share({ to: date }), { days: index + 1, of, share: (index + 1) / of });
                    assert.equal(periods.share({ from: dates[index >> 1], to: date }).days, index - (index >> 1) + 1);
                });
            }
        }
    });
}

test('rejects a share of days outside one period', () => {
    const periods = dq.billingPeriods({ start: '2027-01-15', every: 'month', count: 2 });
    const invalid = (options: object | undefined, error: string) =>
        assert.throws(() => periods.share(options as dq.ShareOptions), { error });

    invalid({}, 'share needs a from date, a to date or both');
    invalid(undefined, 'share needs a from date, a to date or both');
    invalid({ from: 'jan 2027' }, 'date should be a date such as "2027-01-31"');
    invalid({ to: '2027-02-30' }, 'date should be a date such as "2027-01-31"');
    invalid({ from: '2027-01-20', to: '2027-01-19' }, 'Invalid date range');
    invalid({ from: '2027-01-20', to: '2027-02-15' }, 'from and to should be in the same billing period');
    invalid({ from: '2027-03-14', to: '2027-03-15' }, 'from and to should be in the same billing period');
    for (const date of ['2027-01-14', '2027-03-15']) {
        const error = `${date} is not in these billing periods, check start and count`;
        invalid({ from: date }, error);
        invalid({ to: date }, error);
    }
});

test('starts financial years in another month', () => {
    const april = dq.financialYear({ startsIn: 'april' });

    assert.equal(april.get.last('fri').in('q1 2027'), '2027-06-25');
    assert.equal(april.get.first('fri').in('q4 2027'), '2028-01-07');
    assert.deepEqual(april.get.all('fri').in('h2 2027'), dq.get.all('fri').from('oct 2027').to('mar 2028'));
    assert.deepEqual(april.get.all('fri').in(2027), dq.get.all('fri').from('apr 2027').to('mar 2028'));
    assert.deepEqual(april.get.all('fri').from('q2 2027').to(2028), dq.get.all('fri').from('jul 2027').to('mar 2029'));

    // Named months and dates stay where they are.
    assert.deepEqual(april.get.all('fri').in('jan 2027'), dq.get.all('fri').in('jan 2027'));
    assert.deepEqual(april.get.all('fri').in('2027-01-01'), ['2027-01-01']);
    assert.equal(dq.get.last('fri').in('q1 2027'), '2027-03-26');
});

test('names financial years after the year they start or end in', () => {
    const year = (options: dq.FinancialYearOptions) => {
        const { get } = dq.financialYear(options);
        return [get.first(['weekday', 'weekend']).in(2027), get.last(['weekday', 'weekend']).in(2027)];
    };
    const names = ['January', 'FEB', 'mar', 'apr', 'May', 'jun', 'july', 'aug', 'sep', 'October', 'nov', 'dec'] as const;

    names.forEach((startsIn, month) => {
        const from = (start: number) => [iso(Date.UTC(start, month, 1)), iso(Date.UTC(start + 1, month, 0))];
        assert.deepEqual(year({ startsIn }), from(2027));
        assert.deepEqual(year({ startsIn, namedAfter: 'start' }), from(2027));
        assert.deepEqual(year({ startsIn, namedAfter: 'end' }), from(month === 0 ? 2027 : 2026));
    });
});

test('uses the financial year for dates to leave out and holidays', () => {
    const april = dq.financialYear({ startsIn: 'april' });

    assert.equal(april.get.first('fri').except('q1 2027').in(2027), '2027-07-02');
    assert.equal(april.workingDays().holidays('q1 2027').next('2027-03-31'), '2027-07-01');
    assert.deepEqual(
        datesOf(april.schedule({ start: '2027-03-31', every: 'month', count: 2 }).holidays('q1 2027').skipHolidays()),
        ['2027-03-31', '2027-07-31'],
    );
    assert.equal(
        april.paymentTerms('0 days').holidays('q1 2027').moveTo('next working day').dueDate('2027-04-01'),
        '2027-07-01',
    );
});

test('combines a financial year with other weekend days', () => {
    const copies = [
        dq.withWeekend(['fri', 'sat']).financialYear({ startsIn: 'april' }),
        dq.financialYear({ startsIn: 'april' }).withWeekend(['fri', 'sat']),
    ];
    for (const local of copies) {
        assert.equal(local.get.first('weekend').in('q1 2027'), '2027-04-02');
        assert.equal(local.get.last('weekday').in('q1 2027'), '2027-06-30');
    }
});

test('matches nothing in a financial year outside the years 0000 to 9999', () => {
    const start = dq.financialYear({ startsIn: 'april' });
    const end = dq.financialYear({ startsIn: 'april', namedAfter: 'end' });

    assert.deepEqual(start.get.all('fri').in(9999), []);
    assert.deepEqual(start.get.all('fri').in('q4 9999'), []);
    assert.equal(start.get.last('fri').in('q3 9999'), '9999-12-31');
    assert.deepEqual(end.get.all('fri').in('0000'), []);
    assert.equal(end.get.last('fri').in(9999), '9999-03-26');
    assert.throws(() => start.workingDays().holidays(9999), { error: 'invalid holiday: "9999"' });

    const uk = dq.financialYear({ startsOn: '6 april' });
    assert.deepEqual(uk.get.all('fri').in('q3 9999'), []);
    assert.equal(uk.get.last('weekday').in('q2 9999'), '9999-10-05');
});

test('starts financial years on any day', () => {
    const uk = dq.financialYear({ startsOn: '6 april' });
    const limits = (finance: dq.DateQuery, period: dq.PeriodInput) =>
        [finance.get.first(['weekday', 'weekend']).in(period), finance.get.last(['weekday', 'weekend']).in(period)];

    assert.deepEqual(limits(uk, 2027), ['2027-04-06', '2028-04-05']);
    assert.deepEqual(limits(uk, 'q1 2027'), ['2027-04-06', '2027-07-05']);
    assert.deepEqual(limits(uk, 'q2 2027'), ['2027-07-06', '2027-10-05']);
    assert.deepEqual(limits(uk, 'q3 2027'), ['2027-10-06', '2028-01-05']);
    assert.deepEqual(limits(uk, 'q4 2027'), ['2028-01-06', '2028-04-05']);
    assert.deepEqual(limits(uk, 'h2 2027'), ['2027-10-06', '2028-04-05']);
    assert.deepEqual(limits(uk, 'apr 2027'), ['2027-04-01', '2027-04-30']);
    assert.equal(uk.get.last('fri').in('q1 2027'), '2027-07-02');
    assert.equal(uk.workingDays().holidays('q1 2027').next('2027-04-05'), '2027-07-06');

    assert.deepEqual(limits(dq.financialYear({ startsOn: '6 April', namedAfter: 'end' }), 2027), ['2026-04-06', '2027-04-05']);
    assert.deepEqual(limits(dq.financialYear({ startsOn: '2 jan', namedAfter: 'end' }), 2027), ['2026-01-02', '2027-01-01']);
    assert.deepEqual(limits(dq.financialYear({ startsOn: '1 jan', namedAfter: 'end' }), 2027), ['2027-01-01', '2027-12-31']);
    assert.deepEqual(limits(dq.financialYear({ startsOn: '01 july' }), 'h1 2027'), ['2027-07-01', '2027-12-31']);
});

test('covers every day once in the quarters of a financial year', () => {
    for (let time = Date.UTC(2027, 0, 1); time < Date.UTC(2028, 0, 1); time += DAY_MS) {
        const start = new Date(time);
        const startsOn = `${start.getUTCDate()} ${MONTHS[start.getUTCMonth()]}` as dq.YearStart;
        const { get } = dq.financialYear({ startsOn });
        const everyDay = get.all(['weekday', 'weekend']);
        const quarters = [1, 2, 3, 4].map(quarter => everyDay.in(`q${quarter} 2027`));
        const year = everyDay.in(2027);

        assert.equal(year[0], iso(time));
        assert.equal(year.at(-1), iso(Date.UTC(2028, start.getUTCMonth(), start.getUTCDate() - 1)));
        assert.deepEqual(quarters.flat(), year);
        assert.deepEqual([everyDay.in('h1 2027'), everyDay.in('h2 2027')].flat(), year);
        assert.ok(quarters.every(({ length }) => length >= 89 && length <= 93), startsOn);
    }
});

test('rejects an invalid financial year', () => {
    const invalid = (options: object, error: string) =>
        assert.throws(() => dq.financialYear(options as dq.FinancialYearOptions), { error });

    for (const startsIn of ['', 'q1', '4', 4, undefined, 'april 2027']) {
        invalid({ startsIn }, 'startsIn should be a month such as "april"');
    }
    for (const startsOn of ['', 'april', '31 april', '29 feb', '0 april', 'april 6', '6 april 2027', 6, null]) {
        invalid({ startsOn }, 'startsOn should be a day that every year has, such as "6 april"');
    }
    invalid({ startsIn: 'april', startsOn: '6 april' }, 'use startsIn or startsOn, not both');
    // @ts-expect-error not a day
    assert.throws(() => dq.financialYear({ startsOn: 'april' }));
    // @ts-expect-error one or the other
    assert.throws(() => dq.financialYear({ startsIn: 'april', startsOn: '6 april' }));
    for (const namedAfter of ['first', '', null]) {
        invalid({ startsIn: 'april', namedAfter }, 'namedAfter should be "start" or "end"');
    }
    // @ts-expect-error not a month
    assert.throws(() => dq.financialYear({ startsIn: 'aprl' }));
});

test('rejects invalid payment terms', () => {
    const error = { error: 'terms should be written as "30 days" or "30 days from month end"' };
    for (const terms of ['net 30', '30', '-1 days', '1.5 days', '30 days from month', 'month end', '', 30, undefined]) {
        assert.throws(() => dq.paymentTerms(terms as dq.Terms), error);
    }

    const terms = dq.paymentTerms('30 days');
    for (const date of ['2027-02-29', 'jan 2027', '', 2027, undefined]) {
        assert.throws(() => terms.dueDate(date as string), { error: 'date should be a date such as "2027-01-31"' });
    }
    assert.throws(() => terms.holidays('2027-02-30'), { error: 'invalid holiday: "2027-02-30"' });
    // @ts-expect-error not a direction
    assert.throws(() => terms.moveTo('next day'), /moveTo should be/);

    const range = { error: 'due date goes outside the years 0000 to 9999' };
    assert.throws(() => terms.dueDate('9999-12-31'), range);
    assert.throws(() => dq.paymentTerms('99999999999999999999 days').dueDate('2027-01-01'), range);
    assert.throws(() => terms.holidays(9999).moveTo('next working day').dueDate('9998-12-31'), range);
});

const installments = dq.schedule({ start: '2027-01-31', every: 'month', count: 3 }).moveTo('next working day');

/** The value of each line with this name. Folded lines are joined first. */
const values = (file: string, name: string) => file.replace(/\r\n /g, '').split('\r\n')
    .filter(line => line.startsWith(`${name}:`))
    .map(line => line.slice(name.length + 1));

test('writes each date as an all-day event', () => {
    const file = installments.toCalendar({ title: 'Installment {n} of {count}' });
    const [created] = values(file, 'DTSTAMP');
    assert.match(created, /^\d{8}T\d{6}Z$/);

    // The Rust crate has the same file in its tests.
    const expected = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//dates-query//dates-query//EN
BEGIN:VEVENT
UID:2027-01-31-1-e73989f2@dates-query
DTSTAMP:NOW
DTSTART;VALUE=DATE:20270201
SUMMARY:Installment 1 of 3
DESCRIPTION:Due 31 Jan 2027\\, moved to the next working day
TRANSP:TRANSPARENT
END:VEVENT
BEGIN:VEVENT
UID:2027-02-28-2-e73989f2@dates-query
DTSTAMP:NOW
DTSTART;VALUE=DATE:20270301
SUMMARY:Installment 2 of 3
DESCRIPTION:Due 28 Feb 2027\\, moved to the next working day
TRANSP:TRANSPARENT
END:VEVENT
BEGIN:VEVENT
UID:2027-03-31-3-e73989f2@dates-query
DTSTAMP:NOW
DTSTART;VALUE=DATE:20270331
SUMMARY:Installment 3 of 3
TRANSP:TRANSPARENT
END:VEVENT
END:VCALENDAR
`;
    assert.equal(file.replace(new RegExp(created, 'g'), 'NOW'), expected.replace(/\n/g, '\r\n'));
});

test('says which way a date moved in the calendar', () => {
    const first = dq.schedule({ start: '2027-05-01', every: 'month', count: 1 });
    const description = (schedule: dq.Schedule) => values(schedule.toCalendar({ title: 'Rent' }), 'DESCRIPTION');

    assert.deepEqual(
        description(first.moveTo('previous working day')),
        ['Due 1 May 2027\\, moved to the previous working day'],
    );
    assert.deepEqual(
        description(first.moveTo('previous working day', { sameMonth: true })),
        ['Due 1 May 2027\\, moved to the next working day'],
    );
    assert.deepEqual(description(first), []);
});

test('sets calendar reminders for nine in the morning', () => {
    const triggers = (reminder: dq.CalendarOptions['reminder']) =>
        values(installments.toCalendar({ title: 'Rent', reminder }), 'TRIGGER');

    assert.deepEqual(triggers(undefined), []);
    assert.deepEqual(triggers('0 days'), Array(3).fill('PT9H'));
    assert.deepEqual(triggers('1 day'), Array(3).fill('-PT15H'));
    assert.deepEqual(triggers('2 days'), Array(3).fill('-P1DT15H'));
    assert.deepEqual(triggers('7 days'), Array(3).fill('-P6DT15H'));
});

test('gives the events of each schedule their own ids', () => {
    const ids = (title: string, id?: string) => values(installments.toCalendar({ title, id }), 'UID');

    assert.deepEqual(ids('Rent'), ids('Rent'));
    assert.notDeepEqual(ids('Rent'), ids('Car'));
    assert.equal(ids('Prêt 🏠')[0], '2027-01-31-1-159e8d41@dates-query');
    assert.equal(ids('Rent', 'order-1042')[0], '2027-01-31-1-order-1042@dates-query');
});

test('keeps calendar text inside its line', () => {
    const file = installments.toCalendar({ title: 'Rent, flat 2; a\\b\r\nEND:VEVENT\nx\ry', id: 'a\nb' });

    assert.equal(values(file, 'SUMMARY')[0], 'Rent\\, flat 2\\; a\\\\b\\nEND:VEVENT\\nx\\ny');
    assert.equal(values(file, 'UID')[0], '2027-01-31-1-a\\nb@dates-query');
    assert.equal(file.split('\r\nEND:VEVENT\r\n').length, 4);
});

test('splits long calendar lines at 75 bytes', () => {
    for (const text of ['é', '🏠', 'a🏠é日']) {
        const title = text.repeat(60);
        const file = installments.toCalendar({ title });
        assert.ok(file.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
        assert.deepEqual(values(file, 'SUMMARY'), Array(3).fill(title));
    }
});

test('rejects invalid calendar options', () => {
    const invalid = (options: object, error: string) =>
        assert.throws(() => installments.toCalendar({ title: 'Rent', ...options }), { error });

    for (const title of [undefined, '', ' ', 5]) {
        invalid({ title }, 'title should be the text to show on each event');
    }
    for (const id of ['', ' ', 5, null]) {
        invalid({ id }, 'id should be text such as "order-1042"');
    }
    for (const reminder of ['day', '-1 days', '1.5 days', '1 hour', '', 1, null]) {
        invalid({ reminder }, 'reminder should be a number of days such as "1 day"');
    }
});

test('finds the next date in a schedule', () => {
    const next = (date: string) => installments.next(date)?.date;

    assert.equal(next('2020-01-01'), '2027-02-01');
    // The date that a payment moved to counts, not the date it was due.
    assert.equal(next('2027-01-31'), '2027-02-01');
    assert.equal(next('2027-02-01'), '2027-03-01');
    assert.equal(next('2027-03-30'), '2027-03-31');
    assert.equal(next('2027-03-31'), undefined);
    assert.deepEqual(installments.next('2027-02-10'), { due: '2027-02-28', date: '2027-03-01', moved: true });
});

test('finds the same next date as the list', () => {
    const base = dq.schedule({ start: '2027-01-30', every: 'day', count: 60 }).holidays(['2027-02-01', '2027-03-26']);
    const schedules = [
        base,
        base.moveTo('next working day'),
        base.moveTo('previous working day'),
        base.moveTo('next working day', { sameMonth: true }),
        base.moveTo('previous working day', { sameMonth: true }),
        base.skipDaysOff(),
        base.skipHolidays(),
    ];
    for (const schedule of schedules) {
        const dates = datesOf(schedule);
        for (let day = 0; day < 100; day++) {
            const after = iso(Date.UTC(2027, 0, 20 + day));
            assert.equal(schedule.next(after)?.date, dates.filter(date => date > after).sort()[0]);
        }
    }
});

test('rejects an invalid date to find the next one after', () => {
    for (const date of ['feb 2027', '2027-02-30', '', undefined]) {
        assert.throws(() => installments.next(date as string), { error: 'date should be a date such as "2027-01-31"' });
    }
    // A schedule that ends outside the calendar still has a next date before that.
    const last = dq.schedule({ start: '9999-12-30', every: 'day', count: 5 });
    assert.equal(last.next('9999-12-30')?.date, '9999-12-31');
    assert.throws(() => last.next('9999-12-31'), /outside the years/);
});
