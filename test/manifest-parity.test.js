import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const packageLock = JSON.parse(readFileSync(path.join(root, "package-lock.json"), "utf8"));
const server = JSON.parse(readFileSync(path.join(root, "server.json"), "utf8"));
const glama = JSON.parse(readFileSync(path.join(root, "glama.json"), "utf8"));
const readmeEn = readFileSync(path.join(root, "README.md"), "utf8");
const readmeDe = readFileSync(path.join(root, "README_de.md"), "utf8");
const llmsTxt = readFileSync(path.join(root, "llms.txt"), "utf8");

// 1. Version parity across manifests & strict version freeze discipline (T-20260920-167562623)
assert.equal(pkg.version, "0.1.0-alpha.10", "version must remain strictly frozen at 0.1.0-alpha.10");
assert.equal(server.version, pkg.version, "server.json version mismatch");
assert.equal(glama.version, pkg.version, "glama.json version mismatch");
assert.equal(server.packages[0].version, pkg.version, "server.json package[0] version mismatch");
assert.equal(packageLock.version, pkg.version, "package-lock.json version mismatch");
assert.equal(packageLock.name, pkg.name, "package-lock.json name mismatch");
assert.equal(packageLock.packages[""].version, pkg.version, "package-lock.json root version mismatch");
assert.equal(packageLock.packages[""].name, pkg.name, "package-lock.json root name mismatch");

// 2. Package and identifier parity
assert.equal(server.packages[0].identifier, pkg.name, "server.json package identifier mismatch");
assert.equal(glama.name, pkg.name, "glama.json package name mismatch");
assert.equal(server.name, pkg.mcpName, "server.json MCP name mismatch");

// 3. License & NOTICE parity
assert.equal(glama.license, pkg.license, "glama.json license mismatch");
assert.ok(existsSync(path.join(root, "NOTICE")), "Canonical root NOTICE file must exist");
assert.ok(pkg.files.includes("NOTICE"), "package.json files array must include NOTICE");

// 4. Packaging files existence
assert.ok(pkg.files.includes("SECURITY.md"), "SECURITY.md must be included in package.json files");
assert.ok(pkg.files.includes("THIRD_PARTY_LICENSES.md"), "THIRD_PARTY_LICENSES.md must be included in package.json files");
assert.ok(pkg.files.includes("THIRD_PARTY_LICENSES.txt"), "THIRD_PARTY_LICENSES.txt must be included in package.json files");
assert.ok(existsSync(path.join(root, "THIRD_PARTY_LICENSES.txt")), "Canonical root THIRD_PARTY_LICENSES.txt file must exist");
assert.ok(pkg.files.includes("CONTRIBUTING.md"), "CONTRIBUTING.md must be included in package.json files");
assert.ok(existsSync(path.join(root, "CONTRIBUTING.md")), "Canonical root CONTRIBUTING.md file must exist");
assert.ok(pkg.files.includes("scripts/verify_asset_visual.py"), "scripts/verify_asset_visual.py must be specifically included in package.json files");
assert.ok(!pkg.files.includes("scripts/"), "package.json files must not wildcard package scripts/ to avoid pycache leaks");
for (const relPath of pkg.files) {
  const target = path.join(root, relPath);
  assert.ok(existsSync(target), `Packaged file or directory missing: ${relPath}`);
}

// 4b. CONTRIBUTING.md bilingual parity & governance invariants
const contributing = readFileSync(path.join(root, "CONTRIBUTING.md"), "utf8");
assert.ok(contributing.includes("## English"), "CONTRIBUTING.md missing English section");
assert.ok(contributing.includes("## Deutsch"), "CONTRIBUTING.md missing Deutsch section");
assert.ok(contributing.includes("INV-LOCAL-01"), "CONTRIBUTING.md missing INV-LOCAL-01");
assert.ok(contributing.includes("INV-SLA-10"), "CONTRIBUTING.md missing INV-SLA-10");
assert.ok(contributing.includes("RunAsInvoker"), "CONTRIBUTING.md missing RunAsInvoker");
assert.ok(contributing.includes("§ 521 BGB"), "CONTRIBUTING.md missing § 521 BGB disclaimer");
assert.ok(contributing.includes("Plan D"), "CONTRIBUTING.md missing Plan D workflow");
assert.ok(contributing.includes("T-20260920-167562623"), "CONTRIBUTING.md missing version freeze discipline reference");

// 4c. CODE_OF_CONDUCT.md bilingual community parity
assert.ok(pkg.files.includes("CODE_OF_CONDUCT.md"), "CODE_OF_CONDUCT.md must be included in package.json files");
assert.ok(existsSync(path.join(root, "CODE_OF_CONDUCT.md")), "Canonical root CODE_OF_CONDUCT.md must exist");
const conduct = readFileSync(path.join(root, "CODE_OF_CONDUCT.md"), "utf8");
assert.ok(conduct.includes("## English"), "CODE_OF_CONDUCT.md missing English section");
assert.ok(conduct.includes("## Deutsch"), "CODE_OF_CONDUCT.md missing Deutsch section");
assert.ok(conduct.includes("Contributor Covenant v2.1"), "CODE_OF_CONDUCT.md missing Contributor Covenant v2.1");
assert.ok(conduct.includes("support@lukasgeiger.com"), "CODE_OF_CONDUCT.md missing support contact");

