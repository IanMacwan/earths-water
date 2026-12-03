import { SOURCES, PRESETS, OCEAN } from './data.js';

// keep the shares adding up to 100 when one slider moves
function setShare(shares, id, value) {
  const others = Object.keys(shares).filter((key) => key !== id);
  const otherTotal = others.reduce((sum, key) => sum + shares[key], 0);
  const next = { [id]: value };
  for (const key of others) {
    next[key] = Math.round(otherTotal ? (shares[key] / otherTotal) * (100 - value) : (100 - value) / others.length);
  }
  const roundingError = 100 - Object.values(next).reduce((a, b) => a + b, 0);
  const biggest = others.reduce((a, b) => (next[a] >= next[b] ? a : b));
  next[biggest] += roundingError;
  return next;
}

function sourceHtml(source) {
  const options = source.options.map((o) => `<option value="${o.id}">${o.label}</option>`).join('');
  return `
    <div class="source" style="--mark:${source.color}">
      <div class="source__top">
        <label class="source__name" for="share-${source.id}">${source.label}</label>
        <span class="source__share" id="out-${source.id}"></span>
      </div>
      <input class="range" type="range" id="share-${source.id}" min="0" max="100" data-share="${source.id}" />
      <p class="source__desc">${source.description}</p>
      <div class="source__meta">
        ${source.options.length > 1 ? `<select data-option="${source.id}" aria-label="Measurement for ${source.label}">${options}</select>` : source.options[0].label}
        <span id="value-${source.id}"></span>
        <span class="source__kind" id="kind-${source.id}"></span>
      </div>
    </div>`;
}

export function initLab(root) {
  root.innerHTML = `
    <div>
      <div class="lab__toolbar">
        <strong>Example recipes</strong>
        ${PRESETS.map((p, i) => `<button type="button" class="btn" data-preset="${i}">${p.label}</button>`).join('')}
      </div>
      <p class="lab__preset-note" id="preset-note"></p>
      ${SOURCES.map(sourceHtml).join('')}
    </div>
    <div class="lab__result">
      <p class="result__label">Mixture D/H</p>
      <p class="result__value"><span id="mix-value"></span><small>× 10⁻⁴</small></p>
      <dl class="result__stats">
        <div><dt>Uncertainty (1σ)</dt><dd id="mix-sigma"></dd></div>
        <div><dt>Oceans</dt><dd>${OCEAN.toFixed(3)}</dd></div>
        <div><dt>Difference from oceans</dt><dd id="mix-delta"></dd></div>
        <div><dt>How far off</dt><dd id="mix-z"></dd></div>
      </dl>
      <p class="result__status" id="mix-status" aria-live="polite"></p>
      <button type="button" class="btn" id="lab-reset">Reset to first example</button>
    </div>`;

  let state;
  let presetIndex;
  const find = (id) => root.querySelector(`#${id}`);

  function loadPreset(index) {
    presetIndex = index;
    state = { shares: { ...PRESETS[index].shares }, options: { ...PRESETS[index].options } };
    render();
  }

  function render() {
    const parts = SOURCES.map((source) => {
      const option = source.options.find((o) => o.id === state.options[source.id]);
      const share = state.shares[source.id];
      find(`share-${source.id}`).value = share;
      find(`out-${source.id}`).textContent = `${share}%`;
      find(`value-${source.id}`).textContent = `${option.shown} × 10⁻⁴`;
      find(`kind-${source.id}`).innerHTML = `${option.kind} · <a class="cite" href="#ref-${option.ref}">${option.cite}</a>`;
      const select = root.querySelector(`[data-option="${source.id}"]`);
      if (select) select.value = option.id;
      return { f: share / 100, value: option.value, sigma: option.sigma };
    });

    // weighted average, errors added in quadrature
    const mix = parts.reduce((sum, p) => sum + p.f * p.value, 0);
    const sigma = Math.sqrt(parts.reduce((sum, p) => sum + (p.f * p.sigma) ** 2, 0));
    const deltaD = (mix / OCEAN - 1) * 1000;
    const z = (mix - OCEAN) / Math.hypot(sigma, 0.0001);

    find('mix-value').textContent = mix.toFixed(3);
    find('mix-sigma').textContent = `± ${sigma.toFixed(3)}`;
    find('mix-delta').textContent = `${deltaD >= 0 ? '+' : '−'}${Math.abs(deltaD).toFixed(0)}‰ (δD)`;
    find('mix-z').textContent = `${Math.abs(z).toFixed(1)}σ off`;

    const status = find('mix-status');
    const comet = parts[1];
    if (Math.abs(z) <= 1) {
      status.dataset.status = 'consistent';
      status.textContent = 'Matches the oceans (within 1σ, so inside the error bars). But other recipes match too.';
    } else {
      status.dataset.status = Math.abs(z) <= 2 ? 'marginal' : 'inconsistent';
      const close = Math.abs(z) <= 2 ? 'Close, but not quite (within 2σ). ' : '';
      status.textContent = mix > OCEAN
        ? `${close}Too much deuterium.${comet.f > 0 && comet.value > 2 ? ' Comet water like 67P raises it fast.' : ''}`
        : `${close}Too little deuterium. Nebular and inherited hydrogen pull the ratio down.`;
    }

    find('preset-note').innerHTML = presetIndex == null
      ? 'Your own recipe. Moving one slider rescales the others so they still add up to 100%.'
      : PRESETS[presetIndex].note;
    root.querySelectorAll('[data-preset]').forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.preset) === presetIndex));
    });
  }

  root.addEventListener('input', (event) => {
    const id = event.target.dataset.share;
    if (!id) return;
    state.shares = setShare(state.shares, id, Number(event.target.value));
    presetIndex = null;
    render();
  });

  root.addEventListener('change', (event) => {
    const id = event.target.dataset.option;
    if (!id) return;
    state.options[id] = event.target.value;
    presetIndex = null;
    render();
  });

  root.addEventListener('click', (event) => {
    const preset = event.target.closest('[data-preset]');
    if (preset) loadPreset(Number(preset.dataset.preset));
    if (event.target.id === 'lab-reset') loadPreset(0);
  });

  loadPreset(0);
}
