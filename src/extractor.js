import { toAsciiDigits } from "./digits.js";
import { mask } from "./formatter.js";
import { parseSingle } from "./single.js";

// Up to two spaces, or one dot or hyphen (including Unicode variants).
const SEP = "(?:[ \\u00a0]{1,2}|[.\\-\\u2010-\\u2015])?";
const PREFIX = `(?:(?:(?:\\+|00)${SEP})?\\(?\\+?91\\)?${SEP}(?:\\(?0\\)?${SEP})?|0${SEP})?`;

// Ten digits, with the first 3, 4 or 5 optionally in brackets: (98765) 43210.
const bracketed = (size) =>
    `\\([6-9]\\d{${size - 1}}\\)${SEP}\\d(?:${SEP}\\d){${9 - size}}`;
const BODY = `(?:[6-9](?:${SEP}\\d){9}|${[3, 4, 5].map(bracketed).join("|")})`;

// The number must not be part of a longer number, a decimal or an ID.
// Hyphen-joined numbers like "9812345670-9123456789" are checked after matching.
const SOURCE = `(^|[^\\dA-Za-z_+])(${PREFIX}${BODY})(?![A-Za-z0-9_]|\\.\\d)`;

// Text just before a match that means it belongs to something else:
// a foreign country code ("+1 ") or a longer number ("1234-").
const JOINED = /(?:\+\d{1,3}[ .\-()]*|\d[.\-])$/;

/** Finds every Indian mobile number in the text, including repeats. */
function findAll(text) {
    if (typeof text !== "string") return [];

    const ascii = toAsciiDigits(text);
    const pattern = new RegExp(SOURCE, "g");
    const matches = [];
    let match;

    while ((match = pattern.exec(ascii)) !== null) {
        let start = match.index + match[1].length;
        const end = start + match[2].length;
        const joinedToPrev =
            ascii[start - 1] === "-" &&
            matches.length > 0 &&
            matches[matches.length - 1].end === start - 1;
        if (!joinedToPrev && JOINED.test(ascii.slice(Math.max(0, start - 8), start))) continue;

        const { valid, number, e164, type } = parseSingle(match[2]);
        if (!valid) continue;

        // Keep the opening bracket of "(+91) 98765 43210" with the number.
        if (match[1] === "(" && /^[^(]*\)/.test(match[2])) start -= 1;
        matches.push({ e164, number, type, raw: text.slice(start, end), start, end });
    }

    // Drop any match followed by "-<digit>" unless that digit starts the next kept match.
    let nextStart = -1;
    const kept = [];
    for (let i = matches.length - 1; i >= 0; i--) {
        const m = matches[i];
        if (ascii[m.end] === "-" && /\d/.test(ascii[m.end + 1] ?? "") && nextStart !== m.end + 1) {
            continue;
        }
        kept.push(m);
        nextStart = m.start;
    }

    return kept.reverse();
}

/**
 * Finds the Indian mobile numbers in a block of text.
 * @param {string} text - Text to search.
 * @param {{details?: boolean}} [options] - Set details to get every match with its position.
 * @returns {string[]|Array<{e164: string, number: string, type: string, raw: string, start: number, end: number}>}
 *   Unique numbers as +91XXXXXXXXXX, or every match if details is set.
 */
export function extract(text, options) {
    const matches = findAll(text);
    if (options?.details === true) return matches;
    return Array.from(new Set(matches.map((match) => match.e164)));
}

/**
 * Masks every Indian mobile number in a block of text.
 * @param {string} text - Text to redact.
 * @param {{replacement?: string|function(object): string}} [options] - Text to use instead of the masked number.
 * @returns {string} - Redacted text, or "" if the input is not a string.
 */
export function redact(text, options) {
    if (typeof text !== "string") return "";

    const replacement = options?.replacement ?? ((match) => mask(match.number));
    let result = "";
    let position = 0;
    for (const match of findAll(text)) {
        result += text.slice(position, match.start);
        result += typeof replacement === "function" ? replacement(match) : replacement;
        position = match.end;
    }
    return result + text.slice(position);
}