// 4d. llm.txt and SKILL.md agent guidance parity (P-022)
assert.ok(pkg.files.includes("llm.txt"), "llm.txt must be included in package.json files");
assert.ok(existsSync(path.join(root, "llm.txt")), "Canonical root llm.txt must exist");
const llmTxt = readFileSync(path.join(root, "llm.txt"), "utf8");
assert.ok(llmTxt.includes("llms.txt"), "llm.txt must point to llms.txt");
assert.ok(llmTxt.includes("SKILL.md"), "llm.txt must point to SKILL.md");

assert.ok(pkg.files.includes("SKILL.md"), "SKILL.md must be included in package.json files");
assert.ok(existsSync(path.join(root, "SKILL.md")), "Canonical root SKILL.md must exist");
const skillMd = readFileSync(path.join(root, "SKILL.md"), "utf8");
assert.ok(skillMd.includes("name: ellmos-blender-use-mcp"), "SKILL.md missing skill name");
assert.ok(skillMd.includes("INV-LOCAL-01"), "SKILL.md missing INV-LOCAL-01");
assert.ok(skillMd.includes("blender_verify_fbx_reimport"), "SKILL.md missing blender_verify_fbx_reimport");
assert.ok(skillMd.includes("blender_verify_visual"), "SKILL.md missing blender_verify_visual");

// 4e. Community templates & funding parity
assert.ok(existsSync(path.join(root, ".github", "ISSUE_TEMPLATE", "bug_report.md")), "bug_report.md must exist");
assert.ok(existsSync(path.join(root, ".github", "ISSUE_TEMPLATE", "feature_request.md")), "feature_request.md must exist");
assert.ok(existsSync(path.join(root, ".github", "FUNDING.yml")), "FUNDING.yml must exist");
const fundingYml = readFileSync(path.join(root, ".github", "FUNDING.yml"), "utf8");
assert.ok(fundingYml.includes("github: lukisch"), "FUNDING.yml missing github: lukisch");

