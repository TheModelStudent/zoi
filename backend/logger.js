/* ===========================================================
   Zoi — minimal structured logger
   Keeps backend events visible in host logs (Render/Railway)
   without pulling in a logging framework.
   =========================================================== */
function line(level, event, meta){
  const ts = new Date().toISOString();
  const extra = meta && Object.keys(meta).length ? ' ' + JSON.stringify(meta) : '';
  const msg = `[${ts}] ${level.toUpperCase().padEnd(5)} ${event}${extra}`;
  if (level === 'error') console.error(msg);
  else if (level === 'warn') console.warn(msg);
  else console.log(msg);
}

module.exports = {
  info:  (event, meta) => line('info',  event, meta),
  warn:  (event, meta) => line('warn',  event, meta),
  error: (event, meta) => line('error', event, meta)
};
