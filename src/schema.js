// Reference list of all fields a canonical candidate profile can have.
// Not used for validation directly — just documentation for the team.
const CANONICAL_FIELDS = [
  "candidate_id", "full_name", "emails", "phones", "location",
  "links", "headline", "years_experience", "skills",
  "experience", "education", "provenance", "overall_confidence"
];
module.exports = { CANONICAL_FIELDS };