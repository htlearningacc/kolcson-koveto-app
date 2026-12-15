import { TEXTS } from "./texts.js";
import { getMeta, openDb, setMeta } from "./storage.js";
import { requestPersistentOnce } from "./persist.js";
import { renderOpenList } from "./views/openList.js";
import { renderNewLoanForm } from "./views/newLoanForm.js";
import { renderReturnedList } from "./views/returnedList.js";
import { renderBackupScreen } from "./views/backupScreen.js";

const app = document.getElementById("app");

// Simple screen switching: the first screen is the open loans list.
function go(screen) {
  switch (screen) {
    case "newLoan":
      renderNewLoanForm(app, { onSaved: () => go("list"), onCancel: () => go("list") });
      break;
    case "returned":
      renderReturnedList(app, { go });
      break;
    case "backup":
      renderBackupScreen(app, { go });
      break;
    default:
      renderOpenList(app, { go });
  }
}

async function start() {
  try {
    await openDb();
    go("list");
    // First launch only: ask the browser to keep the data; a refusal is not an error.
    await requestPersistentOnce({
      getMeta,
      setMeta,
      persist: navigator.storage && navigator.storage.persist ? () => navigator.storage.persist() : undefined,
    });
  } catch (err) {
    console.error(err);
    if (!app.hasChildNodes()) app.textContent = TEXTS.storageError;
  }
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("sw.js");
    } catch (err) {
      console.error("Service worker registration failed", err);
    }
  }
}

start();
