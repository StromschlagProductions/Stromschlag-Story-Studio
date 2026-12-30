import { unzipSync, strFromU8 } from "fflate";
export type Book = {
  html: Record<string, string>;
  images: Record<string, Blob>;
  index: string[][];
};
function check(value: unknown): asserts value {
  if (!value)
    throw Error("Das Archiv ist unvollständig, beschädigt oder inkompatibel.");
}
const filename = /^[a-zA-Z0-9_-]+\.(?:html|png|ttf|css|txt|js)$/;
function cleanPage(source: string) {
  // Das Paket liefert ausschließlich Daten. Inaktive Vorlagen laden keine Ressourcen.
  const t = document.createElement("template");
  t.innerHTML = source.slice(
    source.indexOf("<body>") + 6,
    source.lastIndexOf("</body>"),
  );
  for (const el of t.content.querySelectorAll("*")) {
    if (el.localName === "script") {
      el.remove();
      continue;
    }
    check(
      /^(header|nav|footer|article|main|aside|section|h[1-4]|p|blockquote|cite|b|i|strong|span|div|small|a|details|summary|label|input|img)$/.test(
        el.localName,
      ),
    );
    for (const attr of el.attributes)
      check(
        /^(open|hidden|checked|type|alt|class|lang|href|src|name|for|id|role|aria-current|aria-label|placeholder|autocomplete)$/.test(
          attr.name,
        ),
      );
    if (el.hasAttribute("src"))
      check(
        el.localName === "img" && /^[\w-]+\.png$/.test(el.getAttribute("src")!),
      );
    if (el.localName === "input")
      check(["radio", "search"].includes(el.getAttribute("type")!));
  }
  check(
    t.content.querySelector("header .brand") &&
      t.content.querySelector("main") &&
      t.content.querySelector("footer"),
  );
  return t;
}
export async function decode(data: Uint8Array): Promise<Book> {
  check(data.length <= 80000000);
  let size = 0;
  const files = unzipSync(data, {
    filter: (f) => {
      size += f.originalSize;
      check(size <= 150000000);
      return (
        f.name === "SHA256SUMS.txt" ||
        (f.name.startsWith("Lesebuch/") && filename.test(f.name.slice(9)))
      );
    },
  });
  check(files["SHA256SUMS.txt"]);
  const hashes = new Map(
    strFromU8(files["SHA256SUMS.txt"])
      .trim()
      .split(/\r?\n/)
      .map((line) => [line.slice(66), line.slice(0, 64)]),
  );
  check(hashes.size === Object.keys(files).length - 1);
  const html: Book["html"] = {},
    images: Book["images"] = {};
  const documents = new Map<string, HTMLTemplateElement>();
  for (const [path, digest] of hashes) {
    const bytes = files[path];
    check(bytes);
    const hash = await crypto.subtle.digest("SHA-256", new Uint8Array(bytes));
    check(
      Array.from(new Uint8Array(hash), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("") === digest,
    );
    const name = path.slice(9);
    if (name.endsWith(".html"))
      documents.set(name, cleanPage(strFromU8(bytes)));
    if (name.endsWith(".png"))
      images[name] = new Blob([new Uint8Array(bytes)], { type: "image/png" });
  }
  for (const name of ["index.html", "werkstatt.html", "bibliothek.html"])
    check(documents.has(name));
  function verify(url: string, current = "") {
    const [page, fragment] = url.split("#");
    const target = documents.get(page || current);
    check(target && (!fragment || target.content.getElementById(fragment)));
  }
  for (const [name, t] of documents) {
    for (const a of t.content.querySelectorAll("a[href]")) {
      const href = a.getAttribute("href")!;
      if (!href.startsWith("https://")) verify(href, name);
    }
    for (const image of t.content.querySelectorAll("img"))
      check(images[image.getAttribute("src")!]);
    html[name] = t.innerHTML;
  }
  const raw = strFromU8(files["Lesebuch/suche.js"]);
  const index = JSON.parse(
    raw.slice(raw.indexOf("=") + 1, raw.search(/;\s*const feld/)),
  );
  check(Array.isArray(index) && index.length);
  for (const row of index) {
    check(
      Array.isArray(row) &&
        row.length === 4 &&
        row.every((s) => typeof s === "string"),
    );
    verify(row[0]);
  }
  return { html, images, index };
}
// Eine Transaktion ersetzt das Paket erst nach vollständiger Prüfung.
export async function archive(book?: Book): Promise<Book | undefined> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("studio-lesebuch", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("ausgaben");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("ausgaben", book ? "readwrite" : "readonly");
      const store = tx.objectStore("ausgaben");
      const operation = book ? store.put(book, "aktiv") : store.get("aktiv");
      tx.oncomplete = () => {
        db.close();
        resolve(book || operation.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
