// Backup screen: export all loans to a file, import a file to replace all loans (after confirmation).
import { BACKUP_TEXTS as B, LIST_TEXTS, importErrorText } from "../texts.js";
import { toLocalDateString } from "../logic/dates.js";
import { exportBackup, importBackup } from "../backup.js";
import { listLoans } from "../storage.js";
import { parseImport } from "../logic/backup.js";

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** Start a browser download of `text` as a file called `name`. */
function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = el("a", { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/** Render the backup screen into `container`. `go(screen)` switches screens. */
export function renderBackupScreen(container, { go }) {
  const today = () => toLocalDateString(new Date());
  const message = el("p", { className: "error", role: "alert" });
  const note = el("p", { className: "note", role: "status" });
  const confirmBox = el("div", { className: "confirm" });

  const say = (text, isError) => {
    message.textContent = isError ? text : "";
    note.textContent = isError ? "" : text;
  };

  const exportButton = el("button", { type: "button", className: "action" }, B.exportButton);
  exportButton.addEventListener("click", async () => {
    exportButton.disabled = true;
    confirmBox.replaceChildren();
    try {
      const text = await exportBackup(today());
      download(`${B.fileNamePrefix}-${today()}.json`, text);
      say(B.exportDone(JSON.parse(text).loans.length), false);
    } catch (err) {
      console.error("Export failed", err);
      say(B.exportFailed, true);
    } finally {
      exportButton.disabled = false;
    }
  });

  const fileInput = el("input", { type: "file", accept: ".json,application/json", id: "import-file" });
  fileInput.addEventListener("change", async () => {
    confirmBox.replaceChildren();
    say("", true);
    const file = fileInput.files[0];
    if (!file) return;
    let text;
    let currentCount;
    try {
      text = await file.text();
      currentCount = (await listLoans()).length;
    } catch (err) {
      console.error("Reading the import file failed", err);
      say(B.readFailed, true);
      fileInput.value = "";
      return;
    }
    // Check the file first so an invalid one is refused before any question is asked.
    const check = parseImport(text, today());
    if (!check.ok) {
      say(importErrorText(check), true);
      fileInput.value = "";
      return;
    }
    const yes = el("button", { type: "button", className: "danger" }, B.confirmYes);
    const no = el("button", { type: "button" }, B.confirmNo);
    no.addEventListener("click", () => {
      confirmBox.replaceChildren();
      fileInput.value = "";
    });
    yes.addEventListener("click", async () => {
      yes.disabled = true;
      no.disabled = true;
      try {
        const result = await importBackup(text, today());
        if (!result.ok) {
          say(importErrorText(result), true);
        } else {
          say(B.importDone(result.count), false);
        }
      } catch (err) {
        console.error("Import failed", err);
        say(B.importFailed, true);
      }
      confirmBox.replaceChildren();
      fileInput.value = "";
    });
    confirmBox.replaceChildren(
      el("p", { role: "alert" }, B.confirmQuestion(currentCount, check.loans.length)),
      el("div", { className: "row" }, yes, no),
    );
  });

  const back = el("button", { type: "button", onclick: () => go("list") }, LIST_TEXTS.back);
  container.replaceChildren(
    back,
    el("h1", {}, LIST_TEXTS.backupTitle),
    el("h2", {}, B.exportTitle),
    el("p", { className: "hint" }, B.exportHint),
    exportButton,
    el("h2", {}, B.importTitle),
    el("p", { className: "hint" }, B.importHint),
    el("label", { htmlFor: "import-file" }, B.importLabel),
    fileInput,
    confirmBox,
    message,
    note,
  );
}
