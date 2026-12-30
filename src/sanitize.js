/**
 * Extracts only the digits from the input.
 * @param {string|number} input - Value potentially containing a phone number.
 * @returns {string} - Digits only, or "" for unsupported input.
 */
function sanitize(input) {
    if (typeof input === "number") {
        return Number.isSafeInteger(input) && input >= 0 ? String(input) : "";
    }
    if (typeof input !== "string") return "";
    return input.replace(/\D/g, "");
}

module.exports = sanitize;
