#!/usr/bin/env node
/**
 * build.mjs — Caselet Bank build pipeline for bespokelearning.github.io
 *
 * Source of truth:  ../Caselet, *.md   (Obsidian vault — READ ONLY, never written)
 * Emits:            caselets.js        (window.CASELETS + window.ASSESSMENT_CODES)
 *                   CODES.md           (local code reference — gitignored)
 *                   assets/            (images referenced by caselets, copied)
 *
 * Rules:
 *  - NO YAML is added, removed or required. Existing frontmatter is stripped, not parsed.
 *  - Codes are derived from the filename (first 3 letters of the first 2 meaningful words).
 *  - %%...%% facilitator notes, [[wikilinks]] and frontmatter stay in the note only.
 *  - The build fails loudly on: duplicate code, missing image, ambiguous image,
 *    unclosed frontmatter, leftover Obsidian syntax, missing assessment codes.
 */
import { marked } from "marked";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CONTENT = path.resolve(ROOT, ".."); // WORK/CONTENT
const ASSETS_ROOT = path.join(CONTENT, "ASSETS");
const OUT_ASSETS = path.join(ROOT, "assets");
const ASSESSMENT_HTML = path.join(ROOT, "assessment-app", "index.html");

/** Only used when a derived code collides or reads badly. Key = exact filename. */
const CODE_OVERRIDES = {
  // "Caselet, Example.md": "EXAMPL",
};

/** Words skipped when picking the first two words for a code. */
const SKIP_WORDS = new Set(["the", "a", "an", "at", "of", "for", "and", "or", "in", "on", "to", "how"]);

function fail(msg) {
  console.error("\nBUILD FAILED: " + msg);
  process.exit(1);
}

/* ------------------------------------------------------------------ codes */

function deriveCode(title) {
  const tokens = title
    .split(/[\s,\-–—]+/)
    .map((t) => t.replace(/[^A-Za-z0-9]/g, ""))
    .filter((t) => t && /[A-Za-z]/.test(t));
  const words = tokens.filter((w) => !SKIP_WORDS.has(w.toLowerCase()));
  if (words.length === 0) fail(`cannot derive a code from title "${title}"`);
  if (words.length === 1) return words[0].slice(0, 6).toUpperCase();
  return (words[0].slice(0, 3) + words[1].slice(0, 3)).toUpperCase();
}

/* ---------------------------------------------------------------- assets */

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const assetIndex = new Map(); // lower(basename) -> [abs paths]
if (fs.existsSync(ASSETS_ROOT)) {
  for (const p of walk(ASSETS_ROOT)) {
    const k = path.basename(p).toLowerCase();
    if (!assetIndex.has(k)) assetIndex.set(k, []);
    assetIndex.get(k).push(p);
  }
}

function resolveAsset(name) {
  const hits = assetIndex.get(name.trim().toLowerCase()) || [];
  if (hits.length === 0)
    fail(`image not found under ASSETS: "${name}"\n  (caselets must not be published with broken images)`);
  if (hits.length > 1) fail(`image "${name}" matches more than one file:\n  ${hits.join("\n  ")}`);
  return hits[0];
}

/* ------------------------------------------------------- body transforms */

function stripFrontmatter(raw, file) {
  if (!raw.startsWith("---")) return raw;
  const m = raw.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/);
  if (!m) fail(`unclosed YAML frontmatter in "${file}" (no closing "---")`);
  return raw.slice(m[0].length);
}

