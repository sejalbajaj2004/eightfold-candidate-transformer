# Eightfold Candidate Transformer

A command-line pipeline that reads candidate data from multiple sources 
(CSV + recruiter notes), cleans and normalizes it, merges duplicates into 
one canonical profile per candidate, and outputs JSON.

## How to Run

No installation needed. Just Node.js (v16+).

```bash
# Clone the repo
git clone https://github.com/sejalbajaj2004/eightfold-candidate-transformer
cd eightfold-candidate-transformer

# Run with default config (all fields)
node src/index.js --config config/default-config.json --out output/profile-default.json

# Run with custom config (subset of fields, reshaped)
node src/index.js --config config/custom-config.json --out output/profile-custom.json

# Run tests
node tests/pipeline.test.js
```

## Pipeline Steps

1. **Extract** — reads CSV and .txt notes, converts each into a common intermediate shape
2. **Normalize** — cleans phones to E.164 format, canonicalizes skill names (js → javascript)
3. **Merge** — groups records by email (match key), resolves conflicts by highest confidence
4. **Validate** — basic sanity check before writing output
5. **Project** — reshapes final output according to the config file

## Merge / Conflict Resolution

- Match key: **email address**
- Scalar fields (name, headline): pick value with **highest confidence score**
- Array fields (emails, phones, skills, links, experience): **union** all values, deduplicate
- Structured sources (CSV) get higher confidence than unstructured (notes)

## Config File Options

```json
{
  "fields": [
    { "path": "full_name" },
    { "path": "primary_email", "from": "emails[0]" },
    { "path": "skill_names", "from": "skills[].name" },
    { "path": "years_experience" }
  ],
  "include_confidence": true,
  "on_missing": "omit"
}
```

- `path` — output field name
- `from` — source path in canonical profile (supports `[0]` for index and `[].field` for arrays)
- `on_missing` — `"null"` keeps the field as null, `"omit"` removes it, `"error"` throws

## Sample Inputs

- `sample-inputs/recruiter.csv` — structured CSV with 3 rows (Sejal appears twice to test deduplication)
- `sample-inputs/recruiter_notes.txt` — free-text notes with 2 candidates (Sejal and Rohan)

## Known Limitations

- Phone normalization assumes Indian numbers (+91) if no country code is given
- Name extraction from notes takes the first line before `-`, which can be inaccurate
- No fuzzy name matching — email is the only merge key
- Skills extracted by regex from free text only when prefixed with `Skills:` — accuracy ~60%
- Simple comma split for CSV parsing — breaks if a field value contains a comma

## Assumptions

- Email is always present and is the unique identifier per candidate
- CSV is comma-separated with a header row
- Notes blocks are separated by `---`
- Unstructured sources (notes) always get lower confidence than structured sources (CSV)