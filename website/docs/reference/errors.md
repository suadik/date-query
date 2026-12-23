---
description: "Finding nothing is not an error. A mistake in the day, the order of a range, a date to leave out, a schedule or a working-day count is."
---

# Errors

## Invalid day

```js run
dq.get.all('tues').in('2026')
```

## Range in the wrong order

```js run
dq.get.all('tue').from('2026').to('2025')
```

## Invalid date to leave out

```js run
dq.get.all('fri').except('25 dec').in('dec 2026')
```

## Invalid schedule

```js run
dq.schedule({ start: '2027-01-31', every: 'fortnight', count: 6 })
```

## Invalid holiday

```js run
dq.schedule({ start: '2027-01-31', every: 'month', count: 6 }).holidays('2027-02-30')
```

## Schedule that never lands on a working day

```js run
dq.schedule({ start: '2027-01-02', every: 'week', count: 4 }).skipDaysOff().list()
```

## Invalid date or number of working days

```js run
dq.workingDays().next('dec 2026')
```

```js run
dq.workingDays().add('2026-12-23', 1.5)
```

## Period that isn't recognised

:::warning

This matches nothing instead of throwing. If a list is empty when you don't expect it, check how the period is written.

:::

```js run
dq.get.all('tue').in('2026-03')
```
