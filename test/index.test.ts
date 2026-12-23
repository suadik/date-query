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
