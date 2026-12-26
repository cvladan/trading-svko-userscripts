// Run with: node 'SVKO Trading Statistics.test.cjs'
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const filename = process.argv[2] || 'SVKO Trading Statistics.user.js';
const moduleStub = { exports: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, filename), 'utf8'), { module: moduleStub, URL, Intl, Date, console });
const { minor, brokerClock, dayAt, classify, analyse, summarise, validateArchive, mergeBatch, historyPage, recordKey, parseBrokerExport, reconcile, rawDifferences } = moduleStub.exports;
assert.equal(moduleStub.exports.calendarShade(0, 0, 0, 1), '');
for (const [amount, expected] of [[1, ' gain-1'], [6000, ' gain-1'], [6001, ' gain-2'], [-1, ' loss-1'], [-4000, ' loss-1'], [-4001, ' loss-2']]) assert.equal(moduleStub.exports.calendarShade(amount, 6000, 4000, 1), expected);
for (const amount of [0, 500, -500, 100000, -100000]) assert.equal(moduleStub.exports.calendarShade(amount, 6000, 4000, 0), '');
assert.equal(moduleStub.exports.calendarShade(7000, 8000, 4000, 1), ' gain-1');
assert.equal(moduleStub.exports.calendarShade(-4500, 6000, 5000, 1), ' loss-1');
const snap = moduleStub.exports.snapChartCursor;
const chart = { data: [[0, 1, 2]], posToIdx: x => Math.max(0, Math.min(2, Math.round(x / 100))), valToPos: x => x * 100 };
for (const [left, expected] of [[0, 0], [49, 0], [51, 100], [149, 100], [151, 200], [200, 200]]) assert.deepEqual(Array.from(snap(chart, left, 75)), [expected, 75]);
assert.deepEqual(Array.from(snap(chart, -10, -10)), [-10, -10]);
assert.deepEqual(Array.from(snap({ data: [[]] }, 10, 10)), [10, 10]);
assert.deepEqual(Array.from(snap({ ...chart, data: [[0]], posToIdx: () => 0 }, 10, 25)), [0, 25]);
const bestDay = moduleStub.exports.bestCalendarDay;
assert.equal(bestDay([]), undefined);
assert.equal(bestDay([{ day: '2026-09-02', pl: 500, adjustments: -100 }, { day: '2026-09-01', pl: 600, adjustments: -200 }, { day: '2026-09-03', pl: 700, adjustments: -400 }]), '2026-09-01');
assert.equal(bestDay([{ day: '2026-09-01', pl: -500, adjustments: 0 }, { day: '2026-09-02', pl: -100, adjustments: -100 }]), '2026-09-02');
assert.equal(moduleStub.exports.preferences().weekStart, 0);
assert.equal(moduleStub.exports.preferences({ weekStart: 1 }).weekStart, 1);
for (const weekStart of [-1, 2, '0', 0.5]) assert.throws(() => moduleStub.exports.preferences({ weekStart }));
for (const [first, sunday, monday] of [['2026-09-01', '2026-08-30', '2026-08-31'], ['2026-11-01', '2026-11-01', '2026-10-26'], ['2026-06-01', '2026-05-31', '2026-06-01']]) {
  assert.equal(moduleStub.exports.calendarStart(first, 0), sunday);
  assert.equal(moduleStub.exports.calendarStart(first, 1), monday);
}
assert.equal(moduleStub.exports.preferences().gainThreshold, 60);
assert.equal(moduleStub.exports.preferences().lossThreshold, 40);
for (const field of ['gainThreshold', 'lossThreshold']) for (const value of [-1, 1.001, NaN, Infinity, '60']) assert.throws(() => moduleStub.exports.preferences({ [field]: value }));
assert.equal(moduleStub.exports.preferences({ gainThreshold: 0 }).gainThreshold, 0);
assert.equal(moduleStub.exports.preferences().usdSymbol, '$');
assert.equal(moduleStub.exports.preferences().reminderDays, 3);
for (const reminderDays of [0, -1, 1.5, 366, NaN, Infinity, '5']) assert.throws(() => moduleStub.exports.preferences({ reminderDays }));
assert.throws(() => moduleStub.exports.preferences({ usdSymbol: 'USD' }));
assert.equal(moduleStub.exports.preferences().calendarMonth, '');
const savedViews = moduleStub.exports.preferences({ period: 'custom', customFrom: '2026-04-03', customTo: '2026-05-16', calendarMonth: '2026-09' });
const movedCalendar = moduleStub.exports.preferences({ ...savedViews, calendarMonth: '2026-08' });
assert.equal(movedCalendar.period, 'custom');
assert.equal(movedCalendar.customFrom, '2026-04-03');
assert.equal(movedCalendar.customTo, '2026-05-16');
assert.equal(moduleStub.exports.preferences({ ...movedCalendar, period: '7' }).calendarMonth, '2026-08');
assert.equal(moduleStub.exports.preferences({ ...movedCalendar, account: 'trade-nation-spread:100' }).customTo, '2026-05-16');
for (const calendarMonth of [null, '2026-00', '2026-13', '2026-9', '2026-09-01', 202609]) {
  if (calendarMonth !== null) assert.throws(() => moduleStub.exports.preferences({ calendarMonth }), /calendar month/);
}
for (const [month, last] of [['2026-09', '2026-09-30'], ['2026-02', '2026-02-28'], ['2028-02', '2028-02-29'], ['2026-12', '2026-12-31']]) {
  assert.equal(moduleStub.exports.monthRange(month).from, month + '-01');
  assert.equal(moduleStub.exports.monthRange(month).to, last);
}
if (moduleStub.exports.monthPresets) {
  const { monthPresets, preferences } = moduleStub.exports;
  const january = monthPresets('2027-01-01');
  assert.deepEqual(Array.from(january, m => [m.label, m.from, m.to]), [
    ['This month','2027-01-01','2027-01-01'], ['Past month','2026-12-01','2026-12-31'],
    ['November 2026','2026-11-01','2026-11-30'], ['October 2026','2026-10-01','2026-10-31'], ['September 2026','2026-09-01','2026-09-30'],
  ]);
  assert.equal(monthPresets('2028-03-31')[1].to, '2028-02-29');
  assert.equal(monthPresets('2026-03-31')[1].to, '2026-02-28');
  assert.equal(monthPresets('2026-12-24')[0].to, '2026-12-24');
  assert.equal(monthPresets(dayAt(Date.parse('2026-12-31T23:30Z'), 'Europe/Belgrade'))[1].from, '2026-12-01');
  for (const { id, from, to } of january) {
    const saved = preferences({ period: 'custom', monthPreset: id, customFrom: from, customTo: to, calendarMonth: '2026-02' });
    assert.equal(preferences(JSON.parse(JSON.stringify(saved))).monthPreset, id);
    assert.equal(saved.period, 'custom');
    assert.equal(saved.calendarMonth, '2026-02');
    assert.equal(preferences({ ...saved, period: '30' }).monthPreset, undefined);
    assert.equal(preferences({ ...saved, monthPreset: undefined }).monthPreset, undefined);
  }
  assert.equal(preferences({ period: 'custom', monthPreset: '2026-03', customFrom: '2026-03-02', customTo: '2026-03-31' }).monthPreset, undefined);
  console.log('PASS: five calendar month choices, year boundaries, leap days, reporting time zone and saved month selection.');
}
const coveredAccount = { coverageFrom: '2026-09-01T00:00:00Z', completedAt: '2026-09-12T01:00:00Z', incomplete: false };
const covered = moduleStub.exports.periodIsCovered;
assert.equal(covered([coveredAccount], '2026-09-01', '2026-09-12', 'UTC'), true);
assert.equal(covered([coveredAccount], '2026-09-01', '2026-09-30', 'UTC'), false);
assert.equal(covered([coveredAccount], '2026-08-01', '2026-09-12', 'UTC'), false);
assert.equal(covered([{ ...coveredAccount, completedAt: '2026-09-11T23:00:00Z' }], '2026-09-01', '2026-09-12', 'UTC'), false);
assert.equal(covered([{ ...coveredAccount, incomplete: true }], '2026-09-01', '2026-09-12', 'UTC'), false);
assert.equal(covered([], '2026-09-01', '2026-09-12', 'UTC'), false);
assert.equal(covered([], '2026-10-01', '2026-09-12', 'UTC'), true);
assert.equal(moduleStub.exports.preferences().period, '30');
assert.equal(moduleStub.exports.preferences().account, '');
assert.equal(moduleStub.exports.preferences({ account: 'trade-nation-cfd:100' }).account, 'trade-nation-cfd:100');
assert.throws(() => moduleStub.exports.preferences({ account: 100 }));
assert.equal(moduleStub.exports.preferences({ period: 'all' }).period, 'all');
const savedPeriod = { period: 'custom', customFrom: '2026-04-01', customTo: '2026-04-30' };
assert.equal(moduleStub.exports.preferences(savedPeriod).customTo, '2026-04-30');
for (const value of [{ period: 'unknown' }, { period: 'custom' }, { ...savedPeriod, customFrom: '2026-02-30' }, { ...savedPeriod, customTo: '2026-03-01' }]) assert.throws(() => moduleStub.exports.preferences(value));
const reminderNow = Date.parse('2026-09-11T12:00:00Z');
assert.equal(moduleStub.exports.pullIsDue([], 3, reminderNow), true);
assert.equal(moduleStub.exports.pullIsDue([{}], 3, reminderNow), true);
assert.equal(moduleStub.exports.pullIsDue([{ completedAt: 'invalid' }], 3, reminderNow), true);
assert.equal(moduleStub.exports.pullIsDue([{ completedAt: '2026-09-08T12:00:00Z' }], 3, reminderNow), false);
assert.equal(moduleStub.exports.pullIsDue([{ completedAt: '2026-09-08T11:59:59Z' }], 3, reminderNow), true);
assert.equal(moduleStub.exports.pullIsDue([{ completedAt: '2026-09-11T11:00:00Z' }, { completedAt: '2026-09-01T12:00:00Z' }], 3, reminderNow), true);
const notices = (accounts, warnings = 0) => Array.from(moduleStub.exports.dataNotices(accounts, 3, warnings, reminderNow));
const recentPull = { completedAt: '2026-09-11T11:00:00Z', verification: { status: 'matched' } };
const oldPull = { ...recentPull, completedAt: '2026-09-01T12:00:00Z' };
assert.deepEqual(notices([]), ['No successful pull yet']);
assert.deepEqual(notices([{ completedAt: 'invalid' }]), ['No successful pull yet']);
assert.deepEqual(notices([recentPull]), []);
assert.deepEqual(notices([oldPull]), ['Pull overdue']);
assert.deepEqual(notices([oldPull, {}]), ['No successful pull yet', 'Pull overdue']);
assert.deepEqual(notices([recentPull], 1), ['1 warning to review']);
assert.deepEqual(notices([recentPull], 2), ['2 warnings to review']);
assert.deepEqual(notices([{ ...oldPull, verification: { status: 'failed' } }], 2), ['Pull overdue', 'Broker check failed', '2 warnings to review']);
assert.deepEqual(notices([{ ...recentPull, verification: { status: 'different' } }]), ['Broker differences to review']);
assert.deepEqual(notices([{ ...recentPull, verification: { status: 'pending' } }]), ['Broker check needed']);
assert.deepEqual(notices([{ ...recentPull, verification: { status: 'checking' } }]), []);
assert.equal(moduleStub.exports.formatMoney(-572), '-$5.72');
assert.equal(moduleStub.exports.formatMoney(-572, 'USD', 'US$'), '-US$5.72');
assert.equal(moduleStub.exports.formatMoney(572, 'EUR', '$'), moduleStub.exports.formatMoney(572, 'EUR', 'US$'));
assert.equal(moduleStub.exports.calendarEquation(-572, -724, '$'), 'P/L -$5.72 − $7.24 = -12.96');
assert.equal(moduleStub.exports.calendarEquation(572, 724, 'US$'), 'P/L US$5.72 + US$7.24 = 12.96');
const fundingRows = [['Zulu', { paid: -900, received: 30, count: 2 }], ['Alpha', { paid: -1000, received: 200, count: 12 }], ['Beta', { paid: 0, received: 100, count: 3 }]];
for (const [column, expected] of [[0, 'Alpha,Beta,Zulu'], [1, 'Alpha,Zulu,Beta'], [2, 'Zulu,Beta,Alpha'], [3, 'Zulu,Alpha,Beta'], [4, 'Zulu,Beta,Alpha']]) {
  const ordered = [...fundingRows].sort((a,b) => moduleStub.exports.compareFunding(a, b, column));
  assert.equal(ordered.map(r => r[0]).join(','), expected);
  assert.equal([...fundingRows].sort((a,b) => -moduleStub.exports.compareFunding(a, b, column)).map(r => r[0]).join(','), ordered.reverse().map(r => r[0]).join(','));
}
const key = 'trade-nation-cfd:100';
const account = { key, source: 'trade-nation-cfd', id: '100', name: 'Synthetic account', baseCurrency: 'USD' };
let reference = 0;
const raw = (Action, ProfitLoss, Currency = 'USD', Description = 'Example shares', extra = {}) => ({
  RefID: String(++reference), Action, ProfitLoss, Currency, Description, TransactionDate: '10/09/26 22:01:36',
  OpenPeriod: '08/09/26 15:00:00', Amount: '1', OpenPrice: '100', ClosePrice: '110', Balance: '1000.00',
  TransactionType: '2', MarketID: null, Message: null, Status: 1, ...extra,
});
const entry = raw => ({ accountKey: key, fetchedAt: '2026-09-11T18:00:00Z', raw });
const fixtures = [
  raw('Trade Receivable', '30.10'), raw('Trade Payable', '-10.10', 'USD', 'Example shares', { Amount: '-1' }),
  raw('Trade Receivable', '0.00'), raw('Funding Charges', '-2.17'), raw('Funding Refund', '0.17'),
  raw('Trading Adjustment(Div)', '5.00'), raw('Fund payable', '-3.00', 'USD', 'Subscription Payment'),
  raw('Fund receivable', '1000.00', 'USD', 'Online Transfer Cash In'), raw('Fund payable', '-500.00', 'USD', 'Online Transfer Cash Out'),
  raw('Funding Charges', '-0.49', 'DKK', 'Danish shares'),
  raw('Fund receivable', '0.49', 'DKK', 'Currency conversion to DKK-C from USD-C @ 6.416651'),
  raw('Fund payable', '-0.08', 'USD', 'Currency conversion from USD-C to DKK-C @ 6.416651'),
];
const filter = { account: '', market: '', from: '2026-09-01', to: '2026-09-30' };
const data = analyse(fixtures.map(entry), 'Europe/Belgrade');
const summary = summarise(data, filter);
const cashSummary = moduleStub.exports.transferSummary;
const cashIn = entry(raw('Fund receivable', '100.00', 'USD', 'Online Transfer Cash In'));
const cashOut = { ...entry(raw('Fund payable', '-100.00', 'USD', 'Online Transfer Cash Out', { TransactionDate: '10/09/26 22:01:37' })), accountKey: 'trade-nation-spread:100' };
const cashData = analyse([...fixtures.map(entry), cashIn, cashOut], 'Europe/Belgrade');
const cashResult = cashSummary(cashData, filter);
assert.equal(cashResult.rows.filter(r => r.internal).length, 2);
assert.equal(cashResult.totals.get('USD').deposits, 100000);
assert.equal(cashResult.totals.get('USD').withdrawals, 50000);
assert.equal(cashResult.totals.get('USD').net, 50000);
assert.equal(cashSummary(cashData, { ...filter, account: key, market: 'Not a cash instrument' }).rows.find(r => r.raw.RefID === cashIn.raw.RefID).internal, true);
const outsideDay = analyse([cashIn, { ...cashOut, raw: { ...cashOut.raw, TransactionDate: '10/09/26 22:01:38' } }], 'UTC');
assert.equal(cashSummary(outsideDay, filter).rows.filter(r => r.internal).length, 0);
const midnight = analyse([{ ...cashIn, raw: { ...cashIn.raw, TransactionDate: '10/09/26 23:59:59' } }, { ...cashOut, raw: { ...cashOut.raw, TransactionDate: '11/09/26 00:00:00' } }], 'Europe/London');
assert.equal(cashSummary(midnight, { ...filter, from: '2026-09-11', to: '2026-09-11' }).rows[0].internal, true);
const duplicate = { ...cashOut, raw: { ...cashOut.raw, RefID: 'ambiguous' } };
assert.equal(cashSummary(analyse([cashIn, cashOut, duplicate], 'UTC'), filter).rows.filter(r => r.internal).length, 0);
const sameAccount = { ...cashOut, accountKey: key };
assert.equal(cashSummary(analyse([cashIn, sameAccount], 'UTC'), filter).rows.filter(r => r.internal).length, 0);
const foreignCash = { ...cashOut, raw: { ...cashOut.raw, Currency: 'EUR' } };
const separateCurrencies = cashSummary(analyse([cashIn, foreignCash], 'UTC'), filter);
assert.equal(separateCurrencies.rows.filter(r => r.internal).length, 0);
assert.equal(separateCurrencies.totals.get('EUR').withdrawals, 10000);
assert.equal(separateCurrencies.totals.get('USD').deposits, 10000);
const cashRow = cashResult.rows.find(r => r.raw.RefID === cashIn.raw.RefID);
const manual = { [cashRow.key]: { mode: 'external', fingerprint: cashRow.fingerprint } };
assert.equal(cashSummary(cashData, filter, manual).rows.filter(r => r.internal).length, 0);
manual[cashRow.key].mode = 'internal';
assert.equal(cashSummary(analyse([cashIn], 'UTC'), filter, manual).totals.get('USD').deposits, 0);
const revisedCash = { ...cashIn, raw: { ...cashIn.raw, ProfitLoss: '150.00' } };
const changedCash = cashSummary(analyse([revisedCash], 'UTC'), filter, manual);
assert.equal(changedCash.rows[0].stale, true);
assert.equal(changedCash.rows[0].internal, false);
assert.equal(changedCash.totals.get('USD').deposits, 15000);
const invalidCash = cashSummary(analyse([{ ...cashIn, raw: { ...cashIn.raw, ProfitLoss: '-100.00' } }], 'UTC'), filter);
assert.equal(invalidCash.rows[0].valid, false);
assert.equal(invalidCash.totals.get('USD').net, 0);
assert.equal(cashSummary(analyse([], 'UTC'), filter).totals.get('USD').net, 0);
assert.equal(moduleStub.exports.preferences({ transferOverrides: manual }).transferOverrides[cashRow.key].mode, 'internal');
for (const transferOverrides of [[], { wrong: manual[cashRow.key] }, { [cashRow.key]: { mode: 'bad', fingerprint: '' } }, { [cashRow.key]: { mode: 'internal', fingerprint: 123 } }]) assert.throws(() => moduleStub.exports.preferences({ transferOverrides }), /classification/);
assert.equal(summarise(cashData, filter).total, summary.total);
console.log('PASS: transfer pairing across accounts and date filters, ambiguous pairs, one-second limit, currency separation, manual overrides, stale classifications and unchanged trading P/L.');
assert.equal(summary.total, 1992);
assert.equal(summary.pl, 2000);
assert.equal(summary.adjustments, -8);
assert.equal(summary.categories['Funding charges'], -225);
assert.equal(summary.categories['Funding received'], 17);
assert.equal(summary.trades, 3);
assert.equal(summary.winners, 1); assert.equal(summary.losers, 1); assert.equal(summary.flat, 1);
assert.equal(summary.long, 2); assert.equal(summary.short, 1);
assert.equal(data.issues.length, 0);
assert.equal(summary.daily.get('2026-09-10').pl + summary.daily.get('2026-09-10').adjustments, summary.total);
assert.equal(summarise(data, { ...filter, market: 'Danish shares' }).total, -8);
assert.equal(summarise(data, { ...filter, from: '2026-09-11' }).total, 0);
assert.equal(minor('0.29'), 29); assert.equal(minor('-0.08'), -8); assert.equal(minor('1.2'), 120);
assert.equal(minor('1.234'), null); assert.equal(minor('oops'), null); assert.equal(minor(''), null);
assert.equal(minor('9007199254740992'), null);
assert.equal(classify(raw('Fund payable', '-9', 'USD', 'Unrecognised transfer')), 'Unknown');

