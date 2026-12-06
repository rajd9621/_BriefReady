import React, { useState } from "react";

export default function Ledger({ ledger }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="ledger">
        <span className="dot" aria-hidden="true" />
        <span><b>{ledger.proposed}</b> {ledger.proposed === 1 ? "phrase" : "phrases"} quoted</span>
        <span className="sep">|</span>
        <span><b>{ledger.fields}</b> fields examined</span>
        <span className="sep">|</span>
        <span><b>{ledger.verified}</b> verified against your text</span>
        <span className="sep">|</span>
        <span><b>{ledger.rejected.length}</b> rejected</span>
        <button className="ghost sm" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          What was rejected
        </button>
      </div>
      {open && (
        <div className="card" style={{ marginBottom: 22 }}>
          <div className="card-body">
            {ledger.rejected.length === 0 ? (
              <p className="muted small">
                Nothing was rejected on this request. Every phrase the tool proposed was found again in
                your text.
              </p>
            ) : (
              ledger.rejected.map((r, i) => (
                <div className="reject" key={i}>
                  <code>{r.quote}</code>
                  <span>{r.reason}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}
