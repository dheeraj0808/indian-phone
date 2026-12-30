const sanitize = require("./sanitize");

function fail(reason) {
    return { valid: false, number: null, e164: null, reason };
}

/**
 * Parses an Indian mobile number and explains why it failed, if it did.
 * Accepts 10 digits, optionally prefixed with 0, 91, +91 or 0091.
 * @param {string|number} phone - Input phone number.
 * @returns {{valid: boolean, number: string|null, e164: string|null, reason: string|null}}
 */
function parse(phone) {
    if (phone === null || phone === undefined) return fail("empty");
    if (typeof phone === "number") {
        if (!Number.isSafeInteger(phone) || phone < 0) return fail("invalid_type");
    } else if (typeof phone !== "string") {
        return fail("invalid_type");
    }

    const text = String(phone);
    if (/\p{L}/u.test(text)) return fail("invalid_characters");

    let digits = sanitize(phone);
    if (!digits) return fail("empty");

    const hasPlus = /^\D*\+/.test(text);
    if (hasPlus || digits.startsWith("00")) {
        // Explicitly international, so the country code must be 91.
        if (!hasPlus) digits = digits.slice(2);
        if (!digits.startsWith("91")) {
            // "+9" is an unfinished +91, not a foreign number.
            return fail("91".startsWith(digits) ? "too_short" : "invalid_country_code");
        }
        digits = digits.slice(2);
    } else if (digits.startsWith("91") && digits.length >= 12) {
        digits = digits.slice(2);
    }

    // Trunk prefix, as in 09876543210 or +91 (0) 9876543210.
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);

    if (digits.length < 10) return fail("too_short");
    if (digits.length > 10) return fail("too_long");
    if (!/^[6-9]/.test(digits)) return fail("invalid_start");

    return { valid: true, number: digits, e164: `+91${digits}`, reason: null };
}

module.exports = parse;
