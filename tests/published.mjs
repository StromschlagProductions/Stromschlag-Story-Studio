import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import fs from "node:fs";
const root = new URL(process.argv[2]);
assert(root.protocol === "https:");
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/google-chrome",
  args: ["--disable-dev-shm-usage"],
});
try {
  const p = await b.newPage();
  const response = await p.goto(root.href, { waitUntil: "load" });
  assert(response.ok());
  await p.waitForSelector("main .lead img");
  for (const name of ["app.js", "lesen.css", "sw.js"]) {
    const deployed = await p.request.get(new URL(name, root).href);
    assert(
      deployed.ok() &&
        (await deployed.body()).equals(fs.readFileSync("dist/" + name)),
      name,
    );
  }
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.context().setOffline(true);
  await p.reload();
  await p.waitForSelector(".lead");
  await p.fill("#suchwort", "INF-01");
  await p.click('.results [href="#INF-01"]');
  assert.equal(await p.innerText("h1"), "Wer weiß was?");
  await p.click('nav [href="werkstatt.html"]');
  await p.locator('main [href="#room"]').first().click();
  await p.click("[data-action=sound2]");
  assert((await p.innerText(".script")).includes("Rauschen"));
  console.log(
    "Öffentliche Web-App, Build-Vergleich, Offline-Neustart, Suche und Übung OK",
    p.url(),
  );
} finally {
  await b.close();
}