const clock = brokerClock();
assert.equal(new Date(clock('10/09/26 22:01:36').ms).toISOString(), '2026-09-10T21:01:36.000Z');
assert.equal(new Date(clock('10/01/26 22:01:36').ms).toISOString(), '2026-01-10T22:01:36.000Z');
assert.equal(dayAt(clock('10/09/26 23:30:00').ms, 'Europe/Belgrade'), '2026-09-11');
assert.equal(clock('29/03/26 01:30:00'), null);
assert.equal(clock('25/10/26 01:30:00').ambiguous, true);
assert.equal(clock('31/02/26 10:00:00'), null);
assert.equal(clock('bad'), null);

// Repeated equal-valued funding postings are separate records, not duplicates.
const sameFunding = [raw('Funding Charges', '-0.49', 'DKK', 'Danish shares'), raw('Funding Charges', '-0.49', 'DKK', 'Danish shares')];
const grouped = analyse([...sameFunding,
  raw('Fund receivable', '0.98', 'DKK', 'Currency conversion to DKK-C from USD-C @ 6.4'),
  raw('Fund payable', '-0.15', 'USD', 'Currency conversion from USD-C to DKK-C @ 6.4'),
].map(entry), 'UTC');
assert.equal(summarise(grouped, filter).total, -15);
assert.equal(grouped.rows[0].usd, null);
assert.equal(grouped.rows[0].convertedGroup.cents, -15);
assert.equal(grouped.issues.length, 0);
// A broker batch can straddle adjacent seconds without losing its exact group total.
const split = [
  raw('Funding Charges', '-0.49', 'DKK', 'Danish shares'),
  raw('Funding Charges', '-0.49', 'DKK', 'Danish shares'),
  raw('Fund receivable', '0.49', 'DKK', 'Currency conversion to DKK-C from USD-C @ 6.4'),
  raw('Fund payable', '-0.08', 'USD', 'Currency conversion from USD-C to DKK-C @ 6.4'),
  raw('Fund receivable', '0.49', 'DKK', 'Currency conversion to DKK-C from USD-C @ 6.4', { TransactionDate: '10/09/26 22:01:37' }),
  raw('Fund payable', '-0.08', 'USD', 'Currency conversion from USD-C to DKK-C @ 6.4', { TransactionDate: '10/09/26 22:01:37' }),
].map(entry);
const splitSnapshot = JSON.stringify(split);
for (const entries of [split, [...split].reverse()]) {
  const result = analyse(entries, 'UTC');
  assert.equal(result.issues.length, 0);
  assert.equal(result.events.length, 1);
  assert.equal(result.events[0].cents, -16);
  assert.equal(result.events[0].adjacent, true);
  assert.equal(result.rows.filter(r => r.category === 'Funding charges').every(r => r.usd === null), true);
}
assert.equal(JSON.stringify(split), splitSnapshot);
for (const change of [
  (r, i) => i > 3 ? { ...r, accountKey: 'trade-nation-spread:100' } : r,
  (r, i) => i > 3 ? { ...r, raw: { ...r.raw, TransactionDate: '10/09/26 22:01:38' } } : r,
  (r, i) => i === 1 ? { ...r, raw: { ...r.raw, Description: 'Other shares' } } : r,
  (r, i) => i === 1 ? { ...r, raw: { ...r.raw, Action: 'Trade payable' } } : r,
  (r, i) => i === 4 ? { ...r, raw: { ...r.raw, ProfitLoss: '0.48' } } : r,
  (r, i) => i === 5 ? { ...r, raw: { ...r.raw, ProfitLoss: '1.00' } } : r,
]) {
  const result = analyse(split.map(change), 'UTC');
  assert.equal(result.events.length, 0);
  assert.ok(result.issues.length);
}
const ambiguousSplit = [...split, ...split.slice(4).map(r => ({ ...r, raw: { ...r.raw, RefID: r.raw.RefID + 'x', TransactionDate: '10/09/26 22:01:35' } }))];
assert.equal(analyse(ambiguousSplit, 'UTC').events.length, 0);
const midnightSplit = split.map((r, i) => ({ ...r, raw: { ...r.raw, TransactionDate: i > 3 ? '11/09/26 00:00:00' : '10/09/26 23:59:59' } }));
assert.equal(analyse(midnightSplit, 'Europe/London').events.length, 0);
const ambiguousClockSplit = split.map((r, i) => ({ ...r, raw: { ...r.raw, TransactionDate: i > 3 ? '25/10/26 01:01:37' : '25/10/26 01:01:36' } }));
assert.equal(analyse(ambiguousClockSplit, 'Europe/London').events.length, 0);
const completeBesideSplit = [...split, ...split.slice(0, 1).map(r => ({ ...r, raw: { ...r.raw, RefID: r.raw.RefID + 'extra' } }))];
const exactFirst = analyse(completeBesideSplit.map((r, i) => i === 1 || i === 6 ? { ...r, raw: { ...r.raw, TransactionDate: '10/09/26 22:01:37' } } : r), 'UTC');
assert.equal(exactFirst.events.filter(e => !e.adjacent).length, 1);
assert.ok(exactFirst.issues.length);
assert.equal(moduleStub.exports.preferences().sourceSize, null);
assert.deepEqual(JSON.parse(JSON.stringify(moduleStub.exports.preferences({ sourceSize: { width: 480, height: 430 } }).sourceSize)), { width: 480, height: 430 });
for (const sourceSize of [[], {}, 'wide', { width: 0, height: 300 }, { width: 400, height: Infinity }, { width: '400', height: 300 }, { width: 400, height: 10001 }]) assert.throws(() => moduleStub.exports.preferences({ sourceSize }), /JSON window size/);
assert.equal(moduleStub.exports.preferences().tradesOnly, false);
assert.equal(moduleStub.exports.preferences({ tradesOnly: true }).tradesOnly, true);
assert.equal(moduleStub.exports.preferences(JSON.parse(JSON.stringify({ tradesOnly: true }))).tradesOnly, true);
for (const tradesOnly of ['true', 1, {}, []]) assert.throws(() => moduleStub.exports.preferences({ tradesOnly }), /trades only/);
console.log('PASS: adjacent FX groups, unique matching, account and day isolation, ambiguous candidates, incomplete amounts, exact matches first and persistent trades only preference.');
const unmatched = analyse([entry(raw('Funding Charges', '-5', 'EUR'))], 'UTC');
assert.equal(unmatched.issues.length, 1);
assert.equal(summarise(unmatched, filter).total, 0);
const mixedMarkets = analyse([entry(raw('Funding Charges', '-0.49', 'DKK', 'A')),
  entry(raw('Funding Charges', '-0.49', 'DKK', 'B')),
  entry(raw('Fund receivable', '0.98', 'DKK', 'Currency conversion to DKK-C from USD-C @ 6.4')),
  entry(raw('Fund payable', '-0.15', 'USD', 'Currency conversion from USD-C to DKK-C @ 6.4'))], 'UTC');
assert.equal(mixedMarkets.events.length, 0);
assert.equal(mixedMarkets.issues.length, 4);
const foreignTrade = analyse([
  entry(raw('Trade Receivable', '64.00', 'DKK')),
  entry(raw('Fund payable', '-64.00', 'DKK', 'Currency conversion from DKK-C to USD-C @ 0.15625')),
  entry(raw('Fund receivable', '10.00', 'USD', 'Currency conversion to USD-C from DKK-C @ 0.15625')),
], 'UTC');
assert.equal(summarise(foreignTrade, filter).pl, 1000);
assert.equal(summarise(foreignTrade, filter).trades, 1);

