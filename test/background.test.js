// Runs background.js against a small fake of the browser's tab, group and storage APIs.
import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';

const listeners = {};
const event = (name) => ({ addListener: (fn) => (listeners[name] = fn) });
const fire = (name, ...args) => setTimeout(() => listeners[name](...args));
const copy = structuredClone;

let tabs, groups, settings, session;
let nextId = 100;
let opened = 0;
const dropEmpty = () => (groups = groups.filter((g) => tabs.some((t) => t.groupId === g.id)));

globalThis.chrome = {
  runtime: { onInstalled: event('installed'), onStartup: event('startup'), openOptionsPage: () => opened++ },
  action: { onClicked: event('click') },
  storage: {
    sync: {
      get: async (defaults) => copy({ ...defaults, ...settings }),
      set: async (value) => {
        const oldValue = settings.groups;
        settings = copy(value);
        if (JSON.stringify(oldValue) !== JSON.stringify(value.groups)) {
          fire('settings', { groups: { oldValue, newValue: copy(value.groups) } });
        }
      },
      onChanged: event('settings'),
    },
    session: {
      get: async (defaults) => copy({ ...defaults, ...session }),
      set: async (value) => (session = copy(value)),
    },
  },
  tabs: {
    onUpdated: event('tab'),
    get: async (id) => copy(tabs.find((t) => t.id === id)),
    query: async ({ groupId }) => copy(tabs.filter((t) => groupId === undefined || t.groupId === groupId)),
    group: async ({ tabIds, groupId, createProperties }) => {
      if (groupId === undefined) {
        groupId = nextId++;
        groups.push({ id: groupId, windowId: createProperties.windowId, title: '', color: 'grey' });
      }
      for (const id of [tabIds].flat()) tabs.find((t) => t.id === id).groupId = groupId;
      dropEmpty();
      return groupId;
    },
  },
  windows: { get: async (id) => ({ id, type: id === 9 ? 'popup' : 'normal' }) },
  tabGroups: {
    TAB_GROUP_ID_NONE: -1,
    onUpdated: event('group'),
    get: async (id) => copy(groups.find((g) => g.id === id) ?? assert.fail('no such group')),
    query: async ({ windowId, title }) =>
      copy(groups.filter((g) => (windowId ?? g.windowId) === g.windowId && (title ?? g.title) === g.title)),
    update: async (id, changes) => fire('group', copy(Object.assign(groups.find((g) => g.id === id), changes))),
  },
};
await import('../background.js');

const settle = () => sleep(60);
const settleNames = () => sleep(1700); // same-named groups are merged after a short wait
const tab = (id, url, groupId = -1, windowId = 1) => ({ id, url: `https://${url}/`, groupId, windowId, pinned: false });
const group = (id, title, color, windowId = 1) => ({ id, title, color, windowId });
const load = (id) => fire('tab', id, { url: 'changed' });
const titleOf = (id) => groups.find((g) => g.id === tabs.find((t) => t.id === id).groupId)?.title;

beforeEach(() => {
  settings = { groups: [{ name: 'Fun', color: 'orange', domains: ['reddit.com'] }] };
  session = {};
  tabs = [tab(1, 'reddit.com'), tab(2, 'old.reddit.com'), tab(3, 'other.com')];
  groups = [];
});

test('matching tabs share one group, others are left alone', async () => {
  load(1); load(2); load(3);
  await settle();
  assert.equal(groups.length, 1);
  assert.deepEqual([titleOf(1), titleOf(2), titleOf(3)], ['Fun', 'Fun', undefined]);
  assert.equal(groups[0].color, 'orange');
});

test('renaming, ungrouping and making a group by hand are respected', async () => {
  load(1); load(2);
  await settle();
  tabs[1].groupId = -1;
  const own = await chrome.tabs.group({ tabIds: 3, createProperties: { windowId: 1 } });
  await chrome.tabGroups.update(own, { title: 'Mine' });
  await settleNames();
  assert.deepEqual([titleOf(1), titleOf(2), titleOf(3)], ['Fun', undefined, 'Mine']);
  await chrome.tabGroups.update(tabs[0].groupId, { title: 'Renamed' });
  await settleNames();
  assert.equal(titleOf(1), 'Renamed');
});

