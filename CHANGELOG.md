# Changelog

## 1.0.2 (unreleased)

The package is rewritten in TypeScript. Existing `dq.get.all(...)` calls work as before.

### Fixed

- Results no longer depend on the local time zone. In American time zones, dates came from the wrong month or year.
- The last day of a month or range is no longer left out.
- Ranges that start with a year and end with a month (`from('2019').to('mar 2020')`) return the right day of the week, and no longer print to the console.
- Ranges no longer end too early or too late.

### Added

- TypeScript types.

### Changed

- moment is no longer a dependency.
- Years must have four digits. Undocumented formats such as `in('2020-03')`, which returned a full year of dates, now return an empty list.
- The code is published in `dist/`, so files such as `dates-query/utils/get-year` can no longer be loaded directly.
