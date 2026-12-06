/* Login-only member data, kept in this browser against the signed-in
   account. No new backend and no new dependency: settings, drafts,
   templates, client names and dismissed reminders all live in
   localStorage, keyed by the account id, so one account never sees
   another account's data. */
function key(userId, kind) {
  return "br-member-" + kind + "-" + (userId || "guest");
}

function read(userId, kind, fallback) {
  try {
    const raw = localStorage.getItem(key(userId, kind));
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function write(userId, kind, value) {
  try {
    localStorage.setItem(key(userId, kind), JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

function uid() {
  try {
    return "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  } catch (e) {
    return "m" + Date.now();
  }
}

export const TONES = ["formal", "whatsapp", "hinglish", "hindi"];
export const TONE_LABEL = { formal: "Formal", whatsapp: "WhatsApp", hinglish: "Hinglish", hindi: "Hindi" };

/* settings: default hourly rate and default message tone */
export function getSettings(userId) {
  const s = read(userId, "settings", {});
  return {
    rate: typeof s.rate === "number" && s.rate > 0 ? s.rate : 1200,
    tone: TONES.includes(s.tone) ? s.tone : "formal"
  };
}
export function saveSettings(userId, settings) {
  return write(userId, "settings", { rate: settings.rate, tone: settings.tone });
}

/* drafts: unfinished requests, continued later from the dashboard */
export function getDrafts(userId) {
  const list = read(userId, "drafts", []);
  return Array.isArray(list) ? list : [];
}
export function saveDraft(userId, draft) {
  const list = getDrafts(userId).filter((d) => d.id !== draft.id);
  list.unshift(draft);
  return write(userId, "drafts", list.slice(0, 20));
}
export function deleteDraft(userId, id) {
  return write(userId, "drafts", getDrafts(userId).filter((d) => d.id !== id));
}
export function newDraftId() { return uid(); }

/* templates: a saved pack plus extra questions, reusable from Review */
export function getTemplates(userId) {
  const list = read(userId, "templates", []);
  return Array.isArray(list) ? list : [];
}
export function saveTemplate(userId, template) {
  const list = getTemplates(userId).filter((t) => t.id !== template.id);
  list.unshift(template);
  return write(userId, "templates", list.slice(0, 20));
}
export function deleteTemplate(userId, id) {
  return write(userId, "templates", getTemplates(userId).filter((t) => t.id !== id));
}
export function newTemplateId() { return uid(); }

/* client names: the user names the client behind each saved brief */
export function getClientNames(userId) {
  const map = read(userId, "clients", {});
  return map && typeof map === "object" ? map : {};
}
export function setClientName(userId, briefId, name) {
  const map = getClientNames(userId);
  if (name && name.trim()) map[briefId] = name.trim().slice(0, 60);
  else delete map[briefId];
  return write(userId, "clients", map);
}

/* reminders the user marked as replied, so they leave the list */
export function getMarkedReplied(userId) {
  const list = read(userId, "replied", []);
  return Array.isArray(list) ? list : [];
}
export function markReplied(userId, briefId) {
  const list = getMarkedReplied(userId);
  if (!list.includes(briefId)) list.push(briefId);
  return write(userId, "replied", list);
}
