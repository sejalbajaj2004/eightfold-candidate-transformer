



function getByPath(obj, path) {
  // supports paths like "skills[].name" or "emails[0]"
  if (path.includes("[]")) {
    const [arrKey, subKey] = path.split("[].");
    const arr = obj[arrKey] || [];
    return arr.map((item) => item[subKey]);
  }
  const indexMatch = path.match(/^(\w+)\[(\d+)\]$/);
  if (indexMatch) {
    const [, key, idx] = indexMatch;
    return (obj[key] || [])[Number(idx)] ?? null;
  }
  return obj[path];
}

function applyOneFieldConfig(profile, fieldConfig) {
  const value = getByPath(profile, fieldConfig.from || fieldConfig.path);
  return value === undefined || value === null || value === "" ? null : value;
}

function projectProfile(profile, config) {
  const out = {};
  for (const fieldConfig of config.fields) {
    let value = applyOneFieldConfig(profile, fieldConfig);

    if (value === null) {
      if (config.on_missing === "omit") continue;
      if (config.on_missing === "error") {
        throw new Error(`Required field missing: ${fieldConfig.path}`);
      }
      // default: null
    }
    out[fieldConfig.path] = value;
  }
  if (config.include_confidence) {
    out.overall_confidence = profile.overall_confidence;
  }
  return out;
}

function projectAll(profiles, config) {
  return profiles.map((p) => projectProfile(p, config));
}

module.exports = { projectAll };