import { findGroup, getGroups } from './rules.js';

// Run grouping one at a time so two tabs loading at once don't create duplicate groups.
let queue = Promise.resolve();
const enqueue = (task) => (queue = queue.then(task).catch(console.error));

// Only takes loose tabs and tabs in our own groups. A group made by the user or by another
// tool (an AI assistant working in its own group, for example) keeps its tabs.
async function sortTab(tab, groups, ownNames = groups.map((g) => g.name)) {
  if (tab.pinned || !tab.url) return;
  const rule = findGroup(groups, tab.url);
  if (!rule) return;
  if (tab.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE) {
    const { title } = await chrome.tabGroups.get(tab.groupId);
    if (!ownNames.includes(title)) return;
  }

  const [group] = await chrome.tabGroups.query({ windowId: tab.windowId, title: rule.name });
  if (group?.id === tab.groupId) return;
  if ((await chrome.windows.get(tab.windowId)).type !== 'normal') return; // popups can't have groups

  const groupId = await chrome.tabs.group({
    tabIds: tab.id,
    ...(group ? { groupId: group.id } : { createProperties: { windowId: tab.windowId } }),
  });
  if (!group) {
    await chrome.tabGroups.update(groupId, { title: rule.name, color: rule.color });
    await tidyGroups(groups);
  }
}

// Gives existing groups the color from the settings and merges groups with the same name in
// one window (a restored group can show up next to one we already made). It never touches
// tabs outside those groups, so what the user arranged by hand stays put.
async function tidyGroups(groups) {
  const kept = {};
  const colors = {};
  for (const { id, title, color, windowId } of await chrome.tabGroups.query({})) {
    const rule = groups.find((g) => g.name === title);
    if (!rule) continue;
    const key = `${windowId} ${title}`;
    if (kept[key]) {
      const tabIds = (await chrome.tabs.query({ groupId: id })).map((t) => t.id);
      if (tabIds.length) await chrome.tabs.group({ tabIds, groupId: kept[key] });
      continue;
    }
    kept[key] = id;
    if (color !== rule.color) await chrome.tabGroups.update(id, { color: rule.color });
    colors[id] = rule.color;
  }
  // Remembered so a color the user picks can be told apart from one that is just outdated.
  await chrome.storage.session.set({ colors });
}

async function sortAllTabs(oldGroups = []) {
  const groups = await getGroups();
  // Includes the old names, so renaming a group in the settings takes its tabs along.
  const ownNames = [...groups, ...oldGroups].map((g) => g.name);
  await tidyGroups(groups);
  for (const tab of await chrome.tabs.query({ windowType: 'normal' })) {
    await sortTab(tab, groups, ownNames).catch(console.error);
  }
}

const tidy = async () => tidyGroups(await getGroups());

chrome.runtime.onInstalled.addListener(({ reason }) => {
  if (reason === 'install') chrome.runtime.openOptionsPage(); // nothing happens until there is a group
  enqueue(() => sortAllTabs());
});
chrome.runtime.onStartup.addListener(() => enqueue(() => sortAllTabs()));
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

chrome.tabs.onUpdated.addListener((id, change) => {
  if (!change.url && change.pinned !== false) return; // a new page, or just unpinned
  enqueue(async () => {
    const tab = await chrome.tabs.get(id).catch(() => undefined); // may be closed by now
    if (tab) await sortTab(tab, await getGroups());
  });
});

// Only names and domains decide where tabs go; a new color doesn't need a re-sort.
const withoutColors = (groups = []) => JSON.stringify(groups.map(({ name, domains }) => [name, domains]));
chrome.storage.sync.onChanged.addListener(({ groups }) => {
  if (!groups) return;
  const sameTabs = withoutColors(groups.oldValue) === withoutColors(groups.newValue);
  enqueue(sameTabs ? tidy : () => sortAllTabs(groups.oldValue));
});

let tidyTimer;
chrome.tabGroups.onUpdated.addListener(({ id }) => {
  enqueue(async () => {
    const group = await chrome.tabGroups.get(id).catch(() => undefined); // may be gone by now
    const groups = await getGroups();
    const rules = groups.filter((g) => g.name === group?.title);
    if (!rules.length) return;

    const { colors } = await chrome.storage.session.get({ colors: {} });
    if (colors[id] && group.color !== colors[id] && group.color !== rules[0].color) {
      // Picked in the tab bar: save it, and the settings apply it to the other windows.
      for (const rule of rules) rule.color = group.color;
      await chrome.storage.sync.set({ groups });
      return;
    }
    // Wait until the name is settled: someone typing "Workshop" passes through "Work".
    clearTimeout(tidyTimer);
    tidyTimer = setTimeout(() => enqueue(tidy), 1500);
  });
});
