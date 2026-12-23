---
description: "Search one year, half-year, quarter, month or date, or a range between two of them."
---

# Choose a period

## One period

```js run
dq.get.all('tue').in('mar 2026')
```

```rust run
dq::all("tue").within("mar 2026")?
```

```js run
dq.get.count('tue').in(2026)
```

```rust run
dq::count("tue").within(2026)?
```

## A quarter or half-year

They follow the calendar, so `q1` is January to March and `h1` is January to June.

```js run
dq.get.last('fri').in('q1 2027')
```

```rust run
dq::last("fri").within("q1 2027")?
```

```js run
dq.get.count('mon').in('h1 2027')
```

```rust run
dq::count("mon").within("h1 2027")?
```

## A range

Both ends are included.

```js run
dq.get.all('tue').from('2026-03-10').to('2026-04-02')
```

```rust run
dq::all("tue").from("2026-03-10").to("2026-04-02")?
```

## Mix periods

A range runs from the start of the first period to the end of the last. This one ends on 31 December 2026.

```js run
dq.get.count('tue').from('nov 2025').to('2026')
```

```rust run
dq::count("tue").from("nov 2025").to("2026")?
```
