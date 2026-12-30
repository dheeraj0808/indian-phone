import { describe, expect, test } from "vitest";
import {
    extract,
    format,
    formatAsYouType,
    isValid,
    mask,
    parse,
    redact,
    sanitize,
} from "../src/index.js";
import { classify } from "../scripts/classify.js";

describe("landlines", () => {
    test.each(["080 2345 6789", "080-41234567", "079 2345 6789", "0674 253 4567", "+91 80 2345 6789"])(
        "rejects %p",
        (input) => {
            expect(parse(input).reason).toBe("landline");
            expect(isValid(input)).toBe(false);
            expect(format(input)).toBe(null);
            expect(mask(input)).toBe(null);
            expect(extract(`Office: ${input}`)).toEqual([]);
        }
    );

    test("reports the number type", () => {
        expect(parse("9876543210").type).toBe("mobile");
        expect(parse("6786234567").type).toBe("mobile_or_landline");
        expect(isValid("6786234567")).toBe(true);
    });

    // If this fails after updating libphonenumber-js, run "npm run update-prefixes".
    test("matches libphonenumber for every 5-digit prefix", () => {
        const wrong = [];
        for (let prefix = 60000; prefix <= 99999; prefix++) {
            // Vary the last five digits so the test does not rely on one suffix.
            const suffix = String((prefix * 7919) % 100000).padStart(5, "0");
            const { type, reason } = parse(`${prefix}${suffix}`);
            if ((type ?? reason) !== classify(`${prefix}${suffix}`)) wrong.push(prefix);
        }
        expect(wrong).toEqual([]);
    }, 60000);
});

describe("strict characters", () => {
    test.each([
        "98765@43210",
        "$98,765,43,210",
        "98765\u{1F600}43210",
        "98+76543210",
        "+91+919876543210",
        "#9876543210",
        "9876543210;",
        "@@@",
    ])("rejects %p", (input) => {
        expect(parse(input).reason).toBe("invalid_characters");
    });

    test.each([
        "98765.43210",
        "(98765) 43210",
        "98765\u201343210",
        "\u00a0+91\u00a098765\u00a043210\n",
        "\u202a+91 98765 43210\u202c",
        "tel:+919876543210",
        "TEL:98765-43210",
        "+ 91 98765 43210",
    ])("accepts %p", (input) => {
        expect(parse(input).e164).toBe("+919876543210");
    });
});

describe("Indian-script digits", () => {
    test.each([
        "९८७६५४३२१०",
        "৯৮৭৬৫৪৩২১০",
        "੯੮੭੬੫੪੩੨੧੦",
        "૯૮૭૬૫૪૩૨૧૦",
        "୯୮୭୬୫୪୩୨୧୦",
        "௯௮௭௬௫௪௩௨௧௦",
        "౯౮౭౬౫౪౩౨౧౦",
        "೯೮೭೬೫೪೩೨೧೦",
        "൯൮൭൬൫൪൩൨൧൦",
        "۹۸۷۶۵۴۳۲۱۰",
        "٩٨٧٦٥٤٣٢١٠",
        "９８７６５４３２１０",
    ])("reads %p", (input) => {
        expect(parse(input).number).toBe("9876543210");
        expect(sanitize(input)).toBe("9876543210");
        expect(extract(`फोन ${input}`)).toEqual(["+919876543210"]);
    });
});

describe("extract with details", () => {
    test("returns every match with its position", () => {
        const text = "Call (+91) 98765 43210, (98765) 43210 or  ९८७६५४३२१०.";
        const matches = extract(text, { details: true });
        expect(matches.map((m) => m.raw)).toEqual(["(+91) 98765 43210", "(98765) 43210", "९८७६५४३२१०"]);
        for (const m of matches) {
            expect(text.slice(m.start, m.end)).toBe(m.raw);
            expect(m).toMatchObject({ e164: "+919876543210", number: "9876543210", type: "mobile" });
        }
        expect(extract(text)).toEqual(["+919876543210"]);
    });

    test.each(["98765  43210", "+91  98765  43210", "(987) 654-3210", "(9876) 543210", "((+91) 9876543210)"])(
        "finds %p",
        (input) => expect(extract(`x ${input} y`)).toEqual(["+919876543210"])
    );

    test("still works as a map callback", () => {
        expect(["9876543210"].map(extract)).toEqual([["+919876543210"]]);
        expect(extract("9876543210", null)).toEqual(["+919876543210"]);
    });
});

describe("redact", () => {
    test("masks every number and keeps the rest of the text", () => {
        expect(redact("Call 98765 43210 or (+91) 88765-43210, order 12345.")).toBe(
            "Call +91-98XXXXXX10 or +91-88XXXXXX10, order 12345."
        );
        expect(redact("No numbers")).toBe("No numbers");
        expect(redact("Office 080 2345 6789")).toBe("Office 080 2345 6789");
    });

    test("supports a custom replacement", () => {
        expect(redact("Call 9876543210", { replacement: "[phone $&]" })).toBe("Call [phone $&]");
        expect(redact("Call 9876543210", { replacement: "" })).toBe("Call ");
        expect(redact("Call 9876543210", { replacement: (m) => `<${m.number.slice(-4)}>` })).toBe("Call <3210>");
    });

    test("handles map callbacks and non-strings", () => {
        expect(["9876543210"].map(redact)).toEqual(["+91-98XXXXXX10"]);
        expect(redact(null)).toBe("");
    });
});

describe("formatAsYouType", () => {
    test.each([
        ["", ""],
        ["98765", "98765"],
        ["987654", "98765 4"],
        ["9876543210", "98765 43210"],
        ["98765432101", "98765 432101"],
        ["0987654", "098765 4"],
        ["+", "+"],
        ["+9", "+9"],
        ["+91", "+91"],
        ["+919", "+91 9"],
        ["+919876543210", "+91 98765 43210"],
        ["9198765432", "91987 65432"],
        ["919876543210", "91 98765 43210"],
        ["00919876543210", "0091 98765 43210"],
        ["+6581234567", "+6581234567"],
        ["९८७६५४", "98765 4"],
        ["98a765b4", "98765 4"],
        [null, ""],
    ])("%p becomes %p", (input, expected) => {
        expect(formatAsYouType(input)).toBe(expected);
    });

    test("typing one key at a time gives the same result as pasting", () => {
        for (const full of ["9876543210", "09876543210", "919876543210", "+919876543210", "00919876543210"]) {
            let value = "";
            for (const key of full) {
                value = formatAsYouType(value + key);
                expect(formatAsYouType(value)).toBe(value);
                expect(value).toBe(value.trim());
            }
            expect(value).toBe(formatAsYouType(full));
            expect(isValid(value)).toBe(true);
        }
    });
});

test("stays fast on hostile input", () => {
    const start = performance.now();
    for (const chunk of [" ", "9", "9 ", "9  ", "+", "(", "+91 ", "0 ", "(987) "]) {
        const text = `${chunk.repeat(100000)}x`;
        parse(text);
        redact(text);
        formatAsYouType(text);
    }
    expect(performance.now() - start).toBeLessThan(3000);
});