const one = entry(fixtures[0]);
const initial = mergeBatch({}, [one]);
assert.equal(Object.keys(initial.writes).length, 1);
assert.equal(Object.keys(mergeBatch(initial.writes, [one]).writes).length, 0);
const correction = { ...one, fetchedAt: '2026-09-12T18:00:00Z', raw: { ...one.raw, ProfitLoss: '31.10' } };
const corrected = mergeBatch(initial.writes, [correction]);
assert.equal(Object.values(corrected.writes)[0].raw.ProfitLoss, '31.10');
assert.equal(Object.keys(mergeBatch(corrected.writes, [one]).writes).length, 0);
const collision = { ...correction, raw: { ...correction.raw, Currency: 'EUR' } };
assert.equal(mergeBatch(initial.writes, [collision]).conflicts.length, 1);
assert.equal(Object.keys(mergeBatch(initial.writes, [{ ...one, accountKey: 'trade-nation-cfd:200' }]).writes).length, 1);
assert.ok(recordKey(key, one.raw).includes(key));

const archive = { format: 'svko-trading-statistics', schemaVersion: 1, accounts: [account], records: fixtures.map(entry), settings: { tradesOnly: true, weekStart: 1, zone: 'Europe/Belgrade', reminderDays: 10, usdSymbol: 'US$', gainThreshold: 75, lossThreshold: 45, account: key, ...savedPeriod }, conflicts: [] };
assert.equal(validateArchive(JSON.parse(JSON.stringify(archive))).records.length, fixtures.length);
assert.throws(() => validateArchive({ ...archive, schemaVersion: 99 }), /format/);
assert.throws(() => validateArchive({ ...archive, records: [{ ...one, accountKey: 'wrong' }] }), /account/);
assert.throws(() => validateArchive({ ...archive, settings: { zone: 'Invalid/Zone' } }));
assert.throws(() => validateArchive({ ...archive, records: [one, correction] }), /Conflicting/);
assert.throws(() => validateArchive({ ...archive, records: [entry({ ...fixtures[0], RefID: '' })] }), /reference/);

assert.equal(historyPage({ d: { d: { records: [fixtures[0]], currentPage: 1, totalPages: 3 } } }, 0).totalPages, 3);
assert.equal(historyPage({ d: { d: { records: [fixtures[0]], currentPage: 2, totalPages: 3 } } }, 2, 3).currentPage, 2);
assert.throws(() => historyPage({ d: { d: { records: [], currentPage: 2, totalPages: 4 } } }, 2, 3), /pagination/);
assert.throws(() => historyPage({ d: { d: { records: [fixtures[0]], currentPage: 1, totalPages: 3 } } }, 2, 3), /pagination/);
assert.throws(() => historyPage({ d: { error: 'session expired' } }, 0), /response/);
assert.equal(historyPage({ d: { d: { records: [], currentPage: 0, totalPages: 0 } } }, 0).records.length, 0);

// The normal-page boot must register only a menu, without touching storage, DOM or network.
let registrations = 0;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, filename), 'utf8'), {
  window: { top: null, self: null }, location: { protocol: 'https:', origin: 'https://example.com', pathname: '/' },
  GM: { registerMenuCommand(name, callback) { assert.equal(name, 'Open trading statistics'); assert.equal(typeof callback, 'function'); registrations++; } },
});
assert.equal(registrations, 1);
console.log('PASS: exact accounting, funding and FX groups, transfers, incomplete values, London DST, filters, archive validation, deduplication, corrections, pagination and dormant normal-page startup.');

