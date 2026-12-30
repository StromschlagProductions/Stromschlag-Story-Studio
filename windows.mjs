import fs from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import Zip from "adm-zip";
import * as PE from "resedit";
const require = createRequire(import.meta.url);
const version = require("electron/package.json").version;
const artifact = "electron-v" + version + "-win32-x64.zip";
const root = "out/Windows",
  name = "Stromschlag Story Studio";
fs.mkdirSync("out", { recursive: true });
const zip = process.env.ELECTRON_ZIP || "out/" + artifact;
if (!fs.existsSync(zip))
  execFileSync("curl" + (process.platform === "win32" ? ".exe" : ""), [
    "-fLsS",
    "--retry",
    "3",
    "-o",
    zip,
    "https://github.com/electron/electron/releases/download/v" +
      version +
      "/" +
      artifact,
  ]);
if (
  createHash("sha256").update(fs.readFileSync(zip)).digest("hex") !==
  require("electron/checksums.json")[artifact]
)
  throw Error("Electron-Prüfsumme falsch");
fs.rmSync(root, { recursive: true, force: true });
new Zip(zip).extractAllTo(root, true);
const exe = PE.NtExecutable.from(fs.readFileSync(root + "/electron.exe"), {
  ignoreCert: true,
});
const res = PE.NtExecutableResource.from(exe);
const group = PE.Resource.IconGroupEntry.fromEntries(res.entries)[0];
PE.Resource.IconGroupEntry.replaceIconsForResource(
  res.entries,
  group.id,
  group.lang,
  PE.Data.IconFile.from(fs.readFileSync("desktop/icon.ico")).icons.map(
    (i) => i.data,
  ),
);
const v = PE.Resource.VersionInfo.fromEntries(res.entries)[0];
v.setFileVersion(0, 2, 0, 0, 1033);
v.setProductVersion(0, 2, 0, 0, 1033);
v.setStringValues(
  { lang: 1033, codepage: 1200 },
  {
    ProductName: name,
    FileDescription: name,
    CompanyName: "Stromschlag Productions",
    LegalCopyright: "© 2026 Stromschlag Productions",
    InternalName: name,
    OriginalFilename: name + ".exe",
    ProductVersion: "0.2.0 DEV",
    FileVersion: "0.2.0 DEV",
  },
);
v.outputToResourceEntries(res.entries);
res.outputResource(exe);
fs.writeFileSync(root + "/" + name + ".exe", Buffer.from(exe.generate()));
fs.unlinkSync(root + "/electron.exe");
fs.rmSync(root + "/resources/default_app.asar", { force: true });
const app = root + "/resources/app";
fs.mkdirSync(app + "/desktop", { recursive: true });
for (const f of [
  "main.cjs",
  "store.cjs",
  "codex.cjs",
  "preload.cjs",
  "icon.ico",
])
  fs.copyFileSync("desktop/" + f, app + "/desktop/" + f);
fs.writeFileSync(
  app + "/package.json",
  JSON.stringify({
    name: "stromschlag-story-studio",
    productName: name,
    version: "0.2.0-dev",
    main: "desktop/main.cjs",
  }),
);
fs.cpSync("dist", app + "/dist", { recursive: true });
const output = new Zip();
output.addLocalFolder(root);
output.writeZip("out/Stromschlag-Story-Studio-0.2.0-DEV-Windows-x64.zip");
