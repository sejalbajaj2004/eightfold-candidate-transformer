// Reshapes the final merged profile according to the runtime config file

// Reads a value from a profile using path syntax like "skills[].name" or "emails[0]"
function getByPath(obj, path) {
  if (path.includes("[]")) {
    // "skills[].name" means: get the "name" field from every item in the "skills" array
    const [arrKey, subKey] = path.split("[].");
    const arr = obj[arrKey] || [];
    return arr.map((item) => item[subKey]);
  }
  // "emails[0]" means: get the first item from the "emails" array
  const indexMatch = path.match(/^(\w+)\[(\d+)\]$/);
  if (indexMatch) {
    const [, key, idx] = indexMatch;
    return (obj[key] || [])[Number(idx)] ?? null;
  }
  // plain field name, just return it directly
  return obj[path];
}

// Gets the value for one field from the config (using "from" if given, else "path")
function applyOneFieldConfig(profile, fieldConfig) {
  const value = getByPath(profile, fieldConfig.from || fieldConfig.path);
  return value === undefined || value === null || value === "" ? null : value;
}

// Builds the final output object for one candidate based on the config's field list
function projectProfile(profile, config) {
  const out = {};
  for (const fieldConfig of config.fields) {
    let value = applyOneFieldConfig(profile, fieldConfig);

    if (value === null) {
      // Decide what to do when a field is missing, based on config
      if (config.on_missing === "omit") continue; // skip this field entirely
      if (config.on_missing === "error") {
        throw new Error(`Required field missing: ${fieldConfig.path}`);
      }
      // default:null
    }
    out[fieldConfig.path] = value;
  }
  if (config.include_confidence) {
    out.overall_confidence = profile.overall_confidence;
  }
  return out;
}

// Applies projection to every candidate profile
function projectAll(profiles, config) {
  return profiles.map((p) => projectProfile(p, config));
}

module.exports = { projectAll };