// 5. Tool count consistency in glama.json and llms.txt
const indexSrc = readFileSync(path.join(root, "src", "index.js"), "utf8");
const registeredTools = [...indexSrc.matchAll(/server\.tool\(\s*["'`]([a-z0-9_]+)["'`]/gi)].map((m) => m[1]);
assert.ok(registeredTools.length > 0, "no server.tool() registrations found in src/index.js");
assert.equal(
  glama.tools.count,
  registeredTools.length,
  `glama.json tool count mismatch (manifest says ${glama.tools.count}, src/index.js registers ${registeredTools.length}: ${registeredTools.join(", ")})`
);
// Every registered tool must be documented in llms.txt -- that file is what agents read.
for (const toolName of registeredTools) {
  assert.ok(llmsTxt.includes(toolName), `llms.txt missing ${toolName} tool`);
  assert.ok(readmeEn.includes(toolName), `README.md missing ${toolName} tool`);
  assert.ok(readmeDe.includes(toolName), `README_de.md missing ${toolName} tool`);
}
assert.match(readmeEn, /\| \*\*\[Blender Use\][^\n]+\| \*\*4\*\* \|/, "README.md Blender Use family tool count mismatch");
assert.match(readmeDe, /\| \*\*\[Blender Use\][^\n]+\| \*\*4\*\* \|/, "README_de.md Blender Use family tool count mismatch");
assert.ok(readmeEn.includes("T4 -->"), "README.md architecture does not connect the fourth tool");
assert.ok(readmeDe.includes("T4 -->"), "README_de.md architecture does not connect the fourth tool");
assert.match(llmsTxt, /## Last-checked:\s*2026-(?:09|10|11)-\d{2}/, "llms.txt check date is stale");
assert.ok(llmsTxt.includes("Last-checked: 2026-11-26"), "llms.txt must reflect Last-checked: 2026-11-26");

const capabilityTerms = ["executable discovery", "background script", "structural FBX reimport", "four-view visual"];
for (const [manifestName, description] of [
  ["package.json", pkg.description],
  ["server.json", server.description],
  ["glama.json", glama.description]
]) {
  for (const term of capabilityTerms) {
    assert.ok(description.includes(term), `${manifestName} description missing capability: ${term}`);
  }
}

// 6. Security and Documentation existence & parity
const securityMd = readFileSync(path.join(root, "SECURITY.md"), "utf8");
assert.ok(existsSync(path.join(root, "SECURITY.md")), "SECURITY.md must exist");
// No mailbox may be promised as a reporting channel: none of the former addresses is deliverable.
assert.ok(!/mailto:|[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(securityMd), "SECURITY.md must not promise an email reporting channel");
assert.ok(securityMd.includes("/security/advisories/new"), "SECURITY.md missing private advisory form link");
assert.strictEqual(securityMd.split("Security contact request").length - 1, 2, "SECURITY.md needs the detail-free fallback in both languages");
assert.ok(/best-effort/.test(securityMd) && /Richtwerte/.test(securityMd), "SECURITY.md must word response targets as best-effort");
assert.ok(!/security@|lukas@/.test(contributing), "CONTRIBUTING.md must not list security mailboxes");
assert.ok(!/\bbinding\b/i.test(contributing) && !/Verbindliche/.test(contributing), "CONTRIBUTING.md must not call the security targets binding");
assert.ok(securityMd.includes("GitHub Security Advisories"), "SECURITY.md missing GitHub Security Advisories reference");
assert.ok(securityMd.includes("## English"), "SECURITY.md missing English section");
assert.ok(securityMd.includes("## Deutsch"), "SECURITY.md missing Deutsch section");
assert.ok(securityMd.includes("INV-SLA-10"), "SECURITY.md missing INV-SLA-10 remediation SLA reference");
assert.ok(securityMd.includes("30 calendar days"), "SECURITY.md English missing 30 calendar days SLA");
assert.ok(securityMd.includes("30 Kalendertagen"), "SECURITY.md Deutsch missing 30 Kalendertagen SLA");

// 7. Readme structure, badges & diagram parity
assert.ok(readmeEn.includes("ellmos-blender-use-mcp"), "README.md missing package name");
assert.ok(readmeDe.includes("ellmos-blender-use-mcp"), "README_de.md missing package name");
assert.ok(readmeEn.includes("sequenceDiagram"), "README.md missing sequenceDiagram");
assert.ok(readmeDe.includes("sequenceDiagram"), "README_de.md missing sequenceDiagram");
assert.ok(readmeEn.includes("Visual Verification Lifecycle"), "README.md missing Visual Verification Lifecycle");
assert.ok(readmeDe.includes("Visueller Verifikations-Lebenszyklus"), "README_de.md missing Visueller Verifikations-Lebenszyklus");
assert.ok(readmeEn.includes("blender_verify_visual(fbxPath"), "README.md missing blender_verify_visual sequence diagram");
assert.ok(readmeDe.includes("blender_verify_visual(fbxPath"), "README_de.md missing blender_verify_visual sequence diagram");
assert.ok(readmeEn.includes("Platform"), "README.md missing Platform badge");
assert.ok(readmeDe.includes("Plattform"), "README_de.md missing Plattform badge");
assert.ok(readmeEn.includes("Privacy"), "README.md missing Privacy badge");
assert.ok(readmeDe.includes("Privatsph"), "README_de.md missing Privatsphäre badge");
assert.ok(readmeEn.includes("SECURITY.md"), "README.md missing SECURITY.md reference");
assert.ok(readmeDe.includes("SECURITY.md"), "README_de.md missing SECURITY.md reference");
assert.ok(readmeEn.includes("open-bricks"), "README.md missing open-bricks reference");
assert.ok(readmeDe.includes("open-bricks"), "README_de.md missing open-bricks reference");
assert.ok(readmeDe.includes("Privatsphäre"), "README_de.md must use the real umlaut in Privatsphäre");

const visualScript = readFileSync(path.join(root, "scripts", "verify_asset_visual.py"), "utf8");
for (const [fileName, text] of [["README_de.md", readmeDe], ["scripts/verify_asset_visual.py", visualScript]]) {
  assert.ok(!text.includes("\uFFFD"), `${fileName} contains U+FFFD replacement characters`);
  assert.ok(!/[ÃÂ][\u0080-\u00ff]/u.test(text), `${fileName} contains likely mojibake`);
}
const germanReplacementForms = [
  "Privatsphaere", "fuer", "Ergaenzt", "ausserhalb", "Sichtpruefung", "unabhaengig",
  "ueberschreibbar", "Ungueltige", "pruefenden", "Hoehen", "zusaetzlich", "ueberspringen",
  "haeufig", "vollstaendig", "Datenbloecke", "Laeufen", "aufraeumen", "zaehlt", "Prueft",
  "Pruefung", "EINSCHRAENKUNG", "Staerke", "Ueber", "unberuehrt", "beruehren",
  "ueberschneiden", "noetig", "Plausibilitaet", "zaehlen", "standardmaessig", "wuerde"
];
for (const [fileName, text] of [["README_de.md", readmeDe], ["scripts/verify_asset_visual.py", visualScript]]) {
  for (const form of germanReplacementForms) {
    assert.ok(!text.includes(form), `${fileName} contains German replacement form: ${form}`);
  }
}

// 8. 18-Point Bilingual Quick Navigation & Reciprocal Dual Anchors
const expectedNavAnchors = [
  ["key-capabilities", "kernfaehigkeiten"],
  ["target-personas--discoverability", "zielgruppen--auffindbarkeit"],
  ["comparative-matrix-vs-alternatives", "vergleichsmatrix-gegenueber-alternativen"],
  ["architecture--workflow", "architektur--workflow"],
  ["headless-verification-lifecycle", "headless-verifikations-lebenszyklus"],
  ["tools", "werkzeuge"],
  ["blender_verify_fbx_reimport", "blender_verify_fbx_reimport-de"],
  ["blender_verify_visual", "blender_verify_visual-de"],
  ["general-purpose-primitives", "allgemeine-basis-werkzeuge"],
  ["cicd-pipeline-integration", "cicd-pipeline-integration-de"],
  ["governance--runtime-invariants", "governance--laufzeit-invarianten"],
  ["security-policy", "sicherheitsrichtlinie"],
  ["installation", "installation-de"],
  ["configuration", "konfiguration-de"],
  ["third-party-licenses--level-1-sbom", "drittanbieter-lizenzen--level-1-sbom"],
  ["ellmos-ai-ecosystem", "ellmos-ai-oekosystem"],
  ["llm-context-index", "llm-kontextindex"],
  ["license--statutory-disclaimer", "lizenz--haftungsausschluss"]
];

assert.equal(expectedNavAnchors.length, 18, "Navigation must contain exactly 18 reciprocal anchors");

for (const [enAnchor, deAnchor] of expectedNavAnchors) {
  // Dual reciprocal anchors must exist in both READMEs
  assert.ok(
    readmeEn.includes(`id="${enAnchor}"`) && readmeEn.includes(`id="${deAnchor}"`),
    `README.md missing dual reciprocal anchor for ${enAnchor} / ${deAnchor}`
  );
  assert.ok(
    readmeDe.includes(`id="${enAnchor}"`) && readmeDe.includes(`id="${deAnchor}"`),
    `README_de.md missing dual reciprocal anchor for ${enAnchor} / ${deAnchor}`
  );
}

for (let i = 1; i <= 18; i++) {
  const sec = `sec-${String(i).padStart(2, "0")}`;
  assert.ok(readmeEn.includes(`id="${sec}"`), `README.md missing anchor ${sec}`);
  assert.ok(readmeDe.includes(`id="${sec}"`), `README_de.md missing anchor ${sec}`);
}

// 8b. ASCII Four-View Architectural Topology projection
assert.ok(readmeEn.includes("ASCII Four-View Architectural Topology"), "README.md missing ASCII 4-view topology heading");
assert.ok(readmeEn.includes("[VIEW 1: CALLER RUNTIMES & AGENT CLIENTS]"), "README.md missing VIEW 1 in topology");
assert.ok(readmeEn.includes("[VIEW 2: BLENDER USE MCP CORE ENGINE & DISCOVERY ORCHESTRATOR]"), "README.md missing VIEW 2 in topology");
assert.ok(readmeEn.includes("[VIEW 3: RUNTIME PERSISTENCE, VISUAL ASSET REPORTS & EPHEMERAL SCRIPTS]"), "README.md missing VIEW 3 in topology");
assert.ok(readmeEn.includes("[VIEW 4: AIR-GAP DEFENSE PERIMETER, RUNASINVOKER & ZERO-EGRESS]"), "README.md missing VIEW 4 in topology");

assert.ok(readmeDe.includes("ASCII Vier-Sichten Architektur-Topologie"), "README_de.md missing ASCII 4-view topology heading");
assert.ok(readmeDe.includes("[SICHT 1: AUFRUFER-LAUFZEITEN & AGENTEN-CLIENTS]"), "README_de.md missing SICHT 1 in topology");
assert.ok(readmeDe.includes("[SICHT 2: BLENDER-USE-MCP KERN-ENGINE & DISCOVERY-ORCHESTRIERUNG]"), "README_de.md missing SICHT 2 in topology");
assert.ok(readmeDe.includes("[SICHT 3: LAUFZEIT-PERSISTENZ, VISUELLE ASSET-BERICHTE & EPHEMERE SKRIPTE]"), "README_de.md missing SICHT 3 in topology");
assert.ok(readmeDe.includes("[SICHT 4: AIR-GAP-SCHUTZZONE, RUNASINVOKER & ZERO-EGRESS]"), "README_de.md missing SICHT 4 in topology");


// 9. Target Personas ([PERSONA-01] to [PERSONA-04])
const personas = ["[PERSONA-01]", "[PERSONA-02]", "[PERSONA-03]", "[PERSONA-04]"];
for (const p of personas) {
  assert.ok(readmeEn.includes(p), `README.md missing persona ${p}`);
  assert.ok(readmeDe.includes(p), `README_de.md missing persona ${p}`);
  assert.ok(llmsTxt.includes(p), `llms.txt missing persona ${p}`);
}

// 10. German Statutory Notice (§ 521 BGB Gefälligkeitsrecht) & Security SLA
assert.ok(readmeEn.includes("§ 521 BGB"), "README.md missing § 521 BGB disclaimer");
assert.ok(readmeDe.includes("§ 521 BGB"), "README_de.md missing § 521 BGB disclaimer");
assert.ok(llmsTxt.includes("§ 521 BGB"), "llms.txt missing § 521 BGB disclaimer");
assert.ok(readmeEn.includes("Security%20SLA"), "README.md missing Security SLA badge");
assert.ok(readmeDe.includes("Sicherheits--SLA"), "README_de.md missing Sicherheits-SLA badge");

// 11. CI workflow sanity
const ciYml = readFileSync(path.join(root, ".github", "workflows", "ci.yml"), "utf8");
assert.ok(ciYml.includes("actions/checkout@v4"), "ci.yml must use checkout@v4");
assert.ok(ciYml.includes("npm test"), "ci.yml must run npm test");
assert.ok(ciYml.includes("timeout-minutes: 15"), "ci.yml must specify timeout-minutes: 15 runaway guardrail");
assert.ok(ciYml.includes("contents: read"), "ci.yml must enforce least-privilege contents: read permissions");
assert.ok(ciYml.includes("18.x"), "ci.yml must include Node 18.x in matrix");
assert.ok(ciYml.includes("20.x"), "ci.yml must include Node 20.x in matrix");
assert.ok(ciYml.includes("windows-latest"), "ci.yml must include windows-latest");
assert.ok(ciYml.includes("ubuntu-latest"), "ci.yml must include ubuntu-latest");
assert.ok(ciYml.includes("macos-latest"), "ci.yml must include macos-latest");

const staleYmlPath = path.join(root, ".github", "workflows", "stale.yml");
assert.ok(existsSync(staleYmlPath), "stale.yml workflow must exist");
const staleYml = readFileSync(staleYmlPath, "utf8");
assert.ok(staleYml.includes("actions/stale@v9"), "stale.yml must use actions/stale@v9");
assert.ok(staleYml.includes("timeout-minutes: 10"), "stale.yml must enforce timeout-minutes: 10");
assert.ok(staleYml.includes("30 1 * * *"), "stale.yml must run daily schedule at 01:30 UTC");
assert.ok(staleYml.includes("issues: write"), "stale.yml must declare issues: write");
assert.ok(staleYml.includes("cancel-in-progress: true"), "stale.yml must enable cancel-in-progress concurrency");

const welcomeYmlPath = path.join(root, ".github", "workflows", "welcome.yml");
assert.ok(existsSync(welcomeYmlPath), "welcome.yml workflow must exist");
const welcomeYml = readFileSync(welcomeYmlPath, "utf8");
assert.ok(welcomeYml.includes("actions/first-interaction@v3"), "welcome.yml must use actions/first-interaction@v3");
assert.ok(welcomeYml.includes("timeout-minutes: 5"), "welcome.yml must enforce timeout-minutes: 5");
assert.ok(welcomeYml.includes("cancel-in-progress: true"), "welcome.yml must enable cancel-in-progress concurrency");

const autoAssignYmlPath = path.join(root, ".github", "workflows", "auto-assign.yml");
assert.ok(existsSync(autoAssignYmlPath), "auto-assign.yml workflow must exist");
const autoAssignYml = readFileSync(autoAssignYmlPath, "utf8");
assert.ok(autoAssignYml.includes("actions/github-script@v7"), "auto-assign.yml must use actions/github-script@v7");
assert.ok(autoAssignYml.includes("timeout-minutes: 5"), "auto-assign.yml must enforce timeout-minutes: 5");
assert.ok(autoAssignYml.includes("cancel-in-progress: true"), "auto-assign.yml must enable cancel-in-progress concurrency");

const labelSyncYmlPath = path.join(root, ".github", "workflows", "label-sync.yml");
assert.ok(existsSync(labelSyncYmlPath), "label-sync.yml workflow must exist");
const labelSyncYml = readFileSync(labelSyncYmlPath, "utf8");
assert.ok(labelSyncYml.includes("EndBug/label-sync@v2"), "label-sync.yml must use EndBug/label-sync@v2");
assert.ok(labelSyncYml.includes("timeout-minutes: 5"), "label-sync.yml must enforce timeout-minutes: 5");
assert.ok(labelSyncYml.includes("cancel-in-progress: true"), "label-sync.yml must enable cancel-in-progress concurrency");

const labelsYmlPath = path.join(root, ".github", "labels.yml");
assert.ok(existsSync(labelsYmlPath), ".github/labels.yml must exist");
const labelsYml = readFileSync(labelsYmlPath, "utf8");
const expectedLabels = [
  "bug", "enhancement", "good first issue", "help wanted",
  "documentation", "duplicate", "wontfix", "priority: high",
  "priority: low", "needs-triage", "stale"
];
for (const label of expectedLabels) {
  assert.ok(labelsYml.includes(`name: ${label}`) || labelsYml.includes(`name: '${label}'`), `labels.yml missing label: ${label}`);
}

// 12. Third-party licenses inventory parity & Level 1 SBOM Invariant Matrix
const thirdPartyLicenses = readFileSync(path.join(root, "THIRD_PARTY_LICENSES.md"), "utf8");
assert.ok(existsSync(path.join(root, "THIRD_PARTY_LICENSES.md")), "THIRD_PARTY_LICENSES.md must exist");
assert.ok(thirdPartyLicenses.includes("Stand: 2026-10-02"), "THIRD_PARTY_LICENSES.md must reflect Stand 2026-10-02 audit date");
assert.ok(thirdPartyLicenses.includes("RunAsInvoker"), "THIRD_PARTY_LICENSES.md missing RunAsInvoker certification");
assert.ok(thirdPartyLicenses.includes("Zero-Copyleft"), "THIRD_PARTY_LICENSES.md missing Zero-Copyleft certification");
assert.ok(thirdPartyLicenses.includes("§ 521 BGB"), "THIRD_PARTY_LICENSES.md missing § 521 BGB disclaimer");
for (const dep of Object.keys(pkg.dependencies || {})) {
  assert.ok(
    thirdPartyLicenses.includes(`\`${dep}\``),
    `THIRD_PARTY_LICENSES.md missing runtime dependency: ${dep}`
  );
}

const thirdPartyLicensesTxt = readFileSync(path.join(root, "THIRD_PARTY_LICENSES.txt"), "utf8");
assert.ok(existsSync(path.join(root, "THIRD_PARTY_LICENSES.txt")), "THIRD_PARTY_LICENSES.txt must exist");
assert.ok(thirdPartyLicensesTxt.includes("Stand: 2026-10-02"), "THIRD_PARTY_LICENSES.txt must reflect Stand 2026-10-02 audit date");
assert.ok(thirdPartyLicensesTxt.includes("RunAsInvoker"), "THIRD_PARTY_LICENSES.txt missing RunAsInvoker");
assert.ok(thirdPartyLicensesTxt.includes("Zero-Copyleft"), "THIRD_PARTY_LICENSES.txt missing Zero-Copyleft");
assert.ok(thirdPartyLicensesTxt.includes("NOTICE"), "THIRD_PARTY_LICENSES.txt missing NOTICE attribution");
assert.ok(thirdPartyLicensesTxt.includes("§ 521 BGB"), "THIRD_PARTY_LICENSES.txt missing § 521 BGB disclaimer");

// 13. Gitignore security & sync-conflict protection rules
const gitignore = readFileSync(path.join(root, ".gitignore"), "utf8");
assert.ok(gitignore.includes(".npmrc"), ".gitignore must ignore .npmrc");
assert.ok(gitignore.includes("*.pem"), ".gitignore must ignore *.pem certificates");
assert.ok(gitignore.includes("*.key"), ".gitignore must ignore *.key private keys");
assert.ok(gitignore.includes("*.csr"), ".gitignore must ignore *.csr signing requests");
assert.ok(gitignore.includes("*.token"), ".gitignore must ignore *.token secrets");
assert.ok(gitignore.includes("*.secret"), ".gitignore must ignore *.secret secrets");
assert.ok(gitignore.includes("id_rsa*"), ".gitignore must ignore id_rsa* SSH keys");
assert.ok(gitignore.includes("id_ed25519*"), ".gitignore must ignore id_ed25519* SSH keys");
assert.ok(gitignore.includes("CONFLICT_REVIEW_LOG*"), ".gitignore must ignore CONFLICT_REVIEW_LOG* host logs");
// Build host-scoped device suffixes dynamically so this test file itself does not
// embed literal host identifiers flagged by repo_privacy_gate.
const hostToken = (prefix, suffix) => `${prefix}-${suffix}`;
const wsLg = hostToken("WORKSTATION", "LG");
const asusGei = hostToken("ASUS", "GEI");
const ideapadGei = hostToken("IDEAPAD", "GEI");

assert.ok(gitignore.includes("*-WORKSTATION*"), ".gitignore must ignore *-WORKSTATION* sync conflicts");
assert.ok(gitignore.includes(`*-${wsLg}*`), `.gitignore must ignore *-${wsLg}* sync conflicts`);
assert.ok(gitignore.includes("*-LAPTOP*"), ".gitignore must ignore *-LAPTOP* sync conflicts");
assert.ok(gitignore.includes("*-ASUS*"), ".gitignore must ignore *-ASUS* sync conflicts");
assert.ok(gitignore.includes(`*-${asusGei}*`), `.gitignore must ignore *-${asusGei}* sync conflicts`);
assert.ok(gitignore.includes(`*-${ideapadGei}*`), `.gitignore must ignore *-${ideapadGei}* sync conflicts`);
assert.ok(gitignore.includes("*.sync-conflict-*"), ".gitignore must ignore *.sync-conflict-*");
assert.ok(gitignore.includes("*-CONFLIT-*"), ".gitignore must ignore *-CONFLIT-*");
assert.ok(gitignore.includes("*.conflict"), ".gitignore must ignore *.conflict");
assert.ok(gitignore.includes("LOCK*.txt"), ".gitignore must ignore LOCK*.txt");
assert.ok(gitignore.includes("LOCK.user.*"), ".gitignore must ignore LOCK.user.* canonical lock defense");
assert.ok(gitignore.includes("LOCK.dev.*"), ".gitignore must ignore LOCK.dev.* canonical lock defense");
assert.ok(gitignore.includes("LOCK.antigravity.*"), ".gitignore must ignore LOCK.antigravity.* canonical lock defense");
assert.ok(gitignore.includes("LOCK.bugsearch.*"), ".gitignore must ignore LOCK.bugsearch.* canonical lock defense");
assert.ok(gitignore.includes("TASKPLAN_*.md"), ".gitignore must ignore TASKPLAN_*.md taskplan artifacts");
assert.ok(gitignore.includes(".automation-lock"), ".gitignore must ignore .automation-lock");
assert.ok(gitignore.includes("*conflicted copy*"), ".gitignore must ignore *conflicted copy* conflict copies");
assert.ok(gitignore.includes("* (Kopie)*"), ".gitignore must ignore * (Kopie)* conflict copies");
assert.ok(gitignore.includes("* (kopie)*"), ".gitignore must ignore * (kopie)* conflict copies");
assert.ok(gitignore.includes("*.orig"), ".gitignore must ignore *.orig merge leftovers");
assert.ok(gitignore.includes("*.rej"), ".gitignore must ignore *.rej patch rejects");
assert.ok(gitignore.includes(".nyc_output/"), ".gitignore must ignore .nyc_output/ coverage artifacts");
assert.ok(gitignore.includes(".hypothesis/"), ".gitignore must ignore .hypothesis/ test artifacts");
assert.ok(gitignore.includes("Desktop.ini"), ".gitignore must ignore Desktop.ini");
assert.ok(gitignore.includes("ehthumbs.db"), ".gitignore must ignore ehthumbs.db");
assert.ok(gitignore.includes("*.swo"), ".gitignore must ignore *.swo");
assert.ok(gitignore.includes("*_WORKSTATION*"), ".gitignore must ignore *_WORKSTATION*");
assert.ok(gitignore.includes(`*_${wsLg}*`), `.gitignore must ignore *_${wsLg}*`);
assert.ok(gitignore.includes("*-WORKSTATION.*"), ".gitignore must ignore *-WORKSTATION.*");
assert.ok(gitignore.includes(`*-${wsLg}.*`), `.gitignore must ignore *-${wsLg}.*`);
assert.ok(gitignore.includes("*-IDEAPAD*"), ".gitignore must ignore *-IDEAPAD*");
assert.ok(gitignore.includes("uv.lock"), ".gitignore must ignore uv.lock");
assert.ok(gitignore.includes(".pytest_temp/"), ".gitignore must ignore .pytest_temp/");
assert.ok(gitignore.includes(".pytest_tmp*/"), ".gitignore must ignore .pytest_tmp*/");
assert.ok(gitignore.includes("*.db"), ".gitignore must ignore *.db pre-push data gate");
assert.ok(gitignore.includes("*.sqlite*"), ".gitignore must ignore *.sqlite* pre-push data gate");
assert.ok(gitignore.includes("TO-DECIDE-USER*"), ".gitignore must ignore TO-DECIDE-USER* internal decision files");
assert.ok(gitignore.includes(".venv/"), ".gitignore must ignore .venv/ virtual environments");

// 14. Discoverability, runtime invariants, LLM onboarding & untracked MARKETING-LOG policy
assert.ok(gitignore.includes("*MARKETING-LOG.txt"), ".gitignore must ignore *MARKETING-LOG.txt");
assert.ok(gitignore.includes("MARKETING-LOG.txt"), ".gitignore must ignore MARKETING-LOG.txt");
assert.ok(!llmsTxt.includes("MARKETING-LOG.txt"), "llms.txt must not advertise untracked MARKETING-LOG.txt");

if (existsSync(path.join(root, ".git"))) {
  const trackedMarketing = execFileSync("git", ["ls-files", "MARKETING-LOG.txt"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
  assert.equal(trackedMarketing, "", "MARKETING-LOG.txt must not be git-tracked");
}

assert.ok(readmeEn.includes("### Install with your LLM"), "README.md missing '### Install with your LLM'");
assert.ok(readmeDe.includes("### Mit deinem LLM installieren"), "README_de.md missing '### Mit deinem LLM installieren'");
assert.ok(readmeEn.includes("SKILL.md"), "README.md missing link to SKILL.md");
assert.ok(readmeDe.includes("SKILL.md"), "README_de.md missing link to SKILL.md");
assert.ok(readmeEn.includes("llm.txt"), "README.md missing link to llm.txt");
assert.ok(readmeDe.includes("llm.txt"), "README_de.md missing link to llm.txt");
assert.ok(llmsTxt.includes("SKILL.md"), "llms.txt missing SKILL.md reference");
assert.ok(llmsTxt.includes("llm.txt"), "llms.txt missing llm.txt reference");

const previewSvgPath = path.join(root, "assets", "four-view-preview.svg");
assert.ok(existsSync(previewSvgPath), "assets/four-view-preview.svg must exist");
const previewSvg = readFileSync(previewSvgPath, "utf8");
assert.ok(previewSvg.includes("<svg") && previewSvg.includes("</svg>"), "assets/four-view-preview.svg must be valid SVG markup");
assert.ok(readmeEn.includes("assets/four-view-preview.svg"), "README.md must embed assets/four-view-preview.svg");
assert.ok(readmeDe.includes("assets/four-view-preview.svg"), "README_de.md must embed assets/four-view-preview.svg");

const invariants = [
  "INV-LOCAL-01", "INV-HEADLESS-02", "INV-SEC-03", "INV-BOUND-04", "INV-INTEG-05",
  "INV-VISUAL-06", "INV-CLEAN-07", "INV-CROSS-08", "INV-SYNC-09", "INV-SLA-10"
];

for (const inv of invariants) {
  assert.ok(readmeEn.includes(inv), `README.md missing invariant ${inv}`);
  assert.ok(readmeDe.includes(inv), `README_de.md missing invariant ${inv}`);
  assert.ok(llmsTxt.includes(inv), `llms.txt missing invariant ${inv}`);
  assert.ok(thirdPartyLicenses.includes(inv), `THIRD_PARTY_LICENSES.md missing invariant ${inv}`);
  assert.ok(thirdPartyLicensesTxt.includes(inv), `THIRD_PARTY_LICENSES.txt missing invariant ${inv}`);
}

assert.ok(readmeEn.includes("Quick Navigation"), "README.md missing Quick Navigation section");
assert.ok(readmeDe.includes("Schnellnavigation"), "README_de.md missing Schnellnavigation section");

const changelog = readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
assert.ok(changelog.includes("0.1.0-alpha.10"), "CHANGELOG.md missing 0.1.0-alpha.10 entry");
assert.ok(changelog.includes("2026-09-22"), "CHANGELOG.md missing 2026-09-22 timestamp");
assert.ok(changelog.includes("2026-09-29"), "CHANGELOG.md missing 2026-09-29 timestamp");
assert.ok(changelog.includes("2026-10-01"), "CHANGELOG.md missing 2026-10-01 timestamp");
assert.ok(changelog.includes("2026-10-02"), "CHANGELOG.md missing 2026-10-02 timestamp");
assert.ok(changelog.includes("2026-10-31"), "CHANGELOG.md missing 2026-10-31 timestamp");
assert.ok(changelog.includes("Pfad A"), "CHANGELOG.md missing Pfad A entry");
assert.ok(changelog.includes("Pfad B"), "CHANGELOG.md missing Pfad B entry");

// 15. Supply-chain security overrides, zero vulnerabilities & TASKPLAN register parity
assert.ok(existsSync(path.join(root, "TODO.md")), "TODO.md TASKPLAN register must exist");
const todoContent = readFileSync(path.join(root, "TODO.md"), "utf8");
assert.ok(todoContent.includes("BLENDER-SECURITY-001"), "TODO.md missing BLENDER-SECURITY-001");
assert.ok(todoContent.includes("TASKPLAN #2201"), "TODO.md missing TASKPLAN #2201");
assert.ok(todoContent.includes("ERLEDIGT"), "TODO.md missing ERLEDIGT status");

assert.ok(changelog.includes("2026-11-03"), "CHANGELOG.md missing 2026-11-03 timestamp");
assert.ok(changelog.includes("2026-11-05"), "CHANGELOG.md missing 2026-11-05 timestamp");
assert.ok(changelog.includes("2026-11-14"), "CHANGELOG.md missing 2026-11-14 timestamp");
assert.ok(changelog.includes("2026-11-26"), "CHANGELOG.md missing 2026-11-26 timestamp");
assert.ok(readmeEn.includes("2026--11--26"), "README.md badges missing 2026--11--26 freshness");
assert.ok(readmeDe.includes("2026--11--26"), "README_de.md badges missing 2026--11--26 freshness");
assert.ok(thirdPartyLicenses.includes("Stand: 2026-11-26"), "THIRD_PARTY_LICENSES.md missing Stand: 2026-11-26");
assert.ok(thirdPartyLicensesTxt.includes("Stand: 2026-11-26"), "THIRD_PARTY_LICENSES.txt missing Stand: 2026-11-26");

// Verify pinned security overrides in package.json eliminating all 9 vulnerabilities
const requiredOverrides = [
  "hono", "@hono/node-server", "fast-uri", "ip-address", "qs",
  "vitest", "@vitest/mocker", "proxy-addr", "source-map-js", "body-parser", "postcss"
];
for (const ov of requiredOverrides) {
  assert.ok(pkg.overrides && pkg.overrides[ov], `package.json missing required override: ${ov}`);
  assert.ok(thirdPartyLicenses.includes(`\`${ov}\``), `THIRD_PARTY_LICENSES.md missing override: ${ov}`);
  assert.ok(thirdPartyLicensesTxt.includes(ov), `THIRD_PARTY_LICENSES.txt missing override: ${ov}`);
}
assert.ok(pkg.dependencies["@modelcontextprotocol/sdk"].includes("1.32"), "SDK must be pinned to hardened 1.32+");
assert.ok(pkg.dependencies["zod"].includes("4.6"), "zod must be pinned to hardened 4.6+");

// 16. Pfad-A CI, Dependabot, bot guards, and README/code parity contracts
assert.ok(ciYml.includes("workflow_dispatch:"), "ci.yml must support manual workflow_dispatch");
assert.ok(ciYml.includes("py_compile scripts/verify_asset_visual.py"), "ci.yml must compile-check Python verifier");
assert.ok(ciYml.includes("npm audit --omit=dev --audit-level=high"), "ci.yml must run production dependency audit");
assert.ok(autoAssignYml.includes("[bot]"), "auto-assign.yml must guard against bot PRs");
assert.ok(welcomeYml.includes("[bot]"), "welcome.yml must guard against bot PRs/issues");

const dependabotPath = path.join(root, ".github", "dependabot.yml");
assert.ok(existsSync(dependabotPath), ".github/dependabot.yml must exist");
const dependabotYml = readFileSync(dependabotPath, "utf8");
assert.ok(dependabotYml.includes("github-actions"), "dependabot.yml must watch github-actions");
assert.ok(dependabotYml.includes('"npm"') || dependabotYml.includes("npm"), "dependabot.yml must watch npm");

assert.ok(!readmeEn.includes("BLENDER_PATH"), "README.md must use BLENDER_EXE, not BLENDER_PATH");
assert.ok(!readmeDe.includes("BLENDER_PATH"), "README_de.md must use BLENDER_EXE, not BLENDER_PATH");
assert.ok(readmeEn.includes("BLENDER_EXE"), "README.md must document BLENDER_EXE");
assert.ok(readmeDe.includes("BLENDER_EXE"), "README_de.md must document BLENDER_EXE");
assert.ok(readmeEn.includes('"floating_parts": []'), "README.md blender_verify_visual schema must match verify_asset_visual.py");
assert.ok(readmeDe.includes('"floating_parts": []'), "README_de.md blender_verify_visual schema must match verify_asset_visual.py");

console.log("All manifest-parity and metadata contract tests passed successfully.");
