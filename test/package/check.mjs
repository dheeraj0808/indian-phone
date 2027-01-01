// Checks the built package the way an ES module user loads it.
import assert from "node:assert";
import { createRequire } from "node:module";
import * as phone from "indian-phone";

const cjs = createRequire(import.meta.url)("indian-phone");
assert.strictEqual(phone.redact("Call 9876543210"), "Call +91-98XXXXXX10");
assert.strictEqual(phone.isSuspicious("9898989898"), true);
assert.strictEqual(phone.parse("9812345670/9123456789").reason, "multiple_numbers");
assert.deepStrictEqual(Object.keys(phone).sort(), Object.keys(cjs).sort());
console.log("ES module build works");
