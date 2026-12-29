#!/usr/bin/env node
/**
 * Headless 60-minute (4 x 900s) stress-test suite for AegisATC.
 * Verifies 0 mid-air collisions and 0 loss-of-separation (3.0 NM / 1,000 ft) breaches.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const htmlPath = path.join(__dirname, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error('Could not locate inline <script> in index.html');
  process.exit(1);
}

function runScenario(btnId, label, durationSec) {
  const elements = {};
  const listeners = {};
  function getEl(id) {
    if (!elements[id]) {
      elements[id] = {
        id, value: '0', checked: true, textContent: '', innerHTML: '', className: '',
        classList: { add(){}, remove(){}, contains(){ return true; } },
        addEventListener(ev, fn) { elements[id]['on_' + ev] = fn; },
        getBoundingClientRect() { return { width: 900, height: 560, left: 0, top: 0 }; },
        getContext() { return new Proxy({}, { get(t, p){ return p === 'createConicGradient' ? () => ({ addColorStop(){} }) : () => {}; } }); },
        click() { if (elements[id].on_click) elements[id].on_click({ preventDefault(){}, target: { tagName: 'DIV', closest(){ return null; } } }); }
      };
    }
    return elements[id];
  }
  let rafCb = null;
  const sandbox = {
    console, Math, Date, Set, Map, Number, String, Boolean, Array, Object, JSON,
    Blob: class {}, URL: { createObjectURL(){ return ''; }, revokeObjectURL(){} },
    setTimeout(){ return 1; }, clearTimeout(){},
    window: { devicePixelRatio: 1, addEventListener(e, f){ listeners[e] = f; }, requestAnimationFrame(f){ rafCb = f; return 1; }, cancelAnimationFrame(){} },
    document: { getElementById: getEl, createElement: () => getEl('tmp'), body: { appendChild(){}, removeChild(){} } }
  };
  vm.createContext(sandbox);
  vm.runInContext(scriptMatch[1], sandbox);
  listeners['load']();
  getEl(btnId).click();
  getEl('btnSpeed4').click();

  let ts = 0;
  const frames = Math.ceil(durationSec / 0.2);
  for (let f = 0; f < frames; f++) {
    ts += 50;
    rafCb(ts);
  }
  return {
    scenario: label,
    simulatedDuration: getEl('simClockReadout').textContent,
    collisions: Number(getEl('kpiCollisions').textContent),
    losBreaches: parseInt(getEl('kpiLoSCount').textContent, 10) || 0,
    deconflictions: Number(getEl('kpiResolved').textContent),
    safeLandingsAndHandoffs: Number(getEl('kpiLanded').textContent),
    automatedTowerRelief: getEl('kpiWorkloadSaved').textContent
  };
}

const results = [
  runScenario('btnScenarioNominal', '1. Nominal Hub Flow', 900),
  runScenario('btnScenarioConvergence', '2. 4-Way Convergence (FL080)', 900),
  runScenario('btnScenarioRushHour', '3. Rush-Hour Surge (12 Arrivals)', 900),
  runScenario('btnScenarioMayday', '4. Mayday Priority Corridor', 900)
];

console.table(results);
const failed = results.some(r => r.collisions > 0 || r.losBreaches > 0 || r.safeLandingsAndHandoffs === 0);
if (failed) {
  console.error('FAIL: Safety or landing throughput assertion failed.');
  process.exit(1);
}
console.log('PASS: Zero collisions and zero loss-of-separation breaches across 60 simulated minutes.');