// All user-visible interface text lives here so the language can change in one place.
export const TEXTS = {
  appTitle: "Kölcsönkövető",
  emptyApp: "Még nincs mit mutatni.",
  storageError: "A tároló nem érhető el.",
};

// Elapsed time in plain words, e.g. { unit: "week", count: 3 } -> "3 hét". Pure: no browser APIs.
const ELAPSED_UNITS = { day: "nap", week: "hét", month: "hónap" };
export function formatElapsed({ unit, count }) {
  if (unit === "day" && count === 0) return "ma";
  return `${count} ${ELAPSED_UNITS[unit]}`;
}

export const FORM_TEXTS = {
  title: "Új kölcsön",
  who: "Kinek",
  what: "Mit (pénz esetén az összeg is ide, pl. 10 000 Ft)",
  date: "Mikor",
  save: "Mentés",
  back: "Vissza",
  errors: {
    whoRequired: "Add meg, kinek adtad kölcsön.",
    whatRequired: "Add meg, mit adtál kölcsön.",
    dateInvalid: "Adj meg érvényes dátumot.",
    dateFuture: "A dátum nem lehet a jövőben.",
    saveFailed: "A mentés nem sikerült.",
  },
};

export const LIST_TEXTS = {
  title: "Kint lévő dolgok",
  newLoan: "Új kölcsön",
  returnedLink: "Visszaadottak",
  backupLink: "Mentés",
  back: "Vissza",
  empty: "Nincs kint semmi. Az „Új kölcsön” gombbal rögzíthetsz egyet.",
  loadFailed: "A lista betöltése nem sikerült.",
  returnedTitle: "Visszaadottak",
  backupTitle: "Mentés és visszaállítás",
  placeholder: "Ez a képernyő még készül.",
  returnButton: "Visszakaptam",
  undoMessage: "Visszaadottnak jelölve.",
  undoButton: "Visszavonás",
  returnFailed: "A visszaadás mentése nem sikerült.",
  returnedEmpty: "Még nincs visszaadott dolog.",
  returnedOn: "Visszakapva",
  lentOn: "kölcsönadva",
  restoreButton: "Mégis kint van",
  restoreFailed: "A visszaállítás nem sikerült.",
};
