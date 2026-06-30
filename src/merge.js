// Fields that should be UNIONED across sources (combine all values, never pick just one)
const ARRAY_FIELDS = new Set(["emails", "phones", "links", "skills", "experience", "education"]);

function mergeRecords(records) {
  // 1. group all raw records by email (our match key)
  const groups = {};
  for (const rec of records) {
    if (!groups[rec.email]) groups[rec.email] = [];
    groups[rec.email].push(rec);
  }

  // 2. merge each group into one canonical profile
  const profiles = [];
  let idCounter = 1;
  for (const email in groups) {
    profiles.push(mergeOne(groups[email], idCounter++));
  }
  return profiles;
}

// Merges all records for ONE candidate (same email) into a single profile
function mergeOne(records, idCounter) {
  const fieldsOut = {};
  const provenance = []; // tracks where each field's final value came from
  const allFieldNames = new Set();
  records.forEach((r) => Object.keys(r.fields).forEach((f) => allFieldNames.add(f)));

  for (const field of allFieldNames) {
    if (ARRAY_FIELDS.has(field)) {
      // Union strategy: combine all values from all records, remove exact duplicates
      let combined = [];
      records.forEach((r) => {
        if (r.fields[field]) combined = combined.concat(r.fields[field]);
      });
      // Dedupe using JSON string as a comparison key
      const seen = new Set();
      combined = combined.filter((item) => {
        const key = JSON.stringify(item);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (combined.length) {
        fieldsOut[field] = combined;
        provenance.push({ field, sources: records.map((r) => r.source), method: "union" });
      }
    } else {
      // Scalar field: pick the value with the HIGHEST confidence score
      const candidates = records
        .filter((r) => r.fields[field] !== undefined && r.fields[field] !== null)
        .map((r) => ({ value: r.fields[field], source: r.source, confidence: r.confidences[field] ?? 0.5 }));
      if (!candidates.length) continue;
      candidates.sort((a, b) => b.confidence - a.confidence); // highest confidence first
      const winner = candidates[0];
      fieldsOut[field] = winner.value;
      provenance.push({
        field,
        source: winner.source,
        method: "highest-confidence",
        candidates: candidates.map((c) => ({ source: c.source, confidence: c.confidence })),
      });
    }
  }

  // overall_confidence = average of all confidence scores from all source records
  const allConfidences = records.flatMap((r) => Object.values(r.confidences));
  const overall_confidence = allConfidences.length
    ? Number((allConfidences.reduce((a, b) => a + b, 0) / allConfidences.length).toFixed(2))
    : 0;

  return {
    candidate_id: `cand_${idCounter}`,
    ...fieldsOut,
    provenance,
    overall_confidence,
  };
}

module.exports = { mergeRecords };