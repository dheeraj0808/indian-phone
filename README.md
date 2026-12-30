# indian-phone 🇮🇳

[![npm version](https://img.shields.io/npm/v/indian-phone.svg)](https://www.npmjs.com/package/indian-phone)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Validate, format, mask and extract Indian mobile phone numbers in JavaScript. Zero dependencies, with TypeScript types.

Supports mobile numbers only, not landlines. It checks the format of a number, not whether the number is active.

> Previously published as `numindia`. See [Moving from numindia](#moving-from-numindia).

## Installation

```bash
npm install indian-phone
```

## Quick start

```javascript
const { isValid, format, mask } = require('indian-phone');
// or: import { isValid, format, mask } from 'indian-phone';

isValid('+91 98765 43210'); // true
format('09876543210');      // "+91-9876543210"
mask('9876543210');         // "+91-98XXXXXX10"
```

## Accepted input

A 10-digit number starting with 6, 7, 8 or 9, as a string or a number. Spaces, dashes and brackets are ignored.

| Input | Example |
|---|---|
| 10 digits | `9876543210`, `98765-43210` |
| With `0` | `09876543210` |
| With `91` or `+91` | `919876543210`, `+91 98765 43210` |
| With `0091` | `0091 9876543210` |

## API

### `isValid(phone)`

```javascript
isValid('9876543210'); // true
isValid(9876543210);   // true
isValid('5876543210'); // false
```

### `format(phone, style?)`

Returns `null` if the number is invalid. Throws a `TypeError` if the style is unknown.

| Style | Output |
|---|---|
| `default` | `+91-9876543210` |
| `e164` | `+919876543210` |
| `national` | `98765 43210` |
| `international` | `+91 98765 43210` |
| `whatsapp` | `https://wa.me/919876543210` |

```javascript
format('9876543210', 'e164'); // "+919876543210"
```

### `parse(phone)`

Tells you why a number is invalid, so you can show a helpful message.

```javascript
parse('98765 43210');
// { valid: true, number: '9876543210', e164: '+919876543210', reason: null }

parse('98765');
// { valid: false, number: null, e164: null, reason: 'too_short' }
```

| Reason | Meaning |
|---|---|
| `empty` | No digits were given |
| `invalid_type` | Not a string or a whole number |
| `invalid_characters` | Contains letters |
| `invalid_country_code` | Has a country code other than 91 |
| `too_short` / `too_long` | Not 10 digits after the prefix |
| `invalid_start` | Does not start with 6, 7, 8 or 9 |

### `mask(phone)`

Hides the middle six digits. Returns `null` if the number is invalid.

```javascript
mask('9876543210'); // "+91-98XXXXXX10"
```

### `extract(text)`

Finds the unique Indian mobile numbers in text.

```javascript
extract('Call 98765 43210 or +91-8876543210');
// ['+919876543210', '+918876543210']
```

### `validateMany(phones)`

Sorts a list into valid, invalid and duplicate numbers.

```javascript
validateMany(['9876543210', '+91 9876543210', '123']);
// {
//   valid: ['+919876543210'],
//   invalid: [{ input: '123', reason: 'too_short' }],
//   duplicates: [{ input: '+91 9876543210', e164: '+919876543210' }]
// }
```

### `sanitize(input)`

Returns only the digits, without validating them.

```javascript
sanitize('+91 987-654-3210'); // "919876543210"
```

## Moving from numindia

```bash
npm uninstall numindia
npm install indian-phone
```

Then change `require('numindia')` to `require('indian-phone')`. The existing functions keep their names, but validation is stricter in two cases. See the [changelog](CHANGELOG.md).

## License

MIT. See [LICENSE](LICENSE).
