// "New loan" form: who (with name suggestions), what, date, save.
import { FORM_TEXTS as T } from "../texts.js";
import { toLocalDateString } from "../logic/dates.js";
import { validateNewLoan, suggestNames } from "../logic/loans.js";
import { addLoan, listLoans } from "../storage.js";

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function field(labelText, input, errorNode) {
  return el("div", { className: "field" }, el("label", {}, labelText, input), errorNode);
}

/** Render the form into `container`. `onSaved(loan)` runs after a save, `onCancel()` on "Back". */
export function renderNewLoanForm(container, { onSaved, onCancel } = {}) {
  const today = toLocalDateString(new Date());
  const who = el("input", { type: "text", name: "who", autocomplete: "off", autocapitalize: "words" });
  const what = el("input", { type: "text", name: "what", autocomplete: "off" });
  const date = el("input", { type: "date", name: "loanDate", value: today, max: today });
  const suggestions = el("div", { className: "suggestions" });
  const whoError = el("p", { className: "error", role: "alert" });
  const whatError = el("p", { className: "error", role: "alert" });
  const dateError = el("p", { className: "error", role: "alert" });
  const formError = el("p", { className: "error", role: "alert" });
  const save = el("button", { type: "submit" }, T.save);
  const form = el(
    "form",
    { noValidate: true },
    field(T.who, who, whoError),
    suggestions,
    field(T.what, what, whatError),
    field(T.date, date, dateError),
    formError,
    save,
  );

  let loansForSuggestions = [];
  listLoans()
    .then((loans) => {
      loansForSuggestions = loans;
      showSuggestions();
    })
    .catch((err) => console.error("Could not load names for suggestions", err));

  function showSuggestions() {
    const names = suggestNames(loansForSuggestions, who.value);
    suggestions.replaceChildren(
      ...names.map((name) =>
        el("button", {
          type: "button",
          className: "suggestion",
          textContent: name,
          onclick: () => {
            who.value = name;
            showSuggestions();
            what.focus();
          },
        }),
      ),
    );
  }
  who.addEventListener("input", showSuggestions);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    for (const n of [whoError, whatError, dateError, formError]) n.textContent = "";
    const result = validateNewLoan({ who: who.value, what: what.value, loanDate: date.value }, toLocalDateString(new Date()));
    if (!result.ok) {
      whoError.textContent = result.errors.who ? T.errors.whoRequired : "";
      whatError.textContent = result.errors.what ? T.errors.whatRequired : "";
      if (result.errors.loanDate) {
        dateError.textContent = result.errors.loanDate === "future" ? T.errors.dateFuture : T.errors.dateInvalid;
      }
      return;
    }
    save.disabled = true;
    try {
      const loan = await addLoan(result.loan);
      if (onSaved) onSaved(loan);
    } catch (err) {
      console.error("Saving the loan failed", err);
      formError.textContent = T.errors.saveFailed;
      save.disabled = false;
    }
  });

  const back = el("button", { type: "button", onclick: () => onCancel && onCancel() }, T.back);
  container.replaceChildren(back, el("h1", {}, T.title), form);
  who.focus();
}
