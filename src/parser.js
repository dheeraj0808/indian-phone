import { extract } from "./extractor.js";
import { fail, parseSingle } from "./single.js";

/**
 * Parses an Indian mobile number and explains why it failed, if it did.
 * Accepts 10 digits, optionally prefixed with 0, 91, +91 or 0091.
 * @param {string|number} phone - Input phone number.
 * @returns {{valid: boolean, number: string|null, e164: string|null, type: string|null, reason: string|null}}
 */
export function parse(phone) {
    const result = parseSingle(phone);
    if ((result.reason === "invalid_characters" || result.reason === "too_long") && extract(phone).length > 1) {
        return fail("multiple_numbers");
    }
    return result;
}
