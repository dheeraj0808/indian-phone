const parse = require("./parser");

/**
 * Checks whether the input is a valid Indian mobile number.
 * @param {string|number} phone - Input phone number.
 * @returns {boolean}
 */
function isValid(phone) {
    return parse(phone).valid;
}

/**
 * Sorts a list into valid, invalid and duplicate numbers.
 * @param {Array<string|number>} phones - Numbers to check.
 * @returns {{valid: string[], invalid: Array<{input: *, reason: string}>, duplicates: Array<{input: *, e164: string}>}}
 */
function validateMany(phones) {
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

module.exports = { isValid, validateMany };
