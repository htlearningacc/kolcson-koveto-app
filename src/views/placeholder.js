// Placeholder screen for features built in later tasks (Returned list, backup).
import { LIST_TEXTS as T } from "../texts.js";

export function renderPlaceholder(container, { title, go }) {
  const back = Object.assign(document.createElement("button"), { type: "button", textContent: T.back });
  back.addEventListener("click", () => go("list"));
  const h = Object.assign(document.createElement("h1"), { textContent: title });
  const p = Object.assign(document.createElement("p"), { textContent: T.placeholder });
  container.replaceChildren(back, h, p);
}
