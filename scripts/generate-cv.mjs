// Prints the /cv page to public/Amit-Sharma-CV.pdf with a headless browser.
//
// Usage:  1) npm run build && npm start      (or npm run dev)
//         2) npm run cv:pdf                  (default URL http://localhost:3000/cv)
//            npm run cv:pdf -- http://localhost:3100/cv
//
// Uses Microsoft Edge or Google Chrome, whichever is installed. Override with
// the BROWSER environment variable if yours lives somewhere else.

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const url = process.argv[2] ?? "http://localhost:3000/cv";
const out = resolve("public/Amit-Sharma-CV.pdf");

const candidates = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);

const browser = candidates.find((p) => existsSync(p));
if (!browser) {
  console.error("No Edge/Chrome found. Set BROWSER=/path/to/browser and retry.");
  process.exit(1);
}

const profile = mkdtempSync(join(tmpdir(), "cv-pdf-"));
try {
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-pdf-header-footer",
      "--virtual-time-budget=6000",
      `--user-data-dir=${profile}`,
      `--print-to-pdf=${out}`,
      url,
    ],
    { stdio: "ignore" },
  );
} finally {
  rmSync(profile, { recursive: true, force: true });
}

console.log(`✓ CV written to ${out} (${Math.round(statSync(out).size / 1024)} KB) from ${url}`);
