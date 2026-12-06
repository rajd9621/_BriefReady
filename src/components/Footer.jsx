import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <p className="foot-name">BriefReady</p>
          <p className="foot-tag">Turn a vague request into a brief you can defend.</p>
          <p className="foot-proof">0 invented facts · every confirmed line quoted · 67 cases run in your browser</p>
        </div>
        <div className="foot-col">
          <p className="foot-head">Product</p>
          <Link to="/review">Review a request</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/packs">Domain packs</Link>
          <Link to="/history">My briefs</Link>
        </div>
        <div className="foot-col">
          <p className="foot-head">About</p>
          <Link to="/about">About the tool</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
      <div className="wrap foot-row">
        <span>BriefReady, built by The Hellfire Coders</span>
        <span className="stamp">v2.0.0</span>
      </div>
    </footer>
  );
}
