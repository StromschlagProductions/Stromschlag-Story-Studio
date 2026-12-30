export function sucheEinrichten(eintraege: string[][]) {
  const feld = document.querySelector<HTMLInputElement>("#suchwort")!,
    box = feld.parentElement!,
    liste = box.querySelector(".results")!,
    statuszeile = box.querySelector("small")!;
  box.hidden = false;
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/ß/g, "ss")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const daten = eintraege.map(([url, h, t, b]) => ({
    url,
    h,
    t,
    titel: norm(h),
    text: norm(t + " " + b),
  }));
  function suche() {
    const frage = norm(feld.value);
    liste.replaceChildren();
    statuszeile.textContent = "";
    if (!frage) return;
    const woerter = frage.split(" ");
    const ergebnis = daten.filter((d) => {
      if (woerter.some((w) => w.length < 2))
        return (" " + d.titel + " " + d.text + " ").includes(" " + frage + " ");
      return woerter.every((w) => d.titel.includes(w) || d.text.includes(w));
    });
    const wert = (d: (typeof daten)[number]) =>
      d.titel.includes(frage)
        ? 3
        : d.text.startsWith(frage + " ")
          ? 2
          : d.text.includes(frage)
            ? 1
            : 0;
    ergebnis.sort((a, b) => wert(b) - wert(a));
    const gesehen = new Set();
    for (const d of ergebnis) {
      if (gesehen.has(d.h)) continue;
      gesehen.add(d.h);
      const a = document.createElement("a"),
        titel = document.createElement("span"),
        buch = document.createElement("small");
      a.className = "entry";
      a.href = d.url;
      titel.textContent = d.h;
      buch.textContent = d.t === d.h ? "Kapitelanfang" : d.t;
      a.append(titel, buch);
      liste.append(a);
    }
    statuszeile.textContent = gesehen.size
      ? gesehen.size + (gesehen.size === 1 ? " Fundstelle" : " Fundstellen")
      : "Kein Treffer im Lesebuch. Versuch einen kürzeren Begriff.";
  }
  feld.addEventListener("input", suche);
  feld.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && liste.firstElementChild)
      (liste.firstElementChild as HTMLElement).click();
  });
  suche();
}
