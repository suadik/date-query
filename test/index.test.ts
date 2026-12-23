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

test('rejects an invalid day', () => {
    // @ts-expect-error the day must be a string
    assert.throws(() => dq.get.all(2), { error: 'day should be a string' });
    // @ts-expect-error full names are not accepted
    assert.throws(() => dq.get.all('tuesday'), { error: 'day should be three characters' });
    // @ts-expect-error not a day
    assert.throws(() => dq.get.all('abc'), { error: 'invalid day provided, day format should be ie "tue"' });
});

test('rejects a year that is not a string', () => {
    // @ts-expect-error the year must be a string
    assert.throws(() => dq.get.all('tue').in(2020), { error: 'arg should be a string' });
});

test('rejects a range that ends before it starts', () => {
    const query = dq.get.all('tue');
    assert.throws(() => query.from('2021').to('2019'), { error: 'Invalid date range' });
    assert.throws(() => query.from('mar 2020').to('feb 2020'), { error: 'Invalid date range' });
});

test('returns nothing for an unrecognised month or year', () => {
    assert.deepEqual(dq.get.all('tue').in('march 2020'), []);
    assert.deepEqual(dq.get.all('tue').in('hello'), []);
});

test('returns nothing when the day is left out', () => {
    // @ts-expect-error the day is required in TypeScript
    assert.deepEqual(dq.get.all().in('2020'), []);
});
