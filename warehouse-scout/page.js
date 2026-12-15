const launchButtons = [...document.querySelectorAll('[data-launch]')];
const launchPanel = document.querySelector('#launch-panel');
const liveView = document.querySelector('#live-view');
const frame = document.querySelector('#scout-frame');
const status = document.querySelector('#live-status');
const fullScreenButton = document.querySelector('#fullscreen-button');
const guidance = document.querySelector('#live-guidance');
const helpCopy = document.querySelector('#live-help-copy');
let launched = false;
let startupObserver = null;
let startupTimeout = null;
let startupWindow = null;
let startupErrorHandler = null;

function stopStartupWatch() {
  startupObserver?.disconnect();
  startupObserver = null;
  clearTimeout(startupTimeout);
  startupTimeout = null;
  if (startupWindow && startupErrorHandler) {
    startupWindow.removeEventListener('error', startupErrorHandler);
    startupWindow.removeEventListener('unhandledrejection', startupErrorHandler);
  }
  startupWindow = null;
  startupErrorHandler = null;
}

function showStartupProblem(message, webgl = false) {
  stopStartupWatch();
  status.textContent = message;
  helpCopy.textContent = webgl
    ? 'The live 3D view needs WebGL2 support and graphics acceleration. Try another browser or device, open the simulation separately, or watch the recorded mission.'
    : 'You can try opening the simulation separately or watch the recorded mission. A browser with WebGL2 support and graphics acceleration is needed for the live 3D view.';
  guidance.hidden = false;
  frame.hidden = true;
}

function watchStartup() {
  stopStartupWatch();
  let doc;
  try {
    doc = frame.contentDocument;
    startupWindow = frame.contentWindow;
    if (!doc || !doc.getElementById('world')) {
      showStartupProblem('The simulation page could not be loaded here.');
      return;
    }
  } catch {
    showStartupProblem('The simulation could not be opened inside this page.');
    return;
  }

  function inspectStartup() {
    if (!launched) return;
    const notice = doc.getElementById('notice');
    const message = notice?.textContent || '';
    if (/could not start/i.test(message)) {
      showStartupProblem('The live simulation could not start in this browser.', /webgl|graphics|context/i.test(message));
      return;
    }
    if (startupWindow?.warehouseScout?.session && startupWindow.warehouseScout.view) {
      stopStartupWatch();
      frame.hidden = false;
      guidance.hidden = true;
      status.textContent = 'Live simulation ready. Use the controls below to start a mission.';
    }
  }

  startupObserver = new MutationObserver(inspectStartup);
  startupObserver.observe(doc.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  startupErrorHandler = () => {
    if (launched) showStartupProblem('The live simulation encountered a problem while loading.');
  };
  startupWindow.addEventListener('error', startupErrorHandler);
  startupWindow.addEventListener('unhandledrejection', startupErrorHandler);
  startupTimeout = setTimeout(() => {
    if (!launched) return;
    status.textContent = 'The simulation is taking longer than expected to load.';
    helpCopy.textContent = 'You can keep waiting, open the simulation in a new tab or watch the recorded mission while it loads.';
    guidance.hidden = false;
  }, 30000);
  inspectStartup();
}

function launchSimulation() {
  if (!launched) {
    launched = true;
    status.textContent = 'Loading the simulation…';
    guidance.hidden = true;
    frame.hidden = false;
    launchPanel.hidden = true;
    liveView.hidden = false;
    frame.src = 'live.html';
  }
  document.querySelector('#live').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
}

for (const button of launchButtons) button.addEventListener('click', launchSimulation);
frame.addEventListener('load', () => {
  if (launched) watchStartup();
});
frame.addEventListener('error', () => {
  if (launched) showStartupProblem('The simulation page could not be loaded here.');
});

document.querySelector('#close-button').addEventListener('click', async () => {
  if (document.fullscreenElement) await document.exitFullscreen();
  stopStartupWatch();
  launched = false;
  frame.removeAttribute('src');
  liveView.hidden = true;
  launchPanel.hidden = false;
  launchPanel.querySelector('[data-launch]').focus();
});

if (!document.fullscreenEnabled) fullScreenButton.hidden = true;
fullScreenButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await liveView.requestFullscreen();
  } catch {
    status.textContent = 'Full screen is unavailable here. Use “Open in new tab” for a larger view.';
  }
});
document.addEventListener('fullscreenchange', () => {
  fullScreenButton.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});
