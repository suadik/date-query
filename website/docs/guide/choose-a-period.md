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

They follow the calendar, so `q1` is January to March and `h1` is January to June. To start them in another month, use [a financial year](#a-financial-year).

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

## A financial year

Make a copy whose years start in another month. Here `q1` is April to June.

```js run
dq.financialYear({ startsIn: 'april' })
  .get.last('fri').in('q1 2027')
```

```rust run
dq::financial_year("april", dq::NamedAfter::Start)?
    .last("fri")
    .within("q1 2027")?
```

Years and half-years follow it too, including the ones you leave out or add as holidays. Named months such as <Code ts="'mar 2027'" rust='"mar 2027"' /> stay in their calendar year.
### Starting on any day

The UK tax year starts on 6 April, so here `q1` is 6 April to 5 July.

```js run
dq.financialYear({ startsOn: '6 april' })
  .get.last('fri').in('q1 2027')
```

```rust run
dq::financial_year("6 april", dq::NamedAfter::Start)?
    .last("fri")
    .within("q1 2027")?
```

Quarters and half-years start on the same day of a month, or on the last day of a shorter one. A year can't start on 29 February.

### Named after the year it ends in

<For lang="typescript">

By default, 2027 is the year that starts in 2027. Some countries, such as Australia, name it after the year it ends in, so 2027 starts in July 2026.

</For>

<For lang="rust">

`NamedAfter::Start` makes 2027 the year that starts in 2027. Some countries, such as Australia, name it after the year it ends in, so 2027 starts in July 2026.

</For>

```js run
dq.financialYear({ startsIn: 'july', namedAfter: 'end' })
  .get.first('mon').in(2027)
```

```rust run
dq::financial_year("july", dq::NamedAfter::End)?
    .first("mon")
    .within(2027)?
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
