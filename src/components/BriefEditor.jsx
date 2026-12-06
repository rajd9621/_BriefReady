import React from "react";

function lineFor(field, edits) {
  const edited = edits[field.id];
  if (edited !== undefined) return { text: edited, tbc: false, edited: true };
  if (field.status === "confirmed") return { text: field.value, tbc: false, edited: false };
  /* Short, scannable labels: the old "To be confirmed." repeated 11 times
     in red made the whole brief unreadable. The full list of open fields
     is still given once, in briefText()'s STILL TO CONFIRM section. */
  if (field.status === "unclear") return { text: "The request says " + field.value + ".", tbc: true, edited: false };
  return { text: "Not stated.", tbc: true, edited: false };
}

export function briefText(fields, edits) {
  const out = ["PROJECT BRIEF", ""];
  fields.forEach((f) => {
    out.push(f.label.toUpperCase());
    out.push(lineFor(f, edits).text);
    out.push("");
  });
  const open = fields.filter((f) => f.status !== "confirmed");
  if (open.length) {
    out.push("STILL TO CONFIRM");
    open.forEach((f) => out.push("- " + f.label));
    out.push("");
  }
  out.push("Every confirmed line is quoted from the client's own request. Nothing was filled in by the tool.");
  return out.join("\n");
}

export default function BriefEditor({ fields, edits, onEdit }) {
  const open = fields.filter((f) => f.status !== "confirmed").length;
  return (
    <div className="card">
      <div className="card-head">
        <h2>Draft brief</h2>
        <span className="meta">{open ? open + " to confirm · click any line to edit it" : "All confirmed · click any line to edit it"}</span>
      </div>
      <div className="card-body">
        {fields.map((f, i) => {
          const line = lineFor(f, edits);
          return (
            <div className={"briefrow" + (line.tbc ? " tbc" : "")} key={f.id} style={{ animationDelay: (i * 20) + "ms" }}>
              <span className="k">{f.label}</span>
              <div className="vwrap">
                <span
                  className="v"
                  contentEditable
                  suppressContentEditableWarning
                  data-id={f.id}
                  onBlur={(e) => onEdit(f.id, e.currentTarget.textContent.trim(), line.text)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
                >
                  {line.text}
                </span>
                {line.edited && <em className="edited">edited by you</em>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
