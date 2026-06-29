//{ source: "csv" | "notes", email: "...", fields: {...}, confidences: {...} }
const fs = require("fs");
const {
  extractEmail,
  extractYearsExperience,
  extractSkillsFromText,
} = require("./utils");

// --- CSV extraction ---
function extractFromCSV(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`[warn] CSV source missing: ${filePath}, skipping.`);
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf-8").trim();
  const lines = raw.split("\n");
  const headers = lines[0].split(",").map((h) => h.trim());
  const records = [];

  for (let i = 1; i < lines.length; i++) {
    // Note: simple comma split — breaks if any field value contains a comma.
// A proper CSV parser (like the 'csv-parse' library) would handle this,
// but we keep zero dependencies intentionally.
    const cols = lines[i].split(",");
    if (cols.length !== headers.length) {
      console.warn(`[warn] malformed CSV row ${i + 1}, skipping.`);
      continue;
    }
    const row = {};
    headers.forEach((h, idx) => (row[h] = cols[idx].trim()));
    if (!row.email) continue; // can't key a candidate without an email

    records.push({
      source: "csv",
      email: row.email.toLowerCase(),
      fields: {
        full_name: row.full_name || null,
        emails: row.email ? [row.email.toLowerCase()] : [],
        phones: row.phone ? [row.phone] : [],
        headline: row.title || null,
        experience: row.current_company
          ? [{ company: row.current_company, title: row.title || null, start: null, end: null }]
          : [],
        links: row.github_url ? [{ type: "github", url: row.github_url }] : [],
      },
      // structured source = high confidence per field
      confidences: { full_name: 0.95, emails: 0.95, phones: 0.9, headline: 0.85, experience: 0.85, links: 0.9 },
    });
  }
  return records;
}

// --- Notes (.txt) extraction ---
function extractFromNotes(filePath) {
  if (!fs.existsSync(filePath)) {
    console.warn(`[warn] notes source missing: ${filePath}, skipping.`);
    return [];
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  const blocks = raw.split("---").map((b) => b.trim()).filter(Boolean);
  const records = [];

  for (const block of blocks) {
    const email = extractEmail(block);
    if (!email) {
      console.warn("[warn] notes block with no email found, skipping.");
      continue;
    }
    const nameLine = block.split("\n")[0];
    const nameGuess = nameLine.split("-")[0].trim();

    records.push({
      source: "notes",
      email,
      fields: {
        full_name: nameGuess || null,
        emails: [email],
        years_experience: extractYearsExperience(block),
        skills: extractSkillsFromText(block).map((s) => ({ name: s, confidence: 0.6, sources: ["notes"] })),
        headline: null,
      },
      // free text = lower confidence, since regex extraction is approximate
      confidences: { full_name: 0.5, emails: 0.6, years_experience: 0.6, skills: 0.6 },
    });
  }
  return records;
}

module.exports = { extractFromCSV, extractFromNotes };