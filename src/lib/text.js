export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function pulse(id) {
  /* Card -> phrase: scroll the quoted words into view and flash them,
     and flash the board card itself, so the click is always visible. */
  const m = document.querySelector('mark[data-field="' + id + '"]');
  const card = document.querySelector('article[data-field="' + id + '"]');
  if (card) {
    card.classList.add("flash");
    setTimeout(() => card.classList.remove("flash"), 1400);
  }
  if (!m) return;
  m.scrollIntoView({ block: "center", behavior: "smooth" });
  m.classList.add("pulse");
  setTimeout(() => m.classList.remove("pulse"), 1400);
}
