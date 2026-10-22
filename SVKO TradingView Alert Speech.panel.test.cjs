// Synthetic panel tests use an isolated DOM and in-memory storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(path.resolve(__dirname, process.argv[2] || 'SVKO TradingView Alert Speech.user.js'), 'utf8');
const KEY = 'svko-alert-speech:panel';
function environment(storage = new Map(), options = {}) {
  const dom = new JSDOM('<button data-name="toast-group-expand-button-alerts" aria-controls="alerts"></button><div role="log"><ul id="alerts"></ul></div>', { url: 'https://www.tradingview.com/chart/test/', runScripts: 'outside-only' });
  const w = dom.window, d = w.document, menus = new Map(), writes = [];
  let observers = 0;
  const Observer = w.MutationObserver;
  w.MutationObserver = class extends Observer { constructor(callback) { super(callback); observers++; } };
  w.GM_registerMenuCommand = (name, callback) => menus.set(name, callback);
  w.GM = {
    async getValue(key, fallback) { if (key === KEY && options.failRead) throw Error('Synthetic read failure'); return structuredClone(storage.get(key) ?? fallback); },
    async setValue(key, value) { writes.push(key); if (options.failWrite) throw Error('Synthetic write failure'); storage.set(key, structuredClone(value)); },
  };
  w.console.warn = () => {};
  w.HTMLElement.prototype.setPointerCapture = function (id) { this.capture = id; };
  w.HTMLElement.prototype.hasPointerCapture = function (id) { return this.capture === id; };
  w.HTMLElement.prototype.releasePointerCapture = function () { this.capture = null; };
  // jsdom has no layout. Model the panel box so viewport constraints can be exercised.
  w.HTMLElement.prototype.getBoundingClientRect = function () {
    const width = parseFloat(this.style.width) || 360;
    const height = Math.min(parseFloat(this.style.height) || 140, parseFloat(this.style.maxHeight) || Infinity);
    const left = this.style.left && this.style.left !== 'auto' ? parseFloat(this.style.left) : w.innerWidth - width - (parseFloat(this.style.right) || 16);
    const top = this.style.top && this.style.top !== 'auto' ? parseFloat(this.style.top) : w.innerHeight - height - (parseFloat(this.style.bottom) || 16);
    return { left, top, width, height, right: left + width, bottom: top + height };
  };
  w.eval(source.replace(/\}\)\(\);\s*$/, 'window.__test = { start, stop, panelReady, saved: () => panelWrite };})();'));
  const panel = () => d.getElementById('svko-alert-speech-status');
  const ready = () => w.__test.panelReady;
  const saved = () => w.__test.saved();
  const closePanel = () => d.querySelector('[aria-label="Close debug panel"]').click();
  function pointer(target, type, x, y, id = 1) {
    const event = new w.MouseEvent(type, { clientX: x, clientY: y, button: 0, bubbles: true, cancelable: true });
    Object.defineProperty(event, 'pointerId', { value: id }); target.dispatchEvent(event);
  }
  function alert(message) {
    const li = d.createElement('li');
    const text = d.createElement('span'); text.className = 'description-test'; text.textContent = message;
    const time = d.createElement('span'); time.className = 'time-test'; time.textContent = '12:00:00';
    li.append(text, time); d.getElementById('alerts').append(li);
  }
  return { w, d, menus, panel, ready, saved, closePanel, pointer, storage, writes, alert, observers: () => observers, close() { w.__test.stop(); dom.window.close(); } };
}
let passed = 0;
const pass = name => { passed++; console.log('PASS ' + name); };
(async () => {
  const e = environment(); assert.equal(e.panel(), null); await e.ready();
  assert.equal(e.panel().hidden, false); assert.equal(e.panel().style.right, '16px'); assert.equal(e.panel().style.bottom, '16px');
  assert.equal(e.writes.length, 0); assert.equal(e.observers(), 1);
  pass('Defaults retain bottom right placement without writing storage or adding observers');
  const header = e.panel().firstElementChild;
  e.pointer(header, 'pointerdown', 700, 620); e.pointer(header, 'pointermove', 400, 320);
  assert.equal(e.writes.length, 0); e.pointer(header, 'pointerup', 400, 320); await e.saved();
  const moved = e.panel().getBoundingClientRect();
  assert.equal(moved.left, 348); assert.equal(moved.top, 312);
  assert.equal(e.storage.get(KEY).left, 348); assert.equal(e.storage.get(KEY).top, 312);
  pass('Dragging saves position only when the gesture finishes');
  const resize = e.d.querySelector('[title="Resize debug panel"]');
  e.pointer(resize, 'pointerdown', moved.right, moved.bottom); e.pointer(resize, 'pointermove', moved.right + 100, moved.bottom + 80);
  e.pointer(resize, 'pointerup', moved.right + 100, moved.bottom + 80); await e.saved();
  assert.equal(e.storage.get(KEY).width, 460); assert.equal(e.storage.get(KEY).height, 220);
  e.closePanel(); await e.saved(); assert.equal(e.panel().hidden, true);
  const stored = structuredClone(e.storage.get(KEY)); e.alert('Hidden alert'); await new Promise(resolve => setImmediate(resolve));
  assert.equal(e.panel().hidden, true); assert.match(e.panel().textContent, /Detected: 1/);
  await e.w.__test.start(); assert.equal(e.panel().hidden, true);
  e.w.__test.stop(); await e.w.__test.start(); assert.equal(e.panel().hidden, true); assert.equal(e.observers(), 1);
  const storage = e.storage; e.close();
  const restored = environment(storage); assert.equal(restored.panel(), null); await restored.ready();
  assert.equal(restored.panel().hidden, true); await restored.menus.get('Show debug panel')(); await restored.saved();
  assert.equal(restored.panel().hidden, false);
  assert.deepEqual(restored.panel().getBoundingClientRect(), { left: stored.left, top: stored.top, width: stored.width, height: stored.height, right: stored.left + stored.width, bottom: stored.top + stored.height });
  pass('Size, position and closed state survive session restart and page reload without flashing');
  restored.closePanel(); await restored.saved(); restored.alert('Latest hidden message'); await new Promise(resolve => setImmediate(resolve));
  await restored.menus.get('Show debug panel')(); await restored.saved();
  assert.match(restored.panel().textContent, /Latest hidden message/); assert.equal(storage.get(KEY).open, true);
  pass('Menu opening displays the latest hidden alert and persists the open state');
  restored.w.innerWidth = 300; restored.w.innerHeight = 180; restored.w.dispatchEvent(new restored.w.Event('resize'));
  const small = restored.panel().getBoundingClientRect();
  assert.ok(small.left >= 8 && small.top >= 8 && small.right <= 292 && small.bottom <= 172);
  restored.close(); pass('A smaller window keeps the complete panel and its header within the viewport');
  for (const value of [null, 'bad', { open: false, left: 'bad', top: NaN, width: -1, height: Infinity }, { left: 99999, top: -100, width: 1, height: 1 }]) {
    const invalid = environment(new Map([[KEY, value]])); await invalid.ready(); await invalid.menus.get('Show debug panel')();
    const rect = invalid.panel().getBoundingClientRect();
    assert.ok(rect.width >= 240 && rect.height >= 100 && rect.left >= 8 && rect.top >= 8 && rect.right <= invalid.w.innerWidth - 8);
    invalid.close();
  }
  pass('Invalid preferences fall back safely and extreme geometry remains reachable');
  const failed = environment(new Map(), { failRead: true, failWrite: true }); await failed.ready(); failed.closePanel(); await failed.saved();
  failed.alert('Still detecting'); await new Promise(resolve => setImmediate(resolve)); await failed.menus.get('Show debug panel')(); await failed.saved();
  assert.match(failed.panel().textContent, /Still detecting/); failed.close();
  pass('Panel storage failures do not stop alert detection or local controls');
  const shared = new Map(); const a = environment(shared), b = environment(shared); await Promise.all([a.ready(), b.ready()]);
  a.closePanel(); await a.saved(); assert.equal(b.panel().hidden, false);
  const c = environment(shared); await c.ready(); assert.equal(c.panel().hidden, true); a.close(); b.close(); c.close();
  pass('New tabs use shared preferences without changing panels already open in other tabs');
  console.log(`${passed} scenarios passed.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