const exportHeaders = ['Transaction Date','Serial','Action','Description','Amount','Open date','Opening','Closing','P/L','Status','Balance','Currency'];
function exportCSV(rows, separator = ',', excel = false, newline = '\r\n') {
  const quote = value => (excel ? '=' : '') + '"' + String(value ?? '').replace(/"/g, '""') + '"';
  return [(excel ? exportHeaders.map(quote) : exportHeaders).join(separator), ...rows.map(r => [r.TransactionDate, r.RefID, r.Action, r.Description, r.Amount, r.OpenPeriod,
    r.OpenPrice || '0.000000', r.ClosePrice || '0.000000', r.ProfitLoss, r.DepWithStatus || '', r.Balance, r.Currency].map(quote).join(separator))].join(newline);
}
const parsedExport = parseBrokerExport('\uFEFF' + exportCSV(fixtures));
assert.equal(parsedExport.length, fixtures.length);
assert.equal(reconcile(fixtures.map(entry), parsedExport, key).status, 'matched');
const cash = raw('Funding Charges','-0.08','USD','Quoted "name", with\na newline',{OpenPrice:'',ClosePrice:''});
assert.equal(parseBrokerExport(exportCSV([cash]))[0].Description, cash.Description);
assert.equal(reconcile([entry(cash)], parseBrokerExport(exportCSV([cash])), key).status, 'matched');
// Windows exports use tab separators and Excel text wrappers, including in the header.
const windowsCash = { ...cash, Description: 'Quoted "name", with\ta tab\r\nand a newline', RefID: '000123' };
for (const newline of ['\r\n', '\n', '\r']) for (const bom of ['', '\uFEFF']) for (const [separator, excel] of [[',', false], ['\t', false], ['\t', true]]) {
  const parsed = parseBrokerExport(bom + exportCSV([windowsCash], separator, excel, newline) + newline);
  assert.equal(parsed[0].Description, windowsCash.Description);
  assert.equal(parsed[0].RefID, '000123');
  assert.equal(reconcile([entry(windowsCash)], parsed, key).status, 'matched');
}
const windowsExport = exportCSV([windowsCash], '\t', true);
assert.throws(() => parseBrokerExport(windowsExport.slice(0, -1)), /Truncated/);
assert.throws(() => parseBrokerExport(windowsExport.replace('="000123"', '="000123"oops')), /Malformed.*row 2.*column 2/);
assert.throws(() => parseBrokerExport(windowsExport.replace('="000123"', '=SUM(1,2)')), /reference/);
assert.throws(() => parseBrokerExport(windowsExport.replace('="Serial"', '="Currency"')), /columns/);
assert.throws(() => parseBrokerExport(windowsExport.replace('\t="Currency"', ',="Currency"')), /columns/);
assert.throws(() => parseBrokerExport(exportCSV([cash, cash], '\t', true)), /Duplicate/);
const formatting = { ...parsedExport[0], TransactionDate:'10/09/2026 22:01:36', OpenPrice:'100.000000', Amount:'1.0000' };
assert.equal(reconcile([entry(fixtures[0])],[formatting],key).status,'matched');
const changedExport = parsedExport.map(r=>({...r}));
changedExport[0].ProfitLoss = '31.10'; changedExport[1].ProfitLoss = '-11.10';
const offsetting = reconcile(fixtures.map(entry),changedExport,key);
assert.equal(offsetting.status,'different'); assert.equal(offsetting.differingRecords,2);
assert.equal(offsetting.totals.find(t=>t.currency==='USD').difference,0);
assert.equal(offsetting.details[0].field,'ProfitLoss');
assert.equal(offsetting.details[0].before,'"30.10"'); assert.equal(offsetting.details[0].after,'"31.10"');
assert.ok(reconcile(fixtures.map(entry), parsedExport.slice(1), key).details.some(d=>d.kind==='Not in broker export'));
assert.ok(reconcile(fixtures.slice(1).map(entry), parsedExport, key).details.some(d=>d.kind==='Missing locally'));
assert.throws(()=>parseBrokerExport(exportCSV([cash,cash])),/Duplicate/);
assert.throws(()=>parseBrokerExport('<html>Login</html>'),/columns/);
assert.throws(()=>parseBrokerExport(exportCSV([cash]).slice(0,-1)),/Truncated/);
assert.throws(()=>parseBrokerExport(exportCSV([cash]).replace('Serial','Unexpected')),/columns/);
assert.equal(rawDifferences({Message:null},{Message:'Revised'})[0].before,'null');
assert.equal(mergeBatch(initial.writes,[correction]).revisions[0].details[0].field,'ProfitLoss');
console.log('PASS: complete export comparison by reference and field, offsetting monetary errors, missing records, numeric/date formatting, multiline CSV and malformed exports.');

// Exercise the actual importer against in-memory GM storage and a paginated broker.
async function checkImports(platform, encoding) {
  const source = fs.readFileSync(path.join(__dirname, filename), 'utf8');
  const store = {}, requests = [];
  let margin = '5%', marginRequests = 0;
  let recordWrites = 0, failRecordWrite = Infinity, failPage = -1, exportRows = fixtures.slice(0,3), exportFailure = false, exportRequests = 0, malformedExport = false;
  const notifications = [];
  const prefix = 'svko-stats:', accountKey = prefix + 'account:' + key;
  const gm = {
    async notification(details) { notifications.push(details.text); },
    async getValue(k, fallback) { return store[k] ?? fallback; },
    async setValue(k, v) { store[k] = structuredClone(v); },
    async listValues() { return Object.keys(store); },
    async getValues(keys) { return Object.fromEntries(keys.filter(k => k in store).map(k => [k, structuredClone(store[k])])); },
    async setValues(values) {
      if (Object.keys(values).some(k => k.startsWith(prefix + 'record:'))) {
        if (++recordWrites === failRecordWrite) throw Error('Synthetic storage failure');
      }
      Object.assign(store, structuredClone(values));
    },
  };
  const testModule = { exports: {} };
  let accountLabel = 'Account ID 100 CFD USD';
  const testLocation = { origin: 'https://platform-cfd.tradenation.com', pathname: '/Advanced.aspx' };
  const proxy = {
    tradingAccountType: 'CFD', lastAccountSummary: { AccountID: 100, AccountValuation: 1234.56 },
    lastAccountPositions: { Status: 0, TotalRecords: 0, Records: [] },
  };
  vm.runInNewContext(source, {
    module: testModule, GM: gm, URL, Intl, Date, console, TextDecoder, Uint8Array, crypto: require('node:crypto').webcrypto, AbortSignal,
    location: testLocation, unsafeWindow: { ConnectionProxy: proxy },
    document: { getElementById: () => ({ textContent: accountLabel }) },
    navigator: { platform, locks: { request: async (_, __, callback) => callback({}) } },
    fetch: async (url, options) => {
      if (url === '/UTSAPI.asmx/GetMarketInfo') {
        marginRequests++;
        assert.deepEqual(JSON.parse(options.body), { MarketID: 123 });
        return { ok: true, json: async () => ({ d: { Name: 'Sample shares', Margin: margin } }) };
      }
      if (url.startsWith('/GetTransactionHistoryCSVFile.aspx?')) {
        exportRequests++;
        assert.ok(url.includes('days=-1&transType=1'));
        assert.equal(url.includes('&currency='), testLocation.origin.includes('platform-cfd'));
        assert.ok(url.endsWith('&platform=' + platform));
        if (exportFailure) return { ok: false, status: 502 };
        const text = exportCSV(exportRows, platform === 'Win32' ? '\t' : ',', platform === 'Win32');
        const buffer = Buffer.from('\uFEFF' + (malformedExport ? text.slice(0, -1) : text), encoding === 'utf16be' ? 'utf16le' : encoding);
        if (encoding === 'utf16be') buffer.swap16();
        return { ok: true, arrayBuffer: async () => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) };
      }
      assert.equal(url, '/UTSAPI.asmx/' + (testLocation.origin.includes('platform-cfd') ? 'GetTransactionHistoryByCurrency' : 'GetTransactionHistory'));
      assert.equal(options.method, 'POST');
      const query = JSON.parse(options.body); requests.push(query);
      if (query.page === failPage) return { ok: false, status: 503 };
      const page = query.page || 1;
      return { ok: true, json: async () => ({ d: { d: { records: [fixtures[page - 1]], currentPage: page, totalPages: 3 } } }) };
    },
  });
  const api = testModule.exports;
  assert.throws(() => api.addMoney(Number.MAX_SAFE_INTEGER, 1), /precision/);
  await api.pullData('7');
  assert.deepEqual(requests.map(r => r.page), [0, 2, 3]);
  assert.ok(requests.every(r => r.days === 7 && r.transType === 1 && r.currencyCode === ''));
  assert.equal(store[accountKey].incomplete, false);
  assert.equal(store[accountKey].fullHistory, false);
  if (api.holdings) {
    assert.equal(store[accountKey].positions.equity, 123456);
    assert.equal(store[accountKey].positions.rows.length, 0);
  }
  const writesAfterFirst = recordWrites;
  await api.pullData('incremental');
  assert.equal(recordWrites, writesAfterFirst);
  assert.equal(exportRequests,2);
  assert.equal(store[accountKey].verification.status,'matched');
  const historic = entry(raw('Funding Charges','-1.00','USD','Older shares',{TransactionDate:'01/03/26 22:00:00'}));
  const historicKey = api.recordKey(key,historic.raw);
  store[historicKey] = structuredClone(historic);
  exportRows = [...fixtures.slice(0,3),{...historic.raw,ProfitLoss:'-1.25'}];
  const mismatch = await api.pullData('7');
  assert.equal(mismatch.verification.status,'different');
  assert.equal(mismatch.verification.details[0].ref,historic.raw.RefID);
  assert.equal(store[historicKey].raw.ProfitLoss,'-1.00');
  assert.ok((await api.readArchive()).audit.some(a=>a.kind==='reconciliation'));
  assert.ok(notifications.some(n=>n.includes('differ')));
  delete store[historicKey]; exportRows=fixtures.slice(0,3);
  const completedAt = store[accountKey].completedAt;
  exportFailure=true;
  const failedCheck=await api.pullData('7');
  assert.equal(failedCheck.verification.status,'failed');
  assert.equal(store[accountKey].incomplete,true);
  assert.equal(store[accountKey].completedAt,completedAt);
  exportFailure=false;
  failPage = 2;
  await assert.rejects(api.pullData('all'), /503/);
  assert.equal(store[accountKey].incomplete, true);
  assert.equal(store[accountKey].completedAt, completedAt);
  assert.equal(store[prefix + 'job'], null);
  failPage = -1;
  await api.pullData('all');
  assert.equal(store[accountKey].fullHistory, true);
  store[accountKey].completedAt = '2026-06-01T00:00:00Z';
  store[accountKey].coverageFrom = '2026-03-01T00:00:00Z';
  await api.pullData('1');
  assert.equal(store[accountKey].fullHistory, false);
  assert.ok(store[accountKey].coverageFrom > '2026-06-01');

  for (const k of Object.keys(store)) delete store[k];
  recordWrites = 0; failRecordWrite = 2;
  const bigArchive = { ...archive, accounts: [{ ...account, completedAt: '2026-09-11T18:00:00Z', coverageFrom: '2026-09-01T00:00:00Z', incomplete: false }],
    records: Array.from({ length: 101 }, () => entry(raw('Funding Charges', '-0.01'))) };
  await assert.rejects(api.importArchive(bigArchive), /storage failure/);
  assert.equal(store[accountKey].incomplete, true);
  assert.equal((await api.readArchive()).records.length, 100);
  failRecordWrite = Infinity; exportRows = bigArchive.records.map(r=>r.raw);
  await api.importArchive(bigArchive);
  assert.equal(store[accountKey].incomplete, false);
  assert.equal((await api.readArchive()).records.length, 101);
  const saved = await api.readArchive();
  assert.equal(saved.settings.weekStart, 1); assert.equal(saved.settings.reminderDays, 10); assert.equal(saved.settings.usdSymbol, 'US$');
  assert.equal(saved.settings.tradesOnly, true);
  assert.equal(saved.settings.gainThreshold, 75); assert.equal(saved.settings.lossThreshold, 45);
  assert.equal(saved.settings.account, key); assert.equal(saved.settings.period, 'custom'); assert.equal(saved.settings.customFrom, '2026-04-01'); assert.equal(saved.settings.customTo, '2026-04-30');
  await api.importArchive(JSON.parse(JSON.stringify(saved)));
  assert.equal((await api.readArchive()).settings.tradesOnly, true);
  assert.equal((await api.readArchive()).records.length, 101);
  assert.throws(() => api.validateArchive({ ...archive, accounts: [{ ...account, completedAt: 'not a date' }] }), /coverage/);
  assert.throws(() => api.validateArchive({ ...archive, accounts: [account, account] }), /Duplicate/);
  assert.equal(store[accountKey].verification.status,'matched');
  const revised = structuredClone(bigArchive); revised.records[0].raw.Message='Broker revision'; revised.records[0].fetchedAt='2026-09-12T18:00:00Z';
  await api.importArchive(revised);
  const changedAudit = (await api.readArchive()).audit.find(a=>a.kind==='change');
  assert.ok(changedAudit.details.some(d=>d.field==='Message' && d.after==='"Broker revision"'));
  assert.equal(changedAudit.previous.raw.Message,null);
  assert.ok(notifications.some(n=>n.includes('Previously saved')));
  const auditBackup = await api.readArchive();
  store['svko-stats:settings'].transferOverrides = structuredClone(manual);
  store['svko-stats:settings'].calendarMonth = '2026-08';
  store['svko-stats:settings'].sourceSize = { width: 480, height: 430 };
  const cashBackup = await api.readArchive();
  api.validateArchive(cashBackup);
  await api.importArchive(JSON.parse(JSON.stringify(cashBackup)));
  assert.equal(store['svko-stats:settings'].transferOverrides[cashRow.key].fingerprint, cashRow.fingerprint);
  assert.equal(store['svko-stats:settings'].calendarMonth, '2026-08');
  api.validateArchive(auditBackup);
  assert.equal(auditBackup.schemaVersion, api.holdings ? 3 : 2);
  assert.throws(()=>api.validateArchive({...auditBackup,audit:undefined}),/audit/);
  testLocation.origin='https://example.com';
  const offline=await api.importArchive(auditBackup);
  assert.equal(offline.verification,null);
  assert.equal(store[accountKey].verification.status,'pending');
  assert.equal((await api.readArchive()).audit.length,auditBackup.audit.length);
  assert.ok(notifications.some(n=>n.includes('need a broker check')));
  const cfdBeforeSpread = JSON.stringify(Object.fromEntries(Object.entries(store).filter(([k]) => k.includes('trade-nation-cfd:'))));
  testLocation.origin = 'https://platform.tradenation.com';
  assert.equal(api.brokerAccount(), null);
  accountLabel = 'Account ID\u00a0100 SPREAD\u00a0USD';
  const spreadKey = 'trade-nation-spread:100';
  assert.equal(api.brokerAccount().key, spreadKey);
  assert.equal(api.brokerAccount().name, 'Trade Nation Spread 100');
  for (const label of ['Account ID 100 SPREAD GBP', 'Account ID 100 SPREAD EUR', 'SPREAD USD']) {
    accountLabel = label;
    await assert.rejects(api.pullData(), /signed-in/);
  }
  accountLabel = 'Account ID 100 SPREAD USD';
  proxy.tradingAccountType = 'Spread';
  proxy.lastAccountSummary.AccountValuation = 465.75;
  testLocation.pathname = '/'; assert.equal(api.brokerAccount(), null);
  testLocation.pathname = '/Advanced.aspx';
  testLocation.origin = 'https://platform-cfd.tradenation.com'; assert.equal(api.brokerAccount(), null);
  testLocation.origin = 'https://platform.tradenation.com';
  exportRows = fixtures.slice(0,3); requests.length = 0;
  const spreadPull = await api.pullData('all');
  assert.equal(spreadPull.count, 3); assert.equal(spreadPull.verification.status, 'matched');
  assert.deepEqual(requests.map(r => r.page), [0,2,3]);
  assert.ok(requests.every(r => r.days === -1 && !('currencyCode' in r)));
  assert.equal(store[prefix + 'account:' + spreadKey].source, 'trade-nation-spread');
  if (api.holdings) assert.equal(store[prefix + 'account:' + spreadKey].positions.equity, 46575);
  assert.equal(store[api.recordKey(spreadKey, fixtures[0])].accountKey, spreadKey);
  assert.equal(JSON.stringify(Object.fromEntries(Object.entries(store).filter(([k]) => k.includes('trade-nation-cfd:')))), cfdBeforeSpread);
  const writesBeforeRepeat = recordWrites;
  assert.equal((await api.pullData('incremental')).changed, 0);
  assert.equal(recordWrites, writesBeforeRepeat);
  const combinedBackup = await api.readArchive();
  assert.equal(combinedBackup.accounts.length, 2);
  api.validateArchive(JSON.parse(JSON.stringify(combinedBackup)));
  const spreadBackup = { ...combinedBackup, accounts: combinedBackup.accounts.filter(a=>a.key===spreadKey), records: combinedBackup.records.filter(r=>r.accountKey===spreadKey), audit: [] };
  testLocation.origin='https://example.com';
  const restoredSpread = await api.importArchive(JSON.parse(JSON.stringify(spreadBackup)));
  assert.equal(restoredSpread.verification, null);
  assert.equal(store[prefix+'account:'+spreadKey].verification.status,'pending');
  assert.throws(() => api.validateArchive({ ...spreadBackup, accounts: [{ ...spreadBackup.accounts[0], source: 'trade-nation-cfd' }] }), /account/);
  assert.throws(() => api.validateArchive({ ...spreadBackup, accounts: [{ ...spreadBackup.accounts[0], baseCurrency: 'GBP' }] }), /USD/);
  // A failed first check retains the records; a corrected export completes the baseline.
  for (const k of Object.keys(store)) delete store[k];
  testLocation.origin = 'https://platform-cfd.tradenation.com'; accountLabel = 'Account ID 100 CFD USD';
  exportRows = fixtures.slice(0, 3); requests.length = 0; malformedExport = true;
  const failedBaseline = await api.pullData('incremental');
  assert.equal(failedBaseline.verification.status, 'failed');
  assert.match(failedBaseline.verification.error, /Truncated/);
  assert.equal(store[accountKey].completedAt, undefined);
  assert.equal((await api.readArchive()).records.length, 3);
  assert.ok(requests.every(r => r.days === -1));
  const baselineWrites = recordWrites;
  malformedExport = false;
  assert.equal((await api.pullData('incremental')).verification.status, 'matched');
  assert.equal(store[accountKey].fullHistory, true);
  assert.equal(store[accountKey].incomplete, false);
  assert.equal(recordWrites, baselineWrites);
  requests.length = 0;
  assert.equal((await api.pullData('incremental')).verification.status, 'matched');
  assert.ok(requests.every(r => r.days > 0));
  assert.ok((await api.readArchive()).audit.some(a => a.status === 'failed' && !a.reviewed));
  if (api.shareHoldings && platform === 'MacIntel' && encoding === 'utf8') {
    const holding = { IsTotal: false, MarketName: 'Sample shares', MarketID: 123, CurrencyCode: 'USD-C',
      OpeningPriceDecimal: 50, Direction: 'Buy', CreationTimeUTC: '2026-03-01T00:00:00Z', Stake: 1, BetPer: 1, NotionalValue: 75 };
    proxy.tradingAccountType = 'CFD';
    proxy.lastAccountPositions = { Status: 0, TotalRecords: 2, Records: [1,2].map(PositionID => ({ ...holding, PositionID })) };
    notifications.length = 0;
    await api.pullData();
    assert.equal(marginRequests, 1);
    const initial = JSON.parse(JSON.stringify(await api.readArchive()));
    const contract = value => value.marketData.contracts[0].terms[key];
    assert.equal(contract(initial).leverage, 20);
    assert.equal(notifications.length, 0);
    await api.pullData();
    assert.equal(notifications.length, 0);
    margin = '10%';
    await api.pullData();
    assert.equal(marginRequests, 3);
    assert.equal(notifications.length, 1);
    assert.match(notifications[0], /Sample shares · 20× → 10×/);
    const updated = JSON.parse(JSON.stringify(await api.readArchive()));
    const warnings = updated.audit.filter(w => w.status?.includes('Leverage changed'));
    assert.equal(warnings.length, 1);
    assert.equal(warnings[0].reviewed, false);
    assert.equal(contract(updated).leverage, 10);
    assert.equal(contract(updated).history.length, 1);
    assert.equal(contract(updated).history[0].leverage, 20);
    await api.pullData();
    margin = 'N/A';
    await api.pullData();
    assert.equal(notifications.length, 1);
    assert.equal(store[accountKey].leverageCheck.checked, 0);
    assert.equal(store[accountKey].incomplete, false);
    await api.updateWarnings(warnings, true);
    const afterDelete = JSON.parse(JSON.stringify(await api.readArchive()));
    assert.deepEqual(contract(afterDelete), contract(updated));
    const target = offlineArchive('Win32');
    await target.importArchive(afterDelete);
    await target.importArchive(initial);
    await target.importArchive(afterDelete);
    assert.deepEqual(JSON.parse(JSON.stringify(contract(await target.readArchive()))), contract(updated));
    const invalid = structuredClone(updated);
    contract(invalid).history[0].marginPercent = 0;
    await assert.rejects(target.importArchive(invalid), /margin terms/);
    console.log('PASS: deduplicated pull checks, a single change alert, failed readings, preserved history after warning deletion and JSON merges.');
  }
  console.log(`PASS: ${platform} ${encoding} export decoding, first-pull failure recovery and subsequent incremental collection.`);
  console.log('PASS: Spread endpoint and payload, USD identity guards, separate CFD and Spread archives with equal account IDs and references, incremental deduplication and combined backup validation.');
  console.log('PASS: automatic whole-export checks, historical differences, failed-check status, persistent changes and notifications.');
  console.log('PASS: real import flow, explicit first-pull period, no redundant record writes, partial failures, coverage gaps, resumable JSON import and round-trip backup.');
  return combinedBackup;
}

function offlineArchive(toPlatform, store = {}) {
  const targetModule = { exports: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, filename), 'utf8'), {
    module: targetModule, URL, Intl, Date, console, crypto: require('node:crypto').webcrypto,
    location: { origin: 'https://example.com', pathname: '/' },
    navigator: { platform: toPlatform, locks: { request: async (_, __, callback) => callback({}) } },
    GM: {
      async getValue(k, fallback) { return store[k] ?? fallback; },
      async setValue(k, v) { store[k] = structuredClone(v); },
      async listValues() { return Object.keys(store); },
      async getValues(keys) { return Object.fromEntries(keys.filter(k => k in store).map(k => [k, structuredClone(store[k])])); },
      async setValues(values) { Object.assign(store, structuredClone(values)); },
      async notification() {},
    },
    fetch: () => { throw Error('An offline JSON transfer must not request broker data.'); },
  });
  return targetModule.exports;
}

async function checkArchiveTransfer(archive, fromPlatform, toPlatform) {
  const target = offlineArchive(toPlatform);
  // Use the same Blob serialisation and file text decoding as the production UI.
  const file = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' });
  const result = await target.importArchive(JSON.parse(await file.text()));
  assert.equal(result.changed, archive.records.length);
  assert.equal(result.verification, null);
  const restored = JSON.parse(JSON.stringify(await target.readArchive()));
  const sorted = values => [...values].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  for (const field of ['records', 'conflicts', 'audit']) assert.deepEqual(sorted(restored[field]), sorted(archive[field]), field);
  assert.deepEqual(restored.settings, JSON.parse(JSON.stringify(archive.settings)));
  assert.ok(restored.accounts.every(a => a.verification.status === 'pending'));
  const coverage = accounts => sorted(accounts.map(({ verification, ...account }) => account));
  assert.deepEqual(coverage(restored.accounts), coverage(JSON.parse(JSON.stringify(archive.accounts))));
  const repeated = await target.importArchive(JSON.parse(await file.text()));
  assert.equal(repeated.changed, 0);
  assert.equal((await target.readArchive()).records.length, archive.records.length);
  console.log(`PASS: JSON ${fromPlatform} -> ${toPlatform}: two accounts, raw records, settings, coverage, conflicts and audit preserved; repeat import adds no duplicates.`);
  return restored;
}

