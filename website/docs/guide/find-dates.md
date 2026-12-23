---
description: "Say whether you want every match, one of them, or a count."
---

# Find dates

## Every date

```js run
dq.get.all('mon').in('sep 2026')
```

```rust run
dq::all("mon").within("sep 2026")?
```

## First or last date

```js run
dq.get.first('mon').in('sep 2026')
```

```rust run
dq::first("mon").within("sep 2026")?
```

```js run
dq.get.last('fri').in('dec 2026')
```

```rust run
dq::last("fri").within("dec 2026")?
```

## Nth date

Counting starts from 1, so this is the second Tuesday.

```js run
dq.get.nth(2, 'tue').in('mar 2026')
```

```rust run
dq::nth(2, "tue").within("mar 2026")?
```

When there is no such date, `first`, `last` and `nth` return <Code ts="undefined" rust="None" />.

```js run
dq.get.nth(5, 'tue').in('feb 2026')
```

```rust run
dq::nth(5, "tue").within("feb 2026")?
```

## Count dates

```js run
dq.get.count('fri').in('2026')
```

```rust run
dq::count("fri").within("2026")?
```
