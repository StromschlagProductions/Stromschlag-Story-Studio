import { archive, decode, type Book } from "./import";
import { sucheEinrichten } from "./suche";
import { publicPage } from "./public";
import { topics } from "./topics";
import { scene, tips } from "./room";
import { personal } from "./personal";
type Page = {
  id: string;
  title: string;
  html: string;
  group: string;
  lesson?: boolean;
  evidence?: string;
};
declare const PAGES: Record<string, Page>, ICONS: Record<string, string>;
const pages = PAGES,
  icons = ICONS,
  all = Object.values(pages);
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const icon = (name: string) =>
  name ? '<svg aria-hidden="true" ' + icons[name] : "";
const btn = (action: string, image: string, label = "", title = label) =>
  `<button data-action="${action}" title="${title}" aria-label="${title}">${icon(image)}${label}</button>`;
const link = (id: string, label = pages[id].title) =>
  `<a href="#${id}">${label}</a>`;
const api = (window as any).studio;
const key = "stromschlag-studio-v1";
const initial = {
  id: "index.html",
  size: 18,
  marks: [] as string[],
  pos: {} as Record<string, number>,
  hint: 0,
  sound: 0,
  open: false,
  hidden: false,
};
let state = initial,
  timer = 0;
function status(msg: string) {
  const el = $("#status");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(timer);
  timer = window.setTimeout(() => (el.hidden = true), 3200);
}
try {
  state = { ...initial, ...JSON.parse(localStorage.getItem(key) || "{}") };
} catch {
  status("Lesestand nicht verfügbar");
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    status("Lesestand nicht gespeichert");
  }
}

const dialog = $("#menu") as HTMLDialogElement;
const advice = $("#beratung") as HTMLDialogElement;
function modal(html: string) {
  $("#menu section").innerHTML = html;
  dialog.showModal();
}
const extra = api
  ? personal(api, { $, btn, modal, status, go, showAdvice })
  : null;
const historyIds: string[] = [];
let idx = -1;
const works = (group: string) => all.filter((x) => x.group === group);
const groups = [...new Set(all.filter((p) => p.lesson).map((p) => p.group))];
const root = document.documentElement;
const shell = $("#scroll");
const plain = (html: string) => {
  const el = document.createElement("template");
  el.innerHTML = html;
  return el.content.textContent || "";
};
const catalog = all.map((p) => [
  "#" + p.id,
  p.title,
  p.group,
  p.id +
    " " +
    plain(p.html) +
    " " +
    Object.keys(topics)
      .filter((t) => topics[t].includes(p.id))
      .join(" "),
]);
let book: Book | undefined;
let images: Record<string, string> = {};
let offline = api ? "Lokale Ausgabe" : "Offlinepaket wird geladen …";
const start = "index.html";
const bookPage = (id: string) => Object.hasOwn(book?.html || {}, id);
const publicIds = [start, "bibliothek.html", "werkstatt.html"];
const known = (id: string) =>
  publicIds.includes(id) ||
  bookPage(id) ||
  Object.hasOwn(pages, id) ||
  extra?.valid(id);
