// Returned list: loans that came back, newest return first, each restorable to the open list.
import { LIST_TEXTS as T } from "../texts.js";
import { restoreLoan, sortReturnedLoans } from "../logic/returns.js";
import { listLoans, updateLoan } from "../storage.js";

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** Render the Returned list into `container`. `go(screen)` switches screens. */
export async function renderReturnedList(container, { go }) {
  const back = el("button", { type: "button", onclick: () => go("list") }, T.back);
  const message = el("p", { className: "error", role: "alert" });
  const body = el("div");
  container.replaceChildren(back, el("h1", {}, T.returnedTitle), message, body);

  let loans;
  try {
    loans = await listLoans();
  } catch (err) {
    console.error("Could not load loans", err);
    message.textContent = T.loadFailed;
    return;
  }
  const returned = sortReturnedLoans(loans);
  if (returned.length === 0) {
    body.append(el("p", { className: "hint" }, T.returnedEmpty));
    return;
  }
  const list = el("ul", { className: "loans" });
  for (const loan of returned) {
    const restore = el(
      "button",
      {
        type: "button",
        className: "return",
        onclick: async () => {
          restore.disabled = true;
          try {
            await updateLoan(restoreLoan(loan));
          } catch (err) {
            console.error("Restoring the loan failed", err);
            message.textContent = T.restoreFailed;
            restore.disabled = false;
            return;
          }
          renderReturnedList(container, { go });
        },
      },
      T.restoreButton,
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
            el("div", { className: "meta" }, `${T.returnedOn}: ${loan.returnedDate} · ${T.lentOn}: ${loan.loanDate}`),
          ),
          restore,
        ),
      ),
    );
  }
  body.append(list);
}