async function checkWarnings() {
  const store = {}, api = offlineArchive('MacIntel', store);
  const spread = { ...account, source: 'trade-nation-spread', key: 'trade-nation-spread:100' };
  const warning = { kind: 'reconciliation', accountKey: key, at: '2026-12-03T12:00:00Z', reviewed: true, status: 'failed', error: 'Synthetic failure', details: [] };
  const rows = Array.from({ length: 22 }, (_, i) => ({ ...warning, id: 'warning_' + i, reviewed: i % 2 === 0 }));
  const change = { id: 'change', kind: 'change', accountKey: key, at: warning.at, reviewed: false, previous: one, incoming: correction, details: structuredClone(rawDifferences(one.raw, correction.raw)) };
  const other = { ...warning, id: 'other', accountKey: spread.key, reviewed: false };
  const input = { ...archive, schemaVersion: 2, accounts: [account, spread], records: [correction], audit: [...rows, change, other], conflicts: [{ previous: one, incoming: collision }] };
  await api.importArchive(input);
  const accountKey = 'svko-stats:account:' + key;
  store[accountKey].verification = { status: 'failed', error: 'Latest failed check', details: [] };
  const read = async target => JSON.parse(JSON.stringify(await target.readArchive()));
  const before = await read(api);
  const visible = snapshot => snapshot.audit.filter(a => !a.warningDeleted);
  await api.updateWarnings([rows[0]], true);
  const reopened = await read(offlineArchive('MacIntel', store));
  assert.deepEqual(reopened.audit, input.audit.slice(1));
  assert.ok(!JSON.stringify(reopened).includes('"warning_0"'));
  await assert.rejects(api.updateWarnings([rows[1], rows[0]]), /Warnings have changed/);
  await assert.rejects(api.updateWarnings([{ ...rows[1], accountKey: spread.key }], true), /Warnings have changed/);
  assert.deepEqual((await read(api)).audit, reopened.audit);
  await api.updateWarnings([rows[1]]);
  const reviewed = await read(api);
  assert.equal(reviewed.audit[0].reviewed, true);
  assert.equal(reviewed.audit.length, reopened.audit.length);
  await api.updateWarnings(reviewed.audit.filter(a => a.accountKey === key), true);
  const after = await read(api);
  assert.deepEqual(visible(after), [other]);
  assert.deepEqual(after.audit.find(a => a.kind === 'change'), { ...change, warningDeleted: true });
  for (const field of ['accounts', 'records', 'conflicts', 'settings']) assert.deepEqual(after[field], before[field]);
  assert.equal(after.accounts.find(a => a.key === key).verification.status, 'failed');
  assert.deepEqual(store['svko-stats:audit:warning_0'], { id: rows[0].id, accountKey: key, kind: warning.kind, warningDeleted: true });
  assert.throws(() => validateArchive({ ...input, audit: [{ ...other, warningDeleted: true }] }), /history/);
  const copy = offlineArchive('Win32');
  await copy.importArchive(after);
  assert.deepEqual((await read(copy)).audit, after.audit);
  await api.importArchive(input);
  assert.deepEqual((await read(api)).audit, after.audit);
  await api.updateWarnings(visible(after), true);
  assert.equal(visible(await read(api)).length, 0);
  const all = offlineArchive('MacIntel');
  await all.importArchive(input);
  await all.updateWarnings(input.audit, true);
  const result = await read(all);
  assert.equal(visible(result).length, 0);
  assert.equal(result.audit.length, 1);
  assert.ok(!JSON.stringify(result).includes('Synthetic failure'));
  console.log('PASS: single and bulk warning deletion, stale views, review, account isolation, preserved revisions and conflicts, failed check, reopening and JSON merges.');
}

