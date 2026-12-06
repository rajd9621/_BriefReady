import React from "react";

export default function Terms() {
  return (
    <section className="wrap prose">
      <h1 style={{ fontSize: 34 }}>Terms of use</h1>
      <p className="updated">Last updated 5 December 2026</p>

      <p>By using BriefReady you accept these terms. If you do not accept them, please do not use the tool.</p>

      <h2>What the tool is</h2>
      <p>BriefReady is a reading aid. It takes a project request you paste and returns a structured draft: what the request confirms, what is unclear, what is missing, a deliverables checklist and a list of questions. It is a starting point for a conversation with your client.</p>

      <h2>What the tool is not</h2>
      <ul>
        <li>It is not legal advice, and a brief it produces is not a contract.</li>
        <li>It does not price work. Hour figures are planning estimates, not quotes.</li>
        <li>It does not verify that a client is telling the truth, or that a request is complete.</li>
        <li>It does not replace a conversation, a review by you, or professional judgement.</li>
      </ul>

      <h2>Accounts</h2>
      <p>An account is needed only to keep a history of your briefs. You are responsible for keeping your password to yourself and for what is done with your account. Passwords are stored as salted hashes, never as text. There is no password reset by email in this build; if you lose the password, contact the team.</p>

      <h2>Your responsibility</h2>
      <p>You are responsible for what you send. Read the brief before you copy it. Anything you edit is yours. If a line is marked to be confirmed, confirm it with the client before you rely on it.</p>
      <p>You must have the right to paste the material you paste, and to store it if you save it. Do not paste confidential information you are not allowed to process.</p>

      <h2>Accuracy</h2>
      <p>The tool is built to avoid inventing facts, and the test suite in the product measures how often it holds that line. It is still a pattern reader. It can miss a detail, or read a phrase differently from you. Treat the output as a draft that a person has to review.</p>

      <h2>Availability</h2>
      <p>The service is provided as it is, without a guarantee of uptime. It may change or stop at any time. There is no paid tier and no service level agreement.</p>

      <h2>Liability</h2>
      <p>To the extent the law allows, the team is not liable for losses that follow from a decision you took on the basis of the output, including lost work, lost income or a dispute with a client.</p>

      <h2>Intellectual property</h2>
      <p>The brief you produce belongs to you. The code is released under the MIT licence in the project repository. The name BriefReady and the mark belong to the team.</p>

      <h2>Changes to these terms</h2>
      <p>These terms may be updated. The date at the top shows the current version.</p>
    </section>
  );
}
