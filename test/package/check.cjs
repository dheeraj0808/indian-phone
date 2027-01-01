// Checks the built package the way a CommonJS user loads it.
const assert = require("node:assert");
const phone = require("indian-phone");

assert.strictEqual(phone.format("09876543210"), "+919876543210");
assert.strictEqual(phone.isValid("080 2345 6789"), false);
assert.strictEqual(phone.isSuspicious("9999999999"), true);
assert.strictEqual(phone.parse("9812345670-9123456789").reason, "multiple_numbers");
assert.throws(() => require("indian-phone/src/index.js"), { code: "ERR_PACKAGE_PATH_NOT_EXPORTED" });
console.log("CommonJS build works");
