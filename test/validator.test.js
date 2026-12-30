import { describe, expect, test } from "vitest";
import {
    isValid,
    sanitize,
    format,
    mask,
    parse,
    extract,
    validateMany,
} from "../src/index.js";

describe("indian-phone.isValid (Validation Tests)", () => {
    test("Validate 10-digit mobile number starting with 6, 7, 8, 9", () => {
        expect(isValid("9876543210")).toBe(true);
        expect(isValid("8876543210")).toBe(true);
        expect(isValid("7876543210")).toBe(true);
        expect(isValid("6876543210")).toBe(true);
    });

    test("Fail 10-digit mobile number starting with 0, 1, 2, 3, 4, 5", () => {
        expect(isValid("0123456789")).toBe(false);
        expect(isValid("5876543210")).toBe(false);
    });

    test("Validate mobile number with +91 prefix", () => {
        expect(isValid("+91-9876543210")).toBe(true);
        expect(isValid("+91 9876543210")).toBe(true);
        expect(isValid("+919876543210")).toBe(true);
    });

    test("Validate mobile number with 91 prefix", () => {
        expect(isValid("91-9876543210")).toBe(true);
        expect(isValid("91 9876543210")).toBe(true);
        expect(isValid("919876543210")).toBe(true);
    });

    test("Validate mobile number with formatting (spaces/dashes)", () => {
        expect(isValid("9876-543-210")).toBe(true);
        expect(isValid("987 654 3210")).toBe(true);
    });

    test("Fail invalid inputs", () => {
        expect(isValid("987654321")).toBe(false); // 9 digits
        expect(isValid("98765432101")).toBe(false); // 11 digits without 91 prefix
        expect(isValid("ABCDE12345")).toBe(false); // Alphanumeric
        expect(isValid(null)).toBe(false); // Null
        expect(isValid({})).toBe(false); // Object
    });
});

describe("indian-phone.format (Formatting Tests)", () => {
    test("Format 10-digit mobile number", () => {
        expect(format("9876543210")).toBe("+919876543210");
    });

    test("Format +91 prefixed mobile number", () => {
        expect(format("+91 9876543210")).toBe("+919876543210");
    });

    test("Return null for invalid phone numbers", () => {
        expect(format("12345")).toBe(null);
        expect(format("ABCDE12345")).toBe(null);
    });
});

describe("indian-phone.sanitize (Sanitization Tests)", () => {
    test("Sanitize non-digit characters", () => {
        expect(sanitize("+91-987 654 3210")).toBe("919876543210");
        expect(sanitize("() - . ")).toBe("");
    });
});

describe("indian-phone 1.1.0 input handling", () => {
    test.each([
        "09876543210",
        "0091 9876543210",
        "+91 (0) 98765 43210",
        "(+91) 98765-43210",
        "91 09876543210",
        9876543210,
        919876543210,
    ])("accepts %p", (input) => {
        expect(parse(input)).toEqual({
            valid: true,
            number: "9876543210",
            e164: "+919876543210",
            type: "mobile",
            reason: null,
        });
    });

    test.each([
        ["", "empty"],
        [null, "empty"],
        [undefined, "empty"],
        ["---", "empty"],
        [{}, "invalid_type"],
        [NaN, "invalid_type"],
        [-9876543210, "invalid_type"],
        [98765.5, "invalid_type"],
        ["abc9876543210xyz", "invalid_characters"],
        ["+65 8123 4567", "invalid_country_code"],
        ["0065 8123 4567", "invalid_country_code"],
        ["+9", "too_short"],
        ["98765", "too_short"],
        ["98765432101", "too_long"],
        ["+91 98765432101", "too_long"],
        ["5876543210", "invalid_start"],
    ])("rejects %p as %s", (input, reason) => {
        expect(parse(input)).toEqual({ valid: false, number: null, e164: null, type: null, reason });
        expect(isValid(input)).toBe(false);
    });
});

describe("indian-phone.format styles", () => {
    test.each([
        ["dashed", "+91-9876543210"],
        ["e164", "+919876543210"],
        ["national", "98765 43210"],
        ["international", "+91 98765 43210"],
        ["whatsapp", "https://wa.me/919876543210"],
    ])("%s", (style, expected) => {
        expect(format("9876543210", style)).toBe(expected);
        expect(format("123", style)).toBe(null);
    });

    test("throws on an unknown style, even for an invalid number", () => {
        expect(() => format("9876543210", "nope")).toThrow(TypeError);
        expect(() => format("123", "toString")).toThrow(TypeError);
    });

    test("still works as a map callback", () => {
        expect(["9876543210", "123"].map(format)).toEqual(["+919876543210", null]);
    });
});

describe("indian-phone.mask", () => {
    test("masks valid numbers and returns null otherwise", () => {
        expect(mask("09876543210")).toBe("+91-98XXXXXX10");
        expect(mask("123")).toBe(null);
    });
});

describe("indian-phone.extract", () => {
    test.each([
        ["Call 98765 43210 or +91-8876543210.", ["+919876543210", "+918876543210"]],
        ["9876543210 8876543210", ["+919876543210", "+918876543210"]],
        ["9876543210,8876543210/7876543210", ["+919876543210", "+918876543210", "+917876543210"]],
        ["Ph:09876543210\n(+91) 88765-43210", ["+919876543210", "+918876543210"]],
        ["0091 9876543210 and +91 (0) 8876543210", ["+919876543210", "+918876543210"]],
        ["9876543210 and +91 98765 43210", ["+919876543210"]],
    ])("finds numbers in %p", (text, expected) => {
        expect(extract(text)).toEqual(expected);
    });

    test.each([
        "Card 6543 2109 8765 4321",
        "Order ORD9876543210",
        "ID 12349876543210",
        "Ref 1234-9876543210",
        "US +1 9876543210",
        "Singapore +65 8123 4567",
        "Ratio 1.9876543210",
        "Amount 9876543210.50",
        "",
    ])("ignores %p", (text) => {
        expect(extract(text)).toEqual([]);
    });

    test("returns an empty list for non-strings", () => {
        expect(extract(null)).toEqual([]);
    });
});

describe("indian-phone.validateMany", () => {
    test("splits valid, invalid and duplicate numbers", () => {
        expect(validateMany(["9876543210", "+91 9876543210", "123", null])).toEqual({
            valid: ["+919876543210"],
            invalid: [
                { input: "123", reason: "too_short" },
                { input: null, reason: "empty" },
            ],
            duplicates: [{ input: "+91 9876543210", e164: "+919876543210" }],
        });
    });

    test("throws if not given an array", () => {
        expect(() => validateMany("9876543210")).toThrow(TypeError);
    });
});
