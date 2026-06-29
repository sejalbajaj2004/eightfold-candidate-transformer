const { normalizePhone, canonicalizeSkill } = require("./utils");

function normalizeRecords(records) {
  return records.map((rec) => {
    const f = { ...rec.fields };
    if (f.phones) f.phones = f.phones.map(normalizePhone).filter(Boolean);
    if (f.skills) {
      f.skills = f.skills.map((s) => ({ ...s, name: canonicalizeSkill(s.name) }));
    }
    return { ...rec, fields: f };
  });
}

module.exports = { normalizeRecords };