// First screen: open loans, oldest first, with elapsed time and links to the other screens.
import { LIST_TEXTS as T, formatElapsed } from "../texts.js";
import { toLocalDateString } from "../logic/dates.js";
import { elapsedParts, sortOpenLoans } from "../logic/elapsed.js";
import { markReturned, restoreLoan } from "../logic/returns.js";
import { listLoans, updateLoan } from "../storage.js";

export const UNDO_MS = 5000;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/**
 * Render the open loans list into `container`. `go(screen)` switches screens.
 * `justReturned` (the loan as it was before it was returned) shows the undo message for UNDO_MS.
 */
export async function renderOpenList(container, { go, justReturned = null }) {
  const header = el(
    "nav",
    { className: "topnav" },
    el("button", { type: "button", onclick: () => go("returned") }, T.returnedLink),
    el("button", { type: "button", onclick: () => go("backup") }, T.backupLink),
  );
  const newButton = el("button", { type: "button", className: "primary", onclick: () => go("newLoan") }, T.newLoan);
  const body = el("div");
  const message = el("p", { className: "error", role: "alert" });
  container.replaceChildren(header, el("h1", {}, T.title), message, body, newButton);

  const refresh = (extra = {}) => renderOpenList(container, { go, ...extra });

  if (justReturned) {
    const undo = el(
      "div",
      { className: "undo", role: "status" },
      el("span", {}, T.undoMessage),
      el(
        "button",
        {
          type: "button",
          onclick: async () => {
            try {
              await updateLoan(restoreLoan(justReturned));
            } catch (err) {
              console.error("Undo failed", err);
              undo.remove();
              message.textContent = T.restoreFailed;
              return;
            }
            refresh();
          },
        },
        T.undoButton,
      ),
    );
    container.append(undo);
    // Only the message goes away; the loan stays returned and can be restored from the Returned list.
    setTimeout(() => undo.remove(), UNDO_MS);
  }

  let loans;
  try {
    loans = await listLoans();
  } catch (err) {
    console.error("Could not load loans", err);
    body.append(el("p", { className: "error", role: "alert" }, T.loadFailed));
    return;
  }
  const open = sortOpenLoans(loans);
  if (open.length === 0) {
    body.append(el("p", { className: "hint" }, T.empty));
    return;
  }
  const today = toLocalDateString(new Date());
  const list = el("ul", { className: "loans" });
  for (const loan of open) {
    const returnButton = el(
      "button",
      {
        type: "button",
        className: "return",
        onclick: async () => {
          returnButton.disabled = true;
          try {
            await updateLoan(markReturned(loan, toLocalDateString(new Date())));
          } catch (err) {
            console.error("Marking the loan as returned failed", err);
            message.textContent = T.returnFailed;
            returnButton.disabled = false;
            return;
          }
          refresh({ justReturned: loan });
        },
      },
      T.returnButton,
    );
    list.append(
      el(
        "li",
        {},
        el(
          "div",
          { className: "row" },
          el(
            "div",
            {},
            el("strong", {}, loan.who),
            " — ",
            loan.what,
            el("div", { className: "meta" }, `${loan.loanDate} · ${formatElapsed(elapsedParts(loan.loanDate, today))}`),
          ),
          returnButton,
        ),
      ),
    );
  }
  body.append(list);
}
