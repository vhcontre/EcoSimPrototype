export function getSessionId() {
  try {
    const key = "ecosim:session";
    let sid = localStorage.getItem(key);
    if (!sid) {
      sid = genUUID();
      localStorage.setItem(key, sid);
    }
    return sid;
  } catch {
    // fallback ephemeral
    return genUUID();
  }
}

function genUUID() {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    // RFC4122 v4
    const buf = new Uint8Array(16);
    crypto.getRandomValues(buf);
    buf[6] = (buf[6] & 0x0f) | 0x40; // version 4
    buf[8] = (buf[8] & 0x3f) | 0x80; // variant
    const bth = Array.from(buf, b => b.toString(16).padStart(2, "0")).join("");
    return `${bth.substr(0,8)}-${bth.substr(8,4)}-${bth.substr(12,4)}-${bth.substr(16,4)}-${bth.substr(20,12)}`;
  }
  // Fallback
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}