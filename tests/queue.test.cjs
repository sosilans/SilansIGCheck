'use strict';

// Run with node --test tests/queue.test.cjs (jsdom must be available).
// The Instagram controls below are synthetic. No page or session is connected.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { JSDOM } = require('jsdom');

const source = readFileSync(join(__dirname, '..', 'extension', 'queue.js'), 'utf8');

function fixture(t, options = {}) {
  const { window: w } = new JSDOM(
    '<!doctype html><html lang="en"><body>' +
    '<header><a href="/accounts/edit/">Edit profile</a></header>' +
    '<div id="following" role="dialog"><h2>Following</h2><input type="search"></div>' +
    '</body></html>', {
      url: 'https://www.instagram.com/owner.test/following/',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
  t.after(() => w.close());
  const d = w.document;
  const list = d.querySelector('#following');
  const control = new w.AbortController();
  const events = [];
  const progress = [];
  const rows = [];
  const state = { valid: true, events, control, w, d, list, rows, progress };
  w.Element.prototype.getClientRects = function () {
    return this.isConnected && !this.closest('[hidden]') ? [this.getBoundingClientRect()] : [];
  };
  w.Element.prototype.getBoundingClientRect = () => new w.DOMRect(10, 12, 90, 40);
  w.Element.prototype.scrollIntoView = () => {};
  w.fetch = () => { throw new Error('Unexpected network access'); };
  w.XMLHttpRequest = class { constructor() { throw new Error('Unexpected network access'); } };
  w.eval(source);
  assert.equal(typeof w.SilansQueue?.run, 'function');

  function add(parent, tag, label) {
    const e = d.createElement(tag);
    if (label) e.textContent = label;
    parent.append(e);
    return e;
  }

  function addAlert() {
    const warning = add(d.body, 'div', 'Try again later. We restrict certain activity.');
    warning.setAttribute('role', 'alert');
  }
  state.addAlert = addAlert;

  function promptFor(row) {
    const { name, button } = row;
    const dialog = add(d.body, 'div');
    dialog.setAttribute('role', 'dialog');
    const title = add(dialog, 'p', 'Unfollow @' + name + '?');
    const confirm = add(dialog, 'button', 'Unfollow');
    const cancel = add(dialog, 'button', 'Cancel');
    cancel.onclick = () => { events.push('cancel ' + name); dialog.remove(); };
    confirm.onclick = () => {
      events.push('confirm ' + name);
      if (!options.noResult) button.textContent = 'Follow';
      dialog.remove();
      options.afterConfirm?.({ ...state, row });
    };
    options.onPrompt?.({ ...state, dialog, row, title, confirm });
  }

  for (const name of options.handles ?? ['a.test', 'b_test', 'c3']) {
    const el = add(list, 'div');
    const link = add(el, 'a', name);
    link.href = '/' + name + '/';
    const button = add(el, 'button', 'Following');
    const row = { name, button, link, el };
    rows.push(row);
    button.onclick = () => {
      events.push('open ' + name);
      if (options.direct) { button.textContent = 'Follow'; return; }
      if (options.noPrompt) return;
      if (options.promptDelay) w.setTimeout(() => promptFor(row), options.promptDelay);
      else promptFor(row);
    };
  }
  function find(name) {
    return rows.filter(r => r.name === name && r.button.isConnected &&
      r.button.textContent === 'Following' && r.link.pathname === '/' + name + '/')
      .map(r => r.button);
  }
  state.run = (users = ['a.test', 'b_test']) => w.SilansQueue.run({
    users,
    signal: control.signal,
    check: () => state.valid,
    find: options.find ? name => options.find(state, name) : find,
    onProgress: (name, completed) => progress.push([name, completed]),
    timing: { poll: 5, settle: 20, timeout: 250, delay: 25 },
  });
  return state;
}

test('runs only the selected accounts, in order, after delayed matching prompts', async t => {
  const f = fixture(t, { promptDelay: 15 });
  const done = await f.run(['b_test', 'a.test']);
  assert.deepEqual([...done], ['b_test', 'a.test']);
  assert.deepEqual(f.events, ['open b_test', 'confirm b_test', 'open a.test', 'confirm a.test']);
  assert.equal(f.rows[2].button.textContent, 'Following');
  assert.ok(f.progress.some(([u, n]) => u === 'a.test' && n === 2));
});

for (const [name, mutate] of [
  ['wrong handle', ({ title }) => { title.textContent = 'Unfollow @c3?'; }],
  ['username prefix collision', ({ title }) => { title.textContent = 'Unfollow @a.test.more?'; }],
  ['period treated as a wildcard', ({ title }) => { title.textContent = 'Unfollow @aXtest?'; }],
  ['anonymous prompt', ({ title }) => { title.textContent = 'Are you sure?'; }],
  ['unrecognized action', ({ confirm }) => { confirm.textContent = 'Remove'; }],
  ['duplicate confirmation buttons', ({ dialog, confirm }) => { dialog.append(confirm.cloneNode(true)); }],
  ['account context lost', ({ invalidate }) => invalidate()],
  ['Instagram warning', ({ addAlert }) => addAlert()],
  ['cancellation on prompt', ({ control }) => control.abort()],
]) {
  test('stops before confirmation on ' + name, async t => {
    const f = fixture(t, { onPrompt(arg) {
      mutate({ ...arg, invalidate: () => { f.valid = false; } });
    } });
    await assert.rejects(async () => f.run());
    assert.deepEqual(f.events.filter(x => !x.startsWith('cancel ')), ['open a.test']);
  });
}

for (const [name, setup] of [
  ['owner check fails', f => { f.valid = false; }],
  ['already aborted', f => f.control.abort()],
  ['warning already present', f => f.addAlert()],
  ['stale or missing row', f => f.rows[0].el.remove()],
  ['button now points to another handle', f => { f.rows[0].link.href = '/someone.else/'; }],
]) {
  test('no action if ' + name, async t => {
    const f = fixture(t);
    setup(f);
    await assert.rejects(async () => f.run());
    assert.deepEqual(f.events, []);
  });
}

test('two matching rows are ambiguous', async t => {
  const f = fixture(t, { handles: ['a.test', 'a.test', 'b_test'] });
  await assert.rejects(async () => f.run());
  assert.deepEqual(f.events, []);
});

test('duplicate selection is rejected up front', async t => {
  const f = fixture(t);
  await assert.rejects(async () => f.run(['a.test', 'a.test']));
  assert.deepEqual(f.events, []);
});

test('a batch beyond the ten-account limit is rejected before any action', async t => {
  const handles = Array.from({ length: 11 }, (_, i) => 'test' + i);
  const f = fixture(t, { handles });
  await assert.rejects(async () => f.run(handles));
  assert.deepEqual(f.events, []);
});

test('no retry or next account when no expected prompt appears', async t => {
  const f = fixture(t, { noPrompt: true });
  await assert.rejects(async () => f.run());
  assert.deepEqual(f.events, ['open a.test']);
});

test('no retry or next account when confirmation produced no visible change', async t => {
  const f = fixture(t, { noResult: true });
  await assert.rejects(async () => f.run());
  assert.deepEqual(f.events, ['open a.test', 'confirm a.test']);
});

test('stop after an accepted click prevents all subsequent actions', async t => {
  const f = fixture(t, { afterConfirm: ({ control }) => control.abort() });
  await assert.rejects(async () => f.run());
  assert.deepEqual(f.events, ['open a.test', 'confirm a.test']);
});

test('each subsequent row is located again', async t => {
  const f = fixture(t, { afterConfirm: ({ rows }) => rows[1].el.remove() });
  await assert.rejects(async () => f.run());
  assert.deepEqual(f.events, ['open a.test', 'confirm a.test']);
});


test('direct toggle is accepted only after the row becomes Follow', async t => {
  const f = fixture(t, { direct: true });
  const done = await f.run();
  assert.deepEqual([...done], ['a.test', 'b_test']);
  assert.deepEqual(f.events, ['open a.test', 'open b_test']);
});

test('an untrusted row lookup cannot override a mismatched profile URL', async t => {
  const f = fixture(t, { find: ({ rows }) => [rows[0].button] });
  f.rows[0].link.href = '/a.test.more/';
  await assert.rejects(async () => f.run(['a.test']));
  assert.deepEqual(f.events, []);
});

test('lost tab visibility prevents action', async t => {
  const f = fixture(t);
  Object.defineProperty(f.w.document, 'hidden', { value: true });
  await assert.rejects(async () => f.run());
  assert.deepEqual(f.events, []);
});

test('a reverted Follow state stops the batch and records no success', async t => {
  const f = fixture(t, { afterConfirm: ({ row, w }) => {
    w.setTimeout(() => { row.button.textContent = 'Following'; }, 1);
  }});
  await assert.rejects(async () => f.run());
  assert.deepEqual(f.events, ['open a.test', 'confirm a.test']);
  assert.deepEqual(f.progress, []);
});

test('Russian confirmation names the correct account and ends on Подписаться', async t => {
  const f = fixture(t, {
    find: ({ rows }) => [rows[0].button],
    onPrompt({ title, confirm }) {
      title.textContent = 'Отписаться от @a.test?';
      confirm.textContent = 'Отписаться';
    },
    afterConfirm({ row }) { row.button.textContent = 'Подписаться'; },
  });
  f.rows[0].button.textContent = 'Вы подписаны';
  assert.deepEqual([...(await f.run(['a.test']))], ['a.test']);
  assert.deepEqual(f.events, ['open a.test', 'confirm a.test']);
});
