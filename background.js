import { findGroup, getGroups } from './rules.js';

// Run grouping one at a time so two tabs loading at once don't create duplicate groups.
let queue = Promise.resolve();
const enqueue = (task) => (queue = queue.then(task).catch(console.error));

async function sortTab(tab, groups) {
  if (tab.pinned || !tab.url) return;
  const rule = findGroup(groups, tab.url);
  if (!rule) return;

  // After a browser restart the restored group can show up next to one we already made.
  // Keep the first group with this name and move the tabs of any others into it.
  const [group, ...duplicates] = await chrome.tabGroups.query({ windowId: tab.windowId, title: rule.name });
  for (const duplicate of duplicates) {
    const tabIds = (await chrome.tabs.query({ groupId: duplicate.id })).map((t) => t.id);
    if (tabIds.length) await chrome.tabs.group({ tabIds, groupId: group.id });
  }
  // The settings page decides the color, also for a group that already exists.
  if (group && group.color !== rule.color) await chrome.tabGroups.update(group.id, { color: rule.color });
  if (group?.id === tab.groupId) return;

  const groupId = await chrome.tabs.group({
    tabIds: tab.id,
    ...(group ? { groupId: group.id } : { createProperties: { windowId: tab.windowId } }),
  });
  if (!group) await chrome.tabGroups.update(groupId, { title: rule.name, color: rule.color });
}

async function sortAllTabs() {
  const groups = await getGroups();
  for (const tab of await chrome.tabs.query({ windowType: 'normal' })) {
    await sortTab(tab, groups).catch(console.error);
  }
}

chrome.runtime.onInstalled.addListener(() => enqueue(sortAllTabs));
chrome.runtime.onStartup.addListener(() => enqueue(sortAllTabs));
chrome.storage.onChanged.addListener(() => enqueue(sortAllTabs));
// A color picked in the browser is saved to the settings, which then apply it to the
// same group in other windows. Any other change (like a restored group getting its
// title after startup) gets a fresh sorting pass.
chrome.tabGroups.onUpdated.addListener(({ id }) =>
  enqueue(async () => {
    const group = await chrome.tabGroups.get(id).catch(() => undefined);
    const groups = await getGroups();
    const rule = group && groups.find((g) => g.name === group.title);
    if (rule && rule.color !== group.color) {
      rule.color = group.color;
      await chrome.storage.sync.set({ groups });
    } else await sortAllTabs();
  }),
);
chrome.action.onClicked.addListener(() => chrome.runtime.openOptionsPage());

chrome.tabs.onUpdated.addListener((_id, change, tab) => {
  if (change.url) enqueue(async () => sortTab(tab, await getGroups()));
});