function transformBody(md) {
  let s = md;
  s = s.replace(/%%[\s\S]*?%%/g, ""); // facilitator notes: note-only
  s = s.replace(/<div style="page-break[^"]*"><\/div>\s*/g, ""); // print artifact
  s = s.replace(/^> \[![A-Za-z]+\] /gm, "> **"); // Obsidian callout marker -> bold title
  s = s.replace(/^(\s*>\s*\*\*[^*\n]+)$/gm, "$1**"); // close the bold on the title line
  s = s.replace(/(\]\])[ \t]*\^[A-Za-z0-9-]+/g, "$1"); // block ids
  const usedAssets = new Set();
  const embedImg = (name, width) => {
    const abs = resolveAsset(name);
    usedAssets.add(abs);
    const src = "assets/" + encodeURIComponent(path.basename(abs));
    const w = width ? ` width="${width}"` : "";
    return `<img src="${src}" alt="${name.trim()}"${w}>`;
  };
  // Own-line embeds: surround with blank lines so the raw <img> never forms an
  // HTML block that swallows the following heading/paragraph.
  s = s.replace(/^[ \t]*!\[\[([^\]|]+?)(?:\|(\d+))?\]\][ \t]*$/gm, (_m, name, width) => `\n\n${embedImg(name, width)}\n\n`);
  // Remaining embeds (inline / inside headings)
  s = s.replace(/!\[\[([^\]|]+?)(?:\|(\d+))?\]\]/g, (_m, name, width) => embedImg(name, width));
  s = s.replace(/\[\[([^\]|]+?)(?:\|[^\]]*?)?\]\]/g, (_m, target) => target.split("#")[0].trim()); // wikilinks -> text
  return { s, usedAssets };
}

const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, "");

function postProcess(html, title) {
  // Reflection / discussion question headers -> consistent style
  html = html.replace(
    /<p><strong>\s*(Reflection Questions?|Discussion Questions|Questions to ponder|Questions for Analysis):?\s*<\/strong><\/p>/gi,
    '<p class="refq">$1</p>'
  );
  html = html.replace(
    /<h([1-6])[^>]*>\s*(?:<strong>\s*)?(Reflection Questions?|Reflections|Discussion Questions|Questions to ponder|Questions for Analysis):?(?:\s*<\/strong>)?\s*<\/h\1>/gi,
    '<h$1 class="refq">$2</h$1>'
  );
  // First heading: drop restated titles / "Caselet ..." headings; unwrap image-only headings
  html = html.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/i, (m, _lvl, inner) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    if (!text) return inner.includes("<img") ? `<p class="caselet-img">${inner}</p>` : "";
    const h = norm(text), t = norm(title);
    if (/^caselet/i.test(text) || h === t || (t && h.startsWith(t))) return "";
    return m;
  });
  return html;
}

/* ------------------------------------------------------------ assessment */

