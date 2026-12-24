// Scripted window check (W2X_SMOKE + W2X_SMOKE_STEPS + W2X_TEST_UPDATE_FAIL): a downloaded update whose
// install can't start. "Restart now" must leave the queue and the running upscale alone, keep the app open,
// show the error, and keep the update ready. A step that throws fails the run.
const sleep = 'const sleep = (ms) => new Promise((r) => setTimeout(r, ms));';
module.exports = [
  {
    name: 'update-fail-chip',
    wait: 300,
    js: `${sleep} await sleep(500);
      const chip = document.querySelector('#s-upd');
      if (chip.hidden) throw new Error('the Update chip is not showing');
      if (!/9\\.9\\.9/.test(chip.textContent)) throw new Error('chip says: ' + chip.textContent);
      chip.click(); await sleep(400);
      const d = document.querySelector('#dialog');
      if (!d || !/9\\.9\\.9 is ready/.test(d.innerText)) throw new Error('the restart question did not open');
      return chip.textContent.trim();`,
  },
  {
    name: 'update-fail-restart',
    wait: 300,
    js: `${sleep}
      document.querySelector('#dlg-ok').click();
      await sleep(1500); // the old code quit 300 ms after Restart now
      const toasts = [...document.querySelectorAll('.toast')].map((t) => t.textContent);
      const shown = toasts.find((t) => t.includes("The update couldn't be started: test failure"));
      if (!shown) throw new Error('no error message shown; toasts: ' + JSON.stringify(toasts));
      if (/Error invoking remote method/.test(shown)) throw new Error('raw IPC wording shown: ' + shown);
      const s = await window.api.testUpdateFailState();
      if (s.installCalls !== 1) throw new Error('install() called ' + s.installCalls + ' times');
      if (s.queued !== 2) throw new Error('queue changed: ' + s.queued + ' left');
      if (!s.running || s.cancelled) throw new Error('the running upscale was stopped');
      if (s.quitRequested) throw new Error('the app started to quit');
      if (s.updateState !== 'ready') throw new Error('the update is no longer ready: ' + s.updateState);
      const chip = document.querySelector('#s-upd');
      if (chip.hidden) throw new Error('the Update chip went away');
      return 'shown: ' + shown + ' | state ' + JSON.stringify(s) + ' | chip: ' + chip.textContent.trim();`,
  },
];
