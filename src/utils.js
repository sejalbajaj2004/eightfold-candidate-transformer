// Cleans phone numbers into E.164 format (e.g. +919876543210)
// Limitation: we assume Indian numbers (+91) if no country code is given.
function normalizePhone(raw) {
  if (!raw) return null;
  const digits = raw.replace(/[^\d+]/g, ""); // strip everything except digits and +
  if (!digits) return null;
  if (digits.startsWith("+")) return digits; // already has a country code
  if (digits.length === 10) return "+91" + digits; // plain 10-digit Indian number
  if (digits.length === 12 && digits.startsWith("91")) return "+" + digits; // has 91 but no +
  return "+" + digits; // fallback for anything else, documented as a known limitation
}

// Maps common skill spelling variations to one standard name
const SKILL_ALIASES = {
  js: "javascript",
  reactjs: "react",
  nodejs: "node.js",
  node: "node.js",
  py: "python",
};
function canonicalizeSkill(skill) {
  const clean = skill.trim().toLowerCase();
  return SKILL_ALIASES[clean] || clean; // use alias if found, else keep as-is
}

// Pulls an email out of any block of text using regex
function extractEmail(text) {
  const match = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  return match ? match[0].toLowerCase() : null;
}

// Pulls "X years" mentions out of free text (e.g. "3 years of experience" → 3)
function extractYearsExperience(text) {
  const match = text.match(/(\d+)\+?\s*years?/i);
  return match ? Number(match[1]) : null;
}

// Pulls comma-separated skills after the word "Skills:" in free text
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