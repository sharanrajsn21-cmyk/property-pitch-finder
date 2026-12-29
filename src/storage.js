// The original dashboard used Claude's shared storage. On a normal website,
// edits are kept in this browser instead (or in memory if storage is blocked).
const memory = {};
window.storage = {
  async get(key) {
    let value;
    try { value = localStorage.getItem(key); } catch { value = memory[key] ?? null; }
    return value === null ? null : { key, value };
  },
  async set(key, value) {
    try { localStorage.setItem(key, value); } catch { memory[key] = value; }
    return { key, value };
  },
};