function assessmentCodes() {
  if (!fs.existsSync(ASSESSMENT_HTML)) fail(`missing ${ASSESSMENT_HTML} — copy the assessment suite first`);
  const html = fs.readFileSync(ASSESSMENT_HTML, "utf8").replace(/\r\n/g, "\n");
  const codes = [...html.matchAll(/^ {2}"([A-Z][A-Z0-9]*)": \{$/gm)].map((m) => m[1]);
  if (codes.length < 20) fail(`assessment code extraction found only ${codes.length} codes (expected 28)`);
  return { codes, html };
}

function assessmentTitle(html, code) {
  const m = html.match(new RegExp('"' + code + '":\\s*\\{[\\s\\S]{0,600}?"title":\\s*"([^"]+)"'));
  return m ? m[1] : code;
}

/* ------------------------------------------------------------------ README */

const mdEscape = (s) => s.replace(/\|/g, "\\|");

function readmeTables(cases, assess, assessHtml) {
  const caseletRows = Object.entries(cases)
    .sort((a, b) => a[1].name.localeCompare(b[1].name))
    .map(([code, c]) => `| \`${code}\` | ${mdEscape(c.name)} |`)
    .join("\n");
  const caseletTable = `| Code | Note |\n|------|------|\n${caseletRows}`;

  const assessRows = assess
    .map((code) => `| \`${code}\` | ${mdEscape(assessmentTitle(assessHtml, code))} |`)
    .join("\n");
  const assessTable = `| Code | Note |\n|------|------|\n${assessRows}`;

  return { caseletTable, assessTable };
}

function writeReadme(table) {
  const p = path.join(ROOT, "README.md");
  const wrap = (name, body) => `<!-- BEGIN:${name} -->\n${body}\n<!-- END:${name} -->`;
  if (!fs.existsSync(p)) {
    const tpl = [
      "# BespokeLearning — Caselet & Assessment Bank",
      "",
      "Code-gated delivery of BespokeLearning learning material. The main page is a",
      "code entry gateway: a caselet code opens the caselet, an assessment code opens",
      "the assessment suite at `/assessment-app/`.",
      "",
      "**Deep links**",
      "",
      "- Caselet: `https://bespoke-learning.github.io/?caselet=NEXDYN`",
      "- Assessment: `https://bespoke-learning.github.io/?code=AS`",
      "",
      "## Caselet codes",
      "",
      "<!-- BEGIN:CASELETS -->",
      "<!-- END:CASELETS -->",
      "",
      "## Assessment codes",
      "",
      "<!-- BEGIN:ASSESSMENTS -->",
      "<!-- END:ASSESSMENTS -->",
      "",
      "## Maintenance",
      "",
      "- Source of truth: the Obsidian vault — `WORK/CONTENT/Caselet, *.md` for caselets, `WORK/CONTENT/Assessments/assessment-app/index.html` for assessments. This repo never edits them.",
      "- Easiest publish: double-click `scripts/github-push.bat` in the vault — it syncs assessment notes, rebuilds everything, commits and pushes.",
      "- `node build.mjs` alone copies the assessment suite (with its `?code=` deep-link patch), regenerates `caselets.js`, `assets/` and the two tables above.",
      "- `sync.ps1` does build + commit + push from the terminal.",
      "- Do not hand-edit `caselets.js`, `assets/`, `assessment-app/`, or the generated tables.",
      ""
    ].join("\n");
    fs.writeFileSync(p, tpl, "utf8");
  }
  let md = fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
  if (!/<!-- BEGIN:CASELETS -->/.test(md) || !/<!-- BEGIN:ASSESSMENTS -->/.test(md))
    fail("README.md is missing its BEGIN/END table markers");
  md = md.replace(/<!-- BEGIN:CASELETS -->[\s\S]*?<!-- END:CASELETS -->/, wrap("CASELETS", table.caseletTable));
  md = md.replace(/<!-- BEGIN:ASSESSMENTS -->[\s\S]*?<!-- END:ASSESSMENTS -->/, wrap("ASSESSMENTS", table.assessTable));
  fs.writeFileSync(p, md, "utf8");
}

/* ------------------------------------------------- assessment suite copy */

const ASSESS_SRC_DIR = path.join(CONTENT, "Assessments", "assessment-app");
const OUT_ASSESS_DIR = path.join(ROOT, "assessment-app");
const BRAND_SRC = path.join(CONTENT, "TEMPLATES", "Brand", "bespoke logo.png");
const DEEP_LINK_MARKER = "Universal gateway (bespoke-learning.github.io)";

function copyBrandLogo() {
  if (!fs.existsSync(BRAND_SRC)) fail(`brand logo not found: ${BRAND_SRC}`);
  fs.mkdirSync(OUT_ASSETS, { recursive: true });
  fs.copyFileSync(BRAND_SRC, path.join(OUT_ASSETS, "bespoke-logo.png"));
}

function syncAssessment() {
  if (!fs.existsSync(ASSESS_SRC_DIR)) fail(`missing assessment source: ${ASSESS_SRC_DIR}`);
  const srcIndex = path.join(ASSESS_SRC_DIR, "index.html");
  if (!fs.existsSync(srcIndex)) fail(`missing ${srcIndex}`);
  let html = fs.readFileSync(srcIndex, "utf8");
  if (!html.includes("var ASSESSMENTS"))
    fail(`assessment source doesn't look like the suite (no ASSESSMENTS map): ${srcIndex}`);

  // Universal header: brand logo on the right, linking back to the gateway
  const headerNew =
    '<header class="app-bar"><a class="brand-logo-link" href="../index.html">' +
    '<img class="brand-logo" src="../assets/bespoke-logo.png" alt="Bespoke Learning"></a></header>';
  if (!/<header class="app-bar">[\s\S]*?<\/header>/.test(html))
    fail(`assessment source has no .app-bar header to replace: ${srcIndex}`);
  html = html.replace(/<header class="app-bar">[\s\S]*?<\/header>/, headerNew);

  // Titles become exact note-file names, with the type prefix: "Assessment, X"
  const titleCount = (html.match(/"title": "/g) || []).length;
  const entryCount = (html.match(/^ {2}"[A-Z][A-Z0-9]*": \{$/gm) || []).length;
  if (entryCount === 0 || titleCount !== entryCount)
    fail(`assessment titles (${titleCount}) don't match assessment entries (${entryCount}) in ${srcIndex}`);
  html = html.replace(/"title": "([^"]*)"/g, (_m, t) => `"title": "Assessment, ${t}"`);

  // White header bar + hide the suite's own Home buttons (their JS listeners stay wired)
  const styleBlock = [
    "<style>",
    "  header.app-bar { background: #fff !important; text-align: right; padding: 12px 20px; border-bottom: 1px solid #e3e7f0; }",
    "  header.app-bar h1, header.app-bar p { display: none !important; }",
    "  header.app-bar .brand-logo-link { display: inline-block; line-height: 0; }",
    "  header.app-bar .brand-logo-link:hover .brand-logo { opacity: .85; }",
    "  header.app-bar .brand-logo { height: 48px; max-width: 100%; display: inline-block; transition: opacity .15s; }",
    "  #assess-home, #result-home { display: none !important; }",
    "</style>",
    ""
  ].join(html.includes("\r\n") ? "\r\n" : "\n");
  if (!html.includes("header.app-bar .brand-logo"))
    html = html.replace("</head>", styleBlock + "</head>");

  // Universal gateway: open the assessment directly when a code is present,
  // otherwise send the visitor to the root gateway to type a code.
  if (!html.includes(DEEP_LINK_MARKER)) {
    const eol = html.includes("\r\n") ? "\r\n" : "\n";
    const idx = html.lastIndexOf("</script>");
    if (idx === -1) fail(`no closing </script> found in ${srcIndex}`);
    const snippet = [
      "",
      "/* Universal gateway (bespoke-learning.github.io): open the assessment",
      "   directly, or fall through to the root gateway to enter a code. */",
      "(function () {",
      "  try {",
      "    var p = new URLSearchParams(window.location.search);",
      "    var c = (p.get(\"code\") || p.get(\"assessment\") || \"\").trim().toUpperCase();",
      "    if (c && ASSESSMENTS[c]) {",
      "      $(\"launch-input\").value = c;",
      "      renderAssessment(ASSESSMENTS[c]);",
      "      return;",
      "    }",
      "  } catch (e) {}",
      "  window.location.replace(\"../\" + window.location.search);",
      "})();",
      ""
    ].join(eol);
    html = html.slice(0, idx) + snippet + html.slice(idx);
  }

  // Fresh copy of the folder — the vault copy stays the source of truth
  fs.rmSync(OUT_ASSESS_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_ASSESS_DIR, { recursive: true });
  for (const abs of walk(ASSESS_SRC_DIR)) {
    const rel = path.relative(ASSESS_SRC_DIR, abs);
    if (rel.split(path.sep).some((seg) => seg === ".git" || seg === "node_modules")) continue;
    const dst = path.join(OUT_ASSESS_DIR, rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (path.resolve(abs) === path.resolve(srcIndex)) fs.writeFileSync(dst, html, "utf8");
    else fs.copyFileSync(abs, dst);
  }
}

/* ------------------------------------------------------------------ main */

copyBrandLogo();
syncAssessment();

const files = fs.readdirSync(CONTENT).filter((f) => /^Caselet, .*\.md$/i.test(f)).sort();
if (files.length === 0) fail(`no "Caselet, *.md" files found in ${CONTENT}`);

const cases = {};
const seen = new Map(); // code -> filename
const usedAssets = new Set();

for (const file of files) {
  const title = file.replace(/^Caselet,\s*/i, "").replace(/\.md$/i, "");
  const code = CODE_OVERRIDES[file] || deriveCode(title);
  if (seen.has(code)) fail(`duplicate code "${code}": "${seen.get(code)}" and "${file}"`);
  seen.set(code, file);

  const raw = fs.readFileSync(path.join(CONTENT, file), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const body = stripFrontmatter(raw, file);
  const { s, usedAssets: ua } = transformBody(body);
  ua.forEach((a) => usedAssets.add(a));

  const html = postProcess(marked.parse(s), title).trim();
  if (!html) fail(`empty rendered body for "${file}"`);
  if (/%%/.test(html)) fail(`unstripped %% note remains in "${file}"`);
  if (/\[\[/.test(html)) fail(`unstripped wikilink remains in "${file}"`);

  cases[code] = { title, name: file.replace(/\.md$/i, ""), html, file };
}

const { codes: assess, html: assessHtml } = assessmentCodes();
const assessSet = new Set(assess);
for (const code of Object.keys(cases)) {
  if (assessSet.has(code)) fail(`code "${code}" exists in both caselets and assessments`);
}

/* emit */

fs.mkdirSync(OUT_ASSETS, { recursive: true });
for (const abs of usedAssets) {
  fs.copyFileSync(abs, path.join(OUT_ASSETS, path.basename(abs)));
}

const MASTER_CODE = "ALOX"; // typed at the gateway -> shows the full list of codes
if (cases[MASTER_CODE]) fail(`caselet code collides with the master code ${MASTER_CODE}`);
if (assessSet.has(MASTER_CODE)) fail(`assessment code collides with the master code ${MASTER_CODE}`);

const assessNames = {};
for (const code of assess) assessNames[code] = assessmentTitle(assessHtml, code);

const js =
  "/* Generated by build.mjs — do not edit. Source: ../Caselet, *.md */\n" +
  "window.CASELETS = " + JSON.stringify(cases) + ";\n" +
  "window.ASSESSMENT_CODES = " + JSON.stringify(assess) + ";\n" +
  "window.ASSESSMENT_NAMES = " + JSON.stringify(assessNames) + ";\n" +
  "window.MASTER_CODE = " + JSON.stringify(MASTER_CODE) + ";\n";
fs.writeFileSync(path.join(ROOT, "caselets.js"), js, "utf8");

const rows = Object.entries(cases)
  .sort((a, b) => a[1].title.localeCompare(b[1].title))
  .map(([code, c]) => `| \`${code}\` | ${c.title} | ${c.file} |`)
  .join("\n");
fs.writeFileSync(
  path.join(ROOT, "CODES.md"),
  `# Caselet codes — local reference (gitignored, not published)\n\nGenerated by build.mjs — do not edit.\n\n| Code | Caselet | File |\n|------|---------|------|\n${rows}\n\nAssessment codes (route to /assessment-app/?code=...): ${assess.join(", ")}\n`,
  "utf8"
);

writeReadme(readmeTables(cases, assess, assessHtml));

console.log(`BUILD OK`);
console.log(`  caselets:        ${Object.keys(cases).length}`);
console.log(`  images copied:   ${usedAssets.size}`);
console.log(`  assessment codes: ${assess.length}`);
console.log(`  codes:           ${Object.keys(cases).sort().join(" ")}`);
