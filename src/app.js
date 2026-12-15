import { TEXTS, LIST_TEXTS } from "./texts.js";
import { openDb } from "./storage.js";
import { renderOpenList } from "./views/openList.js";
import { renderNewLoanForm } from "./views/newLoanForm.js";
import { renderReturnedList } from "./views/returnedList.js";
import { renderPlaceholder } from "./views/placeholder.js";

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
      renderPlaceholder(app, { title: LIST_TEXTS.backupTitle, go });
      break;
    default:
      renderOpenList(app, { go });
  }
}

async function start() {
  try {
    await openDb();
    go("list");
  } catch (err) {
    console.error(err);
    app.textContent = TEXTS.storageError;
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
