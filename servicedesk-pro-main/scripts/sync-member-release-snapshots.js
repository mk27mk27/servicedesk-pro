const fs = require("node:fs");
const path = require("node:path");

if (process.argv[2] !== "APPROVED") {
  console.error("Refusing to build the defective v2.0.0 snapshot. Pass APPROVED only after the exercise approver confirms isolation.");
  process.exit(2);
}
const refresh = process.argv.includes("--refresh-generated-snapshots");

const root = path.resolve(__dirname, "..");
const plans = [
  { version: "2.0.0", directory: "v2.0.0", config: "release-config.v2.0.0-exercise.example.json" },
  { version: "2.0.1", directory: "v2.0.1", config: "release-config.json" }
];

for (const plan of plans) {
  const appPath = path.join(root, "members", plan.directory, "app");
  const marker = path.join(appPath, ".snapshot-generated.json");
  if (fs.existsSync(appPath)) {
    if (!refresh || !fs.existsSync(marker)) {
      throw new Error(`Snapshot already exists or is not generator-owned: ${appPath}. Refusing to overwrite.`);
    }
    fs.rmSync(appPath, { recursive: true, force: true });
  }
  fs.mkdirSync(appPath, { recursive: true });
  for (const file of ["index.html"]) fs.copyFileSync(path.join(root, file), path.join(appPath, file));
  for (const folder of ["css", "js", "data"]) {
    fs.cpSync(path.join(root, folder), path.join(appPath, folder), { recursive: true });
  }
  fs.copyFileSync(path.join(root, plan.config), path.join(appPath, "release-config.json"));
  fs.writeFileSync(path.join(appPath, "VERSION"), plan.version, "utf8");
  fs.writeFileSync(marker, JSON.stringify({ generatedFrom: "repository-root", version: plan.version }, null, 2) + "\n");
  console.log(`Created source snapshot: ${appPath} (v${plan.version})`);
}

console.warn("v2.0.0 intentionally fails valid ticket priority calculation. Keep it isolated; no upload, deployment, or Git operation was performed.");
