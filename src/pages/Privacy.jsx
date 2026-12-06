import React from "react";

export default function Privacy() {
  return (
    <section className="wrap prose">
      <h1 style={{ fontSize: 34 }}>Privacy</h1>
      <p className="updated">Last updated 5 December 2026</p>

      <p>BriefReady reads a project request and returns a structured brief. You can use it without an account, in which case nothing you paste leaves your browser. If you create an account, we store what is needed to keep your briefs for you.</p>

      <h2>If you do not sign in</h2>
      <p>The review runs inside your browser. The text you paste is held in the page while you use it and is not sent to a server. If you close or reload the tab, it is gone.</p>

      <h2>If you create an account</h2>
      <p>We store four things: your name, your email address, a salted scrypt hash of your password, and the briefs you choose to save. We never store the password itself. The session is a random token in an HttpOnly cookie, and it expires after fourteen days.</p>
      <p>A saved brief contains the request text you pasted, the pack you chose, your hourly rate and any edits you made. Deleting a brief in the history page removes it from the store.</p>

      <h2>What we do not do</h2>
      <ul>
        <li>We do not use analytics scripts, advertising pixels, session recording or heatmaps.</li>
        <li>We do not log request bodies. Server logs hold method, path, status and timing.</li>
        <li>We do not sell, share or rent any data.</li>
        <li>We do not send marketing email.</li>
      </ul>

      <h2>Cookies and local storage</h2>
      <p>One cookie is set when you sign in, and only then. It holds a session token, is HttpOnly, and is cleared when you sign out. The only thing this site keeps in local storage is your light or dark theme choice, so the page opens the way you left it. No request text is stored there.</p>

      <h2>Third parties</h2>
      <p>The starting loader loads two fonts from Google Fonts (Archivo and IBM Plex Mono) so the loader looks the way it was designed. If those fonts do not load, the page falls back to the fonts already on your device and everything still works. Nothing else on the page loads external fonts, scripts or images, and no request text is ever sent to Google.</p>

      <h2>Client information</h2>
      <p>Requests often contain names, phone numbers and budgets. If you save a brief, that text is stored against your account. If you would rather not keep it, do not save it, or delete it from the history page. A share link encodes the brief into the link itself, so treat it like the original message.</p>

      <h2>Your rights</h2>
      <p>You can delete any brief from the history page. To delete the account itself, contact the team through the repository issue tracker and we will remove the record.</p>

      <h2>Children</h2>
      <p>The tool is meant for people doing paid work. It is not directed at children and we do not knowingly handle their data.</p>

      <h2>Changes</h2>
      <p>If this policy changes, the date at the top changes with it.</p>
    </section>
  );
}
