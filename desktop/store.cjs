const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const { randomUUID } = require("node:crypto");
function check(rows) {
  if (!Array.isArray(rows)) throw Error("Format");
  const ids = new Map();
  for (const r of rows) {
    if (
      !r ||
      !/^([a-f0-9]{8}-([a-f0-9]{4}-){3}[a-f0-9]{12})$/.test(r.id) ||
      ids.has(r.id) ||
      !["story", "note", "folder", "turn"].includes(r.kind) ||
      !Number.isSafeInteger(r.rev) ||
      r.rev < 1
    )
      throw Error("Eintrag");
    for (const k of [
      "title",
      "text",
      "story",
      "folder",
      "category",
      "request",
      "date",
    ])
      if (typeof r[k] !== "string") throw Error("Feld");
    ids.set(r.id, r.kind);
  }
  for (const r of rows)
    for (const k of ["story", "folder"])
      if (r[k] && ids.get(r[k]) !== k) throw Error("Bezug");
}
function open(file) {
  const db = new DatabaseSync(file);
  db.exec(
    "CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY, data TEXT NOT NULL)",
  );
  const all = () =>
    db
      .prepare("SELECT data FROM items ORDER BY rowid")
      .all()
      .map((row) => JSON.parse(row.data));
  const write = (r) =>
    db
      .prepare("INSERT OR REPLACE INTO items VALUES (?,?)")
      .run(r.id, JSON.stringify(r));
  const backup = (path) =>
    fs.writeFileSync(
      path,
      JSON.stringify({ format: "studio-1", items: all() }),
      { flag: "wx", mode: 0o600 },
    );
  return {
    all,
    backup,
    close: () => db.close(),
    save(r) {
      const rows = all(),
        old = rows.find((x) => x.id === r.id);
      if ((old?.rev || 0) !== r.rev || (old && old.kind !== r.kind))
        throw Error("Version");
      const next = { ...r, rev: r.rev + 1, date: new Date().toISOString() };
      check([...rows.filter((x) => x.id !== r.id), next]);
      write(next);
      return next;
    },
    restore(path) {
      const data = JSON.parse(fs.readFileSync(path, "utf8"));
      if (data.format !== "studio-1") throw Error("Version");
      check(data.items);
      backup(file + "." + randomUUID() + ".bak");
      db.exec("BEGIN IMMEDIATE");
      try {
        db.exec("DELETE FROM items");
        data.items.forEach(write);
        db.exec("COMMIT");
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
  };
}
module.exports = { open };
