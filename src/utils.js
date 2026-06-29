// Cleans phone numbers into E.164 format (e.g. +919876543210)
// Limitation: we assume Indian numbers (+91) if no country code given.
function normalizePhone(raw) {
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, "");
  if (!digits) return null;
  if (digits.startsWith("+")) return digits;
  if (digits.length === 10) return "+91" + digits;
  if (digits.length === 12 && digits.startsWith("91")) return "+" + digits;
  return "+" + digits; // fallback, documented as a known limitation
}

// Maps common skill aliases to one canonical name
const SKILL_ALIASES = {
  js: "javascript",
  reactjs: "react",
  nodejs: "node.js",
  node: "node.js",
  py: "python",
};
function canonicalizeSkill(skill) {
  const clean = skill.trim().toLowerCase();
  return SKILL_ALIASES[clean] || clean;
}

// Pulls an email out of any block of text using regex
function extractEmail(text) {
  const match = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  return match ? match[0].toLowerCase() : null;
}

// Pulls "X years" mentions out of free text
function extractYearsExperience(text) {
  const match = text.match(/(\d+)\+?\s*years?/i);
  return match ? Number(match[1]) : null;
}

// Pulls comma-separated skills after the word "Skills:"
function extractSkillsFromText(text) {
  const match = text.match(/skills:\s*([^.\n]+)/i);
  if (!match) return [];
  return match[1].split(",").map((s) => canonicalizeSkill(s));
}

module.exports = {
  normalizePhone,
  canonicalizeSkill,
  extractEmail,
  extractYearsExperience,
  extractSkillsFromText,
};