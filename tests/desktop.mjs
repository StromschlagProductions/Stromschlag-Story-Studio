import { _electron as electron } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const home = fs.mkdtempSync(path.join(os.tmpdir(), "studio-profile-"));
// Nur der synthetische Testprozess darf Anfragen aus diesem Test empfangen.
const fake = process.platform === "linux";
if (fake)
  fs.writeFileSync(
    path.join(home, "codex"),
    `#!/bin/sh
if [ "$1" = login ]; then exit 0; fi
cat >/dev/null
echo '{"type":"item.completed","item":{"type":"agent_message","text":"Testantwort zur Uhr"}}'
`,
    { mode: 0o700 },
  );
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
      PATH: fake ? home + ":" + process.env.PATH : process.env.PATH,
      HOME: home,
      XDG_CONFIG_HOME: home,
      APPDATA: home,
    },
  });
  const p = await app.firstWindow();
  await p.waitForSelector("header strong");
  p.setDefaultTimeout(5000);
  return { app, p };
}
let { app, p } = await launch();
try {
  for (const zoom of [1, 1.25, 1.5, 1]) {
    await app.evaluate(
      ({ BrowserWindow }, value) =>
        BrowserWindow.getAllWindows()[0].webContents.setZoomFactor(value),
      zoom,
    );
    await p.waitForFunction(
      (value) => Math.abs(window.devicePixelRatio / value - 1) < 0.02,
      zoom,
    );
    assert(
      await p
        .locator("#scroll")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    if (process.env.STUDIO_SHOTS)
      await app.evaluate(
        async ({ BrowserWindow }, file) => {
          const wc = BrowserWindow.getAllWindows()[0].webContents;
          await wc.executeJavaScript(
            "new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))",
          );
          const image = await wc.capturePage();
          process.getBuiltinModule("fs").writeFileSync(file, image.toPNG());
        },
        path.join(process.env.STUDIO_SHOTS, "desktop-" + zoom + ".png"),
      );
  }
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
  if (fake) {
    await p.click("[data-action=send]");
    await p.waitForSelector("#chat pre");
    assert.equal(await p.innerText("#chat pre"), "Testantwort zur Uhr");
  } else await p.click("dialog form button");
  await app.close();
  ({ app, p } = await launch());
  await p.waitForSelector("#text");
  assert.equal(await p.inputValue("#text"), "Eine Uhr klingelt.");
  assert.equal(await p.inputValue("#category"), "Offene Frage");
  assert(await p.inputValue("#story"));
  await app.evaluate(
    ({ dialog }, file) => {
      dialog.showSaveDialog = async () => ({ filePath: file });
      dialog.showOpenDialog = async () => ({ filePaths: [file] });
      dialog.showMessageBox = async () => ({ response: 1 });
    },
    path.join(home, "backup.json"),
  );
  await p.click("[data-action=settings]");
  await p.click("[data-action=backup]");
  await p.waitForFunction(
    () => document.querySelector("#result")?.textContent === "Gesichert",
  );
  await p.click("dialog form button");
  await p.fill("#text", "Zweite Fassung");
  await p.click("[data-action=settings]");
  await p.click("[data-action=restore]");
  await p.waitForFunction(
    () => document.querySelector("#text")?.value === "Eine Uhr klingelt.",
  );
  if (fake) {
    if (!(await p.isVisible("nav"))) await p.click("[data-action=nav]");
    await p.click('[href="#archive"]');
    await p.click("article a");
    await p.click("[data-action=talk]");
    assert.equal(await p.inputValue("#material"), "Testantwort zur Uhr");
  }
  console.log(
    "Electron: Projekte, Auswahlvorschau, lokale Eingaben und Prozessneustart OK",
  );
} finally {
  await app.close();
  fs.rmSync(home, { recursive: true });
}
