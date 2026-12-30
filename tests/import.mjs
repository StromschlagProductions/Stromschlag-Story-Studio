import { _electron as electron } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import Zip from "adm-zip";
import { createHash } from "node:crypto";
const home = fs.mkdtempSync(path.join(os.tmpdir(), "studio-import-"));
const archive = path.resolve(process.argv[2]);
let app, p;
async function start() {
  app = await electron.launch({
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
    },
  });
  p = await app.firstWindow();
  p.setDefaultTimeout(10000);
  await p.waitForSelector("header .brand");
  await p.context().setOffline(true);
}
const menu = () => p.keyboard.press("Alt+m");
async function load(file) {
  await menu();
  await p.setInputFiles("#menu .import", file);
  await p.waitForSelector("#menu:not([open])", { state: "attached" });
  await p.waitForSelector('img[src^="blob:"]');
}
try {
  await start();
  await menu();
  await p.click('#menu [href="#notes"]');
  await p.click("[data-action=note]");
  await p.fill("#text", "PRIVATE_TEST_MARKER");
  await load(archive);
  await p.fill("#suchwort", "Donuts");
  assert((await p.locator(".results a").count()) > 0);
  await p.click('main a[href="field.html"]');
  await p.locator('[href="field-08.html"]').first().click();
  await p.click("#quelle summary");
  await p.click("label[for=de]");
  assert(
    (await p.isVisible(".sprachtext.de")) &&
      !(await p.isVisible(".sprachtext.en")),
  );
  await p.click("label[for=en]");
  assert(
    !(await p.isVisible(".sprachtext.de")) &&
      (await p.isVisible(".sprachtext.en")),
  );
  await menu();
  await p.click("[data-action=mark]");
  await app.close();
  await start();
  await p.waitForSelector('img[src^="blob:"]');
  await menu();
  assert(await p.locator('#menu [href="#field-08.html"]').count());
  await p.keyboard.press("Escape");
  const z = new Zip(archive);
  const name = "Lesebuch/index.html";
  const updated = Buffer.from(
    z
      .readAsText(name)
      .replace(
        "</main>",
        '<p id="aktualisiert">PRIVATE_TEST_MARKER</p></main>',
      ),
  );
  z.updateFile(name, updated);
  const file = path.join(home, "update.zip");
  z.writeZip(file);
  await menu();
  await p.setInputFiles("#menu .import", file);
  await p.waitForSelector('#menu .progress:text("fehlgeschlagen")');
  assert.equal(await p.locator("#aktualisiert").count(), 0);
  await p.keyboard.press("Escape");
  const hash = createHash("sha256").update(updated).digest("hex");
  z.updateFile(
    "SHA256SUMS.txt",
    Buffer.from(
      z
        .readAsText("SHA256SUMS.txt")
        .replace(/^\w{64}  Lesebuch\/index\.html/m, hash + "  " + name),
    ),
  );
  z.writeZip(file);
  await load(file);
  await p.waitForSelector("#aktualisiert");
  await menu();
  await p.click('#menu [href="#notes"]');
  await p.locator("article p a").first().click();
  assert.equal(await p.inputValue("#text"), "PRIVATE_TEST_MARKER");
  console.log(
    "Privater Offline-Import, Suche, Sprachwechsel, Neustart, Lesezeichen, fehlerhaftes und gültiges Update, Datenerhalt OK",
  );
} finally {
  await app?.close();
  fs.rmSync(home, { recursive: true });
}
