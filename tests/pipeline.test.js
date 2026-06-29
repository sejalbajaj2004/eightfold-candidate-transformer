const { mergeRecords } = require("../src/merge");
const { normalizePhone, canonicalizeSkill } = require("../src/utils");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS: ${name}`);
    passed++;
  } catch (e) {
    console.log(`  FAIL: ${name} — ${e.message}`);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || "Assertion failed");
}

// --- Merge tests ---
const fakeRecords = [
  {
    source: "csv",
    email: "a@x.com",
    fields: { full_name: "A", headline: "Engineer" },
    confidences: { full_name: 0.9, headline: 0.9 },
  },
  {
    source: "notes",
    email: "a@x.com",
    fields: { full_name: "A", years_experience: 3 },
    confidences: { full_name: 0.5, years_experience: 0.6 },
  },
];

test("merges same email into 1 candidate", () => {
  const result = mergeRecords(fakeRecords);
  assert(result.length === 1, "Expected 1 merged candidate");
});

test("keeps CSV headline (higher confidence)", () => {
  const result = mergeRecords(fakeRecords);
  assert(result[0].headline === "Engineer", "Expected Engineer from CSV");
});

test("pulls years_experience from notes (only source)", () => {
  const result = mergeRecords(fakeRecords);
  assert(result[0].years_experience === 3, "Expected 3 years from notes");
});

// --- Utils tests ---
test("normalizePhone: 10 digits gets +91", () => {
  assert(normalizePhone("9876543210") === "+919876543210");
});

test("normalizePhone: null returns null", () => {
  assert(normalizePhone(null) === null);
});

test("canonicalizeSkill: js → javascript", () => {
  assert(canonicalizeSkill("js") === "javascript");
});

test("canonicalizeSkill: unknown stays lowercase", () => {
  assert(canonicalizeSkill("Django") === "django");
});

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);