import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="wrap page-head">
      <h1>That page is not here</h1>
      <p>The address you followed does not match a page in this build. Nothing was lost: the review page still works, with or without an account.</p>
      <p style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <Link className="btn primary" to="/review" style={{ textDecoration: "none" }}>Review a request</Link>
        <Link className="btn" to="/" style={{ textDecoration: "none" }}>Back to the start</Link>
      </p>
    </section>
  );
}
