export type PhoneInput = string | number | null | undefined;

export type FormatStyle =
    | "default"
    | "e164"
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
    | "invalid_start";

export type ParseResult =
    | { valid: true; number: string; e164: string; reason: null }
    | { valid: false; number: null; e164: null; reason: InvalidReason };

export interface ValidateManyResult {
    /** Unique valid numbers as +91XXXXXXXXXX. */
    valid: string[];
    invalid: Array<{ input: PhoneInput; reason: InvalidReason }>;
    /** Repeats of a number already listed in `valid`. */
    duplicates: Array<{ input: PhoneInput; e164: string }>;
}

/** Checks whether the input is a valid Indian mobile number. */
export function isValid(phone: PhoneInput): boolean;

/** Extracts only the digits from the input. */
export function sanitize(input: PhoneInput): string;

/** Formats a number, or returns null if it is invalid. Throws on an unknown style. */
export function format(phone: PhoneInput, style?: FormatStyle): string | null;

/** Hides the middle six digits, or returns null if the number is invalid. */
export function mask(phone: PhoneInput): string | null;

/** Parses a number and gives the reason if it is invalid. */
export function parse(phone: PhoneInput): ParseResult;

/** Finds unique Indian mobile numbers in text, as +91XXXXXXXXXX. */
export function extract(text: string): string[];

/** Sorts a list into valid, invalid and duplicate numbers. */
export function validateMany(phones: ReadonlyArray<PhoneInput>): ValidateManyResult;
