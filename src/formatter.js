const parse = require("./parser");

/**
 * Formats a valid Indian mobile number.
 * @param {string|number} phone - Input phone number.
 * @param {"default"|"e164"|"national"|"international"|"whatsapp"} [style="default"]
 * @returns {string|null} - Formatted number, or null if the number is invalid.
 */
function format(phone, style) {
    // Non-string styles are ignored so that numbers.map(format) works.
    const chosen = typeof style === "string" ? style : "default";
    const { valid, number, e164 } = parse(phone);
    const spaced = valid ? `${number.slice(0, 5)} ${number.slice(5)}` : null;

    switch (chosen) {
        case "default":
            return valid ? `+91-${number}` : null;
        case "e164":
            return e164;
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
function mask(phone) {
    const { valid, number } = parse(phone);
    return valid ? `+91-${number.slice(0, 2)}XXXXXX${number.slice(-2)}` : null;
}

module.exports = { format, mask };
