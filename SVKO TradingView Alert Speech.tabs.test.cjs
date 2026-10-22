// Multiple isolated page instances share a serial lock manager and origin storage.
const assert = require('node:assert/strict');
const { environment, coordination, until, wait, SETTINGS, config } = require('./SVKO TradingView Alert Speech.speech.test.cjs');
const KEY = 'svko-alert-speech:claims:v1';
let passed = 0;
const pass = name => { passed++; console.log('PASS ' + name); };
function pair(extraA = {}, extraB = {}, storage = new Map([[SETTINGS, config]])) {
  const shared = coordination();
  const optionsA = { coordination: shared, now: 100000, ...extraA };
  const optionsB = { coordination: shared, now: 100000, ...extraB };
  const a = environment(storage, optionsA), b = environment(storage, optionsB);
  return { a, b, shared, optionsA, optionsB, storage, async ready() { await Promise.all([a.ready(), b.ready()]); }, close() { a.close(); b.close(); } };
}
(async () => {
  const simultaneous = pair(); await simultaneous.ready();
  simultaneous.a.alert('[say] Shared alert'); simultaneous.b.alert('[say] Shared alert');
  await until(() => simultaneous.a.players.length + simultaneous.b.players.length === 1 && (simultaneous.a.status() + simultaneous.b.status()).includes('Duplicates skipped: 1'));
  assert.equal(simultaneous.a.requests.length + simultaneous.b.requests.length, 1);
  const claims = JSON.parse(simultaneous.shared.values.get(KEY));
  assert.equal(claims.length, 1); assert.match(claims[0].hash, /^[a-f0-9]{64}$/);
  assert.ok(!simultaneous.shared.values.get(KEY).includes('Shared alert'));
  const cache = new Map(simultaneous.storage); simultaneous.close();
  pass('Simultaneous tabs generate and play once, storing only a digest and event metadata');

  const cached = pair({}, {}, cache); await cached.ready();
  cached.a.alert('[say] Shared alert'); cached.b.alert('[say] Shared alert');
  await until(() => cached.a.players.length + cached.b.players.length === 1 && (cached.a.status() + cached.b.status()).includes('Duplicates skipped: 1'));
  assert.equal(cached.a.requests.length + cached.b.requests.length, 0); cached.close();
  pass('Cached recordings are also played in only one tab');

  const windowed = pair({}, { now: 103000 }); await windowed.ready();
  windowed.a.alert('[say] Boundary', '12:00:00'); await until(() => windowed.a.players.length === 1); windowed.a.players[0].end();
  windowed.b.alert('[say] Boundary', '12:00:03'); await until(() => windowed.b.status().includes('Duplicates skipped: 1'));
  windowed.optionsB.now = 103001; windowed.b.alert('[say] Boundary', '12:00:04'); await until(() => windowed.b.players.length === 1);
  windowed.close(); pass('The three second boundary suppresses duplicates but allows later alerts');

  const different = pair(); await different.ready();
  different.a.alert('[say:en] Message'); different.b.alert('[say:sr] Message');
  await until(() => different.a.players.length === 1 && different.b.players.length === 1);
  different.b.players[0].end(); different.b.alert('[say:en] Another message'); await until(() => different.b.players.length === 2);
  different.close(); pass('Different languages and messages do not suppress each other');

  const repeated = pair(); await repeated.ready(); repeated.a.alert('[say] Repeated'); repeated.a.alert('[say] Repeated');
  await until(() => repeated.a.players.length === 1); repeated.a.players[0].end(); await until(() => repeated.a.players.length === 2);
  repeated.close(); pass('Separate events in the same tab still play sequentially');

  const queued = pair(); await queued.ready(); queued.a.alert('[say] Longer first message'); await until(() => queued.a.players.length === 1);
  queued.a.alert('[say] Queued duplicate'); queued.b.alert('[say] Queued duplicate'); await until(() => queued.b.players.length === 1);
  queued.optionsA.now = 180000; queued.a.players[0].end(); await until(() => queued.a.status().includes('Duplicates skipped: 1'));
  assert.equal(queued.a.players.length, 1); assert.equal(queued.a.requests.length, 1);
  queued.close(); pass('Detection time suppresses a duplicate even after a long local queue delay');

  const blocked = pair({ blockAudio: true }); await blocked.ready(); blocked.a.alert('[say] Autoplay'); blocked.b.alert('[say] Autoplay');
  await until(() => blocked.b.players.length === 1); blocked.optionsA.now = 200000; blocked.a.enable();
  await until(() => blocked.a.status().includes('Duplicates skipped: 1')); assert.equal(blocked.a.requests.length, 0);
  blocked.close(); pass('A tab awaiting an audio gesture cannot reserve an alert or replay a delayed duplicate');

  const restart = pair(); await restart.ready(); restart.a.alert('[say] Across reload'); await until(() => restart.a.players.length === 1);
  restart.a.close();
  const fresh = environment(restart.storage, { coordination: restart.shared, now: 101000 }); await fresh.ready(); fresh.alert('[say] Across reload');
  await until(() => fresh.status().includes('Duplicates skipped: 1')); assert.equal(fresh.requests.length, 0); fresh.close(); restart.b.close();
  pass('A fresh page instance recognises a recently claimed event');

  const cancelled = pair(); await cancelled.ready(); let release;
  const hold = cancelled.shared.locks.request(KEY, () => new Promise(resolve => { release = resolve; })); await until(() => !!release);
  cancelled.a.alert('[say] Cancelled'); await wait(); cancelled.a.stop(); release(); await hold; await wait();
  cancelled.b.alert('[say] Cancelled'); await until(() => cancelled.b.players.length === 1);
  assert.equal(cancelled.a.requests.length, 0); cancelled.close();
  pass('Stopping while waiting for the lock cannot claim or speak the event');

  for (const options of [{ missingLocks: true }, { failCoordination: true }]) {
    const broken = pair(options); await broken.ready(); broken.a.alert('[say] Uncoordinated'); await until(() => broken.a.status().includes('Speech paused'));
    assert.equal(broken.a.requests.length, 0); broken.close();
  }
  pass('Unavailable coordination pauses speech instead of allowing duplicate playback');

  const bounded = pair(); await bounded.ready();
  bounded.shared.values.set(KEY, JSON.stringify(Array.from({ length: 256 }, (_, i) => ({ hash: String(i), tab: 'earlier', at: i }))));
  bounded.a.alert('[say] Bounded history'); await until(() => bounded.a.players.length === 1);
  assert.equal(JSON.parse(bounded.shared.values.get(KEY)).length, 256); bounded.close();
  pass('Shared history remains bounded without timers or expiry races');

  const normalised = pair(); await normalised.ready(); normalised.a.alert('Price [say]   crossed [sound:bell]'); normalised.b.alert('[say:en] Price crossed');
  await until(() => normalised.a.players.length + normalised.b.players.length === 1 && (normalised.a.status() + normalised.b.status()).includes('Duplicates skipped: 1'));
  normalised.close(); pass('Equivalent spoken text and language match despite tag positions and whitespace');
  console.log(`${passed} tab scenarios passed.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
