# Date-Query
Date Query is a small Javascript library for querying dates. If you have ever considered range of dates to be a mini database, then **date-query** will help you query them and get you results just like SQL does.

# Installation
`npm i dates-query --save`

In Nodejs

``` 
const dq = require('dates-query') 
```

In TypeScript (types are included)

```
import dq = require('dates-query')
```

With `esModuleInterop` turned on, `import dq from 'dates-query'` also works.

**Without specifying any month**
``` 
const a = dq.get.all('tue').in('2020')

console.log(a)
[
  '2020-01-07', '2020-01-14', '2020-01-21',
  '2020-01-28', '2020-02-04', '2020-02-11',
  '2020-02-18', '2020-02-25', ...
]
```

**With month specific**
``` 
const a = dq.get.all('tue').in('mar 2020')

console.log(a)
[
  '2020-03-03',
  '2020-03-10',
  '2020-03-17',
  '2020-03-24',
  '2020-03-31'
]
```

**Year range without specifying any month**
``` 
const a = dq.get.all('tue').from('2019').to('2020')
```

**Year range, specifying beginning month**
``` 
const a = dq.get.all('tue').from('feb 2019').to('2020')
```

**Year range, specifying ending month**
``` 
const a = dq.get.all('tue').from('2019').to('mar 2020')
```

**Year range, specifying beginning and ending months**
``` 
const a = dq.get.all('tue').from('feb 2019').to('jun 2020')
```

**Range between exact dates**
```
const a = dq.get.all('tue').from('2020-03-10').to('2020-04-02')

console.log(a)
[ '2020-03-10', '2020-03-17', '2020-03-24', '2020-03-31' ]
```

Both ends are included. You can mix exact dates, months and years, such as `.from('2020-03-10').to('2021')`.

# Accepted input
| Input | Examples |
| --- | --- |
| Day | `'tue'`, `'Tue'`, `'Tuesday'` |
| Year | `'2020'`, `2020` |
| Month | `'mar 2020'`, `'Mar 2020'`, `'March 2020'` |
| Date | `'2020-03-10'` |

An invalid day, or a range that ends before it starts, throws an `Error`. A month, year or date that is not recognised returns an empty list.

# Development
`npm install` sets up the project and `npm test` builds it and runs the tests. The tests need Node 22.18 or later.
