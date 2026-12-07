/* ===========================================================
   Zoi — keeping a data file in step with this device
   The Mac app (and Chrome/Edge, once you pick a folder) keeps your
   data in a plain JSON file. If that folder is in iCloud Drive,
   Dropbox or Google Drive, other devices write to the same file, so
   every save first reads the file and decides what to do:

     reconcile({ local, base, file, defaults, normalize })
       local    this device's data
       base     the copy this device and the file last agreed on
                (null if they never have)
       file     { state: 'missing' | 'unreadable' | 'ok', text }

   Safety rules:
     • a file that can't be read, or is only half there (still
       syncing down), is "unknown", never "empty": nothing is written
     • a device with nothing in it never writes first, so a fresh
       install can't overwrite months of work in a shared folder
     • when both sides changed, they're merged item by item (sync.js),
       so neither device's work is lost
   Works in the browser (window.FileSync) and in Node (module.exports).
   =========================================================== */
(function (root) {
  const SyncLib = root.Sync || (typeof require === 'function' ? require('./sync.js') : null);
  const FILE_FORMAT = 2;
  const CONTENT = ['habits', 'tasks', 'thoughts', 'notes', 'logs', 'taskLogs', 'water', 'food', 'sleep', 'exercise'];

  /** Anything real in here? Empty placeholders (a day with an empty food
   *  list, a 0 ml water entry) don't count; the app creates those by itself. */
  function meaningful(v) {
    if (Array.isArray(v)) return v.some(meaningful);
    if (v && typeof v === 'object') return Object.values(v).some(meaningful);
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v !== '';
    return v === true;
  }

  /** Does this data hold anything the user made (beyond settings)? */
  function hasContent(doc) {
    if (!doc || typeof doc !== 'object') return false;
    return CONTENT.some((k) => meaningful(doc[k]));
  }

  /** Accepts this format, the Mac app's older format 1, and bare exports from older versions. */
  function parseFile(text) {
    const o = JSON.parse(text);
    const data = o && o.app === 'zoi' && o.data ? o.data : o;
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        !('habits' in data || 'tasks' in data || 'settings' in data)) {
      throw new Error('This file is not a Zoi backup');
    }
    return { data, savedAt: Number(o && o.savedAt) || 0, device: (o && o.device) || null };
  }

  function fileText(data, device) {
    return JSON.stringify({ app: 'zoi', format: FILE_FORMAT, savedAt: Date.now(), device: device || null, data }, null, 2);
  }

  function reconcile({ local, base, file, defaults, normalize }) {
    const norm = normalize || ((d) => d);
    const same = SyncLib.same;
    if (!file || file.state === 'unreadable') {
      return { action: 'unknown', reason: (file && file.error) || 'the file could not be read' };
    }
    if (file.state === 'missing') {
      return hasContent(local) ? { action: 'write', data: local, reason: 'created the data file' }
                               : { action: 'none', reason: 'nothing to save yet' };
    }
    let F;
    try { F = norm(parseFile(file.text).data); }
    catch (e) { return { action: 'unknown', reason: 'the file is incomplete or not a Zoi file' }; }

    if (base == null) {
      if (same(local, F)) return { action: 'none', agreed: true };
      if (!hasContent(local)) return { action: 'adopt', data: F, reason: 'loaded your data from the file' };
      return { action: 'merge', data: norm(SyncLib.merge3(defaults, local, F)),
               reason: 'combined this device with the data already in the folder' };
    }
    if (same(F, base)) {
      return same(local, base) ? { action: 'none', agreed: true }
                               : { action: 'write', data: local, reason: 'saved' };
    }
    if (same(local, base)) return { action: 'adopt', data: F, reason: 'picked up changes from another device' };
    return { action: 'merge', data: norm(SyncLib.merge3(base, local, F)),
             reason: 'merged changes from another device' };
  }

  const FileSync = { reconcile, parseFile, fileText, hasContent, FILE_FORMAT };
  if (typeof module !== 'undefined' && module.exports) module.exports = FileSync;
  else root.FileSync = FileSync;
})(typeof window !== 'undefined' ? window : globalThis);
