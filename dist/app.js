import { BuffuseWorld } from './world.js';
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector('#pause-world');
let toastTimer;
function toast(message) {
  const element = document.querySelector('#toast');
  element.textContent = message; element.classList.add('visible');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => element.classList.remove('visible'), 2600);
}
const world = new BuffuseWorld(document.querySelector('#world-canvas'), {
  reducedMotion: motionPreference.matches,
  onHello: () => toast('A little hello from the Buffuse world.')
});
function updatePause(paused) {
  world.setPaused(paused);
  pause.setAttribute('aria-pressed', String(paused));
  pause.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  pause.innerHTML = paused ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 8 5-8 5z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zm5 0h3v10H9z" fill="currentColor"/></svg>';
  document.body.classList.toggle('motion-paused', paused);
}
updatePause(motionPreference.matches);
pause.addEventListener('click', () => updatePause(!world.paused));
motionPreference.addEventListener('change', event => updatePause(event.matches));
const captions = { upload: 'A new file is finding its home.', replicate: 'A little company on another island.', read: 'Your file is on its way back.' };
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
  world.setMode(button.dataset.action);
  document.querySelectorAll('[data-action]').forEach(tab => {
    const selected = tab === button;
    tab.classList.toggle('selected', selected); tab.setAttribute('aria-pressed', String(selected));
  });
  document.querySelector('#scene-caption').textContent = captions[button.dataset.action];
}));
document.querySelector('#copy-command').addEventListener('click', async event => {
  const command = 'git clone https://github.com/buffuse/buffuse-spa.git';
  const button = event.currentTarget;
  try {
    await navigator.clipboard.writeText(command);
    button.textContent = 'Copied!';
    setTimeout(() => { document.querySelector('#copy-command').textContent = 'Copy'; }, 2000);
    toast('Clone command copied. Happy building.');
  } catch { toast('Select the clone command in the terminal to copy it.'); }
});
document.querySelector('#year').textContent = new Date().getFullYear();
