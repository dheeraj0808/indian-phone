const parse = require("./parser");

// One optional space, dot or hyphen (including non-breaking and Unicode variants).
const SEP = "[ .\\-\\u00a0\\u2010-\\u2015]?";
const PREFIX = `(?:(?:\\+|00)?${SEP}\\(?(?:\\+)?91\\)?${SEP}(?:\\(?0\\)?${SEP})?|0${SEP})?`;
const BODY = `[6-9](?:${SEP}\\d){9}`;

// The number must not be part of a longer number, a decimal or an ID.
const SOURCE = `(^|[^\\dA-Za-z_+])(${PREFIX}${BODY})(?![A-Za-z0-9_]|[.\\-]\\d)`;

// Text just before a match that means it belongs to something else:
// a foreign country code ("+1 ") or a longer number ("1234-").
const JOINED = /(?:\+\d{1,3}[ .\-()]*|\d[.\-])$/;

/**
 * Finds the Indian mobile numbers in a block of text.
 * @param {string} text - Text to search.
 * @returns {string[]} - Unique numbers as +91XXXXXXXXXX, in order of appearance.
 */
function extract(text) {
    if (typeof text !== "string") return [];

    const pattern = new RegExp(SOURCE, "g");
    const found = new Set();
    let match;

    while ((match = pattern.exec(text)) !== null) {
        const start = match.index + match[1].length;
        if (JOINED.test(text.slice(Math.max(0, start - 8), start))) continue;

        const { valid, e164 } = parse(match[2]);
        if (valid) found.add(e164);
    }

    return Array.from(found);
}

module.exports = extract;
