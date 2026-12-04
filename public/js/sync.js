/* ===========================================================
   Zoi — three-way merge for cross-device sync
   merge3(base, local, server):
     base   — the document as last agreed with the server
     local  — this device's current document
     server — the newer document another device wrote
   Rules, applied recursively per key / per item id:
     • only one side changed something → take that side's version
     • both changed the same leaf       → this device wins (it's the
       edit the user is looking at right now)
     • one side deleted, the other edited → keep the edit (never
       silently lose work)
   Arrays of objects with an `id` (habits, tasks, notes, thoughts,
   food entries…) merge item-by-item; other arrays are leaves.
   Works in the browser (window.Sync) and in Node (module.exports).
   =========================================================== */
(function (root) {
  const MAX_DEPTH = 5;
  const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
  const clone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
  const isIdArray = (v) => Array.isArray(v) && v.every((x) => isObj(x) && x.id != null);

  function merge3(base, local, server, depth = 0) {
    if (same(local, base)) return clone(server);     // untouched here → take theirs
    if (same(server, base)) return clone(local);     // untouched there → keep ours
    if (same(local, server)) return clone(local);    // both made the same change
    if (local === undefined) return clone(server);   // deleted here, edited there → keep edit
    if (server === undefined) return clone(local);   // deleted there, edited here → keep edit
    if (depth >= MAX_DEPTH) return clone(local);

    if (isObj(local) && isObj(server)) {
      const b = isObj(base) ? base : {};
      const out = {};
      const keys = new Set([...Object.keys(local), ...Object.keys(server)]);
      for (const k of keys) {
        const v = merge3(b[k], local[k], server[k], depth + 1);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }

    if (isIdArray(local) && isIdArray(server)) {
      const byId = (arr) => new Map((Array.isArray(arr) ? arr : []).filter(isObj).map((x) => [String(x.id), x]));
      const B = byId(base), L = byId(local), S = byId(server);
      const order = [...L.keys(), ...[...S.keys()].filter((id) => !L.has(id))];
      const out = [];
      for (const id of order) {
        const v = merge3(B.get(id), L.get(id), S.get(id), depth + 1);
        if (v !== undefined) out.push(v);
      }
      return out;
    }

    return clone(local);                              // conflicting leaves → this device wins
  }

  const Sync = { merge3, same, clone };
  if (typeof module !== 'undefined' && module.exports) module.exports = Sync;
  else root.Sync = Sync;
})(typeof window !== 'undefined' ? window : globalThis);
