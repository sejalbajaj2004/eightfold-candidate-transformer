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

function validateAll(profiles) {
  let allErrors = [];
  profiles.forEach((p, i) => {
    const errs = validateProfile(p);
    if (errs.length) allErrors.push({ index: i, errors: errs });
  });
  if (allErrors.length) {
    console.warn("[validation warnings]", JSON.stringify(allErrors, null, 2));
  }
  return allErrors;
}

module.exports = { validateAll };