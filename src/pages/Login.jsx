import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import lampCss from "../lamp.css?raw";

/* Sign-up / sign-in page IS the lamp page (Lamp_v3_Creature_Lean_on_Card),
   full same: creature, lamp, pull interaction, lean-on-card animation.
   Only the branding changed to BriefReady (name, logo, card wording).
   The old login design is gone completely. The form inside is wired to
   the real BriefReady server auth in public/js/lamp-login.js. */
export default function Login() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/history", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    const style = document.createElement("style");
    style.id = "lamp-css";
    style.textContent = lampCss;
    document.head.appendChild(style);
    document.body.classList.add("light-off");

    const scripts = [];
    let cancelled = false;
    function load(src) {
      return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.async = false;
        s.onload = resolve;
        s.onerror = () => reject(new Error("Could not load " + src));
        scripts.push(s);
        document.body.appendChild(s);
      });
    }
    load("/js/three-r149.js")
      .then(() => (cancelled ? null : load("/js/lamp-login.js")))
      .catch(() => {
        /* No 3D available: the lamp script's own fallback turns the
           light on after a short delay, so the page stays usable. */
      });

    return () => {
      cancelled = true;
      if (window.__lampDispose) window.__lampDispose();
      style.remove();
      scripts.forEach((s) => s.remove());
      document.body.classList.remove("light-on", "light-off");
    };
  }, []);

  return (
    <div id="page">
      <div className="topbar">
        <img className="lamp-logo" src="/assets/logo.png" alt="BriefReady logo" />
        <span className="brand">BriefReady</span>
        <span>for freelancers and small studios</span>
      </div>

      <div className="scene">
        <div className="stage" id="stage">
          <div className="glow"></div>
          <div className="cone"></div>
          <div className="floorline"></div>
          <div className="floor-light"></div>

          <div className="lamp" id="lamp">
            <div className="shade"></div>
            <div className="bulb"></div>
            <div className="pole"></div>
            <div className="base"></div>
          </div>

          <div id="pull" title="Pull the cord">
            <svg id="ropeSvg" viewBox="0 0 120 190">
              <path id="ropePath" d="" stroke="#d8c391" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <circle id="bead" r="7.5" fill="#c99a4a" stroke="#8a6420" strokeWidth="1.4" />
              <rect id="tip" x="-5" y="0" width="10" height="17" rx="4.5" fill="#f2ead8" stroke="#b9ac8e" strokeWidth="1" />
            </svg>
          </div>

          <div id="creatureShadow"></div>
          <div id="gl"></div>
        </div>

        <div className="card" id="card">
          <h1 id="formTitle">Welcome back.<br /><span className="soft">Sign in to BriefReady.</span></h1>
          <p className="sub" id="formSub">Your saved briefs stay with your account.</p>

          <form id="authForm" noValidate>
            <div className="hidden" id="nameWrap">
              <label htmlFor="name">Your name</label>
              <input id="name" type="text" autoComplete="name" placeholder="e.g. Bhavya" />
            </div>
            <div>
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" placeholder="bhavya@example.com" />
            </div>
            <div>
              <label htmlFor="password">Password</label>
              <input id="password" type="password" autoComplete="current-password" placeholder="Your password" />
            </div>
            <div className="err" id="formErr"></div>
            <button className="submit" id="submitBtn" type="submit">Log in</button>
          </form>

          <div className="rowline">or</div>
          <p className="alt" id="altLine">Don&rsquo;t have an account? <a id="switchLink">Create one</a></p>
          <p className="status" id="formStatus"></p>
        </div>
      </div>

      <p className="lamp-hint">Pull the cord to turn the light on, or click the lamp.</p>

      <p className="lamp-guest">
        <Link to="/review">Continue without an account &rarr;</Link>
      </p>
    </div>
  );
}
