import React, { useEffect, useState } from "react";
import { titleCase } from "../lib/format.js";

export function checklistItems(fields, edits) {
  edits = edits || {};
  const items = [];
  fields.forEach((f) => {
    if (f.status !== "confirmed") return;
    /* A manual brief edit is the user's word: the checklist follows it. */
    const val = edits[f.id] !== undefined ? edits[f.id] : f.value;
    if (f.id === "deliverable") {
      /* "Deliver the a 5-page website" is bad English: an edit that already
         starts with a/an/the takes no extra article. */
      const v = String(val).toLowerCase();
      const t = /^(a|an|the)\s/.test(v) ? "Deliver " + v : "Deliver the " + v;
      items.push({ t, s: f.quote });
    }
    else if (f.id === "page_count") items.push({ t: val + " built and signed off", s: f.quote });
    else if (f.id === "features") String(val).split(", ").forEach((x) => items.push({ t: x + " working", s: f.quote }));
    else if (f.id === "platform") items.push({ t: "Runs on " + titleCase(String(val)), s: f.quote });
    else if (f.id === "definition_of_done") items.push({ t: val + " completed", s: f.quote });
  });
  return items;
}

export default function Checklist({ fields, edits }) {
  const items = checklistItems(fields, edits);
  const [done, setDone] = useState(() => new Set());
  const key = items.map((i) => i.t).join("|");
  /* A new result is a new list: start unticked again. */
  useEffect(() => { setDone(new Set()); }, [key]);
  const doneCount = items.filter((_, i) => done.has(i)).length;

  function toggle(i) {
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <div className="card">
      <div className="card-head">
        <h2>Deliverables</h2>
        <span className="meta">{items.length ? doneCount + " of " + items.length + " done" : "confirmed lines only"}</span>
      </div>
      <div className="card-body">
        <ul className="checklist">
          {items.length === 0 && (
            <li className="empty">Nothing can be listed yet. The request does not confirm a single deliverable.</li>
          )}
          {items.map((it, i) => (
            <li
              key={i}
              className={done.has(i) ? "done" : ""}
              role="checkbox"
              aria-checked={done.has(i)}
              tabIndex={0}
              onClick={() => toggle(i)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(i); } }}
            >
              <span className={"box" + (done.has(i) ? " on" : "")} aria-hidden="true">{done.has(i) ? "\u2713" : ""}</span>
              <span><b>{it.t}</b><em>{'from "' + it.s + '"'} </em></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
