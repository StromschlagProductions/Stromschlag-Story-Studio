import { _electron as electron } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const home = fs.mkdtempSync(path.join(os.tmpdir(), "studio-profile-"));
async function launch() {
  const app = await electron.launch({
    executablePath: process.env.ELECTRON,
    args: [
      "desktop/main.cjs",
      ...(process.env.STUDIO_CONTAINER ? ["--no-sandbox"] : []),
    ],
    env: {
      ...process.env,
      STUDIO_TEST_HOME: home,
      HOME: home,
      XDG_CONFIG_HOME: home,
      APPDATA: home,
    },
  });
  const p = await app.firstWindow();
  p.setDefaultTimeout(5000);
  return { app, p };
}
let { app, p } = await launch();
try {
  if (!(await p.isVisible("nav"))) await p.click("[data-action=nav]");
  await p.click('[href="#stories"]');
  await p.click("[data-action=story]");
  await p.fill("#title", "Erfundene Station");
  await p.fill("#text", "PRIVATE_TEST_MARKER");
  if (!(await p.isVisible("nav"))) await p.click("[data-action=nav]");
  await p.click('[href="#notes"]');
  await p.click("[data-action=note]");
  await p.fill("#text", "Eine Uhr klingelt.");
  await p.selectOption("#story", { index: 1 });
  await p.selectOption("#category", "Offene Frage");
  await p.click("[data-action=talk]");
  await p.fill("#question", "Warum?");
  await p.click("[data-action=preview]");
  const text = await p.innerText("dialog");
  assert(
    text.includes("Eine Uhr klingelt.") &&
      !text.includes("PRIVATE_TEST_MARKER"),
  );
  await p.click("dialog form button");
  await app.close();
  ({ app, p } = await launch());
  await p.waitForSelector("#text");
  assert.equal(await p.inputValue("#text"), "Eine Uhr klingelt.");
  assert.equal(await p.inputValue("#category"), "Offene Frage");
  assert(await p.inputValue("#story"));
  console.log(
    "Electron: Projekte, Auswahlvorschau, lokale Eingaben und Prozessneustart OK",
  );
} finally {
  await app.close();
  fs.rmSync(home, { recursive: true });
}
