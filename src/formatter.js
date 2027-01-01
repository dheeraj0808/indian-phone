import { toAsciiDigits } from "./digits.js";
import { parseSingle } from "./single.js";

/**
 * Formats a valid Indian mobile number.
 * @param {string|number} phone - Input phone number.
 * @param {"e164"|"dashed"|"national"|"international"|"whatsapp"} [style="e164"]
 * @returns {string|null} - Formatted number, or null if the number is invalid.
 */
export function format(phone, style) {
    // Non-string styles are ignored so that numbers.map(format) works.
    const chosen = typeof style === "string" ? style : "e164";
    const { valid, number, e164 } = parseSingle(phone);
    const spaced = valid ? group(number) : null;

    switch (chosen) {
        case "e164":
            return e164;
        case "dashed":
            return valid ? `+91-${number}` : null;
        case "national":
            return spaced;
        case "international":
            return valid ? `+91 ${spaced}` : null;
        case "whatsapp":
            return valid ? `https://wa.me/91${number}` : null;
        default:
            throw new TypeError(`Unknown format style: ${chosen}`);
    }
}

/**
 * Hides the middle six digits, for OTP screens and logs.
 * @param {string|number} phone - Input phone number.
 * @returns {string|null} - Masked number, or null if the number is invalid.
 */
export function mask(phone) {
    const { valid, number } = parseSingle(phone);
    return valid ? `+91-${number.slice(0, 2)}XXXXXX${number.slice(-2)}` : null;
}

/**
 * Formats a number while it is being typed. Never drops digits, so a number
 * that is too long stays visibly too long.
 * @param {string} input - Current value of the input field.
 * @returns {string} - Value to show in the field.
 */
export function formatAsYouType(input) {
    if (typeof input !== "string") return "";

    const text = toAsciiDigits(input);
    const digits = text.replace(/\D/g, "");

    if (/^\D*\+/.test(text)) {
        if (!digits.startsWith("91")) return `+${digits}`;
        return join("+91", digits.slice(2));
    }
    if (digits.startsWith("0091")) return join("0091", digits.slice(4));
    if (digits.startsWith("00")) return digits;
    // Up to 10 digits, a leading 91 can still be the start of the number itself.
    if (digits.startsWith("91") && digits.length > 10) return join("91", digits.slice(2));
    return group(digits);
}

function join(prefix, rest) {
    return rest ? `${prefix} ${group(rest)}` : prefix;
}

/** Splits 9876543210 into "98765 43210", keeping a leading 0 with the first half. */
function group(digits) {
    const split = digits.startsWith("0") ? 6 : 5;
    return digits.length > split ? `${digits.slice(0, split)} ${digits.slice(split)}` : digits;
}
