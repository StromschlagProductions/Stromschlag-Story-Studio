import fs from "node:fs";
import { createHash } from "node:crypto";
import { build } from "esbuild";
import { marked } from "marked";
import assert from "node:assert/strict";
const read = (p) => fs.readFileSync(p, "utf8").replaceAll("\r", "");
const pages = {},
  icons = {};
for (const name of "book-open library clapperboard headphones bookmark chevron-left chevron-right chevron-down settings circle-help search panel-right panel-left audio-lines mic radio lightbulb notebook-pen messages-square folder pen-line book-marked maximize minimize x list music-2 volume-2 clock arrow-right rotate-ccw files".split(
  " ",
)) {
  icons[name] = read("node_modules/lucide-static/icons/" + name + ".svg")
    .split("<svg")
    .at(-1);
}
const add = (id, title, group, md, extra = {}) => {
  assert(!pages[id], id);
  const html = marked.parse(md).replace(/href="([^"]+)"/g, (_, url) => {
    if (url.startsWith("https://"))
      return 'target="_blank" rel="noopener noreferrer" href="' + url + '"';
    const dest = url.includes("#")
      ? url.split("#")[1].toUpperCase()
      : {
          SPANNUNG: "SPN-01",
          VERDICHTUNG: "VER-01",
          README: "home",
          BACKLOG: "plan",
          "ZIMMER-17": "room",
          WERKANALYSEN: "works",
          QUELLEN: "sources",
        }[url.split("/").pop().split(".")[0]];
    assert(dest, url);
    return 'href="#' + dest + '"';
  });
  pages[id] = { id, title, group, html, ...extra };
};
for (const file of ["SPANNUNG", "VERDICHTUNG"]) {
  const [intro, ...items] = read("wissen/" + file + ".md").split(/<a id="/);
  for (const item of items) {
    const [anchor, head, ...body] = item.trim().split("\n").filter(Boolean);
    const [id, title] = head.slice(3).split(" · ");
    assert.equal(anchor, id.toLowerCase() + '"></a>');
    add(id, title, intro.split("\n")[0].slice(2), body.join("\n\n"), {
      lesson: true,
    });
  }
}
assert(Object.keys(pages).length >= 34);
const [intro, ...works] = read("wissen/WERKANALYSEN.md").split("\n## ");
add("works", "Werkanalysen", "Bibliothek", intro.slice(intro.indexOf("\n")));
works.forEach((s, i) =>
  add(
    "film" + i,
    s.split("**")[1].split(" · ")[0],
    i < 3 ? "Filme und Serien" : "Hörspiele",
    "## " + s,
    { evidence: i === 3 ? "Sekundäranalyse" : "Werkbefund und Interpretation" },
  ),
);
for (const [id, file] of Object.entries({
  sources: "wissen/QUELLEN",
  room: "werkstatt/ZIMMER-17",
  home: "README",
  plan: "docs/BACKLOG",
})) {
  let md = read(file + ".md");
  if (id === "home")
    md =
      "# Bibliothek\n" +
      md.split("## Direkt ausprobieren")[1].split("## Projekt weiterführen")[0];
  add(
    id,
    md.split("\n")[0].slice(2),
    id === "room" ? "Werkstatt" : "Bibliothek",
    md.slice(md.indexOf("\n")),
  );
}
for (const p of Object.values(pages))
  for (const [, id] of p.html.matchAll(/href="#([^"]+)"/g))
    assert(Object.hasOwn(pages, id), id);
fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist");
for (const file of [
  "index.html",
  "lesen.css",
  "fflate.txt",
  "Inter-OFL.txt",
  "Lora-OFL.txt",
  "Inter_400Regular.ttf",
  "Inter_700Bold.ttf",
  "Lora_400Regular.ttf",
  "Lora_400Regular_Italic.ttf",
  "Lora_700Bold.ttf",
  "style.css",
  "manifest.webmanifest",
  "logo.svg",
  "icon.png",
  "hall.svg",
  "CourierPrime-Regular.ttf",
  "OFL.txt",
])
  fs.copyFileSync("src/" + file, "dist/" + file);
fs.copyFileSync("node_modules/lucide-static/LICENSE", "dist/Lucide.txt");
await build({
  entryPoints: ["src/app.ts"],
  bundle: true,
  outfile: "dist/app.js",
  define: { PAGES: JSON.stringify(pages), ICONS: JSON.stringify(icons) },
});
const files = fs.readdirSync("dist");
const hash = createHash("sha256");
for (const f of files) {
  const bytes = fs.readFileSync("dist/" + f);
  assert(
    !bytes.includes("PRIVATE_TEST_MARKER") &&
      !bytes.includes("BEGIN PRIVATE KEY") &&
      !bytes.includes("const eintraege=[[") &&
      !bytes.includes('id="local-book"'),
    f,
  );
  hash.update(bytes);
}
fs.writeFileSync(
  "dist/sw.js",
  'const cacheName="studio-' +
    hash.digest("hex") +
    '",files=' +
    JSON.stringify(["./", ...files]) +
    ";\n" +
    read("src/sw.js"),
);
