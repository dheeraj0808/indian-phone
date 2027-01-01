import { parse } from "./parser.js";
import { parseSingle } from "./single.js";

const SUSPICIOUS_RUN_UP = "0123456789012345678";
const SUSPICIOUS_RUN_DOWN = "9876543210987654321";

/**
 * Checks whether the input is a valid Indian mobile number.
 * @param {string|number} phone - Input phone number.
 * @returns {boolean}
 */
export function isValid(phone) {
    return parse(phone).valid;
}

/**
 * Checks whether a valid Indian mobile number looks fake or placeholder-like.
 * Returns false for invalid numbers.
 * @param {string|number} phone - Input phone number.
 * @returns {boolean}
 */
export function isSuspicious(phone) {
    const { valid, number } = parseSingle(phone);
    if (!valid) return false;
    return (
        /(\d)\1{7}$/.test(number) ||
        /^(\d\d)\1{4}$/.test(number) ||
        SUSPICIOUS_RUN_UP.includes(number) ||
        SUSPICIOUS_RUN_DOWN.includes(number)
    );
}

/**
 * Sorts a list into valid, invalid and duplicate numbers.
 * @param {Array<string|number>} phones - Numbers to check.
 * @returns {{valid: string[], invalid: Array<{input: *, reason: string}>, duplicates: Array<{input: *, e164: string}>}}
 */
export function validateMany(phones) {
    if (!Array.isArray(phones)) {
        throw new TypeError("validateMany expects an array");
    }

    const valid = new Set();
    const invalid = [];
    const duplicates = [];

    for (const input of phones) {
        const { e164, reason } = parse(input);
        if (reason) invalid.push({ input, reason });
        else if (valid.has(e164)) duplicates.push({ input, e164 });
        else valid.add(e164);
    }

    return { valid: Array.from(valid), invalid, duplicates };
}
