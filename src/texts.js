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

export const BACKUP_TEXTS = {
  exportTitle: "Mentés fájlba",
  exportHint: "Az összes kölcsön (a visszaadottak is) egyetlen fájlba kerül. Tedd el biztonságos helyre.",
  exportButton: "Mentés fájlba",
  exportDone: (count) => `A mentés elkészült (${count} kölcsön). Nézd meg a letöltések között.`,
  exportFailed: "A mentés nem sikerült.",
  fileNamePrefix: "kolcsonkoveto-mentes",
  importTitle: "Visszaállítás fájlból",
  importHint: "A visszaállítás az összes jelenlegi adatot lecseréli a fájl tartalmára.",
  importLabel: "Mentésfájl kiválasztása",
  readFailed: "A fájl nem olvasható.",
  confirmQuestion: (current, incoming) =>
    `Most ${current} kölcsön van az appban, a fájlban ${incoming}. A visszaállítás az összeset lecseréli. Folytatod?`,
  confirmYes: "Igen, cseréld le",
  confirmNo: "Mégse",
  importDone: (count) => `Visszaállítva: ${count} kölcsön.`,
  importFailed: "A visszaállítás nem sikerült, a régi adatok megmaradtak.",
  importErrors: {
    "not-json": "Ez nem mentésfájl (nem olvasható adat)",
    "bad-format": "Ez nem mentésfájl",
    "unknown-version": "A mentésfájl verziója ismeretlen",
    "bad-loan": "A fájl egyik kölcsöne hibás",
    "duplicate-id": "A fájlban kétszer szerepel ugyanaz a kölcsön",
    "empty-who": "A fájl egyik kölcsönéből hiányzik, hogy kinek",
    "empty-what": "A fájl egyik kölcsönéből hiányzik, hogy mit",
    "bad-loan-date": "A fájl egyik kölcsönének hibás a dátuma",
    "future-loan-date": "A fájl egyik kölcsönének a dátuma a jövőben van",
    "bad-returned-date": "A fájl egyik kölcsönének hibás a visszaadás dátuma",
    "returned-before-loan": "A fájl egyik kölcsöne előbb lett visszaadva, mint kölcsönadva",
  },
  importErrorUnknown: "A fájl érvénytelen",
  importErrorTail: "A meglévő adatok nem változtak.",
};

/** User-facing text for a failed import check ({ code, index? }); pure, no browser APIs. */
export function importErrorText({ code, index }) {
  const base = BACKUP_TEXTS.importErrors[code] ?? BACKUP_TEXTS.importErrorUnknown;
  const where = index === undefined ? "" : ` (${index + 1}. tétel)`;
  return `${base}${where}. ${BACKUP_TEXTS.importErrorTail}`;
}

/** Header line about the last export; `status` is { date, highlighted } from logic/exportStatus.js. */
export function formatLastExport({ date, highlighted }) {
  const value = date ?? "még nem volt";
  return `${highlighted ? "⚠ " : ""}Utolsó mentés: ${value}`;
}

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
