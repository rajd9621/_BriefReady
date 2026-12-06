import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";

/* Option 3 (chosen by the user): one pack at a time, as tabs, inside one
 * big glowing panel. Pick a tab and that pack's fields appear as glowing
 * icon cards, with one big "Try this pack" button. Same four packs, same
 * fields, nothing added or removed. Icons are inline SVG. */
function svg(paths, key) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" key={key}>{paths}</svg>
  );
}

const TAB_ICONS = {
  web: svg(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" /></>, "tab-web"),
  design: svg(<><path d="M17 3l4 4L8 20l-5 1 1-5L17 3Z" /><path d="M14.5 5.5l4 4" /></>, "tab-design"),
  content: svg(<><path d="M6 2h8l5 5v15H6V2Z" /><path d="M14 2v5h5" /><path d="M9 12h7M9 16h7" /></>, "tab-content"),
  video: svg(<><rect x="2" y="6" width="13" height="12" rx="2" /><path d="M15 10l7-3v10l-7-3" /></>, "tab-video")
};

const FIELD_ICONS = {
  deliverable: svg(<><path d="M12 2l9 5v10l-9 5-9-5V7l9-5Z" /><path d="M12 12l9-5M12 12L3 7M12 12v10" /></>, "f-deliverable"),
  page_count: svg(<><path d="M12 3l9 5-9 5-9-5 9-5Z" /><path d="M3 13l9 5 9-5" /></>, "f-page_count"),
  features: svg(<><rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" /><rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" /></>, "f-features"),
  visual_direction: svg(<><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>, "f-visual_direction"),
  content_owner: svg(<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" /><circle cx="17" cy="9" r="2.6" /><path d="M16 15.2c2.6.3 4.6 1.8 5.2 4.3" /></>, "f-content_owner"),
  delivery_date: svg(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>, "f-delivery_date"),
  definition_of_done: svg(<><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.5 2.5 4.5-5" /></>, "f-definition_of_done"),
  revisions: svg(<><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 3v5h-5" /></>, "f-revisions"),
  budget: svg(<><rect x="2" y="6" width="20" height="13" rx="2" /><path d="M2 10h20M6 15h4" /></>, "f-budget"),
  platform: svg(<><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>, "f-platform"),
  hosting: svg(<><rect x="3" y="4" width="18" height="7" rx="2" /><rect x="3" y="13" width="18" height="7" rx="2" /><path d="M7 7.5h.01M7 16.5h.01" /></>, "f-hosting"),
  reference: svg(<><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.5 1.5" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7L12.5 19" /></>, "f-reference"),
  formats: svg(<><path d="M6 2h8l5 5v15H6V2Z" /><path d="M14 2v5h5" /><path d="M9 13h6M9 17h6" /></>, "f-formats"),
  usage_rights: svg(<><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3Z" /><path d="M9 12l2 2 4-4" /></>, "f-usage_rights"),
  word_count: svg(<><path d="M4 6h16M4 11h16M4 16h10M4 21h7" /></>, "f-word_count"),
  channels: svg(<><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="6" r="2.6" /><circle cx="18" cy="18" r="2.6" /><path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6" /></>, "f-channels"),
  length: svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></>, "f-length"),
  script: svg(<><path d="M6 2h9l4 4v16H6V2Z" /><path d="M9 8h7M9 12h7M9 16h4" /></>, "f-script"),
  fallback: svg(<><path d="M6 2h8l5 5v15H6V2Z" /><path d="M14 2v5h5" /><path d="M9 12h7M9 16h7" /></>, "f-fallback")
};

export default function Packs() {
  const packs = useMemo(() => {
    const p = window.BriefEngine ? window.BriefEngine.PACKS : {};
    return Object.values(p);
  }, []);
  const [active, setActive] = useState(0);
  const pack = packs[active] || null;

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="eyebrow">Domain packs</p>
          <h1>Four packs, because different work hides different gaps</h1>
          <p>A website brief needs content ownership and hosting. A brand brief needs usage rights and formats. The pack decides which fields the tool checks.</p>
        </div>
      </section>

      <section className="wrap" style={{ paddingBottom: 60 }}>
        {packs.length === 0 && <p className="muted">Loading the packs…</p>}
        {packs.length > 0 && (
          <>
            <div className="pack-panel" role="tabpanel">
              <div className="pack-tabs" role="tablist" aria-label="Domain packs">
                {packs.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    className={"pack-tab" + (i === active ? " on" : "")}
                    onClick={() => setActive(i)}
                  >
                    <span className="pack-tab-ic" aria-hidden="true">{TAB_ICONS[p.id] || TAB_ICONS.web}</span>
                    {p.label}
                  </button>
                ))}
              </div>
              {pack && (
                <>
                  <p className="pack-sub">{pack.label} pack &middot; includes {pack.fields.length} fields</p>
                  <div className="pack-fields">
                    {pack.fields.map((f) => (
                      <div className="pack-field" key={f.id}>
                        <span className="pack-field-ic" aria-hidden="true">{FIELD_ICONS[f.id] || FIELD_ICONS.fallback}</span>
                        <span className="pack-field-label">{f.label}</span>
                      </div>
                    ))}
                  </div>
                  <Link className="pack-try" to={"/review?pack=" + pack.id} style={{ textDecoration: "none" }}>
                    Try this pack <span aria-hidden="true">&rarr;</span>
                  </Link>
                  <p className="muted small pack-note">
                    Pick a different tab to compare packs. The pack changes the fields, the questions and the checklist on the review page.
                  </p>
                </>
              )}
            </div>
            <div className="cta-row" style={{ marginTop: 22 }}>
              <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review a request with one of these packs</Link>
            </div>
          </>
        )}
      </section>
    </>
  );
}
