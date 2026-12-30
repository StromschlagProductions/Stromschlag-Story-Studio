import { chromium } from "playwright-core";
import fs from "node:fs";
import { createServer } from "node:http";
import { once } from "node:events";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { open } from "../desktop/store.cjs";
import { client } from "../desktop/codex.cjs";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "studio-tests-"));
const dbfile = tmp + "/test.sqlite";
let db = open(dbfile);
const story = db.save({
  id: randomUUID(),
  title: "PRIVATE_TEST_MARKER",
  text: "Szene",
  date: "",
  story: "",
  folder: "",
  category: "Geschichte",
  request: "",
  rev: 0,
  kind: "story",
});
for (const [kind, category] of [
  ["note", "Entscheidung"],
  ["turn", "Antwort"],
])
  db.save({
    ...story,
    id: randomUUID(),
    story: story.id,
    rev: 0,
    kind,
    category,
    request: "Frage",
  });
const saved = db.all();
db.backup(tmp + "/copy.json");
db.close();
db = open(dbfile);
assert.deepEqual(db.all(), saved);
db.save({ ...story, text: "Version 2" });
db.restore(tmp + "/copy.json");
assert.deepEqual(db.all(), saved);
assert.throws(() => db.restore(dbfile));
assert.deepEqual(db.all(), saved);
db.close();
console.log(
  "SQLite: Neustart, Entscheidung, Gespräch und Wiederherstellung OK",
);
const cli = client();
assert.match((await cli.run(tmp + "/missing")).error, /fehlt/);
if (process.platform !== "win32") {
  const fake = tmp + "/fake";
  function script(code) {
    fs.writeFileSync(fake, "#!/bin/sh\n" + code, { mode: 0o700 });
  }
  script("exit 1");
  assert.match((await cli.run(fake)).error, /Anmeldung/);
  script(
    'cat >/dev/null; echo \'{"type":"item.completed","item":{"type":"agent_message","text":"TEST"}}\'',
  );
  assert.equal((await cli.run(fake, "Frage")).text, "TEST");
  script("echo 429 >&2; exit 1");
  assert.match((await cli.run(fake, "Frage")).error, /limit/);
  script("sleep 20");
  const wait = cli.run(fake, "Frage");
  setTimeout(cli.stop, 150);
  assert.match((await wait).error, /Abgebrochen/);
  console.log("CLI-Testdouble: Anmeldung, Antwort, Limit und Abbruch OK");
}
fs.rmSync(tmp, { recursive: true });
const server = createServer((req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  if (!fs.readdirSync("dist").includes(file)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "content-type",
    {
      js: "text/javascript",
      css: "text/css",
      html: "text/html",
      svg: "image/svg+xml",
      png: "image/png",
    }[file.split(".").pop()] || "application/octet-stream",
  );
  res.end(fs.readFileSync("dist/" + file));
}).listen(0, "127.0.0.1");
await once(server, "listening");
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const p = await b.newPage({ viewport: { width: 1440, height: 960 } });
  p.setDefaultTimeout(5000);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err));
  const action = (name) =>
    p
      .locator("[data-action=" + name + "]")
      .first()
      .click();
  await p.goto("http://127.0.0.1:" + server.address().port);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.context().setOffline(true);
  await p.reload();
  const tools = async () => {
    await p.keyboard.press("Alt+m");
    await p.waitForSelector("#menu[open]");
  };
  const menuAction = async (name) => {
    await tools();
    await action(name);
  };
  await p.waitForSelector(".lead");
  assert.equal(await p.locator("header nav a").count(), 3);
  assert.equal(await p.locator('[href="#notes"]').count(), 0);
  await p.click('nav [href="werkstatt.html"]');
  await p.locator('main [href="#room"]').first().click();
  assert.equal(await p.locator("h1").innerText(), "Zimmer 17");
  assert.equal(await p.locator('[href="#notes"]').count(), 0);
  const scenes = new Set();
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      await action("hint" + i);
      await action("sound" + j);
      const s = await p.locator(".script").innerText();
      assert.equal(s.includes("KOLLEGE"), i !== 2);
      if (i !== 2)
        assert.equal(
          s.indexOf("KOLLEGE") < s.indexOf("NACHTSCHWESTER"),
          i === 0,
        );
      assert(s.includes(["KINDERSTIMME", "Keine Antwort", "Rauschen"][j]));
      scenes.add(s);
    }
  assert.equal(scenes.size, 9);
  await p.locator("#more summary").click();
  await menuAction("read");
  assert(!(await p.locator("nav").isVisible()));
  await menuAction("read");
  assert(await p.locator("#more").evaluate((el) => el.open));
  await menuAction("plus");
  assert.equal(
    await p.evaluate(() =>
      Math.round(
        (parseFloat(getComputedStyle(document.documentElement).fontSize) * 18) /
          16,
      ),
    ),
    19,
  );
  await menuAction("mark");
  await p.evaluate(() => scrollTo(0, 420));
  await p.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("stromschlag-studio-v1")).pos.room ===
      420,
  );
  await p.reload();
  await p.waitForFunction(() => scrollY === 420);
  await tools();
  assert.equal(
    (await p.innerText("[data-action=mark]")).trim(),
    "Lesezeichen entfernen",
  );
  await p.keyboard.press("Escape");
  await p.click('nav [href="bibliothek.html"]');
  await p.fill("#suchwort", "Mixer");
  await p.click('.results a[href="#INF-01"]');
  await p.click('article a[href="#AKU-01"]');
  await menuAction("back");
  await p.waitForSelector('h1:text("Wer weiß was?")');
  assert.equal(await p.locator("h1").innerText(), "Wer weiß was?");
  await menuAction("forward");
  await p.waitForSelector('h1:text("Telefon, Funk und Aufnahmen")');
  assert.equal(
    await p.locator("h1").innerText(),
    "Telefon, Funk und Aufnahmen",
  );
  await p.click('nav [href="bibliothek.html"]');
  const ids = await p
    .locator("main .entry")
    .evaluateAll((nodes) => nodes.map((a) => a.hash.slice(1)));
  assert.equal(new Set(ids).size, 39);
  for (const id of [...ids, "sources", "works", "room"]) {
    await p.click('nav [href="bibliothek.html"]');
    await p.fill("#suchwort", id);
    await p.click('.results a[href="#' + id + '"]');
    assert((await p.innerText("article")).length > 120);
  }
  for (const width of [1440, 768]) {
    for (const scale of [1, 1.25, 1.5]) {
      await p.setViewportSize({
        width: Math.floor(width / scale),
        height: Math.floor(960 / scale),
      });
      for (const sel of ["body", "#scroll", ".script", "fieldset", "header"])
        assert(
          await p
            .locator(sel)
            .first()
            .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
          sel + width + scale,
        );
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Offline: 34 Artikel, 5 Analysen, Suche, Verweise, Lesezeichen, Lesemodus, Schrift, 9 Varianten und 6 Ansichtsbreiten OK",
  );
} finally {
  await b.close();
  server.close();
}