async function checkStreaks() {
  const source = fs.readFileSync(path.join(__dirname, filename), 'utf8');
  if (source.includes('@version      0.6.0')) return;
  const module = { exports: {} }, store = {}, calls = [], searches = [], symbolWrites = [], schedules = [];
  const unsafeWindow = { ConnectionProxy: { tradingAccountType: 'CFD', lastAccountSummary: { AccountID: 100 } } };
  const location = { origin: 'https://platform-cfd.tradenation.com', pathname: '/Advanced.aspx' };
  let label = 'Account ID 100 CFD USD', ambiguous = false;
  const candle = (date, value) => date + 'T00:00:00+00:00,100,150,90,' + value + ',34';
  vm.runInNewContext(source, { module, URL, Date, Intl, unsafeWindow, location, AbortSignal,
    document: { getElementById: () => ({ textContent: label }) },
    fetch: async (url, opts) => {
      if (url === '/UTSAPI.asmx/GetMarketInfo') {
        schedules.push(JSON.parse(opts.body).MarketID);
        return { ok: true, json: async () => ({ d: { Name: 'Alpha', Margin: '8%', TierInfo: '1,$0,$1000,0.25|2,$1000,$2000,2' } }) };
      }
      assert.equal(url, '/UTSAPI.asmx/GetMarketQuote');
      const q = JSON.parse(opts.body); searches.push(q.keyword);
      assert.equal(q.search, true);
      const market = { MarketName: q.keyword, MarketID: 123, BetPer: 1, Currency: 'USD-C', SuperGroupID: 5 };
      return { ok: true, json: async () => ({ d: ambiguous ? [market, market] : [{ ...market, Currency: 'EUR-C' }, market] }) };
    },
    GM: {
      async getValue(k, fallback) { return structuredClone(store[k] ?? fallback); },
      async setValue(k, v) { store[k] = structuredClone(v); },
      async getValues(keys) { return Object.fromEntries(keys.filter(k => k in store).map(k => [k, structuredClone(store[k])])); },
      async setValues(values) { symbolWrites.push(Object.keys(values)); Object.assign(store, structuredClone(values)); },
      async xmlHttpRequest(opts) {
        assert.equal(opts.method, 'GET'); assert.equal(opts.anonymous, true);
        assert.match(opts.url, /^https:\/\/charts\.finsatechnology\.com\/data\/day\/123\/mid\?l=\d+$/);
        calls.push(opts.url);
        return { status: 200, response: { data: [candle('2026-09-09', 116), candle('2026-09-08', 115), candle('2026-09-04', 100)] } };
      },
    },
  });
  const { holdings, dayNumber, streakRows, visibleStreaks, streakHeight, openPositions, loadPrices, missingPrice, parseCloses, closingValue } = module.exports;
  const { priceCache, marketLabel, marketTitle, streakShape, streakSidebar, streakResult, streakColour, streakFill, streakPLText, streakExtremes } = module.exports;
  const symbols = ['APPLE', 'APPLE - Mini', 'APPLE - EXTENDED HOURS', 'Test Company'].map((market,i) => ({ key: 'price' + i, market }));
  store.price0 = { prices: { 1: 123 } };
  await priceCache(symbols);
  assert.deepEqual(symbols.map(s => s.ticker), ['AAPL','AAPL','AAPL',undefined]);
  assert.deepEqual(symbolWrites, [['svko-stats:daily-mid:ticker:APPLE']]);
  assert.equal(marketLabel('Test Company'), 'TEST');
  assert.equal(marketLabel('A. B. Example'), 'ABEX');
  assert.equal(marketTitle('Test Company', null, 222), 'Test Company · Ticker unavailable · TN 222');
  assert.equal(marketTitle('APPLE', 'AAPL', 111), 'APPLE');
  assert.equal(marketLabel('APPLE', 'AAPL'), 'AAPL');
  store['svko-stats:daily-mid:ticker:Test Company'] = 'EXM';
  await priceCache(symbols);
  assert.equal(symbols.at(-1).ticker, 'EXM');
  assert.equal(symbolWrites.length, 1);
  assert.equal(store.price0.prices[1], 123);
  assert.equal(searches.length + calls.length, 0);
  console.log('PASS: saved ticker reuse, contract suffixes, name abbreviations, market IDs and no extra price requests.');
  const n = d => dayNumber('2026-09-' + String(d).padStart(2, '0'));
  const lot = (name, start, end, amount) => entry(raw('Trade Payable', '-17.00', 'USD', name, {
    OpenPeriod: start + '/09/26 10:00:00', TransactionDate: end + '/09/26 16:00:00', Amount: amount,
  }));
  const rows = [lot('Alpha', '01', '07', '4'), lot('Alpha', '01', '05', '6'), lot('Alpha', '04', '06', '-1.25'),
    lot('Alpha', '09', '10', '2'), lot('Beta', '06', '12', '1'), lot('Other', '12', '13', '1'),
    lot('Day trade', '04', '04', '2'), lot('Bad size', '04', '05', ''), lot('Reversed', '09', '04', '1'),
    { ...lot('Beta', '01', '12', '7'), accountKey: 'trade-nation-spread:100' }, entry(raw('Funding Charges', '1'))];
  const analysed = analyse(rows, 'UTC');
  const select = (start, end, market = '', a = account) => holdings(analysed, [a], {
    ...filter, from: '2026-09-' + start, to: '2026-09-' + end, market,
  }, 'UTC');
  const out = select('04', '09');
  const alpha = out.series.find(s => s.market === 'Alpha'), beta = out.series.find(s => s.market === 'Beta');
  assert.equal(out.skipped, 1);
  assert.equal(out.series.length, 4);
  assert.equal(alpha.days.size, 5);
  assert.deepEqual([4,5,6,7,8,9].map(d => alpha.days.get(n(d))?.size), [1125000000n,525000000n,400000000n,0n,undefined,200000000n]);
  assert.equal(beta.days.get(n(7)).size, 100000000n);
  const instruments = streakRows(out.series, {}).rows;
  const visible = (start, end) => Array.from(visibleStreaks(instruments, n(start), n(end)),
    ({ row, active }) => [row.name, active.from - n(1) + 1, active.to - active.from + 1]);
  assert.deepEqual(visible(4, 4), [['Alpha',4,4], ['Bad size',4,2], ['Day trade',4,1]]);
  assert.deepEqual(visible(7, 9), [['Alpha',4,4], ['Beta',6,4]]);
  assert.deepEqual(visible(8, 8), [['Beta',6,4]]);
  assert.deepEqual(visible(8, 9), [['Beta',6,4], ['Alpha',9,1]]);
  assert.deepEqual(visible(10, 11), []);
  assert.deepEqual(Array.from(visibleStreaks(instruments, n(7), n(8), n(8), n(8)), v => v.row.name), ['Beta']);
  assert.deepEqual(Array.from(visibleStreaks(instruments, n(4), n(4), n(4), n(3)), v => v.row.name), ['Alpha', 'Bad size']);
  const reentry = [lot('Again','06','07','4'), lot('Again','01','03','1'), lot('Again','04','05','2')];
  const repeat = streakRows(holdings(analyse(reentry, 'UTC'), [account], filter, 'UTC').series, {}).rows;
  assert.equal(visibleStreaks(repeat, n(3), n(7))[0].active.from, n(1));
  assert.equal(visibleStreaks(repeat, n(5), n(7))[0].active.from, n(4));
  assert.equal(visibleStreaks(repeat, n(6), n(7))[0].active.from, n(6));
  assert.equal(repeat[0].days.get(n(7)).streak.from, n(6));
  assert.equal(streakHeight(100, 10000).toFixed(2), '4.75');
  assert.equal(streakHeight(2500, 10000).toFixed(2), '29.07');
  assert.equal(streakHeight(25, 100), streakHeight(2500, 10000));
  assert.equal(streakHeight(10000, 10000), 48);
  const shapes = new Map([5000,10000,null,10000,0,5000].map((cents, i) => [i, { cents, exit: i === 4, streak: i < 5 ? 1 : 2 }]));
  assert.equal(streakShape(shapes, 0, 10000), 'path("M0 4.88 Q8 4.88 16 4.88 T32 2.44 V45.56 Q24 43.12 16 43.12 T0 43.12 Z")');
  assert.equal(streakShape(shapes, 1, 10000), 'path("M0 2.44 Q8 0 16 0 T32 0 V48 Q24 48 16 48 T0 45.56 Z")');
  assert.match(streakShape(shapes, 3, 10000), /^path\("M0 0 Q8 0 16 0 T32 0 /);
  assert.match(streakShape(shapes, 5, 10000), /^path\("M0 4.88 Q8 4.88 16 4.88 T32 4.88 /);
  console.log('PASS: full row peak, common log scale, smooth boundaries and no curves across gaps, exits or unknown days.');
  console.log('PASS: visible streaks, partial overlap, longest duration, re-entry, ties, chronological ordering, empty windows and exposure thickness.');
  assert.equal(select('06', '06', 'Beta').series.length, 1);
  assert.equal(select('06', '06', 'Other').series.length, 0);
  assert.equal(holdings(analysed, [account], { ...filter, from: '2026-09-06' }, 'UTC', true).from, n(1));
  assert.equal(missingPrice(select('04','04','Day trade').series[0], {}, n(9)), Infinity);
  assert.equal(missingPrice(select('04','04','Bad size').series[0], {}, n(9)), Infinity);
  assert.equal(closingValue(125000000n, 43.124, 1), 5391);
  assert.equal(closingValue(10000000n, 400, 0.1), 40000);
  assert.equal(closingValue(10000000n, 400, null), null);
  const p = { PositionID: 7, MarketName: 'Alpha', MarketID: 123, IsTotal: false, Stake: 1.5,
    CreationTimeUTC: '2026-09-03T23:30:00.0000000Z', CurrencyCode: 'USD-C', BetPer: 1, NotionalValue: 129, Direction: 'Buy', OpeningPriceDecimal: 75 };
  const proxy = unsafeWindow.ConnectionProxy;
  proxy.lastAccountPositions = { Status: 0, TotalRecords: 2, Records: [{ IsTotal: true }, p] };
  const positions = openPositions(account);
  assert.equal(positions.rows.length, 1);
  positions.at = Date.parse('2026-09-08T21:00:00Z');
  const opened = select('04','10','Alpha',{ ...account, positions });
  assert.equal(opened.series[0].days.get(n(4)).size, 1275000000n);
  assert.equal(streakRows(opened.series, {}).rows[0].days.get(n(8)).cents, 12900);
  assert.equal(opened.series[0].days.get(n(9)).size, 200000000n);
  assert.equal(holdings({rows:[]}, [{...account,positions}], filter, 'Europe/Belgrade').series[0].days.size, 5);
  assert.equal(holdings({rows:[]}, [{...account,positions,incomplete:true}], filter, 'UTC').series.length, 0);
  assert.throws(() => validateArchive({ ...archive, accounts: [{ ...account, positions: { ...positions, rows: [...positions.rows,...positions.rows] } }] }), /open positions/);
  assert.equal(openPositions({ ...account, id: '999' }), null);
  proxy.lastAccountPositions.Records = [p,p]; assert.equal(openPositions(account), null);
  proxy.lastAccountPositions.Records = [p]; assert.equal(openPositions(account), null);
  proxy.lastAccountPositions.TotalRecords = 1; proxy.unstableConnection = true; assert.equal(openPositions(account), null);
  const load = (s, d = 9) => loadPrices(s, account, n(d), () => true);
  label = 'Account ID 200 CFD USD'; await load(alpha);
  label = 'Account ID 100 CFD USD'; await loadPrices(alpha, account, n(9), () => false);
  assert.equal(searches.length, 0);
  const saved = await load(alpha);
  assert.equal(saved.assetClass, 'Shares');
  assert.equal(saved.terms[key].marginPercent, 2);
  assert.equal(saved.terms[key].leverage, 50);
  assert.equal(saved.terms[key].observedOn, '2026-09-09');
  assert.equal(searches.length, 1); assert.equal(calls.length, 1);
  assert.equal(saved.prices[n(9)], undefined);
  await load(alpha); await load(select('05','06','Alpha').series[0]);
  assert.deepEqual(schedules, [123]);
  delete store[alpha.key].terms;
  const backfill = await load(alpha);
  assert.deepEqual(schedules, [123,123]);
  assert.equal(backfill.terms[key].leverage, 50);
  assert.equal(searches.length, 1);
  assert.deepEqual({ ...backfill.prices }, { ...saved.prices });
  const { firstTier, marketClass } = module.exports;
  const terms = (Margin,TierInfo) => firstTier({ Name: 'Index', Margin, TierInfo }, 'Index', n(5));
  assert.equal(terms('0.5%','1,$0,$500,0.4|2,$500,$1000,1').leverage, 500);
  assert.equal(terms('10%',null).marginPercent, 10);
  assert.equal(terms('0%',null), null);
  assert.equal(terms('20%','2,$1,$1000,0.2'), null);
  assert.equal(terms('N/A',null), null);
  assert.equal(firstTier({ Name: 'Beta', Margin: '10%' }, 'Alpha', n(5)), null);
  assert.equal(marketClass('US Tech 100'), 'Indices');
  assert.equal(marketClass('Example', { groupID: 36 }), 'Shares');
  assert.equal(marketClass('Example', { groupID: 20 }), 'FX');
  const groups = [alpha, { ...alpha, key: 'idx', market: 'Example index' }, { ...alpha, key: 'fx', market: 'Example pair' }];
  const { maxima } = streakRows(groups, { [alpha.key]: saved, idx: { ...saved, groupID: 1, betPer: 0.001 }, fx: { ...saved, groupID: 20, betPer: 0.01 } });
  assert.equal(maxima.get('Shares'), 112500);
  assert.equal(maxima.get('Indices'), 112500000);
  assert.equal(maxima.get('FX'), 11250000);
  const { shareHoldings, holdingPercent } = module.exports;
  const sampleRows = [
    { assetClass: 'Shares', days: new Map([[1, { cents: 60000 }], [2, { cents: 40000 }], [3, { cents: null }], [4, { exit: true }]]) },
    { assetClass: 'Shares', days: new Map([[1, { cents: 40000 }], [2, { cents: 50000 }], [3, { cents: 50000 }]]) },
    { assetClass: 'Indices', days: new Map([[1, { cents: 10000000 }], [4, { cents: null }]]) },
    { assetClass: 'Unclassified', days: new Map([[5, { cents: 10000 }]]) },
  ];
  const shares = shareHoldings(sampleRows, [50000, 30000, 60000, 15000, 20000].map((cents, i) => ({ cents, day: i + 1 })));
  assert.equal(shares.daily.get(1).holding, 100000);
  assert.equal(shares.peak.day, 2);
  assert.equal(holdingPercent(shares.peak.holding, shares.peak.equity), '300%');
  assert.equal(shares.daily.get(3).holding, null);
  assert.equal(shares.daily.get(4).holding, 0);
  assert.equal(shares.last.holding, null);
  for (const [value,equity] of [[null,50000],[50000,0],[50000,null],[50000,-5000]]) assert.equal(holdingPercent(value,equity), 'N/A');
  assert.equal(holdingPercent(1,100000), '<0.1%');
  assert.equal(holdingPercent(22500,30000), '75%');
  console.log('PASS: gross share holdings as a percentage of same-day equity, peaks, indices, exits and unknown data.');
  console.log('PASS: independent scales for shares, indices and FX, verified first margin tier, failed data checks and one local backfill without reloading prices.');
  assert.equal(calls.length, 1);
  const prices = { [alpha.key]: saved };
  const points = streakRows(out.series, prices).rows[0].days;
  assert.equal(points.get(n(4)).cents, 112500);
  assert.equal(points.get(n(5)).cents, 52500);
  assert.equal(points.get(n(5)).quoteDay, n(4));
  assert.equal(points.get(n(7)).exit, true);
  assert.equal(points.get(n(9)).cents, null);
  assert.equal(points.get(n(7)).streak.peak, 112500);
  assert.equal(points.get(n(7)).streak.peakDay, n(4));
  assert.equal(points.get(n(9)).streak.peak, null);
  assert.equal(points.get(n(9)).streak.missingValues, true);
  assert.equal(points.get(n(9)).streak.closed, false);
  assert.equal(points.get(n(7)).streak.closed, true);
  const { streakMargin } = module.exports;
  const marginFor = (d, items, cache) => streakMargin(streakRows(items, cache).rows[0], n(d), items, cache);
  assert.equal(marginFor(4, [alpha], prices).cents, 2250);
  assert.equal(marginFor(5, [alpha], prices).cents, 1050);
  assert.equal(marginFor(7, [alpha], prices), null);
  assert.equal(marginFor(9, [alpha], prices), null);
  assert.equal(marginFor(4, [alpha], { [alpha.key]: { ...saved, terms: {} } }), null);
  const earlier = { ...terms('2.25%'), observedOn: '2026-09-04' };
  const changed = { ...terms('5%'), history: [earlier] };
  const scheduled = { [alpha.key]: { ...saved, terms: { [key]: changed } } };
  assert.equal(marginFor(4, [alpha], scheduled).cents, 2531);
  assert.equal(marginFor(5, [alpha], scheduled).cents, 2625);
  assert.equal(marginFor(5, [alpha], scheduled).percent, 5);
  const mini = { ...alpha, key: 'mini', market: 'Alpha - Mini' };
  const combined = marginFor(4, [alpha, mini], { ...scheduled, mini: { ...saved, terms: { [key]: terms('7.5%') } } });
  assert.equal(combined.percent, 4.875);
  assert.equal(combined.cents, 10969);
  const snap = { ...alpha, days: new Map([[n(4), { size: 1n, account: key, at: n(4)*86400000, notional: 10100, funding: 0, realised: 0 }]]) };
  assert.equal(marginFor(4, [snap], scheduled).cents, 227);
  assert.equal(marginFor(4, [{ ...snap, conflict: true }], scheduled), null);
  assert.equal(marginFor(4, [{ ...snap, betPer: 10 }], scheduled), null);
  console.log('PASS: margin estimates use dated contract terms, first known rates, weighted holdings, weekend closes and reported snapshots.');
  assert.equal(streakRows(opened.series, {}).rows[0].days.get(n(7)).streak.closed, false);
  assert.equal(streakRows(opened.series, {}).rows[0].days.get(n(7)).streak.peak, 12900);
  const weekend = select('06','06','Beta').series[0];
  assert.equal(missingPrice(weekend, {}, n(9)), n(4));
  const markets = ['One','Two','Three','Four','Five'].map(market => ({
    key: market, market, days: new Map([4,5,6,7,8].map(d => [n(d), { size: 100000000n }])),
  }));
  const checked = { prices: { [n(3)]: 120, [n(8)]: 125 }, ranges: [[n(3), n(8)]] };
  const priced = { ...checked, prices: { ...checked.prices, [n(4)]: 123 } };
  const quotes = { One: checked, Two: checked, Three: checked, Four: checked, Five: priced };
  const closures = (items = markets, prices = quotes) => module.exports.possibleClosures(items, prices, n(7));
  assert.deepEqual([...closures().keys()], [n(4)]);
  assert.equal(closures().get(n(4)).missing, 4);
  assert.equal(closures().get(n(4)).total, 5);
  assert.equal(closures(markets.slice(0,2)).size, 0);
  assert.equal(closures(markets.slice(0,3)).size, 1);
  assert.equal(closures(markets, { ...quotes, Four: priced }).size, 0);
  assert.equal(closures(markets, { ...quotes, Four: undefined }).size, 0);
  assert.equal(closures(markets, { ...quotes, Four: { ...checked, failedOn: n(7) } }).size, 0);
  assert.equal(closures(markets, { ...quotes, Four: { ...checked, ranges: [] } }).size, 0);
  assert.equal(closures([...markets.slice(0,3), { ...markets[3], market: 'One - Mini' }, markets[4]]).size, 0);
  assert.equal(closures([...markets, { ...markets[4], market: 'One - EXTENDED HOURS' }]).size, 0);
  const inactive = size => ({ ...markets[0], days: new Map([[n(4), { size }]]) });
  assert.equal(closures([inactive(0n), inactive(null), ...markets.slice(1)]).size, 0);
  assert.equal(closures([{ ...markets[0], conflict: true }, ...markets.slice(1)]).size, 0);
  console.log('PASS: possible closures use checked weekday gaps, distinct held instruments and completed dates only.');
  await load(alpha, 10); assert.equal(searches.length, 1); assert.equal(calls.length, 2);
  await load(alpha, 10); assert.equal(calls.length, 2);
  const later = { ...alpha, days: new Map([[n(19), { size: 1n }]]) };
  const gap = await load(later, 22);
  assert.equal(missingPrice({ ...alpha, days: new Map([[n(15), { size: 1n }]]) }, gap, n(22)), n(15));
  ambiguous = true; await load(beta); await load(beta);
  assert.equal(searches.length, 2); assert.equal(calls.length, 3);
  assert.throws(() => parseCloses({ data: [candle('2026-09-05', 0)] }, n(9)), /Invalid/);
  assert.throws(() => parseCloses({ data: [candle('2026-09-05', 1), candle('2026-09-05', 2)] }, n(9)), /Invalid/);
  const timeline = { ...account, coverageFrom: '2026-09-01T00:00:00Z', positions: { ...positions, rows: [], equity: 94000 } };
  const cashEntry = (time, amount, balance) => entry(raw('Funding Charges', amount, 'USD', 'Index', {
    TransactionDate: time + '/09/26 18:00:00', Balance: balance,
  }));
  const cash = [cashEntry('03', '-3', '1000'), cashEntry('03', '-2', '1003')];
  const curve = (input, extra = {}) => {
    const data = analyse(input, 'UTC');
    const history = holdings(data, [timeline], { ...filter, from: '2026-09-04', to: '2026-09-10' }, 'UTC');
    const stored = Object.fromEntries(history.series.map(s => [s.key, { betPer: 1, prices: { [n(4)]: 110, [n(7)]: 90 } }]));
    return module.exports.accountValues(data, [timeline], history, { ...stored, ...extra }, 'UTC');
  };
  const long = lot('Alpha', '01', '09', '3'), short = lot('Alpha', '01', '09', '-1');
  const equity = curve([...cash, long, short]);
  assert.deepEqual(Array.from(equity.points, p => p.cents), [102000,102000,102000,98000,94000]);
  assert.equal(equity.low.day, n(8));
  assert.equal(equity.latest.reported, true);
  assert.equal(equity.fall.cents, 8000);
  assert.equal(equity.fall.peak.day, n(4));
  assert.equal(equity.fall.bottom.day, n(8));
  assert.equal(curve([...cash,short]).points[0].cents, 99000);
  assert.equal(curve([...cash,long,{...short,raw:{...short.raw,OpenPrice:''}}]).points.length, 1);
  assert.equal(curve([...cash,long], { [alpha.key]: null }).points.length, 1);
  assert.equal(curve([...cash, cashEntry('03','-1','500')]).points.length, 1);
  const debit = (amount, balance) => entry(raw('Fund payable', amount, 'USD',
    'Currency conversion from USD-C to DKK-C @ 5', { TransactionDate: '04/09/26 20:00:00', Balance: balance }));
  const rounded = curve([...cash, debit('-0.10','999.79'), debit('-0.10','999.90')]);
  assert.equal(rounded.points[0].cents, 99979);
  assert.equal(curve([...cash, debit('-0.10','999.78'), debit('-0.10','999.90')]).points.length, 1);
  assert.equal(curve([...cash, cashEntry('04', '-2', '998.00'), cashEntry('04', '3', '1001.00')]).points[0].cents, 100100);
  const foreign = { ...long, raw: { ...long.raw, Currency: 'DKK' } };
  assert.equal(curve([...cash,foreign]).points.length, 1);
  const fxEntry = (action, amount, currency, description) => entry(raw(action, amount, currency, description, { TransactionDate: '04/09/26 17:30:00', Balance: '1000' }));
  const fx = [
    fxEntry('Funding Charges','-10','DKK','Alpha'),
    fxEntry('Fund receivable','10','DKK','Currency conversion to DKK-C from USD-C @ 5'),
    fxEntry('Fund payable','-2','USD','Currency conversion from USD-C to DKK-C @ 5'),
  ];
  assert.deepEqual(Array.from(curve([...cash,foreign,...fx]).points, p=>p.cents), [100600,100600,100600,94000]);
  assert.equal(curve([...cash,foreign,...fx.slice(0,2)]).points.length, 1);
  const exposure = (postings, price = 110) => {
    const sample = analyse([foreign, lot('Beta', '01', '09', '1'), ...postings], 'UTC');
    const { series } = holdings(sample, [timeline], { ...filter, from: '2026-09-04', to: '2026-09-09' }, 'UTC');
    const daily = Object.fromEntries(series.map(s => [s.key, { betPer: 1, prices: { [n(4)]: price, [n(7)]: 110 } }]));
    const { rows, maxima } = streakRows(series, daily);
    return { days: rows.find(r => r.name === 'Alpha').days, maximum: maxima.get('Unclassified') };
  };
  const inverse = exposure(fx);
  assert.equal(inverse.days.get(n(4)).local, 33000);
  assert.equal(inverse.days.get(n(4)).rate, '1 USD = 5 DKK');
  assert.equal(inverse.days.get(n(4)).cents, 6600);
  assert.equal(inverse.maximum, 11000);
  assert.equal(inverse.days.get(n(6)).cents, 6600);
  assert.equal(inverse.days.get(n(7)).cents, null);
  assert.equal(inverse.days.get(n(9)).exit, true);
  const direct = [
    fxEntry('Funding Charges','8','DKK','Alpha'),
    fxEntry('Fund payable','-8','DKK','Currency conversion from DKK-C to USD-C @ 0.125'),
    fxEntry('Fund receivable','1','USD','Currency conversion to USD-C from DKK-C @ 0.125'),
  ];
  assert.equal(exposure(direct).days.get(n(4)).cents, 4125);
  assert.equal(exposure(direct).days.get(n(4)).rate, '1 DKK = 0.125 USD');
  assert.equal(exposure(direct, 100.012).days.get(n(4)).cents, 3750);
  assert.equal(exposure([...direct, ...fx]).days.get(n(4)).cents, null);
  assert.equal(exposure(fx.slice(0, 2)).days.get(n(4)).cents, null);
  assert.equal(exposure(fx.map(r => ({ ...r, accountKey: 'trade-nation-cfd:200' }))).days.get(n(4)).cents, null);
  assert.equal(exposure(fx, null).days.get(n(4)).cents, null);
  console.log('PASS: shared USD exposure scale, direct and inverse rates, rounding after conversion, weekends, missing or conflicting rates and account isolation.');
  const funded = { ...timeline, completedAt: '2026-09-12T21:00:00Z' };
  const dailyPL = (entries, d, closes, a = funded) => {
    const { series } = holdings(analyse(entries, 'UTC'), [a], filter, 'UTC');
    const cache = Object.fromEntries(series.map(s => [s.key, { betPer: 1, prices: closes }]));
    const row = streakRows(series, cache).rows.find(r => r.name === 'Alpha');
    return row.days.get(n(d));
  };
  const openPL = (...args) => dailyPL(...args).openPL;
  const closes = { [n(1)]: 110, [n(2)]: 110, [n(3)]: 95, [n(4)]: 105, [n(7)]: 200 };
  const half = lot('Alpha', '01', '02', '1');
  half.raw.Action = 'Trade Receivable'; half.raw.ProfitLoss = '10.00';
  const pair = [half, lot('Alpha', '01', '08', '1')];
  assert.equal(openPL(pair, 1, closes), 2000);
  assert.equal(openPL(pair, 2, closes), 1000);
  assert.equal(openPL([short], 1, closes), -1000);
  assert.equal(openPL([long, short], 3, closes), -1000);
  assert.equal(openPL([foreign, ...fx], 4, { [n(4)]: 110 }), 600);
  assert.equal(openPL([foreign], 4, { [n(4)]: 110 }), null);
  assert.equal(openPL([], 8, {}, { ...funded, positions }), 1650);
  assert.equal(openPL([], 8, {}, { ...funded, positions: { ...positions, rows: [{ ...positions.rows[0], side: -1 }] } }), -1650);
  assert.equal(openPL(pair, 3, closes), -500);
  assert.equal(openPL(pair, 3, { [n(3)]: 95 }), -500);
  assert.equal(openPL(pair, 6, closes), 500);
  assert.equal(openPL(pair, 2, {}), null);
  assert.equal(openPL(pair, 8, closes), null);
  console.log('PASS: open P/L on the selected day, partial sales, long and short lots, snapshots, foreign exchange and gaps.');
  const gain = dailyPL(pair, 1, closes), partial = dailyPL(pair, 2, closes), openLoss = dailyPL(pair, 3, closes);
  const flat = dailyPL(pair, 1, { [n(1)]: 100 }), unknown = dailyPL(pair, 1, {});
  assert.equal(streakPLText(gain), 'Open P/L +$20.00 / +9.09%');
  assert.equal(streakPLText(partial), 'Open P/L +$10.00 / +9.09%');
  assert.equal(streakPLText(openLoss), 'Open P/L -$5.00 / -5.26%');
  assert.equal(streakPLText(flat), 'Open P/L $0.00 / 0%');
  assert.equal(streakPLText(unknown), 'Open P/L N/A');
  assert.equal(streakPLText({ openPL: 1, plPercent: 0.001 }), 'Open P/L +$0.01 / +0.001%');
  assert.equal(streakPLText({ openPL: -300, plPercent: null }), 'Open P/L -$3.00 / N/A');
  assert.equal(gain.colour, partial.colour);
  assert.equal(gain.colour, streakColour(20 / 220 * 100));
  assert.equal(dailyPL([foreign, ...fx], 4, { [n(4)]: 110 }).colour, gain.colour);
  assert.equal(dailyPL([short], 1, closes).colour, streakColour(-10 / 110 * 100));
  assert.equal(flat.colour, streakColour(0));
  assert.equal(unknown.colour, null);
  assert.equal(dailyPL(pair, 8, closes).colour, null);
  assert.equal(new Set(Array.from({ length: 401 }, (_, i) => streakColour((i - 200) / 10))).size, 401);
  const shades = new Map([gain, openLoss, unknown, flat].map((point, i) => [i, { ...point, streak: gain.streak }]));
  assert.equal(streakFill(shades, 0), `linear-gradient(to right, ${gain.colour} -35%, ${gain.colour} 35% 65%, ${openLoss.colour} 135%)`);
  assert.equal(streakFill(shades, 1), `linear-gradient(to right, ${gain.colour} -35%, ${openLoss.colour} 35% 65%, ${openLoss.colour} 135%)`);
  assert.equal(streakFill(shades, 2), '#9ca9b6');
  assert.equal(streakFill(shades, 3), flat.colour);
  shades.get(1).streak = openLoss.streak;
  assert.equal(streakFill(shades, 0), gain.colour);
  console.log('PASS: signed open P/L relative to gross holding, continuous shades, smooth joins and isolated gaps.');
  {
    const closed = (start, end, size, close, pl) => {
      const trade = lot('Alpha', start, end, size);
      Object.assign(trade.raw, { ClosePrice: close, ProfitLoss: pl, Action: Number(pl) < 0 ? 'Trade Payable' : 'Trade Receivable' });
      return trade;
    };
    const extremes = (quotes, from = '2026-09-01') => {
      const entries = [closed('03', '08', '9', '100', '0.00'), closed('01', '08', '1', '100', '0.00'), lot('Alpha', '09', '12', '3')];
      const { series } = holdings(analyse(entries, 'UTC'), [funded], { ...filter, from, to: '2026-09-11' }, 'UTC');
      const { days, streaks } = streakRows(series, { [series[0].key]: { betPer: 1, prices: quotes } }).rows[0];
      return streaks.map(streak => ({ ...streak, ...streakExtremes(days, streak, d => (d - n(1) + 1) + ' Sep') }));
    };
    const moves = { [n(1)]: 125, [n(2)]: 80, [n(3)]: 105, [n(4)]: 94, [n(7)]: 105, [n(9)]: 90 };
    const [both, later] = extremes(moves);
    assert.equal(both.profitDay, n(3));
    assert.equal(both.lossDay, n(4));
    assert.equal(both.profit, 'Peak profit 4.76% on 3 Sep · $50.00');
    assert.equal(both.loss, 'Max loss 6.38% on 4 Sep · $60.00');
    assert.equal(later.profit, 'No profitable day recorded');
    assert.equal(later.loss, 'Max loss 11.11% on 9 Sep · $30.00');
    const [trimmed] = extremes(moves, '2026-09-05');
    assert.equal(trimmed.profit, 'Peak profit 4.76% on 7 Sep · $50.00');
    assert.equal(trimmed.loss, 'Max loss 6.38% on 5 Sep · $60.00');
    const [up, missing] = extremes({ [n(1)]: 100, [n(4)]: 110 });
    assert.equal(up.profitDay, n(4));
    assert.equal(up.lossDay, undefined);
    assert.equal(up.loss, null);
    assert.equal(missing.profit, 'Peak profit N/A');
    assert.equal(missing.loss, null);
    const [even] = extremes({ [n(1)]: 100 });
    assert.equal(even.profit, 'No profitable day recorded');
    assert.equal(even.loss, null);
    console.log('PASS: peak profit and maximum loss by absolute USD, same-day percentages, first ties, period clipping, separate streaks and missing data.');
    const sale = closed('01', '02', '2', '125', '50.00');
    const shortExit = closed('03', '03', '-1', '125', '-25.00');
    const history = [sale, shortExit, entry(raw('Funding Charges', '-1.00', 'USD', 'Alpha', { TransactionDate: '02/09/26 18:00:00' }))];
    const sold = dailyPL(history, 2, { [n(1)]: 105, [n(2)]: 101 });
    assert.equal(sold.openPL, null);
    assert.equal(sold.colour, null);
    assert.equal(sold.streak.peak, 21000);
    assert.equal(sold.streak.profitDay, n(2));
    assert.equal(sold.totalPL, 5000);
    assert.equal(sold.totalPercent, 20);
    assert.equal(streakResult(sold.streak), 'P/L $50.00 − 2% cost ($1.00) = $49.00');
    const stopped = dailyPL(history, 3, {});
    assert.equal(stopped.streak.lossDay, n(3));
    assert.equal(stopped.streak.profitDay, undefined);
    assert.equal(stopped.totalPL, -2500);
    assert.equal(stopped.totalPercent, -20);
    const noPrice = dailyPL([closed('01', '02', '2', '', '50.00')], 2, {});
    assert.equal(noPrice.totalPL, 5000);
    assert.equal(noPrice.totalPercent, null);
    assert.equal(streakExtremes(new Map([[n(2), noPrice]]), noPrice.streak, () => '2 Sep').profit, 'Peak profit N/A on 2 Sep · $50.00');
    console.log('PASS: realised exit peaks before funding, day trades, short losses, missing exit prices and re-entry.');
    const split = [closed('01', '02', '1', '110', '10.00'), closed('01', '02', '1', '130', '30.00'), closed('01', '04', '1', '110', '10.00')];
    const afterSale = d => dailyPL(split, d, { [n(2)]: 90, [n(3)]: 115 });
    assert.equal(afterSale(2).openPL, -1000);
    assert.equal(afterSale(2).totalPL, 3000);
    assert.equal(afterSale(2).totalPercent, 30 / 330 * 100);
    assert.equal(afterSale(3).totalPL, 5500);
    assert.equal(afterSale(3).totalPercent, 55 / 355 * 100);
    assert.equal(afterSale(4).totalPL, 5000);
    assert.equal(afterSale(4).totalPercent, 50 / 350 * 100);
    assert.equal(afterSale(4).streak.profitDay, n(3));
    assert.equal(afterSale(4).streak.lossDay, undefined);
    assert.equal(dailyPL(split, 2, {}).totalPL, null);
    console.log('PASS: partial exits counted once, combined realised and open P/L, gross exit values and missing remaining holdings.');
    const localSale = closed('01', '04', '1', '90', '-10.00');
    Object.assign(localSale.raw, { Currency: 'DKK', TransactionDate: fx[0].raw.TransactionDate });
    const converted = dailyPL([localSale, ...fx.slice(1)], 4, {});
    assert.equal(converted.totalPL, -200);
    assert.equal(converted.soldCents, 1800);
    assert.equal(converted.totalPercent, -2 / 18 * 100);
    assert.equal(dailyPL([localSale], 4, {}).totalPL, null);
    const { series } = holdings(analyse([sale], 'UTC'), [funded], filter, 'UTC');
    const exitFor = cache => streakRows(series, cache).rows[0].days.get(n(2));
    assert.equal(exitFor({}).totalPL, 5000);
    assert.equal(exitFor({}).totalPercent, null);
    assert.equal(exitFor({ [series[0].key]: { betPer: 10 } }).soldCents, 2500);
    console.log('PASS: booked USD result and exit value with currency conversion, unresolved trades and contract multipliers.');
  }
  const booked = (date, amount, action = 'Funding Charges', name = 'Alpha') =>
    entry(raw(action, amount, 'USD', name, { TransactionDate: date + '/09/26 18:00:00' }));
  const fees = [lot('Alpha','01','05','1'), lot('Alpha','03','07','2'), lot('Alpha','09','10','4'),
    booked('01','-1.00'), booked('04','-1.40'), booked('04','0.30','Funding Refund'), booked('07','-0.10'),
    booked('08','-8.00'), booked('09','-2.00'), booked('04','3.00','Trading Adjustment(Div)'),
    booked('04','-9.00','Commission'), booked('04','-1.00','Funding Charges','Elsewhere'),
    { ...booked('04','-50.00'), accountKey: 'trade-nation-spread:100' }];
  const costs = (records, accounts = [funded], from = filter.from) => {
    const selected = holdings(analyse(records, 'UTC'), accounts, { ...filter, from }, 'UTC');
    return Array.from(streakRows(selected.series, {}).rows.find(r => r.name === 'Alpha').streaks, s => s.funding);
  };
  assert.deepEqual(costs(fees), [-220, -200]);
  assert.deepEqual(costs(fees, [funded], '2026-09-04'), [-120, -200]);
  assert.deepEqual(costs(fees, [{ ...funded, coverageFrom: '2026-09-03T00:00:00Z' }]), [null, -200]);
  assert.deepEqual(costs(fees, [{ ...funded, incomplete: true }]), [null, null]);
  assert.deepEqual(costs([long]), [0]);
  assert.deepEqual(costs([long, booked('04','1.00','Funding Refund')]), [100]);
  assert.deepEqual(costs([foreign,...fx,...fx]), [-400]);
  assert.deepEqual(costs([foreign,...fx.slice(0,2)]), [null]);
  const spread = { ...funded, key: 'trade-nation-spread:100', source: 'trade-nation-spread' };
  const extra = [lot('Alpha - Mini','03','05','1'), booked('04','-1.00','Funding Charges','Alpha - Mini')];
  assert.deepEqual(costs([...fees,...extra.map(r=>({...r,accountKey:spread.key}))], [funded, spread]), [-320, -200]);
  console.log('PASS: net funding per streak, re-entry, clipping, overlapping lots, refunds, account isolation, combined markets, grouped conversions and missing coverage.');
  const results = (records, range = filter, accounts = [funded]) => {
    const h = holdings(analyse(records, 'UTC'), accounts, range, 'UTC');
    return streakRows(h.series, {}).rows[0].streaks;
  };
  const winners = fees.map((r,i) => i === 0 ? { ...r, raw: { ...r.raw, Action: 'Trade Receivable', ProfitLoss: '117.00' } } : r);
  const [win, loss] = results(winners);
  assert.equal(win.realised, 10000);
  assert.equal(loss.realised, -1700);
  assert.equal(streakResult(win), 'P/L $100.00 − 2.2% cost ($2.20) = $97.80');
  assert.equal(streakResult(loss), 'P/L -$17.00 − cost ($2.00) = -$19.00');
  assert.equal(streakResult({ ...win, funding: 500 }), 'P/L $100.00 + 5% refund ($5.00) = $105.00');
  assert.equal(streakResult({ ...win, funding: -1 }), 'P/L $100.00 − <0.1% cost ($0.01) = $99.99');
  assert.equal(streakResult({ ...win, realised: 0 }), 'P/L $0.00 − cost ($2.20) = -$2.20');
  assert.equal(streakResult({ ...win, funding: null }), 'P/L $100.00 · Net funding N/A · Net N/A');
  const ongoing = results(winners, { ...filter, to: '2026-09-05' })[0];
  assert.equal(streakResult(ongoing), '');
  assert.equal(streakSidebar(ongoing).costs, 'Streak cost -$2.10');
  assert.equal(streakSidebar(win).costs, 'Streak cost -$2.20');
  const sidebar = (days, funding) => streakSidebar({ from: n(1), to: n(1) + days - 1, funding });
  assert.equal(sidebar(72, -321).text, 'for 72 days\ncost -$3.21');
  assert.equal(sidebar(72, -321).costs, 'Streak cost -$3.21');
  assert.equal(sidebar(1, 123).text, 'for 1 day\ncost +$1.23');
  assert.equal(sidebar(1, 123).costs, 'Streak cost +$1.23');
  assert.equal(sidebar(103, null).text, 'for 103 days\ncost N/A');
  assert.equal(sidebar(103, null).costs, 'Streak cost N/A');
  assert.equal(sidebar(1, 0).text, 'for 1 day\ncost $0.00');
  assert.equal(sidebar(1, 0).costs, 'Streak cost $0.00');
  console.log('PASS: streak sidebar and tooltip show duration, signed costs, zero and unavailable funding.');
  assert.equal(streakResult(results(winners, { ...filter, from: '2026-09-06' })[0]), 'P/L in selected period -$17.00 − cost ($0.10) = -$17.10');
  assert.equal(results([...winners,...extra.map(r=>({...r,accountKey:spread.key}))], filter, [funded, spread])[0].realised, 8300);
  const converted = [entry(raw('Trade Receivable','32.00','DKK')), entry(raw('Trade Receivable','32.00','DKK')),
    entry(raw('Fund payable','-64.00','DKK','Currency conversion from DKK-C to USD-C @ 0.15625')),
    entry(raw('Fund receivable','10.00','USD','Currency conversion to USD-C from DKK-C @ 0.15625'))];
  assert.equal(results(converted)[0].realised, 1000);
  assert.equal(results(converted.slice(0,3))[0].realised, null);
  assert.equal(results([lot('Single','02','02','1')])[0].peak, null);
  console.log('PASS: peak amount and date, final and partial closes, net result, real cost percentage, credits, losses, clipped periods and grouped trade conversions.');
  const cut = { ...filter, from: '2026-09-06', to: '2026-09-07' };
  const sample = analyse([...cash, long], 'UTC');
  const clipped = holdings(sample, [timeline], cut, 'UTC');
  const inRange = module.exports.accountValues(sample, [timeline], clipped, prices, 'UTC');
  assert.equal(inRange.points.length, 1);
  assert.equal(inRange.latest.day, n(8));
  assert.equal(module.exports.accountValues(sample, [timeline, account], clipped, prices, 'UTC').latest, null);
  console.log('PASS: estimated equity, overlapping long and short positions, booked exchange rates, gaps, simultaneous balances, snapshots, lows and peak declines.');
  const offline = offlineArchive('MacIntel', store);
  await offline.importArchive({ ...archive, accounts: [{...account, positions}] });
  const backup = await offline.readArchive();
  assert.equal(backup.accounts[0].positions.rows[0].id, 7);
  assert.ok(!JSON.stringify(backup).includes('daily-mid'));
  assert.equal((await offline.readArchive(false)).marketData, undefined);
  assert.equal(backup.schemaVersion, 3);
  assert.equal(backup.marketData.contracts.length, 1);
  assert.equal(backup.marketData.tickers.APPLE, 'AAPL');
  assert.equal(backup.marketData.contracts[0].terms[key].leverage, 50);
  assert.ok(!JSON.stringify(backup.marketData).includes('failedOn'));
  const restoredStore = {}, destination = offlineArchive('Win32', restoredStore);
  const file = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const portable = JSON.parse(await file.text());
  await destination.importArchive(portable);
  const restored = await destination.readArchive();
  assert.deepEqual(JSON.parse(JSON.stringify(restored.marketData)), portable.marketData);
  assert.equal(restored.accounts[0].verification.status, 'pending');
  assert.equal(restoredStore['svko-stats:daily-mid:ticker:Test Company'], 'EXM');
  const existing = restoredStore[alpha.key];
  assert.equal(existing.assetClass, 'Shares');
  assert.equal(existing.marketID, 123);
  assert.equal(existing.betPer, 1);
  assert.equal(missingPrice(alpha, existing, n(10)), Infinity);
  assert.equal(missingPrice(later, existing, n(22)), Infinity);
  assert.equal(missingPrice({ ...alpha, days: new Map([[n(15), { size: 1n }]]) }, existing, n(22)), n(15));
  assert.equal(streakRows(out.series, restoredStore).rows[0].days.get(n(4)).cents, 112500);
  assert.deepEqual(JSON.parse(JSON.stringify((await checkArchiveTransfer(restored,'Win32','MacIntel')).marketData)), portable.marketData);
  console.log('PASS: full JSON transfer includes daily prices, checked gaps, tickers, contract units, margin terms and positions. Normal views omit the cache.');

  const sourceContract = portable.marketData.contracts[0];
  const more = structuredClone(portable);
  const newer = more.marketData.contracts[0];
  newer.prices = { [n(4)]: 195, [n(12)]: 155 };
  newer.ranges = [[n(9), n(13)], [n(18), n(20)]];
  newer.terms[key] = { marginPercent: 4, leverage: 25, observedOn: '2026-09-12' };
  more.marketData.tickers['Test Company'] = 'REV';
  await destination.importArchive(more);
  await destination.importArchive(portable);
  assert.equal(restoredStore[alpha.key].prices[n(4)], 100);
  assert.equal(restoredStore[alpha.key].prices[n(12)], 155);
  assert.deepEqual(restoredStore[alpha.key].ranges, [[n(4),n(13)],[n(18),n(21)]]);
  assert.equal(restoredStore[alpha.key].terms[key].leverage, 25);
  assert.equal(restoredStore['svko-stats:daily-mid:ticker:Test Company'], 'EXM');
  const beforeRepeat = structuredClone(restoredStore[alpha.key]);
  await destination.importArchive(more);
  await destination.importArchive(archive);
  await destination.importArchive({ ...archive, schemaVersion: 2, audit: [] });
  assert.deepEqual(restoredStore[alpha.key], beforeRepeat);
  console.log('PASS: repeated and legacy imports preserve local prices, newer terms and disjoint checked ranges.');

  const changedContract = changes => ({ ...portable, marketData: { ...portable.marketData, contracts: [{ ...sourceContract, ...changes }] } });
  const emptyStore = {}, fresh = offlineArchive('MacIntel', emptyStore);
  for (const bad of [
    { ...portable, marketData: undefined }, { ...portable, marketData: { contracts: [sourceContract,sourceContract], tickers: {} } },
    { ...portable, marketData: { contracts: [], tickers: { Alpha: 123 } } },
    changedContract({ prices: { [n(4)]: 0 } }), changedContract({ prices: { invalid: 1 } }),
    changedContract({ ranges: [[n(6),n(5)]] }), changedContract({ marketID: '123' }), changedContract({ betPer: -1 }),
    changedContract({ source: 'other' }), changedContract({ currency: 'usd' }),
    changedContract({ terms: { [key]: { ...sourceContract.terms[key], leverage: 1234 } } }),
    changedContract({ terms: { [spread.key]: sourceContract.terms[key] } }),
  ]) await assert.rejects(fresh.importArchive(bad), /JSON archive/);
  assert.deepEqual(emptyStore, {});
  await assert.rejects(destination.importArchive(changedContract({ marketID: 987 })), /Market ID/);
  await assert.rejects(destination.importArchive(changedContract({ betPer: 100 })), /contract unit/);
  assert.deepEqual(restoredStore[alpha.key], beforeRepeat);
  console.log('PASS: invalid market data and conflicting IDs or contract units are rejected before any archive records change.');
  console.log('PASS: Streaks overlap, clipping, ordering, exits, reentry, partial closes, snapshots, calendar dates, gross value, missing quotes, caching and account guards.');
}

async function checkFullTab() {
  const source = fs.readFileSync(path.join(__dirname, filename), 'utf8');
  const { preferences } = moduleStub.exports;
  assert.equal(preferences().fullTabURL, 'https://trading.cvladan.com/');
  assert.equal(preferences().openInNewTab, false);
  for (const fullTabURL of ['', 'javascript:alert(1)', 'data:text/plain,test', '//example.com', 'http://example.com', 'https://user:pass@example.com', 'https://example.com/?id=1', 'https://example.com/#x', 'https://[bad', 42]) {
    assert.throws(() => preferences({ fullTabURL }), /HTTPS page/);
  }
  assert.throws(() => preferences({ openInNewTab: 'false' }), /new tab/);
  const settings = preferences({ fullTabURL: 'https://EXAMPLE.com/dashboard/', openInNewTab: true });
  const copy = offlineArchive('MacIntel');
  await copy.importArchive({ ...archive, settings });
  const restored = await copy.readArchive();
  assert.equal(restored.settings.fullTabURL, 'https://example.com/dashboard/');
  assert.equal(restored.settings.openInNewTab, true);

  const module = { exports: {} }, store = {}, location = { href: 'https://unrelated.example/' };
  let opened;
  vm.runInNewContext(source, { module, location, URL, GM: {
    async setValue(k, v) { store[k] = structuredClone(v); },
    async getValue(k) { return structuredClone(store[k]); },
    async openInTab(href, options) { assert.equal(options.active, true); opened = href; },
  } });
  const { openFullTab, takeLaunchView } = module.exports;
  await openFullTab(settings.fullTabURL, 'Calendar', 'Private instrument');
  assert.equal(opened, 'https://example.com/dashboard/#svko-trading-statistics-full');
  assert.equal(await takeLaunchView(), undefined);
  location.href = opened;
  const view = await takeLaunchView();
  assert.equal(view.page, 'Calendar');
  assert.equal(view.market, 'Private instrument');
  assert.equal(await takeLaunchView(), undefined);
  await openFullTab(settings.fullTabURL, 'Data', '');
  store['svko-stats:launch'].until = 0;
  assert.equal(await takeLaunchView(), undefined);
  for (const [protocol, framed] of [['https:', true], ['file:', false]]) {
    vm.runInNewContext(source, { window: { top: null, self: framed ? {} : null }, location: { protocol, hash: '#svko-trading-statistics-full' } });
  }
  console.log('PASS: full tab URL validation, settings backup, local one-use view transfer, fixed fragment, expiry and frame guards.');
}

(async () => {
  await checkStreaks();
  await checkFullTab();
  await checkWarnings();
  for (const [platform, encoding] of [['Win32', 'utf16le'], ['MacIntel', 'utf16le'], ['Win32', 'utf16be'], ['MacIntel', 'utf8']]) {
    const archive = await checkImports(platform, encoding);
    const otherPlatform = platform === 'Win32' ? 'MacIntel' : 'Win32';
    const transferred = await checkArchiveTransfer(archive, platform, otherPlatform);
    await checkArchiveTransfer(transferred, otherPlatform, platform);
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
