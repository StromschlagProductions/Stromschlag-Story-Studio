// Nur lokal mit privatem Paket ausführen. Bilder bleiben außerhalb des Projekts.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import Zip from "adm-zip";
const [, , input, output] = process.argv;
const folder = path.resolve(output);
assert(!folder.startsWith(process.cwd()));
fs.mkdirSync(folder, { recursive: true });
const zip = new Zip(input);
const targets = [
  "index",
  "landers",
  "bibliothek",
  "field",
  "field-08",
  "werkstatt",
];
const server = createServer((req, res) => {
  const [, source, name] = req.url.split("/");
  if (!/^[\w.-]+$/.test(name) || !name.includes(".") || name.startsWith("."))
    return res.writeHead(404).end();
  const data =
    source === "original"
      ? zip.readFile("Lesebuch/" + name)
      : fs.existsSync("dist/" + name) && fs.readFileSync("dist/" + name);
  if (!data) return res.writeHead(404).end();
  res.setHeader(
    "content-type",
    {
      js: "text/javascript",
      css: "text/css",
      html: "text/html; charset=utf-8",
      png: "image/png",
      svg: "image/svg+xml",
    }[name.split(".").pop()] || "application/octet-stream",
  );
  res.end(data);
}).listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const results = [];
try {
  const ctx = await browser.newContext({
    serviceWorkers: "block",
    viewport: null,
  });
  await ctx.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(base + "/")
      ? route.continue()
      : route.abort(),
  );
  const original = await ctx.newPage(),
    app = await ctx.newPage();
  const sessions = await Promise.all(
    [original, app].map((p) => ctx.newCDPSession(p)),
  );
  await app.goto(base + "/studio/index.html");
  await app.click('nav [href="werkstatt.html"]');
  await app.setInputFiles(".import", input);
  await app.waitForSelector(".lead", { timeout: 10000 });
  await app.reload();
  await app.waitForSelector(".lead");
  await app.mouse.move(0, 0);
  for (const name of targets) {
    await original.goto(base + "/original/" + name + ".html");
    if (name !== "index") {
      if (name === "field")
        await app.locator(".brand").evaluate((a) => a.click());
      await app
        .locator('[href="' + name + '.html"]')
        .first()
        .evaluate((a) => a.click());
    }
    await app.waitForFunction(() => window.scrollY === 0);
    for (const width of [1440, 1024, 390])
      for (const zoom of [1, 1.25, 1.5]) {
        const key = name + "-" + width + "-" + zoom;
        await Promise.all(
          sessions.map((s) =>
            s.send("Emulation.setDeviceMetricsOverride", {
              width: Math.round(width / zoom),
              height: Math.round((width === 390 ? 844 : 960) / zoom),
              deviceScaleFactor: zoom,
              mobile: false,
            }),
          ),
        );
        await Promise.all([original, app].map((p) => p.mouse.move(0, 0)));
        const images = await Promise.all(
          [original, app].map(async (p, i) => {
            await p.evaluate(async () => {
              await Promise.all(
                [...document.images].map((img) => img.decode()),
              );
              await document.fonts.ready;
              await new Promise((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolve()),
                ),
              );
            });
            assert.equal(
              await p.evaluate(() => innerWidth),
              Math.round(width / zoom),
            );
            const png = Buffer.from(
              (
                await sessions[i].send("Page.captureScreenshot", {
                  format: "png",
                })
              ).data,
              "base64",
            );
            assert(Math.abs(png.readUInt32BE(16) - width) <= 1);
            fs.writeFileSync(
              path.join(folder, key + (i ? "-studio" : "-original") + ".png"),
              png,
            );
            return png;
          }),
        );
        const equal = images[0].equals(images[1]);
        results.push({ name, width, zoom, equal });
        if (!equal) console.log("Abweichung", key);
      }
    console.log(name, results.length);
  }
  fs.writeFileSync(
    path.join(folder, "vergleich.json"),
    JSON.stringify(results, null, 2),
  );
  assert(results.every((r) => r.equal));
} finally {
  await browser.close();
  server.close();
}
