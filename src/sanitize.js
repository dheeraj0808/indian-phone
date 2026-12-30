import { toAsciiDigits } from "./digits.js";

/**
 * Extracts only the digits from the input, as 0-9.
 * @param {string|number} input - Value potentially containing a phone number.
 * @returns {string} - Digits only, or "" for unsupported input.
 */
export function sanitize(input) {
    if (typeof input === "number") {
        return Number.isSafeInteger(input) && input >= 0 ? String(input) : "";
    }
    if (typeof input !== "string") return "";
    return toAsciiDigits(input).replace(/\D/g, "");
}
