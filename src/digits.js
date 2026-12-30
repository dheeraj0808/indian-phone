// Digit zero of each supported script. Digits 1-9 follow it in Unicode.
const ZEROS = [
    0x0966, // Devanagari
    0x09e6, // Bengali
    0x0a66, // Gurmukhi
    0x0ae6, // Gujarati
    0x0b66, // Odia
    0x0be6, // Tamil
    0x0c66, // Telugu
    0x0ce6, // Kannada
    0x0d66, // Malayalam
    0x0660, // Arabic
    0x06f0, // Urdu
    0xff10, // Full-width
];

const NON_ASCII_DIGIT = new RegExp(
    `[${ZEROS.map((z) => `${String.fromCharCode(z)}-${String.fromCharCode(z + 9)}`).join("")}]`,
    "g"
);

/**
 * Converts Indian-script digits to 0-9. Every character maps to exactly one
 * character, so positions in the text do not change.
 * @param {string} text
 * @returns {string}
 */
export function toAsciiDigits(text) {
    return text.replace(NON_ASCII_DIGIT, (char) => {
        const code = char.charCodeAt(0);
        return String(code - ZEROS.find((z) => code >= z && code <= z + 9));
    });
}
