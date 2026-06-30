// Cleans up phone numbers and skill names across ALL extracted records
const { normalizePhone, canonicalizeSkill } = require("./utils");

function normalizeRecords(records) {
  return records.map((rec) => {
    const f = { ...rec.fields };
    // Convert every phone number to E.164 format
    if (f.phones) f.phones = f.phones.map(normalizePhone).filter(Boolean);
    // Convert every skill name to its canonical form (js → javascript, etc.)
    if (f.skills) {
      f.skills = f.skills.map((s) => ({ ...s, name: canonicalizeSkill(s.name) }));
    }
    return { ...rec, fields: f };
  });
}

module.exports = { normalizeRecords };