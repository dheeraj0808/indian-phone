# Changelog

## 2.1.0

### Added

- `isSuspicious(phone)` flags valid numbers that look fake (all 10 digits the same, last 8 or more digits the same, a straight run up or down, or one pair repeated five times).
- `parse()` returns `reason: "multiple_numbers"` when an input contains two or more different valid mobile numbers.

### Fixed

- `extract()` finds hyphen-separated numbers such as `"9812345670-9123456789"`.

## 2.0.0

See the [migration guide](README.md#migrating-from-1x) for how to upgrade.

### Breaking

- Landlines that look like mobile numbers, such as `080 2345 6789`, are rejected with the reason `landline`.
- Symbols other than spaces, dots, hyphens, brackets and a leading `+` are rejected.
- `format()` returns E.164 by default. The old output is available as the `dashed` style, and the `default` style is removed.
- `sanitize()` converts Indian-script digits instead of removing them.
- Files inside the package can no longer be imported directly, and the ES module has no default export.
- Node.js 20 or later is required.

### Added

- `redact()` masks every number in text.
- `formatAsYouType()` formats input fields.
- `parse()` returns `type`: `mobile` or `mobile_or_landline`.
- `extract()` can return every match with its position, using `{ details: true }`.
- Digits in Indian scripts and `tel:` links are accepted.
- Separate ES module and CommonJS builds, each with types.

### Fixed

- `extract()` finds numbers with double spaces and numbers such as `(98765) 43210`.

## 1.1.1

No code changes since 1.1.0.

## 1.1.0

First release as `indian-phone`.

### Added

- `parse()` returns the number and the reason it is invalid.
- `mask()` hides the middle digits.
- `extract()` finds numbers in text.
- `validateMany()` sorts a list into valid, invalid and duplicate numbers.
- `format()` styles: `e164`, `national`, `international` and `whatsapp`.
- TypeScript types.

### Fixed

- Numbers prefixed with `0` or `0091` are accepted.
- Numeric input such as `9876543210` is accepted.

### Changed

These inputs were valid in 1.0.0 and are now rejected:

- Text containing letters, such as `"abc9876543210xyz"`. Use `extract()` to find numbers in text.
- Numbers with a foreign country code that happen to have 10 digits, such as `"+65 8123 4567"`.
