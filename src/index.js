// CLI entry point — wires all pipeline stages together
const fs = require("fs");
const path = require("path");
const { extractFromCSV, extractFromNotes } = require("./extract");
const { normalizeRecords } = require("./normalize");
const { mergeRecords } = require("./merge");
const { projectAll } = require("./project");
const { validateAll } = require("./validate");

// Reads command-line flags like --csv path --config path into an object
function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {};
  for (let i = 0; i < args.length; i += 2) {
    opts[args[i].replace("--", "")] = args[i + 1];
  }
  return opts;
}

function run() {
  const opts = parseArgs();
  // Use flag values if given, otherwise fall back to default file paths
  const csvPath = opts.csv || "sample-inputs/recruiter.csv";
  const notesPath = opts.notes || "sample-inputs/recruiter_notes.txt";
  const configPath = opts.config || "config/default-config.json";
  const outPath = opts.out || "output/result.json";

  console.log(`Reading sources...\n  CSV: ${csvPath}\n  Notes: ${notesPath}`);

  //1: Extract — read both sources, but don't let one failure stop the other
  let rawRecords = [];
  try {
    rawRecords = rawRecords.concat(extractFromCSV(csvPath));
  } catch (e) {
    console.warn("[warn] CSV extraction failed:", e.message);
  }
  try {
    rawRecords = rawRecords.concat(extractFromNotes(notesPath));
  } catch (e) {
    console.warn("[warn] notes extraction failed:", e.message);
  }

  // 2: Normalize — clean phone numbers and skill names
  const normalized = normalizeRecords(rawRecords);
  // 3: Merge — combine records with the same email into one profile
  const profiles = mergeRecords(normalized);
  // 4: Validate — sanity check before writing output
  validateAll(profiles);

  //  5: Project — reshape output according to the chosen config file
  const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
  const finalOutput = projectAll(profiles, config);

  // Write final JSON to disk, creating the output folder if needed
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(finalOutput, null, 2));
  console.log(`\nDone. Wrote ${finalOutput.length} candidate(s) to ${outPath}`);
}

run();