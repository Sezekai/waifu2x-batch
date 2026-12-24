'use strict';
// "Restart now" for a downloaded update (app-standards updates, section 5: quit only if the install started).
// The swap script is started first. Only once it's running are the queue cleared, the running upscale
// stopped the normal way, and the app quit. If it can't be started, nothing is stopped, the app stays
// open and the update stays ready to try again.

function restartToInstall({ updater, queue, getRunning, quit, log }) {
  try {
    updater.install({ restart: true });
  } catch (e) {
    const reason = String((e && e.message) || e).trim();
    const message = `${reason.replace(/\.?$/, '.')} Nothing was stopped, and the update is still ready to try again.`;
    try { log(`Update not started: ${reason}`); } catch (_) {}
    return { ok: false, message };
  }
  queue.length = 0;
  const running = getRunning();
  if (running) running.job.cancel();
  quit();
  return { ok: true };
}

module.exports = { restartToInstall };
