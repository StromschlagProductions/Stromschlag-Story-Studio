type Entry = {
  id: string;
  title: string;
  group: string;
  lesson?: boolean;
  evidence?: string;
};
export const finder =
  '<div class="finder" hidden><label for="suchwort">Im Lesebuch suchen</label><input id="suchwort" type="search" placeholder="z. B. Informationsverteilung oder INF-01" autocomplete="off"><small role="status"></small><div class="results"></div></div>';
const entry = (p: Entry) =>
  '<a class="entry" href="#' +
  p.id +
  '"><span>' +
  p.title +
  "</span><small>" +
  (p.lesson ? p.id : p.group) +
  "</small></a>";
export function publicPage(
  id: string,
  all: Entry[],
  personal: string,
  importer: string,
) {
  const sections = ["index.html", "bibliothek.html", "werkstatt.html"];
  const titles = ["Lesebuch", "Fachbibliothek", "Werkstatt"];
  const active =
    id === "room" || (personal && ["stories", "notes", "archive"].includes(id))
      ? 2
      : id === sections[0]
        ? 0
        : id === sections[2]
          ? 2
          : 1;
  const header =
    '<header id="oben"><div class="wrap"><a class="brand" href="index.html">Stromschlag Story Studio<small>Schreibwerkstatt für Hörspiele</small></a><nav aria-label="Hauptmenü">' +
    sections
      .map(
        (s, i) =>
          '<a href="' +
          s +
          '"' +
          (active === i ? ' aria-current="page"' : "") +
          ">" +
          titles[i] +
          "</a>",
      )
      .join("") +
    "</nav></div></header>";
  const footer =
    '<footer class="wrap"><span>Stromschlag Story Studio · Studiomenü</span><a href="#oben">Nach oben</a></footer>';
  const works = all.filter((p) => p.evidence);
  const lessons = all.filter((p) => p.lesson);
  const body =
    [
      `<section class="lead"><a class="bild" href="#INF-01"><img src="hall.svg" alt="Ein langer Flur mit einer angelehnten Tür"></a><div><div class="rubrik">Hörspiel &nbsp; / &nbsp; Spannung</div><h1><a href="#INF-01">Wer weiß was?</a></h1><p>Am einen Ende einer Leitung wird eine Tür verriegelt. Am anderen läuft ein Mixer. Für wen ist welches Geräusch verständlich?</p><div class="cta"><a class="button" href="#INF-01">Kapitel lesen</a><a class="inline" href="#works">Werkanalysen</a><a class="inline" href="werkstatt.html">Werkstatt</a></div></div></section>
 <div class="fannounce"><div><div class="rubrik">In der Fachbibliothek</div><h2><a class="ftoc" href="#home">Spannung und akustisches Erzählen</a></h2><p>Welche Information erreicht das Publikum zuerst? 34 Werkstattnotizen zum Erzählen und Verdichten.</p></div><div><a class="button" href="bibliothek.html">Zur Fachbibliothek</a></div></div>${finder}
 <div class="two shelf"><section><h2 class="bar">Werkanalysen</h2>${works.map(entry).join("")}</section><section><h2 class="bar">Fragen beim Schreiben</h2>${lessons.slice(1, 7).map(entry).join("")}</section></div>`,
      `<div class="intro"><div class="rubrik">Handwerk und Wirkung</div><h1>Fachbibliothek</h1><div class="shortcuts"><a class="inline" href="#home">Themen</a><a class="inline" href="#works">Werkanalysen</a><a class="inline" href="#sources">Quellen</a></div></div>${finder}<div class="two">${[lessons.slice(0, 17), lessons.slice(17)].map((group) => '<section><h2 class="bar">' + group[0].group + "</h2>" + group.map(entry).join("") + "</section>").join("")}</div><h2 class="bar fragen">Werkanalysen</h2>${works.map(entry).join("")}`,
      `<div class="intro"><div class="rubrik">Schreiben und ausprobieren</div><h1>Werkstatt</h1></div><section class="exercise"><div><div class="rubrik">Szenen vergleichen</div><h2><a href="#room">Zimmer 17</a></h2></div><div><p>Wie klingt eine leere Station, wenn ausgerechnet dort jemand klingelt? Verschiebe die Übergabe und verändere den Klang der Leitung.</p><a class="button" href="#room">Zur Übung</a></div></section><section class="exercise"><h2>Mein Studio</h2><div class="studio">${personal}<p><button data-action="tools">Studiomenü</button><button data-action="settings">Einstellungen</button></p>${importer}</div></section>`,
    ][sections.indexOf(id)] || "<article></article>";
  return header + '<main class="wrap">' + body + "</main>" + footer;
}
