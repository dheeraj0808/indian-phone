# indian-phone 🇮🇳

[![npm version](https://img.shields.io/npm/v/indian-phone.svg)](https://www.npmjs.com/package/indian-phone)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Validate, format, mask, redact and extract Indian mobile numbers in JavaScript.

- **Tells mobiles from landlines.** `080 2345 6789` is a Bengaluru landline, even though `8023456789` looks like a mobile number.
- **Small.** About 2.5 KB minified and gzipped, with zero dependencies.
- **Works everywhere.** ES modules, CommonJS, TypeScript, Node.js 20+ and modern browsers.

It checks the format of a number, not whether the number is active. Landlines and toll-free numbers are rejected.

Upgrading from 1.x? See the [migration guide](#migrating-from-1x).

## Installation

```bash
npm install indian-phone
```

## Quick start

```javascript
import { isValid, format, redact } from 'indian-phone';
// or: const { isValid, format, redact } = require('indian-phone');

isValid('+91 98765 43210'); // true
isValid('080 2345 6789');   // false, a landline
format('09876543210');      // "+919876543210"
redact('Call 9876543210');  // "Call +91-98XXXXXX10"
```

## Accepted input

A 10-digit number starting with 6, 7, 8 or 9, as a string or a number. Spaces, dots, hyphens and brackets are ignored. Any other character makes the number invalid.

| Input | Example |
|---|---|
| 10 digits | `9876543210`, `98765-43210` |
| With `0` | `09876543210` |
| With `91` or `+91` | `919876543210`, `+91 98765 43210` |
| With `0091` | `0091 9876543210` |
| `tel:` links | `tel:+919876543210` |
| Indian-script digits | `९८७६५४३२१०`, `৯৮৭৬৫৪৩২১০` |

## API

### `isValid(phone)`

```javascript
isValid('9876543210'); // true
isValid(9876543210);   // true
isValid('5876543210'); // false
```

### `isSuspicious(phone)`

Returns `true` when a number is valid but looks fake (for example `9999999999`, `9000000000`, `9876543210`, `6789012345` or `9898989898`), and `false` otherwise, including for invalid numbers. Use it as a warning, since some real people have these numbers; `isValid()` still returns `true` for them.

```javascript
isSuspicious('9999999999'); // true
isSuspicious('9876543210'); // true
isSuspicious('9812345670'); // false
isSuspicious('12345');      // false
```

### `format(phone, style?)`

Returns `null` if the number is invalid. Throws a `TypeError` if the style is unknown.

| Style | Output |
|---|---|
| `e164` (default) | `+919876543210` |
| `dashed` | `+91-9876543210` |
| `national` | `98765 43210` |
| `international` | `+91 98765 43210` |
| `whatsapp` | `https://wa.me/919876543210` |

```javascript
format('9876543210');             // "+919876543210"
format('9876543210', 'national'); // "98765 43210"
```

### `formatAsYouType(input)`

Formats the value of an input field while the user types. It never drops digits, so a number that is too long stays visibly too long.

```javascript
formatAsYouType('987654');      // "98765 4"
formatAsYouType('+9198765432'); // "+91 98765 432"
```

```jsx
<input type="tel" value={phone} onChange={(e) => setPhone(formatAsYouType(e.target.value))} />
```

Changing the value can move the cursor to the end when the user edits the middle of a number.

### `parse(phone)`

Tells you why a number is invalid, so you can show a helpful message.

```javascript
parse('98765 43210');
// { valid: true, number: '9876543210', e164: '+919876543210', type: 'mobile', reason: null }

parse('98765');
// { valid: false, number: null, e164: null, type: null, reason: 'too_short' }
```

| Reason | Meaning |
|---|---|
| `empty` | No digits were given |
| `invalid_type` | Not a string or a whole number |
| `invalid_characters` | Contains letters or symbols such as `@` |
| `invalid_country_code` | Has a country code other than 91 |
| `too_short` / `too_long` | Not 10 digits after the prefix |
| `invalid_start` | Does not start with 6, 7, 8 or 9 |
| `landline` | Starts with 6, 7, 8 or 9, but the prefix is used only by landlines |
| `multiple_numbers` | Contains two or more different valid mobile numbers |

`type` is `mobile` or `mobile_or_landline`. India uses some prefixes for both, so those numbers cannot be told apart by their digits. They are valid. To accept only certain mobiles, check `type === 'mobile'`, but this also rejects some real mobile numbers.

### `mask(phone)`

Hides the middle six digits. Returns `null` if the number is invalid.

```javascript
mask('9876543210'); // "+91-98XXXXXX10"
```

### `redact(text, options?)`

Masks every Indian mobile number in text, for logs, chats and support tickets.

```javascript
redact('Call 98765 43210 today');
// "Call +91-98XXXXXX10 today"

redact('Call 98765 43210 today', { replacement: '[phone]' });
// "Call [phone] today"
```

`replacement` can also be a function that receives the match described under `extract()`.

Redaction finds the same numbers as `extract()`. It does not hide landlines, foreign numbers, or numbers joined to letters such as `ORD9876543210`, so do not rely on it as your only privacy control.

### `extract(text, options?)`

Finds the unique Indian mobile numbers in text.

```javascript
extract('Call 98765 43210 or +91-8876543210');
// ['+919876543210', '+918876543210']
```

Set `details` to get every match, including repeats, with its position.

```javascript
extract('Call 98765 43210', { details: true });
// [{ e164: '+919876543210', number: '9876543210', type: 'mobile',
//    raw: '98765 43210', start: 5, end: 16 }]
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

Returns only the digits, as `0`-`9`, without validating them.

```javascript
sanitize('+91 987-654-3210'); // "919876543210"
```

## Compared with libphonenumber-js

| | `indian-phone` | `libphonenumber-js` |
|---|---|---|
| Countries | India | All |
| Number types | Mobile | Mobile, landline, toll-free and more |
| Size (minified and gzipped) | About 2.5 KB | About 30 KB, or 50 KB with full data |
| Masking and redaction | Yes | No |

Use `libphonenumber-js` if you need other countries or landlines. The prefix data here comes from the same source, and the tests compare every 5-digit prefix against it.

## Migrating from 1.x

| Change | What to do |
|---|---|
| `format(phone)` returns `+919876543210`, not `+91-9876543210` | Use `format(phone, 'dashed')` for the old output |
| The `default` style is removed | Use `e164` or `dashed` |
| Landlines such as `080 2345 6789` are invalid, with the reason `landline` | Handle the new reason if you show messages for each one |
| Symbols such as `@`, `$`, `/` and `,` make a number invalid | Use `extract()` to find numbers in text |
| `parse()` also returns `type` | Update tests that compare the whole result |
| `sanitize()` converts Indian-script digits instead of removing them | Usually nothing |
| `import phone from 'indian-phone'` no longer works | Use `import * as phone` or named imports |
| `indian-phone/src/...` cannot be imported | Import from `indian-phone` |
| Node.js 20 or later is required | Stay on 1.x for older versions |

Numbers stored by 1.x may include landlines. Run them through `validateMany()` to find them.

## License

MIT. See [LICENSE](LICENSE). The prefix data is derived from [libphonenumber](https://github.com/google/libphonenumber) (Apache-2.0). See [NOTICE](NOTICE).