function editor() {
  const p = pages[state.id];
  const article = $("main article");
  if (!p) extra?.editor(state.id);
  else if (p.id === "room") {
    article.innerHTML =
      scene(p.html, state.hint, state.sound, icon) +
      `<details id="more" ${state.open ? "open" : ""}><summary>Originalszene, Vergleich und Vertiefung</summary>${p.html}</details>`;
    const more = $("#more") as HTMLDetailsElement;
    more.ontoggle = () => {
      state.open = more.open;
      save();
    };
  } else {
    const related = all.filter(
      (x) => x.evidence && x.html.includes("#" + p.id + '"'),
    );
    article.innerHTML =
      `<h5>${p.evidence || (p.lesson ? p.id + " · Werkstattnotiz" : p.group)}</h5><h1>${p.title}</h1>${p.html}` +
      (p.id === "home"
        ? "<h2>Themen</h2>" +
          Object.entries(topics)
            .filter(([, ids]) => ids.length)
            .map(
              ([name, ids]) =>
                "<details><summary>" +
                name +
                "</summary>" +
                ids.map((id) => "<p>" + link(id) + "</p>").join("") +
                "</details>",
            )
            .join("") +
          groups
            .map(
              (g) =>
                "<h2>" +
                g +
                "</h2>" +
                all
                  .filter((x) => x.group === g)
                  .map(
                    (x) => "<p>" + link(x.id, x.id + " · " + x.title) + "</p>",
                  )
                  .join(""),
            )
            .join("")
        : "") +
      (p.id === "works"
        ? ["Filme und Serien", "Hörspiele"]
            .map(
              (g) =>
                "<h2>" +
                g +
                "</h2>" +
                works(g)
                  .map((x) => "<p>" + link(x.id) + "</p>")
                  .join(""),
            )
            .join("")
        : "") +
      (p.lesson || p.evidence
        ? "<hr>" +
          [
            ...related.map((x) => link(x.id)),
            link("room"),
            link("sources", "Quellen und Belegstatus"),
          ].join(" · ")
        : "");
  }

  article.classList.add("studio");
  if (!p)
    article.insertAdjacentHTML(
      "beforeend",
      '<div class="picks">' + extra!.menu() + "</div>",
    );
  if (p?.id === "room")
    article.insertAdjacentHTML(
      "beforeend",
      btn("advice", "messages-square", "George und Steven"),
    );
}
function tools() {
  const id = state.id;
  const marks = state.marks
    .filter(known)
    .map((key) => {
      const title = bookPage(key)
        ? plain(book!.html[key].match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || key)
        : pages[key]?.title || key;
      return link(key, title.replaceAll("&", "&amp;").replaceAll("<", "&lt;"));
    })
    .join("");
  modal(
    "<h2>Schreibwerkstatt</h2><small>0.2.0 DEV · " +
      offline +
      "</small><p>" +
      btn("back", "chevron-left", "Zurück") +
      btn("forward", "chevron-right", "Vorwärts") +
      btn("minus", "", "A−", "Kleiner") +
      btn("plus", "", "A+", "Größer") +
      btn(
        "read",
        "book-open",
        root.classList.contains("reading-mode")
          ? "Lesemodus beenden"
          : "Lesemodus",
      ) +
      (extra?.valid(id)
        ? ""
        : btn(
            "mark",
            "bookmark",
            state.marks.includes(id)
              ? "Lesezeichen entfernen"
              : "Lesezeichen setzen",
          )) +
      "</p>" +
      link("room", "Zimmer 17") +
      link("home", "34 Werkstattnotizen") +
      link("works") +
      link("sources") +
      btn("advice", "messages-square", "George und Steven") +
      (extra?.menu() || "") +
      (!extra?.valid(id) ? extra?.actions() || "" : "") +
      "<h3>Lesezeichen</h3>" +
      (marks || "Noch keine Lesezeichen.") +
      "<h3>Lesebuch</h3>" +
      importControl() +
      btn("settings", "settings", "Einstellungen") +
      "<p>Das Menü öffnet sich auch über den Untertitel oder Alt+M.</p>",
  );
  for (const [cmd, disabled] of [
    ["back", idx <= 0],
    ["forward", idx + 1 >= historyIds.length],
  ] as const)
    ($("#menu [data-action=" + cmd + "]") as HTMLButtonElement).disabled =
      disabled;
}
function importControl() {
  return (
    "<label>Privates Lesebuch " +
    (book ? "aktualisieren" : "importieren") +
    '<input type="file" accept=".zip" class="import"></label><small>Nur auf diesem Gerät. Das ZIP bleibt bei dir. Bei einer Aktualisierung wird die bisherige Leseausgabe ersetzt.</small><p role="status" class="progress"></p>'
  );
}
function showAdvice() {
  dialog.close();
  const [g, s] = tips(pages[state.id], state.hint, state.sound);
  $("#advisors").innerHTML =
    "<h2>George und Steven</h2>" +
    (extra?.portrait() || "") +
    "<small>Vorbereitete Tipps</small><h3>George</h3><p>" +
    g +
    "</p><h3>Steven</h3><p>" +
    s +
    "</p>";
  advice.showModal();
}
function size() {
  root.style.fontSize = (state.size / 18) * 100 + "%";
}
function mount(next: Book) {
  Object.values(images).forEach((url) => URL.revokeObjectURL(url));
  images = Object.fromEntries(
    Object.entries(next.images).map(([name, blob]) => [
      name,
      URL.createObjectURL(blob),
    ]),
  );
  book = next;
}
let generation = 0;
function render(anchor = "", position = state.pos[state.id] || 0) {
  const token = ++generation;
  const id = state.id;
  const imported = bookPage(id);
  size();
  if (imported) {
    const t = document.createElement("template");
    t.innerHTML = book!.html[id];
    for (const img of t.content.querySelectorAll("img"))
      img.src = images[img.getAttribute("src")!];
    shell.replaceChildren(t.content);
  } else {
    shell.innerHTML = publicPage(id, all, extra?.menu() || "", importControl());
    if (!publicIds.includes(id)) editor();
  }
  const opener = $("footer span");
  opener.setAttribute("role", "button");
  opener.tabIndex = 0;
  opener.title = "Studiomenü (Alt+M)";
  opener.onclick = tools;
  opener.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") tools();
  };
  $(".brand small").title = "Studiomenü (Alt+M)";
  document.title =
    ($("main h1")?.textContent || "Lesebuch") + " · Stromschlag Story Studio";
  if ($("#suchwort")) sucheEinrichten([...(book?.index || []), ...catalog]);
  const jump = () => {
    if (generation !== token) return;
    const dest = anchor && document.getElementById(anchor);
    if (dest && shell.contains(dest)) {
      for (let e: HTMLElement | null = dest; e; e = e.parentElement)
        if (e instanceof HTMLDetailsElement) e.open = true;
      dest.scrollIntoView();
    } else window.scrollTo(0, position);
  };
  jump();
  Promise.all([
    document.fonts.ready,
    ...Array.from(shell.querySelectorAll("img"), (img) =>
      img.decode().catch(() => {}),
    ),
  ]).then(jump);
}
function go(path: string, record = true) {
  dialog.close();
  advice.close();
  const [id, anchor] = path.split("#");
  const next = id || state.id;
  if (!known(next)) return;
  if (idx >= 0) state.pos[state.id] = scrollY;
  if (record) {
    historyIds.splice(++idx);
    historyIds.push(next);
    if (idx === 0) history.replaceState({ idx }, "");
    else history.pushState({ idx }, "");
  }
  const same = state.id === next && !!anchor;
  state.id = next;
  root.classList.remove("reading-mode");
  if (same && document.getElementById(anchor)) {
    const el = document.getElementById(anchor)!;
    el.closest("details")?.setAttribute("open", "");
    el.scrollIntoView();
  } else render(anchor);
  save();
}
window.addEventListener("popstate", (e) => {
  if (Number.isInteger(e.state?.idx) && historyIds[e.state.idx]) {
    idx = e.state.idx;
    go(historyIds[idx], false);
  }
});
history.scrollRestoration = "manual";
window.addEventListener("keydown", (e) => {
  if (e.altKey && e.key.toLowerCase() === "m") {
    e.preventDefault();
    tools();
  }
  if (e.key === "Escape" && !dialog.open && !advice.open)
    root.classList.remove("reading-mode");
});
window.addEventListener("scroll", () => {
  if (idx >= 0) {
    state.pos[state.id] = scrollY;
    save();
  }
});
document.addEventListener("change", async (e) => {
  const input = e.target as HTMLInputElement;
  if (!input.matches("input.import") || !input.files?.length) return;
  const output =
    input.parentElement!.parentElement!.querySelector<HTMLElement>(
      ".progress",
    )!;
  input.disabled = true;
  output.textContent = "Prüfe Lesebuch …";
  try {
    const next = await decode(
      new Uint8Array(await input.files[0].arrayBuffer()),
    );
    await archive(next);
    mount(next);
    go(start);
    status(
      "Privates Lesebuch gespeichert · " +
        Object.keys(next.html).length +
        " Seiten",
    );
  } catch {
    output.textContent =
      "Import fehlgeschlagen. Prüfe ZIP, Prüfsummen, Verweise und Speicherplatz.";
  } finally {
    input.disabled = false;
    input.value = "";
  }
});
document.addEventListener("click", (e) => {
  if ((e.target as Element).matches(".brand small")) {
    e.preventDefault();
    tools();
    return;
  }
  const el = (e.target as Element).closest<HTMLElement>("a,button");
  if (!el) return;
  const href = el.getAttribute("href");
  if (href) {
    if (href.startsWith("https://")) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
      return;
    }
    e.preventDefault();
    const id = href.slice(1);
    go(href.startsWith("#") && known(id) ? id : href);
    return;
  }
  const cmd = el.dataset.action;
  if (!cmd) return;
  if (cmd === "tools") tools();
  if (cmd === "back" || cmd === "forward") {
    history.go(cmd === "back" ? -1 : 1);
  }
  if (cmd === "advice") showAdvice();
  if (cmd === "settings")
    modal(
      "<h2>Einstellungen</h2>" +
        importControl() +
        (extra?.settings() || "") +
        "<p>0.2.0 DEV · © 2026 Stromschlag Productions</p>",
    );
  if (cmd === "read") {
    dialog.close();
    root.classList.toggle("reading-mode");
  }
  if (cmd === "plus" || cmd === "minus") {
    state.size = Math.min(
      27,
      Math.max(15, state.size + (cmd === "plus" ? 1 : -1)),
    );
    size();
    dialog.close();
  }
  if (cmd === "mark") {
    state.marks = state.marks.includes(state.id)
      ? state.marks.filter((x) => x !== state.id)
      : [...state.marks, state.id];
    dialog.close();
  }
  if (/^(hint|sound)/.test(cmd)) {
    state[cmd.startsWith("hint") ? "hint" : "sound"] = Number(cmd.at(-1));
    render("", scrollY);
    $("[data-action=" + cmd + "]").focus({ preventScroll: true });
  }
  save();
});
async function init() {
  try {
    const local = await archive();
    if (local) mount(local);
  } catch {
    status("Privates Lesebuch derzeit nicht verfügbar");
  }
  // Nur lokale Sonderausgaben können eine bereits beigelegte Datenkopie nutzen.
  const seed = document.querySelector<HTMLTemplateElement>("#local-book");
  if (!book && seed && location.protocol === "file:") {
    try {
      const contents = Uint8Array.from(atob(seed.content.textContent!), (c) =>
        c.charCodeAt(0),
      );
      const local = await decode(contents);
      mount(local);
      await archive(local);
    } catch {
      status("Lokale Ausgabe konnte nicht dauerhaft gespeichert werden.");
    }
  }
  seed?.remove();
  // Persönliche Entwürfe bleiben bei einem Neustart direkt erreichbar.
  go(
    extra?.valid(state.id) ||
      (performance
        .getEntriesByType("navigation")
        .some((n) => (n as PerformanceNavigationTiming).type === "reload") &&
        known(state.id))
      ? state.id
      : start,
  );
  if (!api && location.protocol === "file:") offline = "Lokale Ausgabe";
  else if (!api && "serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("./sw.js");
      await navigator.serviceWorker.ready;
      offline = "Offline verfügbar";
    } catch {
      offline = "Offlinepaket nicht verfügbar";
    }
  }
}
init();
