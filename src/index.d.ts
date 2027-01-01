export type PhoneInput = string | number | null | undefined;

export type FormatStyle =
    | "e164"
    | "dashed"
    | "national"
    | "international"
    | "whatsapp";

export type InvalidReason =
    | "empty"
    | "invalid_type"
    | "invalid_characters"
    | "invalid_country_code"
    | "too_short"
    | "too_long"
    | "invalid_start"
    | "landline"
    | "multiple_numbers";

/**
 * India uses some prefixes for both mobiles and landlines, so those numbers
 * cannot be told apart by their digits.
 */
export type NumberType = "mobile" | "mobile_or_landline";

export type ParseResult =
    | { valid: true; number: string; e164: string; type: NumberType; reason: null }
    | { valid: false; number: null; e164: null; type: null; reason: InvalidReason };

export interface ExtractMatch {
    e164: string;
    number: string;
    type: NumberType;
    /** The number exactly as written in the text. */
    raw: string;
    /** Position in the text, so that text.slice(start, end) === raw. */
    start: number;
    end: number;
}

export interface RedactOptions {
    /** Used instead of the masked number. */
    replacement?: string | ((match: ExtractMatch) => string);
}

export interface ValidateManyResult {
    /** Unique valid numbers as +91XXXXXXXXXX. */
    valid: string[];
    invalid: Array<{ input: PhoneInput; reason: InvalidReason }>;
    /** Repeats of a number already listed in `valid`. */
    duplicates: Array<{ input: PhoneInput; e164: string }>;
}

/** Checks whether the input is a valid Indian mobile number. */
export function isValid(phone: PhoneInput): boolean;

/** Checks whether a valid Indian mobile number looks fake. Returns false for invalid numbers. */
export function isSuspicious(phone: PhoneInput): boolean;

/** Extracts only the digits from the input, converting Indian-script digits to 0-9. */
export function sanitize(input: PhoneInput): string;

/** Formats a number (E.164 by default), or returns null if it is invalid. Throws on an unknown style. */
export function format(phone: PhoneInput, style?: FormatStyle): string | null;

/** Hides the middle six digits, or returns null if the number is invalid. */
export function mask(phone: PhoneInput): string | null;

/** Formats the value of an input field while it is being typed. */
export function formatAsYouType(input: string): string;

/** Parses a number and gives the reason if it is invalid. */
export function parse(phone: PhoneInput): ParseResult;

/** Finds unique Indian mobile numbers in text, as +91XXXXXXXXXX. */
export function extract(text: string, options?: { details?: false }): string[];
/** Finds every Indian mobile number in text, including repeats, with its position. */
export function extract(text: string, options: { details: true }): ExtractMatch[];

/** Masks every Indian mobile number in text. */
export function redact(text: string, options?: RedactOptions): string;

/** Sorts a list into valid, invalid and duplicate numbers. */
export function validateMany(phones: ReadonlyArray<PhoneInput>): ValidateManyResult;
