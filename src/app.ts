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
  id: "room",
  size: 18,
  marks: [] as string[],
  pos: {} as Record<string, number>,
  hint: 0,
  sound: 0,
  open: false,
  hidden: false,
};
let state = initial;
function status(msg: string) {
  $("#status").textContent = msg;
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
const scroll = $("#scroll"),
  article = $("article"),
  root = document.body.classList;
const search = $("input") as HTMLInputElement;
const narrow = matchMedia("(max-width: 1050px)");
const dialog = $("dialog") as HTMLDialogElement;
function modal(html: string) {
  $("dialog section").innerHTML = html;
  dialog.showModal();
}
const extra = api
  ? personal(api, { $, btn, modal, status, go, showAdvice })
  : null;
const historyIds: string[] = [];
let idx = -1,
  readingY = 0;
$("header").innerHTML =
  btn("nav", "panel-left", "", "Navigation") +
  '<img src="logo.svg" alt=""><div><strong>Stromschlag Story Studio</strong><small>Schreibwerkstatt für Hörspiele</small></div><small class="version">0.1.0 DEV</small><div class="tools">' +
  btn("read", "book-open", "<span>Lesemodus</span>", "Lesemodus") +
  btn("settings", "settings", "", "Einstellungen") +
  btn("help", "circle-help", "", "Hilfe") +
  btn("advice", "panel-right", "", "Beratung") +
  "</div>";
$("#search").insertAdjacentHTML("afterbegin", icon("search"));
const plain = (html: string) => {
  const el = document.createElement("template");
  el.innerHTML = html;
  return el.content.textContent || "";
};
const texts = all.map((p) =>
  [
    p.id,
    p.title,
    p.group,
    plain(p.html),
    ...Object.keys(topics).filter((t) => topics[t].includes(p.id)),
  ]
    .join(" ")
    .toLowerCase(),
);
const groups = [...new Set(all.filter((p) => p.lesson).map((p) => p.group))];
function menu() {
  const query = search.value.trim().toLowerCase();
  const items = (ps: Page[]) =>
    ps
      .map((p) =>
        link(p.id, (p.lesson ? "<small>" + p.id + "</small> " : "") + p.title),
      )
      .join("");
  const group = (title: string, ps: Page[]) =>
    ps.length
      ? `<details ${ps.some((p) => p.id === state.id) ? "open" : ""}><summary>${title}</summary>${items(ps)}</details>`
      : "";
  const nav = $("nav section");
  nav.innerHTML = query
    ? "<h5>Suchergebnisse</h5>" +
      (items(
        all.filter((_, i) =>
          query.split(/\s+/).every((w) => texts[i].includes(w)),
        ),
      ) || "Kein Treffer")
    : `
 <h5>Wissen</h5>
 ${link("home", icon("library") + "Bibliothek")}
 ${groups
   .map((g) =>
     group(
       g,
       all.filter((p) => p.group === g),
     ),
   )
   .join("")}
 ${link("works", icon("clapperboard") + "Werkanalysen")}
 ${["Filme und Serien", "Hörspiele"].map((g) => group(g, works(g))).join("")}
 ${link("sources", icon("book-open") + "Quellen")}
 <h5>Praxis</h5>${link("room", icon("headphones") + "Werkstatt")}
 <div class="sub">${link("room", "Zimmer 17")}</div>
 ${extra ? extra.menu() : ""}
 <h5>Lesezeichen</h5>${items(state.marks.map((id) => pages[id]).filter(Boolean)) || "<small>Mit dem Lesezeichen oben markierst du eine Seite.</small>"}`;
  nav
    .querySelectorAll("a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + state.id));
}
const works = (group: string) => all.filter((p) => p.group === group);
search.oninput = menu;
function bar() {
  const id = state.id,
    p = pages[id];
  $("#bar").innerHTML =
    btn("back", "chevron-left", "", "Zurück") +
    btn("forward", "chevron-right", "", "Vorwärts") +
    "<span>" +
    (p
      ? p.group +
        (p.lesson ? " / " + id : p.id === "room" ? " / Zimmer 17" : "")
      : "Persönlicher Bereich") +
    "</span>" +
    btn("minus", "", "A−", "Kleiner") +
    btn("plus", "", "A+", "Größer") +
    (p ? btn("mark", "bookmark", "", "Lesezeichen") : "");
  for (const [cmd, disabled] of Object.entries({
    back: idx <= 0,
    forward: idx >= historyIds.length - 1,
    minus: state.size <= 15,
    plus: state.size >= 27,
  }))
    ($("[data-action=" + cmd + "]") as HTMLButtonElement).disabled = disabled;
  $("[data-action=mark]")?.classList.toggle(
    "selected",
    state.marks.includes(id),
  );
  article.style.fontSize = state.size + "px";
}
function advice() {
  const p = pages[state.id];
  const [george, steven] = tips(p, state.hint, state.sound);
  $("#advisors").innerHTML =
    `<div class="row">${icon("messages-square")}<b>Studioberatung</b>${btn("advice", "x", "", "Schließen")}</div>
 ${extra?.portrait() || ""}<h5>Vorbereitete Tipps</h5>
 <section><strong>${icon("book-open")}George</strong><small>Dramaturgie</small><p>${george}</p></section>
 <section><strong>${icon("audio-lines")}Steven</strong><small>Regie & Klang</small><p>${steven}</p></section>`;
}
function render() {
  const p = pages[state.id];
  menu();
  bar();
  advice();
  article.className = p?.id === "room" ? "room" : "";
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
  if (p && extra) extra.actions();
  const restore = state.pos[state.id] || 0;
  scroll.scrollTop = restore;
  if (restore && document.fonts.status !== "loaded")
    document.fonts.ready.then(() => {
      if (state.id === p?.id) scroll.scrollTop = restore;
    });
}
function go(id: string, record = true) {
  if (!Object.hasOwn(pages, id) && !extra?.valid(id)) id = "room";
  if (idx >= 0)
    state.pos[state.id] = root.contains("reading")
      ? readingY
      : scroll.scrollTop;
  if (record) {
    historyIds.splice(++idx);
    historyIds.push(id);
  }
  $("[data-action=read]").classList.remove("selected");
  state.id = id;
  root.remove("navOpen", "adviceOpen", "reading");
  search.value = "";
  render();
  save();
}
scroll.onscroll = () => {
  if (!root.contains("reading")) {
    state.pos[state.id] = scroll.scrollTop;
    save();
  }
};
function showAdvice() {
  root.remove("navOpen", "reading", "hidden");
  state.hidden = false;
  save();
  if (narrow.matches) root.add("adviceOpen");
}
document.addEventListener("click", (event) => {
  const target = (event.target as Element).closest<HTMLElement>("a,button");
  if (!target) return;
  const href = target.getAttribute("href");
  if (href?.startsWith("#")) {
    event.preventDefault();
    dialog.close();
    go(href.slice(1));
    return;
  }
  const cmd = target.dataset.action;
  if (!cmd) return;
  if (cmd === "back" || cmd === "forward") {
    idx += cmd === "back" ? -1 : 1;
    go(historyIds[idx], false);
    return;
  }
  if (cmd === "nav" || cmd === "advice")
    $("[data-action=read]").classList.remove("selected");
  if (cmd === "nav") {
    root.remove("adviceOpen", "reading");
    root.toggle("navOpen");
  }
  if (cmd === "advice") {
    root.remove("navOpen", "reading");
    if (narrow.matches) root.toggle("adviceOpen");
    else state.hidden = root.toggle("hidden");
  }
  if (cmd === "read") {
    root.remove("navOpen", "adviceOpen");
    const y = scroll.scrollTop;
    if (root.toggle("reading")) readingY = y;
    else scroll.scrollTop = readingY;
    target.classList.toggle("selected", root.contains("reading"));
  }
  if (cmd === "mark") {
    state.marks = state.marks.includes(state.id)
      ? state.marks.filter((x) => x !== state.id)
      : [...state.marks, state.id];
    menu();
    bar();
  }
  if (cmd === "minus" || cmd === "plus") {
    state.size = Math.min(
      27,
      Math.max(15, state.size + (cmd === "plus" ? 1 : -1)),
    );
    bar();
  }
  if (cmd === "settings")
    modal(
      "<h2>Einstellungen</h2>Leseschrift " +
        btn("minus", "", "A−", "Kleiner") +
        btn("plus", "", "A+", "Größer") +
        "<p>Lesestand und Lesezeichen bleiben lokal auf diesem Gerät.</p>" +
        (extra?.settings() || ""),
    );
  if (cmd === "help")
    modal(
      "<h2>Stromschlag Story Studio</h2><p>Schreibwerkstatt für Hörspiele · 0.1.0 DEV</p><p>Öffne die Bibliothek oder suche nach einem Begriff wie „Leitung“. Mit den Pfeilen kehrst du zurück. In Zimmer 17 kannst du Hinweis und Klang einzeln ändern. Lies die Szene laut und vergleiche die Tipps rechts.</p><p>Der Lesemodus verbirgt die Seitenleisten. Über die Symbole oben holst du sie zurück.</p><p>" +
        link("sources") +
        " · " +
        link("home", "Übersicht") +
        "</p>© 2026 Stromschlag Productions",
    );
  if (/^(hint|sound)/.test(cmd)) {
    const field = cmd.startsWith("hint") ? "hint" : "sound";
    state[field] = Number(cmd.at(-1));
    const y = scroll.scrollTop;
    render();
    scroll.scrollTop = y;
    $("[data-action=" + cmd + "]").focus({ preventScroll: true });
  }
  save();
});
root.toggle("hidden", state.hidden);
go(state.id);
if (api) status("Persönliches Studio · lokal");
else if ("serviceWorker" in navigator) {
  status("Offlinepaket wird geladen …");
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => status("Offline verfügbar"))
    .catch(() => status("Offlinepaket nicht verfügbar"));
} else status("Offlinebetrieb benötigt HTTPS oder localhost");
