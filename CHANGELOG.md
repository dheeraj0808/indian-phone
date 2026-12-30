# Changelog

## 1.1.1

No code changes since 1.1.0.

## 1.1.0

First release as `indian-phone`. The package was previously published as `numindia`.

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

These inputs were valid in `numindia` 1.0.0 and are now rejected:

- Text containing letters, such as `"abc9876543210xyz"`. Use `extract()` to find numbers in text.
- Numbers with a foreign country code that happen to have 10 digits, such as `"+65 8123 4567"`.
