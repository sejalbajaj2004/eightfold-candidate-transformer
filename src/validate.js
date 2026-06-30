// Checks one profile for basic problems before it goes into the final output
function validateProfile(profile) {
  const errors = [];
  if (!profile.full_name && !profile.candidate_id) {
    errors.push("Missing both full_name and candidate_id — unusable record.");
  }
  if (profile.emails && !Array.isArray(profile.emails)) {
    errors.push("emails should be an array.");
  }
  return errors;
}

// Runs validation on every profile and logs any warnings found
function validateAll(profiles) {
  let allErrors = [];
  profiles.forEach((p, i) => {
    const errs = validateProfile(p);
    if (errs.length) allErrors.push({ index: i, errors: errs });
  });
  if (allErrors.length) {
    console.warn("[validation warnings]", JSON.stringify(allErrors, null, 2));
  }
  return allErrors; // pipeline continues regardless, this is just a warning step
}

module.exports = { validateAll };