test('a color picked in the tab bar is saved, applied everywhere and moves no tabs', async () => {
  tabs = [tab(1, 'reddit.com', 1), tab(2, 'reddit.com', 2, 2), tab(3, 'reddit.com')];
  groups = [group(1, 'Fun', 'orange'), group(2, 'Fun', 'orange', 2)];
  session = { colors: { 1: 'orange', 2: 'orange' } };
  await chrome.tabGroups.update(1, { color: 'green' });
  await settle();
  assert.equal(settings.groups[0].color, 'green');
  assert.deepEqual(groups.map((g) => g.color), ['green', 'green']);
  assert.equal(tabs[2].groupId, -1);
});

test('an outdated group color never overwrites the settings', async () => {
  tabs = [tab(1, 'reddit.com', 1)];
  for (const known of [{}, { 1: 'orange' }]) {
    groups = [group(1, 'Fun', 'orange')];
    session = { colors: known };
    settings.groups[0].color = 'purple';
    fire('group', groups[0]);
    await settleNames();
    assert.equal(settings.groups[0].color, 'purple');
    assert.equal(groups[0].color, 'purple');
  }
});

test('groups with the same name are merged after a restart', async () => {
  tabs = [tab(1, 'reddit.com', 1), tab(2, 'reddit.com', 2), tab(3, 'reddit.com', 3, 2)];
  groups = [group(1, 'Fun', 'orange'), group(2, 'Fun', 'orange'), group(3, 'Fun', 'orange', 2)];
  fire('group', groups[1]);
  await settleNames();
  assert.deepEqual(tabs.map((t) => t.groupId), [1, 1, 3]);
});

test('typing a name that passes through an existing one does not merge', async () => {
  tabs = [tab(1, 'reddit.com', 1), tab(3, 'other.com', 2)];
  groups = [group(1, 'Fun', 'orange'), group(2, '', 'blue')];
  for (const title of ['Fu', 'Fun', 'Funny']) {
    await chrome.tabGroups.update(2, { title });
    await sleep(100);
  }
  await settleNames();
  assert.equal(titleOf(3), 'Funny');
  assert.equal(groups.find((g) => g.id === 2).color, 'blue');
});

test('a tab in a group of someone else is never taken out', async () => {
  tabs = [tab(1, 'reddit.com', 1), tab(2, 'reddit.com', 2)];
  groups = [group(1, 'Claude', 'orange'), group(2, '', 'blue')];
  load(1); load(2);
  fire('startup');
  await settle();
  assert.deepEqual(tabs.map((t) => t.groupId), [1, 2]);
});

test('a tab moves between our own groups when it changes site', async () => {
  settings.groups.push({ name: 'Work', color: 'blue', domains: ['github.com'] });
  tabs = [tab(1, 'github.com', 1)];
  groups = [group(1, 'Fun', 'orange')];
  load(1);
  await settle();
  assert.equal(titleOf(1), 'Work');
});

test('renaming a group in the settings takes its tabs along', async () => {
  load(1);
  await settle();
  await chrome.storage.sync.set({ groups: [{ ...settings.groups[0], name: 'Leisure' }] });
  await settle();
  assert.equal(titleOf(1), 'Leisure');
});

test('popups and pinned tabs are left alone, an unpinned tab is sorted', async () => {
  tabs = [tab(1, 'reddit.com', -1, 9), { ...tab(2, 'reddit.com'), pinned: true }];
  load(1); load(2);
  await settle();
  assert.equal(groups.length, 0);
  tabs[1].pinned = false;
  fire('tab', 2, { pinned: false });
  await settle();
  assert.equal(titleOf(2), 'Fun');
});

test('the settings open after installing, not after an update', async () => {
  opened = 0;
  fire('installed', { reason: 'update' });
  await settle();
  assert.equal(opened, 0);
  fire('installed', { reason: 'install' });
  await settle();
  assert.equal(opened, 1);
});

test('changed domains sort the open tabs', async () => {
  await chrome.storage.sync.set({ groups: [{ name: 'Fun', color: 'orange', domains: ['other.com'] }] });
  await settle();
  assert.deepEqual([titleOf(1), titleOf(3)], [undefined, 'Fun']);
});
