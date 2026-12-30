const timing = ["Vorher", "Danach", "Gar nicht"];
const sounds = [
  "Mit Kinderstimme",
  "Ohne Kinderstimme",
  "Offene Leitung mit Rauschen",
];
// Spätere freigegebene Aufnahmen je Kombination von Hinweis und Ton.
const recordings: Record<string, string> = {};
export function scene(
  html: string,
  h: number,
  s: number,
  icon: (name: string) => string,
) {
  const source = document.createElement("template");
  source.innerHTML = html;
  const [, place, call, nurse, click, voice, message] = Array.from(
    source.content.querySelectorAll("p"),
    (p) => p.innerHTML,
  );
  const choices = (
    key: string,
    values: string[],
    active: number,
    title: string,
  ) =>
    `<fieldset><legend>${title}</legend><div>${values.map((name, i) => `<button data-action="${key + i}" aria-pressed="${active === i}">${name}</button>`).join("")}</div></fieldset>`;
  const line = [
    voice,
    "<strong>PAUSE</strong> · Keine Antwort.",
    "<strong>SFX</strong> · Offene Leitung. Gleichmäßiges Rauschen.",
  ][s];
  const note = '<p class="cue">' + message + "</p>";
  const audio = recordings[h + "-" + s];
  return `<div class="intro"><div class="rubrik">Hörspielübung &nbsp; / &nbsp; 01</div><h1>Zimmer 17</h1><div>Spannung durch Informationsverteilung</div></div>
 <div class="choices">${choices("hint", timing, h, "Zeitpunkt des Hinweises")}${choices("sound", sounds, s, "Akustische Darstellung")}</div>
 <div class="script" aria-live="polite"><div class="sceneTitle">${icon("radio")} Die Szene <small>${icon("clock")} 02:13 Uhr</small></div>
 <p>${place.replace(", 02:13 Uhr", "")}</p>${h === 0 ? note : ""}<p>${call}</p><p>${nurse}</p><p>${click}</p><p>${line}</p>${h === 1 ? note : ""}</div>
 ${audio ? '<audio controls src="' + audio + '"></audio>' : ""}
 <p>Weiterlesen · <a href="#INF-01">Wer weiß was?</a> · <a href="#AKU-01">Telefon, Funk und Aufnahmen</a></p>`;
}
export function tips(
  page:
    { id: string; title: string; html: string; lesson?: boolean } | undefined,
  h: number,
  s: number,
) {
  if (page?.id === "room")
    return [
      [
        "Du weißt schon vor dem Ruf, dass das Zimmer leer ist. Ab welchem Ton wird der Alltag unheimlich?",
        "Die Übergabe kommt spät. Welcher Moment bekommt im Rückblick eine neue Bedeutung?",
        "Ohne die Übergabe fehlt der Widerspruch. Was könnte die Schwester trotzdem stutzig machen?",
      ][h],
      [
        "Lass das Kind ganz selbstverständlich sprechen. Wie wirkt die Bitte, wenn die Stimme überhaupt nicht gruselig klingt?",
        "Halte nach dem Knacken die Stille aus. Wie lange wartet die Schwester, bevor sie noch einmal fragt?",
        "Das Rauschen lässt eine technische Störung vermuten. Was müsste darin zu hören sein, damit sie aufsteht?",
      ][s],
    ];
  const question = page?.html.match(
    /Hörprobe im Kopf<\/strong> · ([^<]+)/,
  )?.[1];
  if (page?.lesson)
    return [
      question || "Wessen Entscheidung verändert die Szene?",
      page.id.startsWith("VER") || page.id.startsWith("MET")
        ? "Lies beide Fassungen laut. Welcher Atemzug oder Rhythmus geht beim Schnitt verloren?"
        : "Spiele die Miniatur zweimal. Lass beim zweiten Mal den deutlichsten Klang weg. Was bleibt verständlich?",
    ];
  if (page?.id.startsWith("film"))
    return [
      "Was weiß die Hauptfigur in „" + page.title + "“ früher als die anderen?",
      "Versetze die Hörposition zu einer anderen Figur. Welches Detail verschwindet?",
    ];
  return [
    "Welche Entscheidung deiner Figur möchtest du besser verstehen?",
    "Schließ die Augen. Mit welchem Geräusch würdest du den Ort eröffnen?",
  ];
}
