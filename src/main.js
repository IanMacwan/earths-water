import { COMETS, OCEAN, PHASES } from './data.js';
import { initLab } from './lab.js';
import { createSolarSystem, jupiterAt, saturnAt } from './solar-system.js';

const $ = (selector) => document.querySelector(selector);

initLab($('#mixing-lab'));

let scene = null;
try {
  scene = createSolarSystem($('#scene-root'), $('#scene-labels'), showComet);
  $('#reset-view').addEventListener('click', () => scene.resetView());
} catch (error) {
  console.warn(error);
  $('#scene-fallback').hidden = false;
  $('#reset-view').hidden = true;
}

const slider = $('#tack-slider');
const playButton = $('#tack-play');
let playing = false;

function updateTimeline() {
  const t = slider.value / 1000;
  const phase = PHASES.find((p) => t < p.end) ?? PHASES[PHASES.length - 1];
  $('#readout-phase').textContent = `${PHASES.indexOf(phase) + 1} / ${PHASES.length}`;
  $('#readout-jupiter').textContent = `${jupiterAt(t).toFixed(2)} AU`;
  $('#readout-saturn').textContent = `${saturnAt(t).toFixed(2)} AU`;
  $('#phase-title').textContent = phase.title;
  $('#phase-body').innerHTML = phase.text;
  scene?.setTime(t);
}

function play() {
  if (!playing) return;
  slider.value = Number(slider.value) + 1000 / (24 * 60); // ~24s start to end
  updateTimeline();
  if (Number(slider.value) >= 1000) setPlaying(false);
  else requestAnimationFrame(play);
}

function setPlaying(value) {
  playing = value;
  playButton.textContent = playing ? 'Pause' : 'Play';
  playButton.setAttribute('aria-pressed', String(playing));
  if (playing) {
    if (Number(slider.value) >= 1000) slider.value = 0;
    requestAnimationFrame(play);
  }
}

slider.addEventListener('input', () => {
  setPlaying(false);
  updateTimeline();
});
playButton.addEventListener('click', () => setPlaying(!playing));
updateTimeline();

$('#comet-picker').innerHTML = COMETS.map((c) => `<button type="button" class="btn" data-comet="${c.id}">${c.short}</button>`).join('');
$('#comet-picker').addEventListener('click', (event) => {
  const button = event.target.closest('[data-comet]');
  if (button) showComet(button.dataset.comet);
});

function showComet(id) {
  const comet = COMETS.find((c) => c.id === id);
  const ratio = comet.value / OCEAN;
  const comparison = Math.abs(ratio - 1) < comet.sigma / OCEAN ? 'Matches the oceans' : `About ${ratio.toFixed(1)}× the oceans`;
  $('#comet-panel').innerHTML = `
    <h3>${comet.name}</h3>
    <p>Jupiter-family comet</p>
    <p class="comet-panel__dh">${comet.value.toFixed(2)} ± ${comet.sigma.toFixed(2)} <small>D/H × 10⁻⁴</small></p>
    <dl>
      <dt>Compared with Earth</dt><dd>${comparison}.</dd>
      <dt>Measured by</dt><dd>${comet.measuredBy}</dd>
      <dt>Why it matters</dt><dd>${comet.why} (<a class="cite" href="#ref-${comet.ref}">${comet.cite}</a>)</dd>
    </dl>`;
  document.querySelectorAll('[data-comet]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.comet === id)));
  scene?.selectComet(id);
}
